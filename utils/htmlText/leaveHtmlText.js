const { COMPANY_NAME, wrapEmailLayout } = require('./emailLayout');

const leaveHtmlText = (name, type, reason, id, empId) => {
  const HRMS_FRONTEND_URL = process.env.HRMS_FRONTEND_URL || 'http://localhost:3030/';
  const approveUrl = `${HRMS_FRONTEND_URL}leavestatus/${id}?empid=${empId}&status=Approved`;
  const rejectUrl = `${HRMS_FRONTEND_URL}leavestatus/${id}?empid=${empId}&status=Rejected`;

  const bodyHtml = `
    <h2 style="margin:0 0 12px 0; font-size:18px; color:#111827;">New Leave Request Submitted</h2>
    <p style="margin:0 0 14px 0;">Hello HR / Manager,</p>
    <p style="margin:0 0 16px 0;">
      <strong>${name}</strong> has submitted a new leave request for your review.
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; margin:16px 0;">
      <tr>
        <td style="padding:10px 16px; border-bottom:1px solid #e2e8f0; width:35%; font-weight:600; color:#475569;">Employee</td>
        <td style="padding:10px 16px; border-bottom:1px solid #e2e8f0; color:#111827;">${name}</td>
      </tr>
      <tr>
        <td style="padding:10px 16px; border-bottom:1px solid #e2e8f0; width:35%; font-weight:600; color:#475569;">Leave Type</td>
        <td style="padding:10px 16px; border-bottom:1px solid #e2e8f0; color:#111827;">${type}</td>
      </tr>
      <tr>
        <td style="padding:10px 16px; width:35%; font-weight:600; color:#475569; vertical-align:top;">Reason</td>
        <td style="padding:10px 16px; color:#111827;">${reason || '-'}</td>
      </tr>
    </table>

    <p style="margin:16px 0;">Please review and take action using the buttons below:</p>

    <div style="text-align:center; margin:22px 0;">
      <a href="${approveUrl}" style="display:inline-block; background-color:#16a34a; color:#ffffff; padding:11px 24px; text-decoration:none; border-radius:6px; font-size:14px; font-weight:600; margin-right:12px;">
        Approve Leave
      </a>
      <a href="${rejectUrl}" style="display:inline-block; background-color:#dc2626; color:#ffffff; padding:11px 24px; text-decoration:none; border-radius:6px; font-size:14px; font-weight:600;">
        Reject Leave
      </a>
    </div>

    <p style="margin:18px 0 0 0;">
      Regards,<br />
      <strong>HRMS Leave Management</strong><br />
      ${COMPANY_NAME}
    </p>
  `;

  return wrapEmailLayout({
    title: 'New Leave Request',
    subtitle: 'Leave Management',
    bodyHtml,
  });
};

module.exports = leaveHtmlText;
