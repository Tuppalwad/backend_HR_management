const moment = require('moment');
const { COMPANY_NAME, wrapEmailLayout } = require('./emailLayout');

const sendTimesheetHtml = (timeSheet) => {
  const formattedDate = moment(timeSheet.date).format('DD MMM YYYY');
  const subject = `Timesheet Submission – ${timeSheet.name} (${formattedDate})`;

  const bodyHtml = `
    <h2 style="margin:0 0 12px 0; font-size:18px; color:#111827;">Daily Timesheet Submission</h2>
    <p style="margin:0 0 14px 0;">Dear Manager,</p>
    <p style="margin:0 0 16px 0;">
      Please find below the daily timesheet submitted by <strong>${timeSheet.name}</strong> for <strong>${formattedDate}</strong>.
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; margin:16px 0;">
      <tr>
        <td style="padding:10px 16px; border-bottom:1px solid #e2e8f0; width:38%; font-weight:600; color:#475569;">Employee Name</td>
        <td style="padding:10px 16px; border-bottom:1px solid #e2e8f0; color:#111827;">${timeSheet.name}</td>
      </tr>
      <tr>
        <td style="padding:10px 16px; border-bottom:1px solid #e2e8f0; font-weight:600; color:#475569;">Date</td>
        <td style="padding:10px 16px; border-bottom:1px solid #e2e8f0; color:#111827;">${formattedDate}</td>
      </tr>
      <tr>
        <td style="padding:10px 16px; border-bottom:1px solid #e2e8f0; font-weight:600; color:#475569;">Hours Worked</td>
        <td style="padding:10px 16px; border-bottom:1px solid #e2e8f0; color:#111827;">${timeSheet.hoursWorked} hours</td>
      </tr>
      <tr>
        <td style="padding:10px 16px; border-bottom:1px solid #e2e8f0; font-weight:600; color:#475569;">Break Start Time</td>
        <td style="padding:10px 16px; border-bottom:1px solid #e2e8f0; color:#111827;">${moment(timeSheet.breakStartTime).format('hh:mm A')}</td>
      </tr>
      <tr>
        <td style="padding:10px 16px; font-weight:600; color:#475569;">Break End Time</td>
        <td style="padding:10px 16px; color:#111827;">${moment(timeSheet.breakEndTime).format('hh:mm A')}</td>
      </tr>
    </table>

    <h3 style="margin:20px 0 8px 0; font-size:15px; color:#111827;">Task Summary</h3>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#ffffff; border:1px solid #e2e8f0; border-radius:8px;">
      <tr>
        <td style="padding:10px 16px; border-bottom:1px solid #e2e8f0; width:38%; font-weight:600; color:#475569; vertical-align:top;">Completed Tasks</td>
        <td style="padding:10px 16px; border-bottom:1px solid #e2e8f0; color:#111827;">${timeSheet.completedTasks || 'None'}</td>
      </tr>
      <tr>
        <td style="padding:10px 16px; border-bottom:1px solid #e2e8f0; font-weight:600; color:#475569; vertical-align:top;">Pending Tasks</td>
        <td style="padding:10px 16px; border-bottom:1px solid #e2e8f0; color:#111827;">${timeSheet.pendingTasks || 'None'}</td>
      </tr>
      <tr>
        <td style="padding:10px 16px; font-weight:600; color:#475569; vertical-align:top;">Upcoming Tasks</td>
        <td style="padding:10px 16px; color:#111827;">${timeSheet.upcomingTasks || 'None'}</td>
      </tr>
    </table>

    <p style="margin:18px 0 0 0;">
      Best regards,<br />
      <strong>${timeSheet.name}</strong><br />
      ${COMPANY_NAME}
    </p>
  `;

  const html = wrapEmailLayout({
    title: subject,
    subtitle: 'Timesheet Management',
    bodyHtml,
  });

  return { subject, html };
};

module.exports = sendTimesheetHtml;
