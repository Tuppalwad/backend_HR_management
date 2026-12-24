/**
 * Bulk import employees from CSV into MySQL (Prisma) and send welcome emails
 * sequentially through an in-memory queue using empHTMLText.
 *
 * Usage:
 *   node scripts/importEmployeesFromCsv.js [path-to-csv] [--dry-run] [--skip-email]
 *
 * Example:
 *   node scripts/importEmployeesFromCsv.js ../final_emp_data.csv --dry-run
 *   node scripts/importEmployeesFromCsv.js ../final_emp_data.csv
 */

const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });
const XLSX = require('xlsx');
const moment = require('moment');
const prisma = require('../mysql/utils/prismaClient');
const { toPrismaEnum } = require('../mysql/utils/enumMap');
const { genbcryptPass } = require('../utils/common');
const { sendEmail } = require('../utils/emailService');
const empHTMLText = require('../utils/htmlText/empHtmlText');

const EMAIL_DELAY_MS = 2000; // Delay between sequential emails to avoid SMTP throttling

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const parseJoiningDate = (raw) => {
  if (!raw) return null;
  const cleaned = String(raw)
    .trim()
    .replace(/(\d+)(st|nd|rd|th)/gi, '$1'); // "1st-Jan-2012" -> "1-Jan-2012"

  const formats = ['D-MMM-YYYY', 'DD-MMM-YYYY', 'MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD', 'D/M/YYYY'];
  const parsed = moment.utc(cleaned, formats, true);
  if (parsed.isValid()) return parsed.toDate();

  const fallback = moment.utc(new Date(cleaned));
  return fallback.isValid() ? fallback.toDate() : null;
};

const normalizeGender = (raw) => {
  const val = String(raw || '').trim().toUpperCase();
  if (val === 'MALE' || val === 'FEMALE') return val;
  return null;
};

const normalizeWorkType = (raw) => {
  const val = String(raw || '').trim();
  if (!val) return null;
  if (val.toUpperCase() === 'WFO') return 'WFO';
  if (val.toUpperCase() === 'WFH') return 'WFH';
  if (val.toLowerCase() === 'hybrid') return 'Hybrid';
  if (val.toLowerCase() === 'client location') return 'Client Location';
  return val;
};

const buildInternalCodeGenerator = async () => {
  const users = await prisma.user.findMany({ select: { empId: true } });
  let maxNum = 0;
  for (const u of users) {
    const match = /^EMP(\d+)$/i.exec(u.empId || '');
    if (match) {
      const num = parseInt(match[1], 10);
      if (!Number.isNaN(num) && num > maxNum) maxNum = num;
    }
  }
  return () => {
    maxNum += 1;
    return `EMP${String(maxNum).padStart(4, '0')}`;
  };
};

const run = async () => {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const skipEmail = args.includes('--skip-email');
  const resendIdx = args.indexOf('--resend-emails-range');
  const resendFrom = resendIdx !== -1 ? (args[resendIdx + 1] || '').toUpperCase() : null;
  const resendTo = resendIdx !== -1 ? (args[resendIdx + 2] || '').toUpperCase() : null;
  const csvArg = args.find((a, idx) => !a.startsWith('--') && idx !== resendIdx + 1 && idx !== resendIdx + 2);
  const csvPath = csvArg
    ? path.resolve(process.cwd(), csvArg)
    : path.resolve(__dirname, '..', '..', 'final_emp_data.csv');

  console.log(`Reading CSV: ${csvPath}`);
  if (dryRun) console.log('Running in DRY-RUN mode (no DB writes, no emails sent).');

  const workbook = XLSX.readFile(csvPath, { raw: false });
  const sheetName = workbook.SheetNames[0];
  const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: '' });

  console.log(`Found ${rows.length} rows in CSV.\n`);

  if (resendFrom && resendTo) {
    const fromNum = parseInt(resendFrom.replace(/\D/g, ''), 10);
    const toNum = parseInt(resendTo.replace(/\D/g, ''), 10);
    const resendQueue = [];
    for (const row of rows) {
      const id = String(row['Employee ID'] || '').trim().toUpperCase();
      const num = parseInt(id.replace(/\D/g, ''), 10);
      if (!Number.isNaN(num) && num >= fromNum && num <= toNum) {
        const dbUser = await prisma.user.findUnique({ where: { currentEmpId: id } });
        if (dbUser) {
          resendQueue.push({
            email: dbUser.email,
            fullName: `${dbUser.firstName || ''} ${dbUser.lastName || ''}`.trim(),
            primaryEmpId: dbUser.currentEmpId,
            mobile: dbUser.mobile,
          });
        }
      }
    }
    console.log(`--- Resending Pending Emails (${resendQueue.length} employees from ${resendFrom} to ${resendTo}) ---`);
    let sent = 0;
    let failed = 0;
    for (let i = 0; i < resendQueue.length; i += 1) {
      const job = resendQueue[i];
      if (dryRun) {
        console.log(`[DRY-RUN] Would email ${job.email} (${job.primaryEmpId})`);
        sent += 1;
        continue;
      }
      const { subject, html } = await empHTMLText(job.fullName, job.primaryEmpId, job.mobile);
      const ok = await sendEmail([job.email], subject, html);
      if (ok) {
        sent += 1;
        console.log(`[EMAIL ${i + 1}/${resendQueue.length}] Sent to ${job.email} (${job.primaryEmpId})`);
      } else {
        failed += 1;
        console.error(`[EMAIL ${i + 1}/${resendQueue.length}] Failed for ${job.email} (${job.primaryEmpId})`);
      }
      if (i < resendQueue.length - 1) await sleep(EMAIL_DELAY_MS);
    }
    console.log(`\n--- Resend Summary ---\nSent: ${sent}, Failed: ${failed}`);
    return;
  }

  const nextInternalCode = await buildInternalCodeGenerator();
  const emailQueue = [];
  const stats = { inserted: 0, skipped: 0, failed: 0 };

  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    const rowNum = i + 2; // 1-indexed + header row

    const primaryEmpId = String(row['Employee ID'] || '').trim().toUpperCase();
    const firstName = String(row['First Name'] || '').trim();
    const lastName = String(row['Last Name'] || '').trim();
    const email = String(row['Email Address'] || '').trim();
    const mobile = String(row['Phone No'] || '').replace(/\D/g, '').trim();
    const gender = normalizeGender(row['Gender']);
    const role = String(row['Designation'] || '').trim();
    const worktype = normalizeWorkType(row['Work Mode']);
    const statusStr = String(row['Status'] || 'Active').trim().toLowerCase();
    const dateOfJoining = parseJoiningDate(row['Date Of Joining']);
    const employeeType = String(row['Employee Type'] || '').trim() || null;

    if (!primaryEmpId || !firstName || !lastName || !email || !mobile || !gender || !role || !worktype) {
      console.warn(`[SKIP row ${rowNum}] Missing required field(s) for ${primaryEmpId || email || 'unknown'}`);
      stats.skipped += 1;
      continue;
    }

    try {
      const [existingByPrimary, existingByEmail, existingByMobile] = await Promise.all([
        prisma.user.findUnique({ where: { currentEmpId: primaryEmpId } }),
        prisma.user.findUnique({ where: { email } }),
        prisma.user.findUnique({ where: { mobile } }),
      ]);

      if (existingByPrimary) {
        console.warn(`[SKIP row ${rowNum}] Employee ID already exists: ${primaryEmpId}`);
        stats.skipped += 1;
        continue;
      }
      if (existingByEmail) {
        console.warn(`[SKIP row ${rowNum}] Email already exists (${email}) for ${primaryEmpId}`);
        stats.skipped += 1;
        continue;
      }
      if (existingByMobile) {
        console.warn(`[SKIP row ${rowNum}] Mobile already exists (${mobile}) for ${primaryEmpId}`);
        stats.skipped += 1;
        continue;
      }

      const internalEmpCode = nextInternalCode();

      if (dryRun) {
        console.log(`[DRY-RUN] Would insert ${primaryEmpId} (${internalEmpCode}) - ${firstName} ${lastName} <${email}>`);
        stats.inserted += 1;
        emailQueue.push({ email, fullName: `${firstName} ${lastName}`, primaryEmpId, mobile });
        continue;
      }

      const hashedPassword = await genbcryptPass(mobile);

      await prisma.user.create({
        data: {
          empId: internalEmpCode,
          currentEmpId: primaryEmpId,
          firstName,
          lastName,
          email,
          mobile,
          gender,
          role,
          worktype: toPrismaEnum('workType', worktype),
          password: hashedPassword,
          shift: null,
          closedDate: null,
          status: statusStr === 'active',
          dateOfJoining,
          employeeType,
        },
      });

      console.log(`[INSERTED] ${primaryEmpId} (${internalEmpCode}) - ${firstName} ${lastName}`);
      stats.inserted += 1;

      emailQueue.push({
        email,
        fullName: `${firstName} ${lastName}`,
        primaryEmpId,
        mobile,
      });
    } catch (err) {
      console.error(`[ERROR row ${rowNum}] ${primaryEmpId}: ${err.message}`);
      stats.failed += 1;
    }
  }

  console.log('\n--- DB Import Summary ---');
  console.log(`Inserted: ${stats.inserted}, Skipped: ${stats.skipped}, Failed: ${stats.failed}`);

  if (dryRun || skipEmail || emailQueue.length === 0) {
    console.log(`Email queue skipped (${emailQueue.length} queued).`);
    return;
  }

  console.log(`\n--- Processing Email Queue (${emailQueue.length} emails, 1 by 1) ---`);
  let sentCount = 0;
  let failedEmailCount = 0;

  for (let i = 0; i < emailQueue.length; i += 1) {
    const job = emailQueue[i];
    try {
      const { subject, html } = await empHTMLText(job.fullName, job.primaryEmpId, job.mobile);
      const ok = await sendEmail([job.email], subject, html);
      if (ok) {
        sentCount += 1;
        console.log(`[EMAIL ${i + 1}/${emailQueue.length}] Sent to ${job.email} (${job.primaryEmpId})`);
      } else {
        failedEmailCount += 1;
        console.error(`[EMAIL ${i + 1}/${emailQueue.length}] Failed for ${job.email} (${job.primaryEmpId})`);
      }
    } catch (err) {
      failedEmailCount += 1;
      console.error(`[EMAIL ${i + 1}/${emailQueue.length}] Error for ${job.email}: ${err.message}`);
    }

    if (i < emailQueue.length - 1) {
      await sleep(EMAIL_DELAY_MS);
    }
  }

  console.log('\n--- Email Queue Summary ---');
  console.log(`Sent: ${sentCount}, Failed: ${failedEmailCount}`);
};

run()
  .catch((err) => {
    console.error('Fatal import error:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
