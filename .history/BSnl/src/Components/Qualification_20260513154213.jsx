import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Footer from "./Footer/Footer";
import Headerform from "./Header/Headerform";
import NavbarForm from "./Navbar/NavbarForm";
import axios from 'axios';

const QualificationForm = () => {
  const navigate = useNavigate();

  // Initial State for each row
  const initialRow = {
    subject: "", school: "", board: "", year: "",
    totalMarks: "", obtained: "", percentage: "",
    mode: "Regular", years: "",
  };

  const [formData, setFormData] = useState({
    tenth: { ...initialRow },
    twelfth: { ...initialRow },
    ca_cma: { ...initialRow },
    gpaFormat: "", // New field for the GPA question
    isAgreed: false,
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  // Input change handler with auto-calculation for percentage
  const handleInputChange = (section, field, value) => {
    setFormData((prev) => {
      const updatedSection = { ...prev[section], [field]: value };
      
      // Auto-calculate percentage if Total and Obtained are entered
      if (field === "totalMarks" || field === "obtained") {
        const total = field === "totalMarks" ? parseFloat(value) : parseFloat(prev[section].totalMarks);
        const obt = field === "obtained" ? parseFloat(value) : parseFloat(prev[section].obtained);
        if (total > 0 && obt >= 0) {
          updatedSection.percentage = ((obt / total) * 100).toFixed(2);
        }
      }

      return { ...prev, [section]: updatedSection };
    });

    // Clear error for this field
    if (errors[`${section}.${field}`]) {
      setErrors((prev) => {
        const newErrs = { ...prev };
        delete newErrs[`${section}.${field}`];
        return newErrs;
      });
    }
  };

  const validate = () => {
    let newErrors = {};
    const mandatorySections = ["tenth", "ca_cma"];

    mandatorySections.forEach((section) => {
      Object.keys(initialRow).forEach((field) => {
        // Exclude percentage from mandatory check as it's auto-filled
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
    setServerError("");

    if (validate()) {
      setLoading(true);
      try {
        // Change URL to your specific backend endpoint (e.g., /api/v1/qualification)
        const response = await axios.post("http://localhost:8000/api/v1/qualification", formData);

        if (response.data.success || response.status === 201) {
          navigate("/Docs"); // Success redirect
        }
      } catch (error) {
        console.error("Submission error:", error);
        const msg = error.response?.data?.message || "Something went wrong on the server.";
        setServerError(msg);
        alert(`❌ Error: ${msg}`);
      } finally {
        setLoading(false);
      }
    } else {
      alert("Please fill all mandatory fields marked in red.");
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const renderRow = (section, label, isMandatory) => (
    <tr key={section}>
      <td className={`border p-2 font-semibold text-xs ${isMandatory ? "bg-sky-500 text-white" : "bg-gray-100"}`}>
        {label} {isMandatory && <sup className="text-red-600">*</sup>}
      </td>
      {Object.keys(initialRow).map((field) => (
        <td key={field} className="border p-1">
          {field === "mode" ? (
            <select
              value={formData[section][field]}
              onChange={(e) => handleInputChange(section, field, e.target.value)}
              className="w-full p-1 border rounded text-[10px] outline-none"
            >
              <option value="Regular">Regular</option>
              <option value="Part Time">Part Time</option>
            </select>
          ) : (
            <input
              type={field === "totalMarks" || field === "obtained" || field === "percentage" ? "number" : "text"}
              value={formData[section][field]}
              readOnly={field === "percentage"} // Percentage calculate ho raha hai isliye read-only
              onChange={(e) => handleInputChange(section, field, e.target.value)}
              className={`w-full p-1 border rounded text-[10px] outline-none ${
                errors[`${section}.${field}`] ? "border-red-500 bg-red-50" : "border-gray-300"
              } ${field === "percentage" ? "bg-gray-50" : ""}`}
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
          <div className="max-w-5xl mx-auto bg-white shadow-md rounded-xl p-6 mt-4">
            
            {/* Candidate Info */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 text-center">
              <div className="p-3 bg-blue-50 rounded-lg border border-gray-200">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Registration No.</p>
                <p className="font-bold text-gray-700 text-sm">2621111234</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg border border-gray-200">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Candidate Name</p>
                <p className="font-bold text-gray-700 text-sm">SRISHTI BARANWAL</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg border border-gray-200">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Post Applied For</p>
                <p className="font-bold text-gray-700 text-sm">SENIOR EXECUTIVE</p>
              </div>
            </div>

            <div className="bg-white shadow-sm rounded-lg p-4 space-y-4 border">
              {/* Category & Disability (Read Only) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <label className="text-xs font-bold text-gray-600 mb-1">Category</label>
                  <input type="text" value="General" readOnly className="p-2 border rounded bg-gray-100 text-sm outline-none" />
                </div>
                <div className="flex flex-col">
                  <label className="text-xs font-bold text-gray-600 mb-1">Physical Disability</label>
                  <input type="text" value="No" readOnly className="p-2 border rounded bg-gray-100 text-sm outline-none" />
                </div>
              </div>

              {/* GPA Question */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <label className="text-gray-700 font-medium text-sm">
                  Have you received your Marksheets in GPA format? <span className="text-red-600">*</span>
                </label>
                <select 
                  value={formData.gpaFormat}
                  onChange={(e) => {
                    setFormData({...formData, gpaFormat: e.target.value});
                    setErrors({...errors, gpaFormat: false});
                  }}
                  className={`p-2 border rounded-md text-sm outline-none ${errors.gpaFormat ? "border-red-500" : "border-gray-300"}`}
                >
                  <option value="">-- Select --</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>
            </div>

            <div className="bg-emerald-600 p-3 rounded-lg mb-2 mt-8">
              <h2 className="text-white font-bold text-md uppercase tracking-wider">Step 4: Qualification Details</h2>
            </div>

            <div className="overflow-x-auto border rounded-lg bg-white mb-6">
              <table className="w-full border-collapse">
                <thead className="bg-gray-50 text-[11px] uppercase text-gray-600">
                  <tr>
                    <th className="p-2 border">Qualification</th>
                    <th className="p-2 border">Subject</th>
                    <th className="p-2 border">School</th>
                    <th className="p-2 border">Board</th>
                    <th className="p-2 border">Year</th>
                    <th className="p-2 border">Total</th>
                    <th className="p-2 border">Obtained</th>
                    <th className="p-2 border">%</th>
                    <th className="p-2 border">Mode</th>
                    <th className="p-2 border">Years</th>
                  </tr>
                </thead>
                <tbody>
                  {renderRow("tenth", "10th", true)}
                  {renderRow("twelfth", "12th / Diploma", false)}
                  {renderRow("ca_cma", "CA / CMA", true)}
                </tbody>
              </table>
            </div>

            {/* Declaration */}
            <div className={`p-4 rounded-lg flex items-start gap-4 border ${errors.isAgreed ? 'bg-red-50 border-red-300' : 'bg-amber-50 border-amber-200'}`}>
              <input 
                type="checkbox" 
                className="w-5 h-5 mt-1 cursor-pointer" 
                checked={formData.isAgreed}
                onChange={(e) => setFormData({...formData, isAgreed: e.target.checked})}
              />
              <p className="text-xs text-gray-700 leading-relaxed font-medium">
                I hereby declare that all fields are filled correctly to the best of my knowledge. I understand that providing false data may lead to disqualification.
              </p>
            </div>

            {/* Submit Button */}
            <div className="flex flex-col items-center pt-8">
              {serverError && <p className="text-red-600 mb-4 font-bold text-sm">{serverError}</p>}
              <button 
                onClick={handleSubmit}
                disabled={loading}
                className={`${loading ? 'bg-gray-400' : 'bg-emerald-600 hover:bg-emerald-700'} text-white px-16 py-3 rounded-full font-bold shadow-lg transition active:scale-95`}
              >
                {loading ? "Saving Data..." : "Update & Next"}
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