import React, { useState, useEffect } from 'react';
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFilePdf, faArrowsRotate } from "@fortawesome/free-solid-svg-icons"; // Added faArrowsRotate
import Header from './Header/Header';
import Footer from './Footer/Footer';
import axios from 'axios';

const Apply = () => {
  const navigate = useNavigate();
  const [registrationno, setregistrationno] = useState("");
  const [password, setPassword] = useState("");
  const [captcha, setCaptcha] = useState("");
  const [userInput, setUserInput] = useState("");
  const [error, setError] = useState("");

  // Captcha Generator Logic
  const generateCaptcha = () => {
    const chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let result = "";
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptcha(result);
    setError("");
  };

  useEffect(() => {
    generateCaptcha();
  }, []);

  // Validation Logic
  const handleLogin = async() => {
    
   // Alert tab aayega jab registrationNo ya password empty honge
  // Check if fields are empty
   if (!registrationno.trim() || !password.trim()) {
    alert("Registration No. and password filling required!");
    return;
  }

  // 2. चेक करें कि कैप्चा खाली तो नहीं है
  if (!userInput) {
    setError("Please enter captcha");
    return;
  }

  // 3. पहले फ्रंटएंड पर कैप्चा चेक करें (गलत होने पर DB पर लोड नहीं जाएगा)
  if (userInput.toUpperCase() !== captcha) {
    setError("Invalid Captcha!");
    generateCaptcha(); // कैप्चा बदलें
    setUserInput("");  // इनपुट खाली करें
    return; 
  }

  // 4. 🚀 कैप्चा सही होने पर बैकएंड API कॉल (डेटाबेस से वेरिफिकेशन)
  try {
    const response = await axios.post("http://localhost:8000/api/v1/candidate_details/loginCheck", {
      registrationno: registrationno.trim(),
      passwordDob: password.trim() // पासवर्ड फील्ड में यूजर जो YYYY-MM-DD डालेगा
    });

    // 5. अगर DB में रजिस्ट्रेशन नंबर और पासवर्ड (DOB) दोनों मैच हो गए
    if (response.data && response.data.success) {
      alert(`✅ Login Successful! Welcome ${response.data.user.firstName}`);
      
      // यूजर के डेटा को स्टेट के साथ अगले पेज (/Formhome) पर भेजें
      navigate("/Formhome", { state: { user: response.data.user } });
    } else {
      setError(response.data.message || "Invalid Credentials!");
      generateCaptcha();
      setUserInput("");
    }

  } catch (error) {
    console.error("PLEASE ENTER VALID REGISTRAION NUMBER OR PASSWORD", error);
    
    // बैकएंड से आने वाली सटीक एरर (जैसे: Wrong Password या Invalid Reg No) स्क्रीन पर दिखाना
    if (error.response && error.response.data) {
      setError(error.response.data.message || "Login Failed!");
    } else {
      setError("Server connection failed! Please check if backend is running.");
    }
    
    // फेल होने पर कैप्चा रीसेट करें
    generateCaptcha();
    setUserInput("");
  }
};

  return (
    
    <div>
      <Header />

      <div className="flex items-center justify-center font-bold mt-5">
        <div className="grid md:grid-cols-2 gap-15 w-full max-w-5xl h-auto m-4">

          {/* Left Section - Registration & Notices */}
          <div className="bg-white shadow-lg rounded-xl p-10 h-auto border border-black">
            <button 
              onClick={() => navigate('/Registraionform')} 
              className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-700 transition"
            >
              New Registration
            </button>
            <hr className="border-t border-gray-300 my-4" />
            <p className="w-full text-black py-3 px-6 rounded-lg font-semibold mt-1.5 flex items-center justify-center bg-gray-200   hover:bg-gray-300 uppercase">
              NOTICE
            </p>

            {/* Notice 1 */}
            <div className="border rounded-lg px-4 py-5 mb-4 mt-4 flex flex-col">
              <p className="text-sm text-gray-700 mb-2 font-normal">
                Extension of last date of registration for Direct Recruitment of Senior Executive Trainee of Telecom & Finance Streams (Advt.No.BSNLCO-11/12(11)/1/2025-RECTT-CO-Part(1)Dt:13.04.2026)
                <a href="/Sample.pdf" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-red-600 hover:underline ml-2 align-middle">
                  <span className="text-sm font-medium">NEW</span>
                  <FontAwesomeIcon icon={faFilePdf} className="text-red-600" />
                </a>
              </p>
            </div>

            {/* Notice 2 */}
            <div className="border rounded-lg px-4 py-5 mb-4 mt-4">
              <p className="text-sm text-gray-700 mb-2 font-normal">
                Extension of last date of registration for Direct Recruitment of Senior Executive Trainee... (Dt:13.04.2026)
                <a href="/Sample.pdf" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-red-600 hover:underline ml-2 align-middle">
                  <span className="text-sm font-medium">NEW</span>
                  <FontAwesomeIcon icon={faFilePdf} className="text-red-600" />
                </a>
              </p>
            </div>
          </div>

          {/* Right Section - Login */}
          <div className="bg-white shadow-lg rounded-xl p-6 w-full mb-5 border border-black">
            <h2 className="bg-gray-500 text-white font-semibold px-4 py-3 rounded-lg text-center mb-6 uppercase tracking-widest">
              Candidate Login
            </h2>

            <div className="space-y-4">
              <input
                type="text"
                placeholder="Registration No."
                className="w-full mb-3 p-3 rounded-lg focus:outline-blue-500 border border-gray-300"
                name= "registrationno"
                 value={registrationno}
               onChange={(e) => setregistrationno(e.target.value)}
              />
              <input
                type="password"
                placeholder="Password"
                className="w-full  p-3 rounded-lg focus:outline-blue-500 border border-gray-300 mb-3"
                name='password'
                 value={password}
               onChange={(e) => setPassword(e.target.value)}
                
              
              />

              {/* CAPTCHA SECTION */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-4">
                  {/* Captcha Display Box */}
                  <div className="w-1/2 flex items-center justify-between px-3 border border-gray-300 rounded-lg bg-slate-200 h-12 select-none">
                    <span className="font-mono text-xl tracking-[0.3em] text-blue-900  italic">
                      {captcha}
                    </span>
                    <button 
                      onClick={generateCaptcha} 
                      type="button" 
                      className="text-blue-600 hover:text-blue-800 transition-colors"
                    >
                      <FontAwesomeIcon icon={faArrowsRotate} />
                    </button>
                  </div>

                  {/* Captcha Input */}
                  <input
                    type="text"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder="Enter Captcha"
                    className={`w-1/2 border p-3 rounded-lg focus:outline-none focus:ring-2 ${error ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-blue-500'}`}
                  />
                </div>
                {/* Error Message */}
                {error && <p className="text-red-600 text-xs font-bold text-center animate-pulse uppercase">{error}</p>}
              </div>

              <button 
                onClick={handleLogin} 
                className="w-full bg-blue-500 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 mt-6 shadow-md active:scale-95 transition-all"
              >
                LOGIN
              </button>
              
              <hr className="border-t border-gray-300 my-4" />
              <p className="text-sm text-blue-600 cursor-pointer hover:underline text-center mt-6 font-bold uppercase tracking-tight">
                Forget Password
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom Instructions */}
      <div className="w-full flex justify-center items-center py-4 px-5">
        <div className="w-full max-w-2xl mx-auto bg-white rounded-lg shadow-sm p-5 text-red-700 text-center border border-red-100">
          <h2 className="text-sm sm:text-base leading-relaxed">
            Application: Click the <span className="font-bold underline">"New Registration"</span> button to get credentials.
            Registered applicants shall enter the provided <span className="font-bold underline">Registration ID & Password</span> to login.
          </h2>
        </div>
      </div>

      <Footer />
    </div>
  )
}





export default Apply;