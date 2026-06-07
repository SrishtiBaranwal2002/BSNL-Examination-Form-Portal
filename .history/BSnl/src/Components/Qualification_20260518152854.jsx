import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Footer from "./Footer/Footer";
import Headerform from "./Header/Headerform";
import NavbarForm from "./Navbar/NavbarForm";
import axios from 'axios';

const QualificationForm = () => {
  const navigate = useNavigate();
  // 🎯 Registration Top Info State (रियल डेटा को स्टोर करने के लिए)
    const [topHeaderInfo, setTopHeaderInfo] = useState({
      regNo: "Loading...",
      fullname: "Loading...",
      post: "Loading..."
    });

  // FIX 1: Hooks must be inside the component
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false); // <--- ADDED THIS LINE

  const initialRow = {
    subject: "", school: "", board: "", year: "",
    totalMarks: "", obtained: "", percentage: "",
    mode: "", years: "",
  };

  const [formData, setFormData] = useState({
    tenth: { ...initialRow },
    twelfth: { ...initialRow },
    ca_cma: { ...initialRow },
    gpaFormat: "", 
    isAgreed: false,
  });

  const [errors, setErrors] = useState({});

  const handleInputChange = (section, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [section]: { ...prev[section], [field]: value },
    }));
    if (errors[`${section}.${field}`]) {
      const newErrors = { ...errors };
      delete newErrors[`${section}.${field}`];
      setErrors(newErrors);
    }
  };

  const validate = () => {
    let newErrors = {};
    const mandatorySections = ["tenth", "ca_cma"];
    mandatorySections.forEach((section) => {
      Object.keys(initialRow).forEach((field) => {
        if (!formData[section][field] && field !== "percentage") {
          newErrors[`${section}.${field}`] = true;
        }
      });
    });
    if (!formData.gpaFormat) newErrors.gpaFormat = "Required";
    if (!formData.isAgreed) newErrors.isAgreed = "Required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(""); 
    
    if (validate()) {
      setLoading(true); // Now defined!
      try {
        const response = await axios.post("http://localhost:8000/api/v1/qualification", formData);
        
        if (response.status === 200 || response.status === 201) {
          setMessage("✅ Data saved successfully!");
          setTimeout(() => navigate("/Docs"), ); 
        }
      } catch (error) {
        if (error.response) {
          setMessage("❌ Error: " + (error.response.data.message || "Server Error"));
        } else {
          setMessage("❌ Request failed: Make sure your Backend server is running on port 8000");
        }
      } finally {
        setLoading(false); // Now defined!
      }
    } else {
      setMessage("❌ Please fill all mandatory fields.");
    }
  };

  const renderRow = (section, label, isMandatory) => (
    <tr key={section}>
      <td className={`border p-2 font-semibold ${isMandatory ? "bg-sky-500 text-white" : "bg-gray-100"}`}>
        {label} {isMandatory && <sup className="text-red-600">*</sup>}
      </td>
      {Object.keys(initialRow).map((field) => (
        <td key={field} className="border p-1">
          {field === "mode" ? (
            <select
              value={formData[section][field]}
              onChange={(e) => handleInputChange(section, field, e.target.value)}
              className="w-full p-1 border rounded text-xs outline-none"
            >
              <option value="Regular">Regular</option>
              <option value="Part Time">Part Time</option>
            </select>
          ) : (
            <input
              type={field === "totalMarks" || field === "obtained" ? "number" : "text"}
              value={formData[section][field]}
              onChange={(e) => handleInputChange(section, field, e.target.value)}
              className={`w-full p-1 border rounded text-xs outline-none ${
                errors[`${section}.${field}`] ? "border-red-500 bg-red-50" : "border-gray-300"
              }`}
              placeholder={field}
            />
          )}
        </td>
      ))}
    </tr>
  );
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* 1. Header & Navbar - Inhe Card se bahar rakha hai */}
      <Headerform />
      <NavbarForm />

      {/* 2. Main Body Container */}
      <main className="grow py-8 px-4">
        <div className="max-w-7xl mx-auto">
          
          
          {/* Form Card */}
          <div className="max-w-5xl mx-auto bg-white shadow-md rounded-xl p-6 mt-4">
             {/* Top Info Section */}
       <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 text-center mt-4">
            <div className="p-3 bg-blue-50 rounded-lg border border-gray-200 shadow-sm">
              <p className="text-[10px] font-bold text-gray-400 uppercase">Registration No.</p>
              <p className="font-bold text-gray-700 text-sm"></p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg border border-gray-200 shadow-sm">
              <p className="text-[10px] font-bold text-gray-400 uppercase">Candidate Name</p>
              <p className="font-bold text-gray-700 text-sm"></p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg border border-gray-200 shadow-sm">
              <p className="text-[10px] font-bold text-gray-400 uppercase">Post Applied For</p>
              <p className="font-bold text-gray-700 text-sm"></p>
            </div>
          </div>
         

  
< div className="bg-white shadow-md rounded-xl p-6 space-y-4">
  
  {/* Row 1: Category */}
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center border-b pb-4 md:border-none md:pb-0">
    <label className="text-gray-700 font-bold">
      Category you applied
    </label>
    <div className="md:col-span-2">
      <input
        type="text"
        value=""
        readOnly
        className="w-full p-2 border border-gray-300 rounded-md bg-gray-100 text-sm font-semibold outline-none"
      />
    </div>
  </div>

  {/* Row 2: Physical Disability */}
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center border-b pb-4 md:border-none md:pb-0">
    <label className="text-gray-700 font-bold">
      Physical Disability
    </label>
    <div className="md:col-span-2">
      <input
        type="text"
        value=""
        readOnly
        className="w-full p-2 border border-gray-300 rounded-md bg-gray-100 text-sm font-semibold outline-none"
      />
    </div>
  </div>

  {/* Row 3: GPA Question */}
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
    <label className="text-gray-700  leading-tight">
      Have you received your Marksheets in GPA format for the qualifying degree? <span className="text-red-600">*</span>
    </label>
    <div className="md:col-span-2">
      <select 
        name="gpaFormat"
        required
        value={formData.gpaFormat || ''}
        onChange={(e) => setFormData({...formData, gpaFormat: e.target.value})}
        className="w-full p-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
      >
        <option value="">-- Select --</option>
        <option value="Yes">Yes</option>
        <option value="No">No</option>
      </select>
     
    </div>
    
  </div>
   <p className="bg-blue-200 p-2 w-full font-bold rounded-lg"> Prescribed Qualification for the post(FinancialStream-SeniorExecutive Traniee)</p>
    <div className="bg-orange-200  rounded-lg p-7 w-full font-bold"><p>CA/CMA candidated for SET_DR must be Indian nationals with the required qualification from a recognized Indian institute/university(Central/State Act,Parliament Act,or UCG Section 3 deemed university) completed by the application closing date.</p>
     <p className="bg-pink-100 border border-amber-950 rounded-lg p-3 sm:p-4 mt-6 flex flex-col sm:flex-row gap-1 sm:gap-2 items-start shadow-sm transition-all hover:shadow-md">
  <span className="text-amber-950 font-bold uppercase text-xs sm:text-sm tracking-wide shrink-0">
    Note:
  </span>
  <span className="text-gray-800 text-xs sm:text-sm leading-relaxed font-medium">
    Convert CGPA to percentage using formula of a recognized Indian institute/university 
    (Central/State Act, or UGC Section 3 deemed university) completed by the application closing date.
  </span>
</p>
      </div>
</div>
</div>
            

           

            <div className="bg-emerald-600 p-4 rounded-lg mb-2 mt-6">
              <h2 className="text-white font-bold text-lg uppercase tracking-wider">Step 4: Qualification Details</h2>
            </div>

            
              {/* Qualification Table */}
              <div className="overflow-x-auto border rounded-lg bg-blue-100">
                <table className="w-full border-collapse">
                  <thead className="bg-blue-100 ">
                    <tr>
                      <th className="p-3 border">Qualification</th>
                      <th className="p-3 border">Subject/Degree name</th>
                      <th className="p-3 border">School/College Name</th>
                      <th className="p-3 border">Board/University Name</th>
                      <th className="p-3 border">Year of passing</th>
                      <th className="p-3 border">Total</th>
                      <th className="p-3 border">Obtained</th>
                      <th className="p-3 border">%</th>
                      <th className="p-3 border">Mode</th>
                      <th className="p-3 border">Years</th>
                    </tr>
                  </thead>
                  <tbody>
                    {renderRow("tenth", "10th", true)}
                    {renderRow("twelfth", "12th / Diploma", false)}
                    {renderRow("ca_cma", "CA / CMA", true)}
                  </tbody>
                </table>
              </div>

              {/* Declaration Checkbox */}
              <div className={`p-4 rounded-xl flex items-start gap-4 border ${errors.isAgreed ? 'bg-red-50 border-red-300' : 'bg-amber-50 mt-1 border-amber-200'}`}>
                <input 
                  type="checkbox" 
                  className="w-5 h-5 mt-1 cursor-pointer" 
                  checked={formData.isAgreed}
                  onChange={(e) => setFormData({...formData, isAgreed: e.target.checked})}
                />
                <p className=" leading-relaxed bg-pink-100 pl-2 mt-1 ">Before submitti g plese ensure that all fields are filled correctly. Additionally,Double-check that filled data is accurate.
                  
                </p>
              </div>

              {/* Action Button */}
              <div className="flex justify-center pt-4">
                <button 
                  onClick={handleSubmit}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-12 py-3 rounded-full font-bold shadow-lg transform transition active:scale-95"
                >
                  Update & Next
                </button>
              </div>
            </div>
          
      
      </main>

      {/* 3. Footer - Main body se bahar */}
      <Footer />
    </div>
  );
};

export default QualificationForm;