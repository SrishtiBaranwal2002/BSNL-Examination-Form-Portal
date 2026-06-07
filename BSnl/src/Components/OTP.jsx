import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./Header/Header";
import Footer from "./Footer/Footer";

const Otp = () => {
  const [otp, setOtp] = useState(["", "", "", ""]); // user input
  const [generatedOtp, setGeneratedOtp] = useState(""); // random generate
  const [time, setTime] = useState(120);
  const [error, setError] = useState(""); // error dikhane ke lie

  const navigate = useNavigate();

  // --- 1. generate otp ---
  const createRandomOtp = () => {
    const newOtp = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOtp(newOtp);
    setError(""); // new otp aya purani error hta de
    setOtp(["", "", "", ""]); // OTP reset fields
  };

  // page load hote hi otp generate kre
  useEffect(() => {
    createRandomOtp(setTime(120));
  }, []);

  useEffect(() => {
    if (time > 0) {
      const timer = setTimeout(() => setTime(time - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [time]);

  const handleChange = (value, index) => {
    if (!/^\d?$/.test(value)) return; // only numbers

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto focus next input
    if (value && index < 3) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  // --- 2. OTP match ---
  const handleSubmit = () => {
    const userOtp = otp.join(""); 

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
      <div className="bg-blue-50 text-center rounded-xl p-3 shadow-sm mt-4 max-w-4xl mx-auto border border-blue-800 font-bold text-blue-600 px-4">
        <p>
          <span className="text-red-600 font-bold">Note:</span>{" "}
          Candidates shall apply for single position which is most suitable.
        </p>
        <p className="text-blue-600 text-sm">
          (In case of multiple applications, only the last application submitted as per BSNL records will be considered)
        </p>
      </div>

      {/* OTP BOX */}
      <div className="flex justify-center mt-10 px-4">
        <div className="bg-white shadow-lg rounded-xl p-6 w-full max-w-md border border-gray-200">
          
          <div className="flex justify-between items-center mb-6">
            <button
              onClick={() => navigate("/apply")} 
              className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-700 transition font-bold text-sm"
            >
              ← Back
            </button>
            <div className="bg-yellow-100 border border-yellow-400 px-3 py-1 rounded text-yellow-800 font-mono font-bold">
              OTP: {generatedOtp}
            </div>
          </div>

          <p className="text-blue-800 text-center py-2 mb-4 border rounded-lg bg-sky-100 font-semibold uppercase text-xs">
          OTP Sent at your Mobile Number
          </p>

          <div className="flex items-center justify-center gap-3 mb-2">
            {otp.map((digit, index) => (
              <input
                key={index}
                id={`otp-${index}`}
                type="text"
                value={digit}
                maxLength="1"
                onChange={(e) => handleChange(e.target.value, index)}
                className={`w-12 h-14 text-center border-2 rounded-lg text-2xl font-bold focus:border-blue-500 outline-none transition ${error ? 'border-red-500' : 'border-gray-300'}`}
              />
            ))}
          </div>

          {error && <p className="text-red-500 text-center text-xs mt-2 font-bold uppercase">{error}</p>}

          <div className="text-center text-sm my-4">
            {time > 0 ? (
              <span className="text-gray-500 font-medium tracking-wide">Waiting for OTP: {time}s</span>
            ) : (
              <button onClick={createRandomOtp} className="text-blue-600 font-bold cursor-pointer hover:underline">Resend OTP</button>
            )}
          </div>

          <div className="flex justify-center">
            <button
              onClick={handleSubmit}
              className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-700 shadow-md transition-all active:scale-95"
            >
              Verify & Submit Now
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Otp;