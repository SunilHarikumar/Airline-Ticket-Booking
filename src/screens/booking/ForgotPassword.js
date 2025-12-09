import React, { useState } from 'react';
import styled from 'styled-components/macro';
import { FaEnvelope, FaLock } from 'react-icons/fa';
import { useHistory, Link } from 'react-router-dom';



const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [usePhone, setUsePhone] = useState(false);
    const [otpSent, setOtpSent] = useState(false);
    const [otp, setOtp] = useState(''); // Stores generated OTP
    const [userEnteredOtp, setUserEnteredOtp] = useState('');
    const history = useHistory(); // Add this line


    const handleSendOTP = () => {
        if (!email && !phone) return;

        const generatedOTP = Math.floor(100000 + Math.random() * 900000); // Generates a 6-digit OTP
        setOtp(generatedOTP.toString()); // Store OTP in state
        console.log(`Generated OTP: ${generatedOTP}`);

        if (usePhone) {
            alert(`OTP ${generatedOTP} sent to phone: ${phone}`);
        } else {
            alert(`OTP ${generatedOTP} sent to email: ${email}`);
        }

        setOtpSent(true);
    };


    const handleVerifyOTP = () => {
        if (otp === userEnteredOtp) {
            alert(`OTP verified successfully!`);
            history.push('/booking/seatbook');
            // href="/booking/seatbook"
        } else {
            alert('Invalid OTP, please try again.');
        }
    };

    return (
        <ForgotPasswordWrapper>
            <h2>Forgot Password</h2>
            <div className="input-group">
                <FaEnvelope className="icon" />
                <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={usePhone}
                />
            </div>

            <div className="input-group">
                <FaLock className="icon" />
                <input
                    type="tel"
                    placeholder="Enter your phone number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={!usePhone}
                />
            </div>

            <div className="toggle-container">
                <input
                    type="checkbox"
                    checked={usePhone}
                    onChange={() => {
                        setUsePhone(!usePhone);
                        if (!usePhone) setPhone('');
                    }}
                />
                <label className="toggle-label">Use phone number instead of email</label>
            </div>


            <button onClick={handleSendOTP} disabled={!email && !phone} className="submit-btn">Send OTP</button>

            {otpSent && (
                <>
                    <div className="input-group">
                        <input
                            type="text"
                            placeholder="Enter OTP"
                            value={userEnteredOtp}
                            onChange={(e) => setUserEnteredOtp(e.target.value)} // Store user input
                        />
                    </div>
                    <button onClick={handleVerifyOTP} disabled={!userEnteredOtp} className="verify-btn">
                        Verify OTP
                    </button>
                </>
            )}

        </ForgotPasswordWrapper>
    );
};

const ForgotPasswordWrapper = styled.div`
    background: #1e1e2d;
    color: #fff;
    padding: 30px;
    max-width: 400px;
    margin: auto;
    border-radius: 12px;
    text-align: center;
    box-shadow: 0px 4px 15px rgba(0, 0, 0, 0.5);

    h2 {
        font-size: 24px;
        margin-bottom: 20px;
    }

    .input-group {
        position: relative;
        display: flex;
        align-items: center;
        margin-bottom: 15px;
    }

    .icon {
        position: absolute;
        left: 10px;
        color: #ccc;
    }

    input {
        width: 100%;
        padding: 12px 40px;
        background: #2a2a3a;
        border: none;
        color: #fff;
        border-radius: 8px;
        font-size: 16px;
        outline: none;
    }

    .toggle-label {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        margin: 15px 0;
        font-size: 14px;
         gap: 5px;
    }

    .submit-btn, .verify-btn {
        width: 100%;
        padding: 12px;
        background: #6C90EE;
        border: none;
        color: white;
        font-weight: bold;
        font-size: 16px;
        border-radius: 8px;
        cursor: pointer;
        margin-top: 10px;
    }

    .submit-btn:disabled, .verify-btn:disabled {
        background: #777;
        cursor: not-allowed;
    }

    @media (max-width: 480px) {
        padding: 20px;
    }
        .toggle-container {
    display: flex;
    align-items: center; /* Aligns checkbox and text vertically */
    gap: 8px; /* Adjust spacing between checkbox and text */
    justify-content: flex-start; /* Aligns them to the left */
    margin: 15px 0;
}

.toggle-container input {
    width: 16px;
    height: 16px;
}

`;

export default ForgotPassword;
