import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

export async function sendMail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
    throw new Error("GMAIL_USER or GMAIL_APP_PASSWORD is not set");
  }

  const info = await transporter.sendMail({
    from: `"JobSpring" <${process.env.GMAIL_USER}>`,
    to,
    subject,
    html,
  });

  console.log("[sendMail] sent:", info.messageId, "accepted:", info.accepted);
  return info;
}