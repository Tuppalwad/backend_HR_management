const { COMPANY_NAME, wrapEmailLayout } = require('./emailLayout');

const allUsersEmailHTML = async (body) => {
  const bodyHtml = `
    <div style="margin:0 0 16px 0;">
      ${body}
    </div>
    <p style="margin:18px 0 0 0;">
      Best regards,<br />
      <strong>HR Operations Team</strong><br />
      ${COMPANY_NAME}
    </p>
  `;

  const html = wrapEmailLayout({
    title: `${COMPANY_NAME} – Announcement`,
    subtitle: 'Company Communication',
    bodyHtml,
  });

  return { html };
};

module.exports = allUsersEmailHTML;
