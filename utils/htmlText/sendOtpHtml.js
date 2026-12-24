const { COMPANY_NAME, SUPPORT_EMAIL, wrapEmailLayout } = require('./emailLayout');

const sendOtpHtml = (otp) => {
  const subject = `Password Reset OTP – ${COMPANY_NAME}`;
  const bodyHtml = `
    <h2 style="margin:0 0 12px 0; font-size:18px; color:#111827;">Password Reset Verification</h2>
    <p style="margin:0 0 14px 0;">Dear User,</p>
    <p style="margin:0 0 16px 0;">
      We received a request to reset the password for your <strong>${COMPANY_NAME}</strong> HRMS account. Please use the One-Time Password (OTP) below to proceed:
    </p>

    <div style="text-align:center; margin:22px 0;">
      <div style="display:inline-block; background-color:#eff6ff; border:2px dashed #2563eb; border-radius:8px; padding:14px 28px;">
        <span style="font-size:32px; font-weight:700; letter-spacing:6px; color:#1e3a8a;">${otp}</span>
      </div>
    </div>

    <p style="margin:0 0 10px 0;">
      This OTP is valid for <strong>15 minutes</strong>. For your security, please do not share this code with anyone.
    </p>
    <p style="margin:0 0 16px 0;">
      If you did not request a password reset, please ignore this email or contact
      <a href="mailto:${SUPPORT_EMAIL}" style="color:#2563eb; text-decoration:none;">${SUPPORT_EMAIL}</a> immediately.
    </p>

    <p style="margin:18px 0 0 0;">
      Regards,<br />
      <strong>IT &amp; HR Support Team</strong><br />
      ${COMPANY_NAME}
    </p>
  `;

  const html = wrapEmailLayout({
    title: subject,
    subtitle: 'Account Security',
    bodyHtml,
  });

  return { subject, html };
};

module.exports = sendOtpHtml;
