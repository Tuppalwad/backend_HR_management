const { COMPANY_NAME, SUPPORT_EMAIL, wrapEmailLayout } = require('./emailLayout');

const sendVerificationEmail = async (email) => {
  const HRMS_FRONTEND_URL = process.env.HRMS_FRONTEND_URL || 'http://localhost:3030/';
  const link = `${HRMS_FRONTEND_URL}verifyemail/${email}`;
  const subject = `Verify Your Email – ${COMPANY_NAME} HRMS`;

  const bodyHtml = `
    <h2 style="margin:0 0 12px 0; font-size:18px; color:#111827;">Verify Your Email Address</h2>
    <p style="margin:0 0 14px 0;">Dear User,</p>
    <p style="margin:0 0 16px 0;">
      Your administrator account on the <strong>${COMPANY_NAME}</strong> HRMS portal has been created. Please verify your email address to activate your account:
    </p>

    <div style="text-align:center; margin:24px 0;">
      <a href="${link}" style="display:inline-block; background-color:#2563eb; color:#ffffff; padding:12px 26px; text-decoration:none; border-radius:6px; font-size:15px; font-weight:600;">
        Verify Email Address
      </a>
    </div>

    <p style="margin:0 0 12px 0; font-size:12px; color:#6b7280; word-break:break-all;">
      If the button above does not work, copy and paste this link into your browser:<br />
      <a href="${link}" style="color:#2563eb;">${link}</a>
    </p>

    <p style="margin:0 0 12px 0;">
      If you did not sign up for this account, please disregard this email or contact
      <a href="mailto:${SUPPORT_EMAIL}" style="color:#2563eb; text-decoration:none;">${SUPPORT_EMAIL}</a>.
    </p>

    <p style="margin:18px 0 0 0;">
      Best regards,<br />
      <strong>HR Operations Team</strong><br />
      ${COMPANY_NAME}
    </p>
  `;

  const html = wrapEmailLayout({
    title: subject,
    subtitle: 'Email Verification',
    bodyHtml,
  });

  return { subject, html };
};

module.exports = sendVerificationEmail;
