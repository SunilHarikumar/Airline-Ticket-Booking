const express = require("express");
const fs = require("fs");
const cors = require("cors");
const nodemailer = require("nodemailer");
const twilio = require("twilio");

const app = express();
app.use(express.json());
app.use(cors());

const OTP_FILE = "otp.json"; // JSON file to store OTPs

// Function to generate a 6-digit OTP
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// Load OTPs from file
const loadOTPs = () => {
    if (!fs.existsSync(OTP_FILE)) return {};
    return JSON.parse(fs.readFileSync(OTP_FILE, "utf8"));
};

// Save OTPs to file
const saveOTPs = (otps) => {
    fs.writeFileSync(OTP_FILE, JSON.stringify(otps, null, 2));
};

// Nodemailer configuration (Use your SMTP details)
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: "sh1870@srmist.edu.in", // Replace with your email
        pass: "Srm@2003", // Replace with your email password
    },
});

// Twilio configuration (Replace with your Twilio credentials)
const twilioClient = twilio("ACa305d3fc80e764919824270db71cf94", "e79fabe72568b6c2db84093288575f27"); // Replace with your Twilio SID and Auth Token

// **API to request OTP**
app.post("/request-otp", (req, res) => {
    const { email, phone } = req.body;
    if (!email && !phone) return res.status(400).json({ error: "Email or phone required" });

    const otp = generateOTP();
    let otps = loadOTPs();
    otps[email || phone] = otp;
    saveOTPs(otps);

    if (email) {
        // Send OTP via Email
        transporter.sendMail({
            from: "your-email@gmail.com", // Replace with your email
            to: email,
            subject: "Your OTP Code",
            text: `Your OTP is: ${otp}`,
        });
    }

    if (phone) {
        // Send OTP via SMStwilioClient
        twilioClient.messages.create({
            body: `Your OTP is: ${otp}`,
            from: "+1 276 788 4307", // Replace with your Twilio phone number
            to: phone,
        });
    }

    res.json({ message: "OTP sent successfully!" });
});

// **API to verify OTP**
app.post("/verify-otp", (req, res) => {
    const { email, phone, otp } = req.body;
    const otps = loadOTPs();

    if (otps[email || phone] === otp) {
        delete otps[email || phone]; // Remove OTP after successful verification
        saveOTPs(otps);
        res.json({ success: true, message: "OTP verified. Proceed with password reset." });
    } else {
        res.status(400).json({ error: "Invalid OTP" });
    }
});

app.listen(5000, () => console.log("Server running on port 5000"));
