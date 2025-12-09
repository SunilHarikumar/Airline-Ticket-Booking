
import React, { useContext, useEffect, lazy, Suspense, Fragment, useState } from 'react';
import styled from 'styled-components/macro';
import Sheet, { SheetHeader, SheetTitle, SheetForm, SheetFormInputs } from 'components/Sheet';
import { AppContext, AppTransitionContext } from 'app';
import { isVisible } from 'utils/transition';
import FlightSummary from 'components/FlightSummary';
import { useHistory } from 'react-router-dom';
import { ReactComponent as QRCode } from 'assets/qr-code.svg';
import { ReactComponent as IconBag } from 'assets/icon-bag.svg';
import { ReactComponent as PlaneType } from 'assets/plane-type.svg';
import { ReactComponent as IconCheck } from 'assets/icon-check.svg';
import { rgba } from 'utils/color';
import Button from 'components/Button';
import UserListItem from 'components/UserListItem';
import { shareUsers } from 'data/user';
import { useScrollRestore } from 'hooks';

import { formatMoney } from 'utils/currency';
import particles from 'data/particles';





export default function BookingPayment(props) {

  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [expires, setExpires] = useState('');
  const [ccv, setCcv] = useState('');
  const [error, setError] = useState('');
  const [cardNumberError, setCardNumberError] = useState('');
  const [cardHolderError, setCardHolderError] = useState('');
  const [expiresError, setExpiresError] = useState('');
  const [ccvError, setCcvHolderError] = useState('');



  const validateCardNum = (cardNumber) => {
    const reg = /^[0-9]{16}$/;  // Only allows exactly 16 digits
    return reg.test(cardNumber.replace(/\s|-/g, "")); // Removes spaces & dashes before testing
  };

  const validateCardHolderName = (cardHolder) => {
    const reg = /^[A-Za-z\s]{2,}$/;  // Allows only letters and spaces, min 2 characters
    return reg.test(cardHolder.trim());
  };
  const validateExpiryDate = (expires) => {
    const reg = /^(0[1-9]|1[0-2])\/\d{2}$/;  // Matches MM/YY format
    if (!reg.test(expires)) return false;

    const [month, year] = expires.split('/').map(Number);
    const currentYear = new Date().getFullYear() % 100; // Get last 2 digits of current year
    const currentMonth = new Date().getMonth() + 1; // Months are 0-indexed

    // Ensure the expiration date is in the future
    return year > currentYear || (year === currentYear && month >= currentMonth);
  };
  const validateCVV = (ccv) => {
    const reg = /^[0-9]{3,4}$/;  // Allows 3 or 4 digits only
    return reg.test(ccv);
  };


  const handleConfirmpay = (a) => {
    a.preventDefault();
    let isOK = true;


    if (!validateCardNum(cardNumber)) {
      setCardNumberError('Please enter valid cardNumber.');
      isOK = false;
    } else {
      setCardNumberError('');
    }
    if (!validateCardHolderName(cardHolder)) {
      setCardHolderError('Please enter cardHolder Name .');
      isOK = false;
    } else {
      setCardHolderError('');
    }
    if (!validateExpiryDate(expires)) {
      setExpiresError('Please enter Expires.');
      isOK = false;
    } else {
      setExpiresError('');
    }
    if (!validateCVV(ccv)) {
      setCcvHolderError('Please enter valid CVV.');
      isOK = false;
    } else {
      setCcvHolderError('');
    }
    if (isOK) {
      // Proceed with form submission
      window.location.href = '/Booking/BoardingPass';
    }
  };
  const handleExpireChange = (e) => {
    let value = e.target.value;

    // Remove non-numeric characters
    value = value.replace(/\D/g, '');

    // Format the value to MM/YY
    if (value.length >= 3) {
      value = `${value.substring(0, 2)}/${value.substring(2, 4)}`;
    }

    // Limit the length to 5 characters (MM/YY)
    if (value.length > 5) {
      value = value.substring(0, 5);
    }

    setExpires(value);
  };
  const handleCardNumberChange = (e) => {
    let value = e.target.value;

    // Remove all non-numeric characters
    value = value.replace(/\D/g, '');

    // Add a space every 4 digits
    value = value.replace(/(\d{4})(?=\d)/g, '$1 ');

    // Limit the length to 19 characters (16 digits + 3 spaces)
    if (value.length > 19) {
      value = value.substring(0, 19);
    }

    // Update the state
    setCardNumber(value);
  };
  const handleCardholderNameChange = (e) => {
    let value = e.target.value;

    // Remove all non-alphabetic characters (allow spaces)
    value = value.replace(/[^a-zA-Z\s]/g, '');

    // Update the state
    setCardHolder(value);
  };
  const handleCVVChange = (e) => {
    let value = e.target.value;

    // Remove all non-numeric characters
    value = value.replace(/\D/g, '');

    // Limit the length to 3 digits (CVV is typically 3 digits)
    if (value.length > 3) {
      value = value.substring(0, 3);
    }

    // Update the state
    setCcv(value);
  };
  return (
    <div>
      <style dangerouslySetInnerHTML={{ __html: "\n\n@import url('https://fonts.googleapis.com/css2?family=Inconsolata&display=swap');\n\n@import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&display=swap');\n\n* {\n  margin: 0;\n  padding: 0;\n  box-sizing: border-box;\n  font-family: 'Inconsolata', monospace;\n}\n\nbody {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  min-height: 100vh;\n  background: linear-gradient(#73c1ff, #fff);\n}\n\n.payment {\n  position: relative;\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  flex-direction: column;\n  padding: 0px;\n  transform: translateY(-63px);\n  transition: 0.5s;\n}\n\n.payment:hover {\n  padding: 40px;\n  transform: translateY(0);\n}\n\n.payment .bg {\n  position: absolute;\n  bottom: 0;\n  height: 70%;\n  width: 100%;\n  border-radius: 25px;\n  background: linear-gradient(225deg, #2196f3, #ff4efd);\n}\n\n.payment .card {\n  position: relative;\n  width: 350px;\n  height: 350px;\n  background: #fcfcfc;\n  border-radius: 15px;\n  padding: 40px;\n  box-shadow: 6px 6px 12px rgba(0, 0, 0, 0.5);\n  z-index: 1000;\n  overflow: hidden;\n  transform: translateY(127px);\n  transition: 0.5s;\n}\n\n.payment:hover .card {\n  transform: translateY(0);\n}\n\n.payment .card::before {\n  content: '';\n  position: absolute;\n  top: -50%;\n  left: -20%;\n  width: 500px;\n  height: 500px;\n  border-radius: 50%;\n  background: linear-gradient(to bottom, rgba(0, 0, 0, 0.05), transparent);\n  pointer-events: none;\n}\n\n.chip {\n  position: absolute;\n  max-width: 70px;\n}\n\n.logo {\n  position: absolute;\n  top: 130px;\n  right: 40px;\n  width: 60px;\n  height: 60px;\n  background: #ea222c;\n  border-radius: 50%;\n  box-shadow: -40px 0 0 rgba(255, 164, 36, 0.5);\n}\n\n.bankName {\n  color: #999;\n  text-align: end;\n  outline: none;\n  width: 100%;\n  font-size: 1.5em;\n}\n\nform {\n  margin-top: 45px;\n}\n\n.inputBox {\n  display: flex;\n  flex-direction: column;\n  margin-bottom: 20px;\n}\n\n.inputBox span {\n  color: #089cff;\n  font-size: 1.1em;\n}\n\n.inputBox input {\n  border: none;\n  outline: none;\n  background: transparent;\n  font-size: 1.0em;\n  font-family: 'Share Tech Mono', monospace;\n}\n\n.group {\n  width: 100px;\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n}\n\n.group .inputBox:last-child {\n  max-width: 60px;\n}\n\n.btn {\n  position: relative;\n  margin-top: 40px;\n  padding: 15px 20px;\n  border-radius: 5px;\n  border: none;\n  outline: none;\n  background: #fff;\n  color: #333;\n  font-size: 1.5em;\n  cursor: pointer;\n  box-shadow: 3px 3px 6px rgba(0, 0, 0, 0.1);\n}\n\n" }} />
      {/* partial:index.partial.html */}
      <div className="payment">
        <div className="bg" />
        <div className="card">
          <div className="logo" />
          <h2 className="bankName" contentEditable="true">Master Card</h2>
          <form>
            <div className="inputBox">
              <span>Card No.</span>
              <input type="text" placeholder="0123 4567 8901 2345" maxLength={19} value={cardNumber}
                onChange={handleCardNumberChange} />
              {cardNumberError && (
                <div
                  className="error-message"
                  style={{
                    fontSize: '8px',   // Set the font size
                    fontWeight: 'bold',  // Make the text bold
                    color: 'red',        // Set the text color to red for visibility
                    // backgroundColor: '#f8d7da', // Optional: background color for better contrast
                    padding: '5px',      // Add padding around the text
                    // borderRadius: '5px',  // Optional: rounded corners
                    margin: '10px 0',     // Margin to separate from other elements
                    textAlign: 'left',  // Center the text
                    width: '100%',
                    top: '700px',

                  }}
                >
                  {cardNumberError}
                </div>
              )}
            </div>
            <div className="inputBox">
              <span>Card Holder</span>
              <input
                type="text"
                placeholder="Sunil"
                value={cardHolder}
                onChange={handleCardholderNameChange}
              />
              {cardHolderError && (
                <div
                  className="error-message"
                  style={{
                    fontSize: '8px',   // Set the font size
                    fontWeight: 'bold',  // Make the text bold
                    color: 'red',        // Set the text color to red for visibility
                    // backgroundColor: '#f8d7da', // Optional: background color for better contrast
                    padding: '5px',      // Add padding around the text
                    // borderRadius: '5px',  // Optional: rounded corners
                    // margin: '10px 0',     // Margin to separate from other elements
                    textAlign: 'left',
                    // Center the text
                    width: '100%',
                    top: '250px',
                    right: '700px',
                  }}
                >
                  {cardHolderError}
                </div>
              )}
            </div>
            <div className="group">
              <div className="inputBox">
                <span>Expires</span>
                <input
                  type="text"
                  placeholder="MM/YY"
                  maxLength={5}
                  value={expires}
                  onChange={handleExpireChange}
                />
                {expiresError && (
                  <div
                    className="error-message"
                    style={{
                      fontSize: '8px',   // Set the font size
                      fontWeight: 'bold',  // Make the text bold
                      color: 'red',        // Set the text color to red for visibility
                      // backgroundColor: '#f8d7da', // Optional: background color for better contrast
                      padding: '5px',      // Add padding around the text
                      // borderRadius: '5px',  // Optional: rounded corners
                      margin: '10px 0',     // Margin to separate from other elements
                      textAlign: 'left',  // Center the text
                      width: '100%',
                      top: '750px',

                    }}
                  >
                    {expiresError}
                  </div>
                )}
              </div>
              <div className="inputBox">
                <span>CVV</span>
                <input
                  type="Pasword"
                  placeholder="***"
                  maxLength={3}
                  value={ccv}
                  onChange={handleCVVChange}
                />
                {ccvError && (
                  <div
                    className="error-message"
                    style={{
                      fontSize: '8px',   // Set the font size
                      fontWeight: 'bold',  // Make the text bold
                      color: 'red',        // Set the text color to red for visibility
                      // backgroundColor: '#f8d7da', // Optional: background color for better contrast
                      padding: '1px',      // Add padding around the text
                      // borderRadius: '5px',  // Optional: rounded corners
                      margin: '10px 0',     // Margin to separate from other elements
                      textAlign: 'right',  // Center the text
                      width: '100%',
                      top: '250px',
                      right: '10px',

                    }}
                  >
                    {ccvError}
                  </div>
                )}
              </div>
            </div>

          </form>
        </div>
        {/* <a href="/Booking/BoardingPass" className="btn">Confirm Pay</a>                          */}
        <a href="/Booking/BoardingPass" className="btn" onClick={handleConfirmpay}>Confirm Pay</a>

      </div>
      {/* partial */}
    </div>

  );
}