const nodemailer = require('nodemailer');

/**
 * Send an email notification
 * @param {string|string[]} to - Recipient email address(es)
 * @param {string} subject - Email subject
 * @param {string} text - Email body text
 * @param {string} [html] - Optional HTML version of the email
 * @returns {Promise<boolean>} - Success status
 */
const sendEmail = async (to, subject, text, html) => {
  try {
    // Create a transporter
    const transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Send mail with defined transport object
    const info = await transporter.sendMail({
      from: `"QuickDesk Support" <${process.env.EMAIL_USER}>`,
      to: Array.isArray(to) ? to.join(',') : to,
      subject,
      text,
      html: html || text.replace(/\n/g, '<br>'),
    });

    console.log(`Email sent: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
};

/**
 * Send a ticket creation notification
 * @param {Object} ticket - The ticket object
 * @param {Object} user - The user who created the ticket
 * @param {string[]} recipients - List of email recipients
 */
const sendTicketCreationNotification = async (ticket, user, recipients) => {
  const subject = `New Ticket: ${ticket.subject}`;
  const text = `A new ticket has been created:\n\nSubject: ${ticket.subject}\nDescription: ${ticket.description}\nCategory: ${ticket.category.name}\nCreated By: ${user.name}\n\nPlease login to the system to respond.`;
  
  await sendEmail(recipients, subject, text);
};

/**
 * Send a ticket status update notification
 * @param {Object} ticket - The ticket object
 * @param {string} newStatus - The new status
 * @param {string} userEmail - The email of the ticket creator
 */
const sendStatusUpdateNotification = async (ticket, newStatus, userEmail) => {
  const subject = `Ticket Status Updated: ${ticket.subject}`;
  const text = `Your ticket status has been updated to: ${newStatus}\n\nTicket: ${ticket.subject}\n\nPlease login to the system for more details.`;
  
  await sendEmail(userEmail, subject, text);
};

/**
 * Send a comment notification
 * @param {Object} ticket - The ticket object
 * @param {string} comment - The comment text
 * @param {string} commenterRole - The role of the commenter
 * @param {string[]} recipients - List of email recipients
 */
const sendCommentNotification = async (ticket, comment, commenterRole, recipients) => {
  const isSupport = ['admin', 'support'].includes(commenterRole);
  
  const subject = `New Reply on ${isSupport ? 'Your' : ''} Ticket: ${ticket.subject}`;
  const text = `${isSupport ? 'A support agent' : 'The user'} has replied to ${isSupport ? 'your' : 'a'} ticket:\n\nTicket: ${ticket.subject}\n\nReply: ${comment}\n\nPlease login to the system to view the full conversation.`;
  
  await sendEmail(recipients, subject, text);
};

module.exports = {
  sendEmail,
  sendTicketCreationNotification,
  sendStatusUpdateNotification,
  sendCommentNotification,
};