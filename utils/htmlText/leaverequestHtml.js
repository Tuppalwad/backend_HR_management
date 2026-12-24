const { COMPANY_NAME, wrapEmailLayout } = require('./emailLayout');

const acceptLeaveHtml = (employeeName, leaveType, startDate, endDate) => {
  const bodyHtml = `
    <h2 style="margin:0 0 12px 0; font-size:18px; color:#15803d;">Leave Request Approved</h2>
    <p style="margin:0 0 14px 0;">Dear <strong>${employeeName}</strong>,</p>
    <p style="margin:0 0 16px 0;">
      Your leave request has been <strong>approved</strong>. Details are below:
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f0fdf4; border:1px solid #bbf7d0; border-radius:8px; margin:16px 0;">
      <tr>
        <td style="padding:10px 16px; border-bottom:1px solid #bbf7d0; width:35%; font-weight:600; color:#166534;">Leave Type</td>
        <td style="padding:10px 16px; border-bottom:1px solid #bbf7d0; color:#14532d;">${leaveType}</td>
      </tr>
      <tr>
        <td style="padding:10px 16px; border-bottom:1px solid #bbf7d0; width:35%; font-weight:600; color:#166534;">From Date</td>
        <td style="padding:10px 16px; border-bottom:1px solid #bbf7d0; color:#14532d;">${startDate}</td>
      </tr>
      <tr>
        <td style="padding:10px 16px; width:35%; font-weight:600; color:#166534;">To Date</td>
        <td style="padding:10px 16px; color:#14532d;">${endDate}</td>
      </tr>
    </table>

    <p style="margin:18px 0 0 0;">
      Best regards,<br />
      <strong>HR Operations Team</strong><br />
      ${COMPANY_NAME}
    </p>
  `;

  return wrapEmailLayout({
    title: 'Leave Request Approved',
    subtitle: 'Leave Management',
    bodyHtml,
  });
};

const rejectLeaveHtml = (employeeName, leaveType, startDate, endDate, reason) => {
  const bodyHtml = `
    <h2 style="margin:0 0 12px 0; font-size:18px; color:#b91c1c;">Leave Request Rejected</h2>
    <p style="margin:0 0 14px 0;">Dear <strong>${employeeName}</strong>,</p>
    <p style="margin:0 0 16px 0;">
      Your leave request has been <strong>rejected</strong>. Please find the details below:
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#fef2f2; border:1px solid #fecaca; border-radius:8px; margin:16px 0;">
      <tr>
        <td style="padding:10px 16px; border-bottom:1px solid #fecaca; width:35%; font-weight:600; color:#991b1b;">Leave Type</td>
        <td style="padding:10px 16px; border-bottom:1px solid #fecaca; color:#7f1d1d;">${leaveType}</td>
      </tr>
      <tr>
        <td style="padding:10px 16px; border-bottom:1px solid #fecaca; width:35%; font-weight:600; color:#991b1b;">From Date</td>
        <td style="padding:10px 16px; border-bottom:1px solid #fecaca; color:#7f1d1d;">${startDate}</td>
      </tr>
      <tr>
        <td style="padding:10px 16px; border-bottom:1px solid #fecaca; width:35%; font-weight:600; color:#991b1b;">To Date</td>
        <td style="padding:10px 16px; border-bottom:1px solid #fecaca; color:#7f1d1d;">${endDate}</td>
      </tr>
      <tr>
        <td style="padding:10px 16px; width:35%; font-weight:600; color:#991b1b; vertical-align:top;">Reason</td>
        <td style="padding:10px 16px; color:#7f1d1d;">${reason || 'Not specified'}</td>
      </tr>
    </table>

    <p style="margin:18px 0 0 0;">
      Best regards,<br />
      <strong>HR Operations Team</strong><br />
      ${COMPANY_NAME}
    </p>
  `;

  return wrapEmailLayout({
    title: 'Leave Request Rejected',
    subtitle: 'Leave Management',
    bodyHtml,
  });
};

module.exports = { acceptLeaveHtml, rejectLeaveHtml };
