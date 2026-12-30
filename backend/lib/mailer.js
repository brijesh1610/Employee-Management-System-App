
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_APP_PASSWORD,
  },
});

export async function sendOtpEmail(otp) {
  const mailOptions = {
    from: `"EMS Support" <${process.env.SMTP_EMAIL}>`,
    to: process.env.SMTP_EMAIL,
    subject: "EMS - Password Reset OTP",
    html: `
      <div style="font-family: Arial, sans-serif;">
        <h2>EMS Password Reset</h2>
        <p>Your password reset verification code is:</p>
        <h1 style="letter-spacing: 6px;">${otp}</h1>
        <p>This OTP is valid for 5 minutes.</p>
        <p>Do not share this OTP with anyone.</p>
      </div>
    `,
  };

  return await transporter.sendMail(mailOptions);
}
