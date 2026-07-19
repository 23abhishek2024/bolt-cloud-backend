import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

const sendEmail = async (to, subject, text) => {
  try {
    const { error } = await resend.emails.send({
      from: "Bolt Cloud Alerts <onboarding@resend.dev>",
      to,
      subject,
      text,
    });

    if (error) {
      console.error("Failed to send email:", error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error("Failed to send email:", err.message);
    return false;
  }
};

export default sendEmail;