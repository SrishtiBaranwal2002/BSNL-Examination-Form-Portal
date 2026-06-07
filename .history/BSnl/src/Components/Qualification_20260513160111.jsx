import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Footer from "./Footer/Footer";
import Headerform from "./Header/Headerform";
import NavbarForm from "./Navbar/NavbarForm";
import axios from 'axios';

const QualificationForm = () => {
  const navigate = useNavigate();

  const initialRow = {
    subject: "", school: "", board: "", year: "",
    totalMarks: "", obtained: "", percentage: "",
    mode: "Regular", years: "",
  };

  const [formData, setFormData] = useState({
    tenth: { ...initialRow },
    twelfth: { ...initialRow },
    ca_cma: { ...initialRow },
    isAgreed: false,
    gpaFormat: "", // Added to state
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(""); // Add this state for error/success messages
  const [isSubmitting, setIsSubmitting] = useState(false); // For button loading state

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

  // --- FIXED HANDLESUBMIT WITH TRY-CATCH ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(""); // Reset message
    
    if (validate()) {
      setIsSubmitting(true);
      try {
        const response = await axios.post("http://localhost:8000/api/v1/qualification", formData);
        
        // Success logic
        if (response.status === 200 || response.status === 201) {
          navigate("/Docs"); // Success par hi navigate karein
        }
      } catch (error) {
        // Error handling
        if (error.response) {
          // Server ne response diya (4xx, 5xx)
          setMessage(`❌ Error: ${error.response.data.message || "Something went wrong"}`);
        } else if (error.request) {
          // Request gayi par response nahi mila (Network error)
          setMessage("❌ Server is not responding. Please check your connection.");
        } else {
          // Kuch aur galti hui
          setMessage(`❌ Request failed: ${error.message}`);
        }
      } finally {
        setIsSubmitting(false); // Request khatam hone par loading band
      }
    } else {
      alert("Please fill all mandatory fields marked in red.");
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
      <Headerform />
      <NavbarForm />

      <main className="grow py-8 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Display Message if exists */}
          {message && (
            <div className={`max-w-5xl mx-auto p-3 mb-4 rounded text-center font-bold ${message.includes('❌') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
              {message}
            </div>
          )}

          <div className="max-w-5xl mx-auto bg-white shadow-md rounded-xl p-6 mt-4">
             {/* Top Info Section ... (keep original code here) */}
             <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 text-center mt-4">
                <div className="p-3 bg-blue-50 rounded-lg border border-gray-200 shadow-sm">
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Registration No.</p>
                  <p className="font-bold text-gray-700 text-sm">2621111234</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg border border-gray-200 shadow-sm">
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Candidate Name</p>
                  <p className="font-bold text-gray-700 text-sm">SRISHTI BARANWAL</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg border border-gray-200 shadow-sm">
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Post Applied For</p>
                  <p className="font-bold text-gray-700 text-sm">SENIOR EXECUTIVE</p>
                </div>
             </div>

             <div className="bg-white shadow-md rounded-xl p-6 space-y-4">
                {/* GPA Question Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                  <label className="text-gray-700 leading-tight">
                    Have you received your Marksheets in GPA format? <span className="text-red-600">*</span>
                  </label>
                  <div className="md:col-span-2">
                    <select 
                      value={formData.gpaFormat || ''}
                      onChange={(e) => setFormData({...formData, gpaFormat: e.target.value})}
                      className={`w-full p-2 border rounded-md text-sm outline-none focus:ring-2 focus:ring-emerald-500 ${errors.gpaFormat ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                    >
                      <option value="">-- Select --</option>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>
                </div>
                {/* ... other labels and notes ... */}
             </div>

            <div className="bg-emerald-600 p-4 rounded-lg mb-2 mt-6">
              <h2 className="text-white font-bold text-lg uppercase tracking-wider">Step 4: Qualification Details</h2>
            </div>

            <div className="overflow-x-auto border rounded-lg bg-blue-100">
                <table className="w-full border-collapse">
                  <thead>
                    <tr>
                      <th className="p-3 border">Qualification</th>
                      <th className="p-3 border">Subject</th>
                      <th className="p-3 border">School</th>
                      <th className="p-3 border">Board</th>
                      <th className="p-3 border">Year</th>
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
            <div className={`p-4 rounded-xl flex items-start gap-4 border mt-4 ${errors.isAgreed ? 'bg-red-50 border-red-300' : 'bg-amber-50 border-amber-200'}`}>
                <input 
                  type="checkbox" 
                  className="w-5 h-5 mt-1 cursor-pointer" 
                  checked={formData.isAgreed}
                  onChange={(e) => setFormData({...formData, isAgreed: e.target.checked})}
                />
                <p className="leading-relaxed">Before submitting please ensure that all fields are filled correctly.</p>
            </div>

            <div className="flex justify-center pt-4">
                <button 
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className={`${isSubmitting ? 'bg-gray-400' : 'bg-emerald-600 hover:bg-emerald-700'} text-white px-12 py-3 rounded-full font-bold shadow-lg transform transition active:scale-95`}
                >
                  {isSubmitting ? "Saving..." : "Update & Next"}
                </button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default QualificationForm;