import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./Header/Header";
import Footer from "./Footer/Footer";

const Otp = () => {
  const [otp, setOtp] = useState(["", "", "", ""]); // यूजर इनपुट
  const [generatedOtp, setGeneratedOtp] = useState(""); // रैंडम जनरेटेड OTP
  const [time, setTime] = useState(120);
  const [error, setError] = useState(""); // Error दिखाने के लिए

  const navigate = useNavigate();

  // --- 1. रैंडम 4-Digit OTP जनरेट करने का फंक्शन ---
  const createRandomOtp = () => {
    const newOtp = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOtp(newOtp);
    setError(""); // नया OTP जनरेट होने पर पुराना एरर हटा दें
  };

  // पेज लोड होते ही OTP जनरेट करें
  useEffect(() => {
    createRandomOtp();
  }, [])

  useEffect(() => {
    if (time > 0) {
      const timer = setTimeout(() => setTime(time - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [time]);

  const handleChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 3) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  // --- 2. OTP मैच करने का लॉजिक ---
  const handleSubmit = () => {
    const userOtp = otp.join(""); // [ "1", "2", "3", "4" ] -> "1234"

    if (userOtp === generatedOtp) {
      alert("OTP Verified Successfully!");
      navigate("/Formhome");
    } else {
      setError("Invalid OTP! Please check and try again.");
    }
  };

   return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <Header />
      
      {/* Note Box */}
      <div className="bg-blue-50 text-center rounded-xl p-3 px-4 shadow-sm mt-4 max-w-4xl mx-2 md:mx-auto border border-blue-800 font-bold text-blue-600">
        <p><span className="text-red-600 font-bold">Note:</span> Candidates shall apply for single position...</p>
      </div>

      {/* OTP Container */}
      <div className="flex justify-center mt-10 px-4">
        <div className="bg-white shadow-lg rounded-xl p-6 w-full max-w-md">
          
          {/* Header Row: Back Button + Generated OTP Display */}
          <div className="flex items-center justify-between mb-6 gap-2">
            <button
              onClick={() => navigate("/registraion")}
              className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-700 text-sm font-bold"
            >
              ← Back
            </button>
            
            <div className="bg-yellow-100 border-2 border-dashed border-yellow-600 px-4 py-2 rounded text-yellow-800 font-black tracking-widest">
              OTP: {generatedOtp}
            </div>
          </div>

          <p className="text-gray-500 text-center mb-6 py-2 border rounded-lg bg-sky-50 font-medium">
            Enter the OTP shown above
          </p>

          {/* OTP Inputs */}
          <div className="flex justify-center gap-3 mb-4">
            {otp.map((digit, index) => (
              <input
                key={index}
                id={`otp-${index}`}
                type="text"
                value={digit}
                maxLength="1"
                onChange={(e) => handleChange(e.target.value, index)}
                className={`w-12 h-12 text-center border-2 rounded text-xl font-bold focus:border-blue-500 outline-none ${error ? 'border-red-500' : 'border-gray-300'}`}
              />
            ))}
          </div>

          {/* Error Message */}
          {error && <p className="text-red-500 text-center text-sm font-bold mb-4 uppercase">{error}</p>}

          <div className="text-center text-sm mb-6">
            {time > 0 ? (
              <span className="text-gray-500">Wait for {time}s</span>
            ) : (
              <button onClick={createRandomOtp} className="text-blue-600 font-bold underline">Resend OTP</button>
            )}
          </div>

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition shadow-md"
          >
            VERIFY & PROCEED
          </button>
        </div>
      </div>
      <Footer />
    </div>
  )};


export default Otp;