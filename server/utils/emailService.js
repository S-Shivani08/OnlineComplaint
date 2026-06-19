const nodemailer = require('nodemailer');

// Set up the SMTP Mail Transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.mailtrap.io', // Development default
  port: process.env.EMAIL_PORT || 2525,
  auth: {
    user: process.env.EMAIL_USER || '',
    pass: process.env.EMAIL_PASS || ''
  }
});

/**
 * Base helper function to handle transporter dispatch and catch errors
 */
const sendMail = async ({ to, subject, html }) => {
  console.log(`[EmailService] Email sending is disabled (Development Mode).`);
  return true;
};

/**
 * 1. Dispatch welcome email on successful registration
 */
const sendRegistrationEmail = async (userEmail, userName) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff;">
      <h2 style="color: #0d6efd; margin-bottom: 20px;">Welcome to the Complaint Desk</h2>
      <p>Hello <strong>${userName}</strong>,</p>
      <p>Your account has been registered successfully. You can now log in to the portal to lodge, track, and manage your complaints.</p>
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="font-size: 11px; color: #64748b;">This is an automated system notification. Please do not reply directly to this mail.</p>
    </div>
  `
  return sendMail({
    to: userEmail,
    subject: 'Welcome to Online Complaint System - Account Created',
    html
  })
}

const sendPasswordResetEmail = async (userEmail, userName, resetUrl) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff;">
      <h2 style="color: #0d6efd; margin-bottom: 20px;">Password Reset Request</h2>
      <p>Hello <strong>${userName}</strong>,</p>
      <p>We received a request to reset your password. Click the button below to choose a new password.</p>
      <div style="margin: 24px 0; text-align: center;">
        <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; border-radius: 8px; background-color: #0d6efd; color: white; text-decoration: none; font-weight: bold;">Reset Password</a>
      </div>
      <p>If you did not request a password reset, you can safely ignore this message and no changes will be made.</p>
      <p style="font-size: 11px; color: #64748b;">This link is valid for one hour.</p>
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="font-size: 11px; color: #64748b;">This is an automated system notification. Please do not reply directly to this mail.</p>
    </div>
  `
  return sendMail({
    to: userEmail,
    subject: 'Password Reset Instructions',
    html
  })
}

/**
 * 2. Dispatch email when a user submits a complaint
 */
const sendComplaintSubmittedEmail = async (userEmail, userName, complaintId, title) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff;">
      <h2 style="color: #0d6efd; margin-bottom: 20px;">Complaint Lodged Successfully</h2>
      <p>Hello <strong>${userName}</strong>,</p>
      <p>Your complaint has been successfully recorded and is queued for department validation.</p>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0; background-color: #f8fafc;">
        <tr>
          <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold; width: 35%;">Complaint ID:</td>
          <td style="padding: 10px; border: 1px solid #e2e8f0; font-family: monospace; font-weight: bold; color: #0f172a;">${complaintId}</td>
        </tr>
        <tr>
          <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold;">Title:</td>
          <td style="padding: 10px; border: 1px solid #e2e8f0; color: #334155;">${title}</td>
        </tr>
        <tr>
          <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold;">Status:</td>
          <td style="padding: 10px; border: 1px solid #e2e8f0; color: #d97706; font-weight: bold;">PENDING</td>
        </tr>
      </table>
      <p>Log in to your user dashboard to view live updates on this complaint.</p>
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="font-size: 11px; color: #64748b;">This is an automated system notification. Please do not reply directly to this mail.</p>
    </div>
  `;
  return sendMail({
    to: userEmail,
    subject: `Complaint Submitted - Ref: ${complaintId}`,
    html
  });
};

/**
 * 3. Dispatch notification to an officer on case assignment
 */
const sendOfficerAssignedEmail = async (officerEmail, officerName, complaintId, title) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff;">
      <h2 style="color: #0d6efd; margin-bottom: 20px;">New Case Assignment</h2>
      <p>Hello Officer <strong>${officerName}</strong>,</p>
      <p>A new citizen complaint has been assigned to you. Please check your dashboard for details and resolution guidelines.</p>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0; background-color: #f8fafc;">
        <tr>
          <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold; width: 35%;">Complaint ID:</td>
          <td style="padding: 10px; border: 1px solid #e2e8f0; font-family: monospace; font-weight: bold; color: #0f172a;">${complaintId}</td>
        </tr>
        <tr>
          <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold;">Title:</td>
          <td style="padding: 10px; border: 1px solid #e2e8f0; color: #334155;">${title}</td>
        </tr>
      </table>
      <p>Ensure that resolution timelines are maintained as per service guidelines.</p>
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="font-size: 11px; color: #64748b;">This is an automated system notification. Please do not reply directly to this mail.</p>
    </div>
  `;
  return sendMail({
    to: officerEmail,
    subject: `New Case Assigned - Ref: ${complaintId}`,
    html
  });
};

/**
 * 4. Dispatch notification to the complainant on status updates
 */
const sendStatusUpdatedEmail = async (userEmail, userName, complaintId, status, message) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff;">
      <h2 style="color: #0d6efd; margin-bottom: 20px;">Complaint Update</h2>
      <p>Hello <strong>${userName}</strong>,</p>
      <p>The operational status of your complaint has been updated.</p>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0; background-color: #f8fafc;">
        <tr>
          <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold; width: 35%;">Complaint ID:</td>
          <td style="padding: 10px; border: 1px solid #e2e8f0; font-family: monospace; font-weight: bold; color: #0f172a;">${complaintId}</td>
        </tr>
        <tr>
          <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold;">New Status:</td>
          <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold; color: #2563eb;">${status.replace(/_/g, ' ')}</td>
        </tr>
        <tr>
          <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold;">Update logs:</td>
          <td style="padding: 10px; border: 1px solid #e2e8f0; color: #475569; font-style: italic;">"${message}"</td>
        </tr>
      </table>
      <p>Log in to check full history details on your personal panel.</p>
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="font-size: 11px; color: #64748b;">This is an automated system notification. Please do not reply directly to this mail.</p>
    </div>
  `;
  return sendMail({
    to: userEmail,
    subject: `Complaint Status Updated - ID: ${complaintId}`,
    html
  });
};

/**
 * 5. Dispatch notification to the complainant when the complaint is marked RESOLVED
 */
const sendComplaintResolvedEmail = async (userEmail, userName, complaintId, resolutionNotes) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff;">
      <h2 style="color: #16a34a; margin-bottom: 20px;">Complaint Resolved</h2>
      <p>Hello <strong>${userName}</strong>,</p>
      <p>The assigned officer has resolved your complaint.</p>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0; background-color: #f8fafc;">
        <tr>
          <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold; width: 35%;">Complaint ID:</td>
          <td style="padding: 10px; border: 1px solid #e2e8f0; font-family: monospace; font-weight: bold; color: #0f172a;">${complaintId}</td>
        </tr>
        <tr>
          <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold;">Resolution details:</td>
          <td style="padding: 10px; border: 1px solid #e2e8f0; color: #1e293b;">${resolutionNotes || 'The issue has been inspected and corrected.'}</td>
        </tr>
      </table>
      <p>If you are satisfied with the resolution, please log in and close the complaint. You can also provide feedback for our officers.</p>
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="font-size: 11px; color: #64748b;">This is an automated system notification. Please do not reply directly to this mail.</p>
    </div>
  `;
  return sendMail({
    to: userEmail,
    subject: `Complaint Resolved - Ref: ${complaintId}`,
    html
  });
};

module.exports = {
  sendRegistrationEmail,
  sendPasswordResetEmail,
  sendComplaintSubmittedEmail,
  sendOfficerAssignedEmail,
  sendStatusUpdatedEmail,
  sendComplaintResolvedEmail
};
