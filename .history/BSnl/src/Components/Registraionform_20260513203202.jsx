import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./Header/Header";
import Footer from "./Footer/Footer";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowsRotate, faCheckCircle, faUser, faLock } from "@fortawesome/free-solid-svg-icons";
import axios from "axios";

const RegisterForm = () => {
  const Navigate = useNavigate();

  // --- 1. States ---
  const [formData, setFormData] = useState({
    firstName: "", middleName: "", lastName: "",
    mobile: "", email: "", citizen: "",
    dob: "", post: "", declaration: false, captchaInput: "",
  });

  const [errors, setErrors] = useState({});
  const [isRegistered, setIsRegistered] = useState(false); // Success View Toggle
  const [regDetails, setRegDetails] = useState({ id: "", pass: "" }); // To show ID & Pass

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
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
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
        
        // DOB ko YYYYMMDD format mein convert karna (Password ke liye)
        const formattedPass = formData.dob.replace(/-/g, ""); 

        setRegDetails({
          id: response.data.registrationId || "BSNL" + Math.floor(100000 + Math.random() * 900000),
          pass: formattedPass
        });

        setIsRegistered(true); // Switch UI to Success Card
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
          /* --- FORM UI (SAME AS YOURS) --- */
          <div className="w-full max-w-3xl">
            <div className="flex justify-center mb-4 px-2">
              <div className="bg-blue-100 text-blue-800 text-center rounded-2xl border border-blue-600 font-bold p-3 w-full text-sm md:text-base">
                <span className="text-red-600 font-bold">Note :</span> Candidates shall apply for single position...
              </div>
            </div>

            <form onSubmit={handleSubmit} className="bg-white shadow-xl rounded-2xl p-6 space-y-5">
              <div className="bg-green-50 text-green-800 border border-green-200 rounded-lg p-2">
                <p className="text-sm font-medium text-black">
                  ✔ I agree that I have read the notification carefully before applying
                </p>
              </div>

              {/* Grid: Name Fields */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Applicant's First Name *</label>
                  <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} className="w-full border rounded-lg px-3 py-2 mt-1 focus:ring-2 focus:ring-blue-400 outline-none" />
                  {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Middle Name</label>
                  <input type="text" name="middleName" value={formData.middleName} onChange={handleChange} className="w-full border rounded-lg px-3 py-2 mt-1 focus:ring-2 focus:ring-blue-400 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Last Name</label>
                  <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} className="w-full border rounded-lg px-3 py-2 mt-1 focus:ring-2 focus:ring-blue-400 outline-none" />
                </div>
              </div>

              {/* Contact Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-100">
                  <label className="block text-sm font-medium text-yellow-800">Full Name (Auto Fill)</label>
                  <input type="text" value={fullName} readOnly className="w-full border rounded-lg px-3 py-2 mt-1 bg-gray-100 text-gray-600 italic" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Mobile Number *</label>
                  <input type="tel" name="mobile" maxLength={10} value={formData.mobile} onChange={handleChange} className="w-full border rounded-lg px-3 py-2 mt-1 focus:ring-2 focus:ring-blue-400 outline-none" />
                  {errors.mobile && <p className="text-red-500 text-xs mt-1">{errors.mobile}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">E-mail ID *</label>
                  <input type="email" name="email" value={formData.email} onChange={handleChange} className="w-full border rounded-lg px-3 py-2 mt-1 focus:ring-2 focus:ring-blue-400 outline-none" />
                  {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                </div>
              </div>

              {/* Selection Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Indian Citizen *</label>
                  <select name="citizen" value={formData.citizen} onChange={handleChange} className="w-full border rounded-lg px-3 py-2 mt-1 outline-none">
                    <option value="">--- Select ---</option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Date of Birth *</label>
                  <input type="date" name="dob" value={formData.dob} onChange={handleChange} className="w-full border rounded-lg px-3 py-2 mt-1 outline-none" />
                  {errors.dob && <p className="text-red-500 text-xs mt-1">{errors.dob}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Post Apply For *</label>
                  <select name="post" value={formData.post} onChange={handleChange} className="w-full border rounded-lg px-3 py-2 mt-1 outline-none">
                    <option value="">--- Select ---</option>
                    <option value="21">Telecom Stream</option>
                    <option value="22">Finance Stream</option>
                  </select>
                </div>
              </div>

              {/* Captcha & Submit */}
              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-2">
                  <input type="checkbox" name="declaration" checked={formData.declaration} onChange={handleChange} id="agree" className="mt-1 h-4 w-4" />
                  <label htmlFor="agree" className="text-gray-600 text-sm leading-tight cursor-pointer">
                    I hereby declare that I have read carefully the advertisement...
                  </label>
                </div>
                
                <div className="flex flex-col md:flex-row items-center justify-center gap-4 bg-gray-50 p-4 rounded-xl border border-dashed border-gray-300">
                  <div className="flex items-center gap-3">
                    <div className="w-36 h-10 border-2 border-blue-500 bg-white flex items-center justify-center text-xl font-black italic text-blue-800">
                      {captcha}
                      <button type="button" onClick={refreshCaptcha} className="ml-2 text-blue-600"><FontAwesomeIcon icon={faArrowsRotate} /></button>
                    </div>
                  </div>
                  <input type="text" name="captchaInput" value={formData.captchaInput} onChange={handleChange} placeholder="Type Captcha" className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 outline-none text-center" />
                </div>

                <div className="text-center">
                  <button type="submit" disabled={formData.citizen === "No"} className="bg-blue-600 text-white font-bold px-12 py-3 rounded-full hover:bg-blue-700 transition shadow-lg disabled:bg-gray-400">
                    REGISTER NOW
                  </button>
                </div>
              </div>
            </form>
          </div>
        ) : (
          /* --- SUCCESS LOGIN CARD (SAME THEME UI) --- */
          <div className="w-full max-w-md bg-white shadow-2xl rounded-2xl overflow-hidden border border-gray-200 mt-10">
            <div className="bg-blue-700 p-6 text-center text-white">
              <FontAwesomeIcon icon={faCheckCircle} className="text-5xl mb-2 text-green-400" />
              <h2 className="text-2xl font-bold uppercase tracking-wide">Candidate Login</h2>
              <p className="text-sm opacity-90">Registration Successful</p>
            </div>
            
            <div className="p-8 space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase ml-1">Registration ID</label>
                  <div className="flex items-center border-2 border-blue-100 bg-blue-50 rounded-xl px-4 py-3">
                    <FontAwesomeIcon icon={faUser} className="text-blue-500 mr-3" />
                    <span className="font-mono font-bold text-lg text-gray-800 tracking-wider">{regDetails.id}</span>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase ml-1">Password (DOB)</label>
                  <div className="flex items-center border-2 border-blue-100 bg-blue-50 rounded-xl px-4 py-3">
                    <FontAwesomeIcon icon={faLock} className="text-blue-500 mr-3" />
                    <span className="font-mono font-bold text-lg text-gray-800 tracking-wider">{regDetails.pass}</span>
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1 pl-1">*Format: YYYYMMDD</p>
                </div>
              </div>

              <button 
                onClick={() => Navigate("/apply")} 
                className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl hover:bg-blue-700 shadow-lg transform transition active:scale-95"
              >
                PROCEED TO APPLY PAGE
              </button>
            </div>
            <div className="bg-gray-50 p-4 text-center border-t">
              <p className="text-xs text-red-500 font-semibold italic">Note: Please save these credentials for all future logins.</p>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default RegisterForm;