const COMPANY_NAME = 'MindNerves Technology Services Pvt. Ltd.';
const COMPANY_LOCATION = 'Pune, Maharashtra, India';
const SUPPORT_EMAIL = 'hrops@mindnerves.com';

const wrapEmailLayout = ({ title, subtitle = 'Human Resource Management System', bodyHtml }) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
</head>
<body style="margin:0; padding:0; background-color:#f4f6f9; font-family: 'Segoe UI', Arial, Helvetica, sans-serif; color:#1f2937;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f4f6f9; padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px; width:100%; background-color:#ffffff; border-radius:10px; overflow:hidden; border:1px solid #e5e7eb; box-shadow:0 2px 8px rgba(0,0,0,0.04);">
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%); background-color:#1e3a8a; padding:24px 28px; text-align:left;">
              <p style="margin:0; font-size:12px; letter-spacing:1px; text-transform:uppercase; color:#bfdbfe; font-weight:600;">
                ${subtitle}
              </p>
              <h1 style="margin:6px 0 0 0; font-size:20px; line-height:1.3; color:#ffffff; font-weight:700;">
                ${COMPANY_NAME}
              </h1>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:28px; font-size:14px; line-height:1.65; color:#374151;">
              ${bodyHtml}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#f9fafb; border-top:1px solid #e5e7eb; padding:18px 28px; font-size:12px; line-height:1.5; color:#6b7280;">
              <p style="margin:0 0 4px 0; font-weight:600; color:#374151;">${COMPANY_NAME}</p>
              <p style="margin:0 0 4px 0;">${COMPANY_LOCATION}</p>
              <p style="margin:0;">
                Need help? Contact HR &amp; Support at
                <a href="mailto:${SUPPORT_EMAIL}" style="color:#2563eb; text-decoration:none; font-weight:600;">${SUPPORT_EMAIL}</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

module.exports = {
  COMPANY_NAME,
  COMPANY_LOCATION,
  SUPPORT_EMAIL,
  wrapEmailLayout,
};
