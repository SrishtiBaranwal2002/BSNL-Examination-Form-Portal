import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./Header/Header";
import Footer from "./Footer/Footer";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowsRotate, faCheckCircle, faCopy } from "@fortawesome/free-solid-svg-icons";
import axios from "axios";

const RegisterForm = () => {
  const Navigate = useNavigate();

  // --- 1. State Management ---
  const [formData, setFormData] = useState({
    firstName: "", middleName: "", lastName: "",
    mobile: "", email: "", citizen: "",
    dob: "", post: "", declaration: false, captchaInput: "",
  });

  const [errors, setErrors] = useState({});
  const [isRegistered, setIsRegistered] = useState(false); // Success switch
  const [regData, setRegData] = useState({ id: "", pass: "" }); // Store login info

  const generateRandomString = () => {
    const chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let result = "";
    for (let i = 0; i < 6; i++) result += chars.charAt(Math.floor(Math.random() * chars.length));
    return result;
  };

  const [captcha, setCaptcha] = useState(() => generateRandomString());

  const refreshCaptcha = () => {
    setCaptcha(generateRandomString());
    setFormData(prev => ({ ...prev, captchaInput: "" }));
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    let newErrors = {};
    if (!formData.firstName.trim()) newErrors.firstName = "First Name is required";
    if (!/^\d{10}$/.test(formData.mobile)) newErrors.mobile = "Enter 10-digit number";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = "Enter valid email";
    if (!formData.citizen) newErrors.citizen = "Select nationality";
    if (!formData.dob) newErrors.dob = "Select DOB";
    if (!formData.post) newErrors.post = "Select a post";
    if (!formData.declaration) newErrors.declaration = "Agreement required";
    if (formData.captchaInput.toUpperCase() !== captcha) newErrors.captchaInput = "Captcha Not Match";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (validate()) {
      try {
        const response = await axios.post('http://localhost:8000/api/v1/candidate_details/register', formData);
        
        // Formatting Password as YYYYMMDD
        const rawDob = formData.dob; // Format from input is YYYY-MM-DD
        const formattedPass = rawDob.replace(/-/g, ""); 

        // Assume backend returns registrationId
        setRegData({
          id: response.data.registrationId || "BSNL" + Math.floor(100000 + Math.random() * 900000),
          pass: formattedPass
        });

        setIsRegistered(true); // Toggle to Success UI
        alert("Registration Successful!");
      } catch (error) {
        console.error("Axios Error:", error);
        alert("Server connection failed!");
      }
    }
  };

  const fullName = `${formData.firstName} ${formData.middleName} ${formData.lastName}`.replace(/\s+/g, ' ').trim();

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      <Header />

      <div className="flex grow items-start justify-center p-10">
        {!isRegistered ? (
          /* --- REGISTRATION FORM --- */
          <div className="w-full max-w-3xl space-y-5">
            <div className="bg-blue-100 text-blue-800 text-center rounded-2xl border border-blue-600 font-bold p-3 text-sm md:text-base">
              <span className="text-red-600">Note :</span> Candidates shall apply for single position...
            </div>

            <form onSubmit={handleSubmit} className="bg-white shadow-xl rounded-2xl p-6 space-y-5">
              <div className="bg-green-50 border border-green-200 rounded-lg p-2">
                <p className="text-sm font-medium text-black">✔ I agree that I have read the notification carefully.</p>
              </div>

              {/* Name Fields */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium">First Name *</label>
                  <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} className="w-full border rounded-lg px-3 py-2" />
                  {errors.firstName && <p className="text-red-500 text-xs">{errors.firstName}</p>}
                </div>
                <div><label className="text-sm font-medium">Middle Name</label><input type="text" name="middleName" onChange={handleChange} className="w-full border rounded-lg px-3 py-2" /></div>
                <div><label className="text-sm font-medium">Last Name</label><input type="text" name="lastName" onChange={handleChange} className="w-full border rounded-lg px-3 py-2" /></div>
              </div>

              {/* Contact & Selection */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-yellow-50 p-2 rounded border border-yellow-100">
                  <label className="text-xs font-bold text-yellow-800 uppercase">Full Name</label>
                  <input type="text" value={fullName} readOnly className="w-full bg-transparent border-none outline-none text-gray-600 italic" />
                </div>
                <div>
                  <label className="text-sm font-medium">Mobile *</label>
                  <input type="tel" name="mobile" maxLength={10} onChange={handleChange} className="w-full border rounded-lg px-3 py-2" />
                  {errors.mobile && <p className="text-red-500 text-xs">{errors.mobile}</p>}
                </div>
                <div>
                  <label className="text-sm font-medium">Email *</label>
                  <input type="email" name="email" onChange={handleChange} className="w-full border rounded-lg px-3 py-2" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                   <label className="text-sm font-medium">Indian Citizen *</label>
                   <select name="citizen" onChange={handleChange} className="w-full border rounded-lg px-3 py-2">
                     <option value="">--Select--</option>
                     <option value="Yes">Yes</option>
                     <option value="No">No</option>
                   </select>
                </div>
                <div><label className="text-sm font-medium">DOB *</label><input type="date" name="dob" onChange={handleChange} className="w-full border rounded-lg px-3 py-2" /></div>
                <div>
                  <label className="text-sm font-medium">Post *</label>
                  <select name="post" onChange={handleChange} className="w-full border rounded-lg px-3 py-2">
                    <option value="">--Select--</option>
                    <option value="21">Telecom Stream</option>
                    <option value="22">Finance Stream</option>
                  </select>
                </div>
              </div>

              {/* Captcha Section */}
              <div className="bg-gray-50 p-4 rounded-xl border border-dashed border-gray-300 space-y-4">
                <div className="flex items-center justify-center gap-4">
                   <div className="w-36 h-10 border-2 border-blue-500 bg-white flex items-center justify-center text-xl font-black italic select-none text-blue-800">
                     {captcha}
                     <button type="button" onClick={refreshCaptcha} className="ml-2 text-blue-600"><FontAwesomeIcon icon={faArrowsRotate} /></button>
                   </div>
                   <input type="text" name="captchaInput" onChange={handleChange} placeholder="Type Captcha" className="border rounded-lg px-3 py-2 text-center" />
                </div>
                {errors.captchaInput && <p className="text-red-500 text-xs text-center">{errors.captchaInput}</p>}
              </div>

              <div className="text-center">
                <button type="submit" disabled={formData.citizen === "No"} className="bg-blue-600 text-white font-bold px-12 py-3 rounded-full hover:bg-blue-700 transition disabled:bg-gray-400">
                  REGISTER NOW
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* --- SUCCESS LOGIN SCREEN --- */
          <div className="w-full max-w-md bg-white shadow-2xl rounded-2xl overflow-hidden border border-gray-200">
            <div className="bg-green-600 p-6 text-center text-white">
               <FontAwesomeIcon icon={faCheckCircle} size="3x" className="mb-2" />
               <h2 className="text-2xl font-bold">Registration Successful!</h2>
            </div>
            
            <div className="p-8 space-y-6">
              <div className="text-center text-gray-600 text-sm">
                Please note your login details to proceed with the application.
              </div>

              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <p className="text-xs font-bold text-gray-500 uppercase">Registration ID</p>
                  <p className="text-xl font-mono font-bold text-blue-700 tracking-wider">{regData.id}</p>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <p className="text-xs font-bold text-gray-500 uppercase">Password (DOB)</p>
                  <p className="text-xl font-mono font-bold text-blue-700 tracking-wider">{regData.pass}</p>
                  <p className="text-[10px] text-gray-400 mt-1">*Format: YYYYMMDD</p>
                </div>
              </div>

              <button 
                onClick={() => Navigate("/apply")} 
                className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition shadow-lg active:scale-95"
              >
                GO TO LOGIN PAGE
              </button>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default RegisterForm;