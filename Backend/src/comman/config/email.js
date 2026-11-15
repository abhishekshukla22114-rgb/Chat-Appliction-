import { compilePointerDereference } from "json-ptr";
import nodeemailer from "nodemailer"

const transporter = nodeemailer.createTransport({
    host: "smtp.example.com",
    port: 587,
    secure: false,
    auth:{
        user:process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

try{
    const info =await transporter.sendMail({
        from: process.env.SMTP_USER,
        to: process.env.RECIPIENT_EMAIL,
        subject: "Test Email",
        text: "This is a test email.",
        html: "<p>This is a test email.</p>",
    });
    console.log("Email sent successfully!");
} catch (error) {
    console.error("Error sending email:", error);
}