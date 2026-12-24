const { COMPANY_NAME, SUPPORT_EMAIL, wrapEmailLayout } = require('./emailLayout');

const empHTMLText = async (fullName, empId, mobile) => {
  const subject = `Welcome to ${COMPANY_NAME} – Your HRMS Account Credentials`;
  const bodyHtml = `
    <h2 style="margin:0 0 12px 0; font-size:18px; color:#111827;">Welcome aboard, ${fullName}!</h2>
    <p style="margin:0 0 14px 0;">Dear <strong>${fullName}</strong>,</p>
    <p style="margin:0 0 16px 0;">
      We are pleased to welcome you to <strong>${COMPANY_NAME}</strong>. Your employee account on the HRMS portal has been created. Please use the credentials below to sign in:
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; margin:18px 0;">
      <tr>
        <td style="padding:12px 16px; border-bottom:1px solid #e2e8f0; width:40%; font-weight:600; color:#475569;">Employee ID</td>
        <td style="padding:12px 16px; border-bottom:1px solid #e2e8f0; font-weight:700; color:#1e3a8a; font-size:15px;">${empId}</td>
      </tr>
      <tr>
        <td style="padding:12px 16px; width:40%; font-weight:600; color:#475569;">Initial Password</td>
        <td style="padding:12px 16px; font-weight:600; color:#111827;">${mobile}</td>
      </tr>
    </table>

    <div style="background-color:#fef2f2; border-left:4px solid #dc2626; padding:12px 14px; border-radius:4px; margin:16px 0; font-size:13px; color:#991b1b;">
      <strong>Security Notice:</strong> For your account security, please change your password immediately after your first login.
    </div>

    <p style="margin:16px 0 0 0;">
      If you face any issues accessing your account, please reach out to HR Operations at
      <a href="mailto:${SUPPORT_EMAIL}" style="color:#2563eb; text-decoration:none;">${SUPPORT_EMAIL}</a>.
    </p>
    <p style="margin:18px 0 0 0;">
      Warm regards,<br />
      <strong>HR Operations Team</strong><br />
      ${COMPANY_NAME}
    </p>
  `;

  const html = wrapEmailLayout({
    title: subject,
    subtitle: 'Employee Onboarding',
    bodyHtml,
  });

  return { subject, html };
};

module.exports = empHTMLText;
