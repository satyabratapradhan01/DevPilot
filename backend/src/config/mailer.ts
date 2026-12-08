import nodemailer from "nodemailer";

export const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL,
    pass: process.env.EMAIL_PASS,
  },
});

/** Logs whether Gmail SMTP accepts the credentials (sends nothing). */
export async function verifyMailer(): Promise<void> {
  if (!process.env.EMAIL || !process.env.EMAIL_PASS) {
    console.error("✖ EMAIL / EMAIL_PASS missing in backend/.env. OTP emails cannot be sent.");
    return;
  }
  try {
    await transporter.verify();
    console.log("✔ Gmail SMTP ready");
  } catch (err: any) {
    console.error(
      `✖ Gmail SMTP rejected the login: ${err?.message ?? err}\n` +
        "  EMAIL_PASS must be a 16-character Google App Password, not your Gmail password.",
    );
  }
}
