import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./Header/Header";
import Footer from "./Footer/Footer";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowsRotate } from "@fortawesome/free-solid-svg-icons";
import axios from "axios" ;

const RegisterForm = () => {
       const navigate = useNavigate();

  // --- 1. Helper Function: Random Captcha Generate karne ke liye ---
  const generateRandomString = () => {
    const chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let result = "";
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  // --- 2. State Management ---
  const [formData, setFormData] = useState({
    firstName: "",
    middleName: "",
    lastName: "",
    mobile: "",
    email: "",
    citizen: "",
    dob: "",
    post: "",
    registrationno:"",
    declaration: false,
    captchaInput: "",
  });

  const [errors, setErrors] = useState({});
  
  // Lazy initialization for initial captcha
  const [captcha, setCaptcha] = useState(() => generateRandomString());

  // Captcha refresh karne ka function
  const refreshCaptcha = () => {
    setCaptcha(generateRandomString());
    // Captcha refresh hone par input field khali kar dena behtar hota hai
    setFormData(prev => ({ ...prev, captchaInput: "" }));
  };
  //registration number

  const createregistrationno = () => {
    const randomNum = Math.floor(100000 + Math.random() * 900000);
    return `BSNL2026${randomNum}`;
  };

  // --- 3. Input Handling ---
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    // Type karte waqt error hata dena (UX improvement)
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // --- 4. Validation Logic ---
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
   


 // --- 5. Submit Handler ---
  const handleSubmit = async (e) => {
    e.preventDefault(); // Page reload rokne ke liye

    // Pehle validate karein
    if (validate()) {
      try {
        // 1. Naya Registration Number generate karein
      const newregistrationno = createregistrationno();
     
    

      // 2. Data object taiyar karein jisme Reg No. bhi ho
      const finalData = { 
        ...formData, 
        registrationno: newregistrationno ,
        
        
      
      };
        console.log("--- BSNL Registration Data ---");
        console.table(finalData);
        console.log("Server Response:", response.data); 
        alert(`Registration Successful! Your Reg No: ${newregistrationno}`);
      navigate("/Apply", { state: response.data });


        // ✅ Axios call if block ke andar honi chahiye
        const response = await axios.post('http://localhost:8000/api/v1/candidate_details/register', finalData);
        
        
        console.log("Server Response:", response.data); 
        alert(`Registration Successful! Your Reg No: ${newregistrationno}`);
      navigate("/Apply", { state: response.data });



        // Form reset logic
        refreshCaptcha();
        setFormData({
          firstName: "", middleName: "", lastName: "", mobile: "",
          email: "", citizen: "", dob: "", post: "",
          declaration: false, captchaInput: "",registrationno:""
        });

      } catch (error) {
        console.error("Axios Error:", error);
        alert("Server connection failed!");
      }
    } else {
      // Agar validation fail ho jaye
      console.log("Validation Failed", errors);
    }
  }; // Yeh bracket handleSubmit ko band karti hai

  // Derived State (Auto-fill Full Name)
  const fullName = `${formData.firstName} ${formData.middleName} ${formData.lastName}`.replace(/\s+/g, ' ').trim();

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      <Header />

      {/* Note Box */}
      <div className="flex justify-center mt-4 px-2">
        <div className="bg-blue-100 text-blue-800 text-center rounded-2xl  border border-blue-600 font-bold  p-3 w-full sm:w-4/5 md:w-2/3 lg:w-1/2 text-sm md:text-base ">
          <span className="text-red-600 font-bold">Note :</span> Candidates shall apply for single position which is most suitable(In case of multiple application,onlythe last application submitted as per BSNL records will be considerd)
        </div>
      </div>

      {/* Form Container */}
      <div className="flex grow items-start justify-center p-10">
        <form onSubmit={handleSubmit} className="bg-white shadow-xl rounded-2xl p-6 w-full max-w-3xl space-y-5">
          
          <div className="bg-green-50 text-green-800 border border-green-200 rounded-lg p-1 flex items-start gap-2">
          
            <p className="text-sm  font-medium pl-2 pr-2 pt-2 pb-2 text-black">
            ✔ I agree that I have read the notification(Advt.NO: BSNLCO-11/12(11)/1/2025-RECTT-CO-Part(1)Dt:29.01.2026) carefully before applying
            </p>
          </div>

         

          {/* Grid: Name Fields */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Applicant's First Name <span className="text-red-500">*</span></label>
              <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} className="w-full border rounded-lg px-3 py-2 mt-1 focus:ring-2 focus:ring-blue-400 outline-none transition" />
              {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700"> Applicant's Middle Name</label>
              <input type="text" name="middleName" value={formData.middleName} onChange={handleChange} className="w-full border rounded-lg px-3 py-2 mt-1 focus:ring-2 focus:ring-blue-400 outline-none transition" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700"> Applicant's Last Name</label>
              <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} className="w-full border rounded-lg px-3 py-2 mt-1 focus:ring-2 focus:ring-blue-400 outline-none transition" />
            </div>
          </div>

          {/* Grid: Auto-fill & Contact */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-100">
              <label className="block text-sm font-medium text-yellow-800" > Applicant"s Full Name (Auto Fill)</label>
              <input type="text" value={fullName}  readOnly  className="w-full border rounded-lg px-3 py-2 mt-1 bg-gray-100 cursor-not-allowed text-gray-600 italic" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Mobile Number <span className="text-red-500">*</span></label>
              <input type="tel" name="mobile" maxLength={10} value={formData.mobile} placeholder="10 digit Phone Number" onChange={handleChange} className="w-full border rounded-lg px-3 py-2 mt-1 focus:ring-2 focus:ring-blue-400 outline-none transition" />
              {errors.mobile && <p className="text-red-500 text-xs mt-1">{errors.mobile}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">E-mail ID<span className="text-red-500">*</span></label>
              <input type="email" name="email"  placeholder="valid email" value={formData.email} onChange={handleChange} className="w-full border rounded-lg px-3 py-2 mt-1 focus:ring-2 focus:ring-blue-400 outline-none transition" />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>
          </div>

          {/* Grid: Selection Fields */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Indian Citizen <span className="text-red-500">*</span></label>
              <select name="citizen" value={formData.citizen} onChange={handleChange} className="w-full border rounded-lg px-3 py-2 mt-1 focus:ring-2 focus:ring-blue-400 outline-none">
                <option value="">--- Select ---</option>
                
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
              {errors.citizen && <p className="text-red-500 text-xs mt-1">{errors.citizen}</p>}
             
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Date of Birth <span className="text-red-500">*</span></label>
              <input type="date" name="dob" value={formData.dob} onChange={handleChange} className="w-full border rounded-lg px-3 py-2 mt-1 focus:ring-2 focus:ring-blue-400 outline-none transition" />
              {errors.dob && <p className="text-red-500 text-xs mt-1">{errors.dob}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700"> Post Apply For <span className="text-red-500">*</span></label>
              <select name="post" value={formData.post} onChange={handleChange} className="w-full border rounded-lg px-3 py-2 mt-1 focus:ring-2 focus:ring-blue-400 outline-none">
                <option value="">--- Select ---</option>
                <option value="Telecom Stream-Senior Executive ">Telecom Stream-Senior Executive Trainee(DR)</option>
                <option value="Finance Stream-Senior Executive ">Finance Stream-Senior Executive Trainee(DR)</option>
              </select>
              {errors.post && <p className="text-red-500 text-xs mt-1">{errors.post}</p>}
            </div>
          </div>

          {/* Footer Section: Checkbox & Captcha */}
          <div className="space-y-4 pt-2">
            <div className="flex items-start gap-2">
              <input type="checkbox" name="declaration" checked={formData.declaration} onChange={handleChange} className="mt-1 h-4 w-4 cursor-pointer" id="agree" />
              <label htmlFor="agree" className="  text-gray-600 leading-tight cursor-pointer select-none">
             I hereby declare that i have read carefully the advertisement/corrigendum published by the BSNL and I have the essential qualification/experience as mentioned in the advertisement. If at any stage it was found that I have provided false information or concealed information or any discrepancy, then my application/ candidature is liable to be rejected/cancelled by BSNL. "
              </label>
            </div>
            {errors.declaration && <p className="text-red-500 text-xs font-semibold">{errors.declaration}</p>}

            <div className="flex flex-col md:flex-row items-center justify-center gap-4 bg-gray-50 p-4 rounded-xl border border-dashed border-gray-300">
              <div className="flex items-center gap-3">
                <div className="w-36 h-10 border-2 border-blue-500 bg-white flex items-center justify-center text-xl font-black tracking-widest italic select-none text-blue-800 shadow-sm">
                  {captcha}
                  <button type="button" onClick={refreshCaptcha} className="text-blue-600 hover:text-blue-800 ">
                  <FontAwesomeIcon icon={faArrowsRotate} size="lg" />
                </button>
                </div>
                
              </div>
              <div className="flex flex-col">
                <input type="text" name="captchaInput" value={formData.captchaInput} onChange={handleChange} placeholder="Type Captcha Here" className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 outline-none text-center" />
                {errors.captchaInput && <p className="text-red-500 text-xs mt-1 font-semibold">{errors.captchaInput}</p>}
              </div>
            </div>

            <div className="text-center">
             <button 
    type="submit" 
    // Logic: No  rhne pr btn disable
    disabled={formData.citizen === "No"} 
    className={`font-bold px-12 py-3 rounded-full transition shadow-lg transform active:scale-95 
      ${formData.citizen === "No" || !formData.citizen
        ? "bg-gray-400 cursor-not-allowed opacity-70 text-gray-200" // disable btn
        : "bg-blue-600 text-white hover:bg-blue-700 hover:scale-105"  //active btn
      }`}
  >
    REGISTER NOW
  </button>
            </div>
            <p> Alredy have Registerd?<span className="text-blue-600 pl-3 cursor-pointer hover:underline">Login</span></p>

            <p className="text-red-500">Note: fields with* is Mandatory.</p>
          </div>
        </form>
      </div>

      <Footer />
    </div>
  );
};

export default RegisterForm;