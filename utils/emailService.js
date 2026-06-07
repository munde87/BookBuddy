const nodemailer = require('nodemailer');
const dotenv = require('dotenv');
dotenv.config();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendEmail = async (options) => {
  try {
    const mailOptions = {
      from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
      to:      options.to,
      subject: options.subject,
      html:    options.html
    };
    await transporter.sendMail(mailOptions);
    console.log(`📧 Email sent to ${options.to}`);
  } catch (error) {
    console.error('❌ Email error:', error.message);
  }
};

const welcomeEmail = (userEmail, userName) => ({
  to: userEmail,
  subject: '📚 Welcome to BookBuddy!',
  html: `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;background:#f9f9f9;">
      <div style="background:#6C63FF;padding:30px;border-radius:12px;text-align:center;">
        <h1 style="color:white;margin:0;">📚 BookBuddy</h1>
      </div>
      <div style="background:white;padding:30px;border-radius:12px;margin-top:20px;">
        <h2>Welcome, ${userName}! 🎉</h2>
        <p>Tumhara BookBuddy account ban gaya hai!</p>
        <p>Ab tum apni college ki books <strong>rent, sell aur exchange</strong> kar sakte ho.</p>
        <a href="${process.env.APP_URL}" style="background:#6C63FF;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block;margin-top:16px;">App Kholo</a>
      </div>
    </div>`
});

const rentalConfirmationEmail = (userEmail, userName, bookTitle, ownerName, rentPrice, duration, startDate, endDate) => ({
  to: userEmail,
  subject: `📅 Rental Confirmed: ${bookTitle}`,
  html: `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
      <div style="background:#6C63FF;padding:30px;border-radius:12px;text-align:center;">
        <h1 style="color:white;margin:0;">📚 BookBuddy</h1>
      </div>
      <div style="background:white;padding:30px;border-radius:12px;margin-top:20px;">
        <h2>Rental Confirmed! ✅</h2>
        <p>Hi ${userName},</p>
        <table style="width:100%;border-collapse:collapse;">
          <tr><td style="padding:8px;border-bottom:1px solid #eee;"><strong>Book</strong></td><td style="padding:8px;border-bottom:1px solid #eee;">${bookTitle}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #eee;"><strong>Owner</strong></td><td style="padding:8px;border-bottom:1px solid #eee;">${ownerName}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #eee;"><strong>Rent</strong></td><td style="padding:8px;border-bottom:1px solid #eee;">₹${rentPrice}/week × ${duration} weeks</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #eee;"><strong>Start</strong></td><td style="padding:8px;border-bottom:1px solid #eee;">${new Date(startDate).toLocaleDateString('en-IN')}</td></tr>
          <tr><td style="padding:8px;"><strong>Return By</strong></td><td style="padding:8px;">${new Date(endDate).toLocaleDateString('en-IN')}</td></tr>
        </table>
      </div>
    </div>`
});

const returnReminderEmail = (userEmail, userName, bookTitle, dueDate) => ({
  to: userEmail,
  subject: `⏰ Return Reminder: ${bookTitle}`,
  html: `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
      <div style="background:#FF6B6B;padding:30px;border-radius:12px;text-align:center;">
        <h1 style="color:white;margin:0;">⏰ Return Reminder</h1>
      </div>
      <div style="background:white;padding:30px;border-radius:12px;margin-top:20px;">
        <h2>Hi ${userName},</h2>
        <p>Tumhari book <strong>${bookTitle}</strong> ka return date aa raha hai!</p>
        <p style="font-size:20px;color:#FF6B6B;font-weight:bold;">Due Date: ${new Date(dueDate).toLocaleDateString('en-IN')}</p>
        <p>Please time pe return karo warna late fee lagegi.</p>
      </div>
    </div>`
});

const dueDateEmail = (userEmail, userName, bookTitle, dueDate) => ({
  to: userEmail,
  subject: `🚨 Due Today: ${bookTitle}`,
  html: `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
      <div style="background:#FF4444;padding:30px;border-radius:12px;text-align:center;">
        <h1 style="color:white;margin:0;">🚨 Due Today!</h1>
      </div>
      <div style="background:white;padding:30px;border-radius:12px;margin-top:20px;">
        <h2>Hi ${userName},</h2>
        <p><strong>${bookTitle}</strong> aaj return karni hai!</p>
        <p>Aaj return nahi kiya to late fee start ho jayegi.</p>
      </div>
    </div>`
});

const lateFeeEmail = (userEmail, userName, bookTitle, lateFee, daysLate) => ({
  to: userEmail,
  subject: `💸 Late Fee Alert: ${bookTitle}`,
  html: `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
      <div style="background:#FF8C00;padding:30px;border-radius:12px;text-align:center;">
        <h1 style="color:white;margin:0;">💸 Late Fee</h1>
      </div>
      <div style="background:white;padding:30px;border-radius:12px;margin-top:20px;">
        <h2>Hi ${userName},</h2>
        <p><strong>${bookTitle}</strong> ${daysLate} din late hai.</p>
        <p style="font-size:20px;color:#FF8C00;font-weight:bold;">Late Fee: ₹${lateFee}</p>
        <p>Jaldi return karo aur late fee clear karo.</p>
      </div>
    </div>`
});

const exchangeProposalEmail = (userEmail, userName, proposerName, booksOffered) => ({
  to: userEmail,
  subject: `🔄 Exchange Proposal from ${proposerName}`,
  html: `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
      <div style="background:#4CAF50;padding:30px;border-radius:12px;text-align:center;">
        <h1 style="color:white;margin:0;">🔄 Exchange Proposal</h1>
      </div>
      <div style="background:white;padding:30px;border-radius:12px;margin-top:20px;">
        <h2>Hi ${userName},</h2>
        <p><strong>${proposerName}</strong> ne tumhe exchange propose kiya hai!</p>
        <p>Offered books: <strong>${booksOffered}</strong></p>
        <p>App mein jaake accept ya reject karo.</p>
      </div>
    </div>`
});

const saleConfirmationEmail = (userEmail, userName, bookTitle, salePrice, buyerName) => ({
  to: userEmail,
  subject: `💰 Sale Confirmed: ${bookTitle}`,
  html: `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
      <div style="background:#2196F3;padding:30px;border-radius:12px;text-align:center;">
        <h1 style="color:white;margin:0;">💰 Sale Confirmed</h1>
      </div>
      <div style="background:white;padding:30px;border-radius:12px;margin-top:20px;">
        <h2>Hi ${userName},</h2>
        <p>Tumhari book <strong>${bookTitle}</strong> bik gayi!</p>
        <p style="font-size:20px;color:#2196F3;font-weight:bold;">Amount: ₹${salePrice}</p>
        <p>Buyer: <strong>${buyerName}</strong></p>
      </div>
    </div>`
});

module.exports = {
  sendEmail,
  welcomeEmail,
  rentalConfirmationEmail,
  returnReminderEmail,
  dueDateEmail,
  lateFeeEmail,
  exchangeProposalEmail,
  saleConfirmationEmail
};