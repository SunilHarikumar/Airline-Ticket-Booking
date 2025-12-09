import React, { useState } from "react";
import axios from "axios";

const OTPVerification = () => {
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [otp, setOtp] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [message, setMessage] = useState("");

    const sendOTP = async () => {
        try {
            const response = await axios.post("http://localhost:5000/request-otp", { email, phone });
            setOtpSent(true);
            setMessage(response.data.message);
        } catch (error) {
            setMessage(error.response?.data?.error || "Error sending OTP");
        }
    };

    const verifyOTP = async () => {
        try {
            const response = await axios.post("http://localhost:5000/verify-otp", { email, phone, otp });
            setMessage(response.data.message);
        } catch (error) {
            setMessage(error.response?.data?.error || "Invalid OTP");
        }
    };

    return (
        <div>
            <h2>OTP Verification</h2>
            <input
                type="email"
                placeholder="Enter Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={otpSent}
            />
            <input
                type="text"
                placeholder="Enter Phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={otpSent}
            />
            <button onClick={sendOTP} disabled={otpSent}>
                Send OTP
            </button>

            {otpSent && (
                <>
                    <input
                        type="text"
                        placeholder="Enter OTP"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                    />
                    <button onClick={verifyOTP}>Verify OTP</button>
                </>
            )}

            {message && <p>{message}</p>}
        </div>
    );
};

export default OTPVerification;
