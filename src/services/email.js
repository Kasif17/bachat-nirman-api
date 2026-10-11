import nodemailer from "nodemailer";
import { env } from "../config/env.js";

// Creating the transporter does not connect. Keep this export available for
// future SMTP use, but do not invoke it from the active OTP flow.
export const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_SECURE,
  auth: { user: env.SMTP_USER, pass: env.SMTP_PASS }
});

function otpEmailContent(otp) {
  return {
    subject: "Bachat Nirman - Email Verification OTP",
    text: `Your Bachat Nirman verification OTP is ${otp}. It expires in ${env.OTP_EXPIRES_MINUTES} minutes. Do not share this OTP.`,
    html: `<p>Your Bachat Nirman verification OTP is <strong>${otp}</strong>.</p>
           <p>It expires in ${env.OTP_EXPIRES_MINUTES} minutes. Do not share this OTP.</p>`
  };
}

// Retained for explicit future use only. The OTP service calls sendEmailOtp,
// which uses Brevo and never invokes this SMTP function.
export async function sendEmailOtpViaSmtp(email, otp) {
  const content = otpEmailContent(otp);
  await transporter.sendMail({
    from: env.MAIL_FROM,
    to: email,
    ...content
  });
}

export async function sendEmailOtp(email, otp) {
  const content = otpEmailContent(otp);
  let response;
  try {
    response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "accept": "application/json",
        "content-type": "application/json",
        "api-key": env.BREVO_API_KEY
      },
      body: JSON.stringify({
        sender: { email: env.BREVO_SENDER_EMAIL, name: env.BREVO_SENDER_NAME },
        to: [{ email }],
        subject: content.subject,
        textContent: content.text,
        htmlContent: content.html
      })
    });
  } catch {
    const error = new Error("Email provider request failed");
    error.statusCode = 502;
    throw error;
  }

  if (!response.ok) {
    const error = new Error("Email provider rejected the request");
    error.statusCode = 502;
    throw error;
  }

  // Brevo accepts the request with a JSON object containing a messageId.
  let result;
  try {
    result = await response.json();
  } catch {
    result = null;
  }
  if (!result || typeof result.messageId !== "string" || !result.messageId) {
    const error = new Error("Email provider returned an invalid response");
    error.statusCode = 502;
    throw error;
  }
}
