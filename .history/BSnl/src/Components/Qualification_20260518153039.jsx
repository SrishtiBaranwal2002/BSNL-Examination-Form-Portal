import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Footer from "./Footer/Footer";
import Headerform from "./Header/Headerform";
import NavbarForm from "./Navbar/NavbarForm";
import axios from 'axios';

const QualificationForm = () => {
  const navigate = useNavigate();
  
  // 🎯 Top Header & Live Form Info State (यूजर का पर्सनल और कैटेगरी डेटा यहाँ स्टोर होगा)
  const [topHeaderInfo, setTopHeaderInfo] = useState({
    regNo: "Loading...",
    fullname: "Loading...",
    post: "Loading...",
    category: "Loading...",        // 👈 कैटेगरी के लिए जोड़ा गया
    physical_disability: "Loading..." // 👈 PwD स्टेटस के लिए जोड़ा गया
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const initialRow = {
    subject: "", school: "", board: "", year: "",
    totalMarks: "", obtained: "", percentage: "",
    mode: "Regular", years: "",
  };

  const [formData, setFormData] = useState({
    tenth: { ...initialRow },
    twelfth: { ...initialRow },
    ca_cma: { ...initialRow },
    gpaFormat: "", 
    isAgreed: false,
  });

  const [errors, setErrors] = useState({});

  // 🎯 useEffect: LocalStorage से regNo लेकर डेटाबेस से कैंडिडेट का सारा पर्सनल डेटा लाइव फ़ेच करना
  useEffect(() => {
    const fetchCandidateAllDetails = async () => {
      const activeRegNo = localStorage.getItem("regNo");
      
      if (!activeRegNo) {
        alert("Session expired. Please login again.");
        navigate("/Apply");
        return;
      }

      try {
        // 1. रजिस्ट्रेशन डिटेल्स से नाम और पोस्ट लाएँ
        const regResponse = await axios.get("http://localhost:8000/api/v1/candidate_details/register");
        let regData = regResponse.data?.data || regResponse.data || [];
        if (!Array.isArray(regData)) regData = [regData];

        const currentReg = regData.find(
          user => String(user.registrationno || user.registrationNo || '').trim() === String(activeRegNo).trim()
        );

        // 2. 'Other Details' API से कैटेगरी और PwD स्टेटस लाएँ 
        let categoryFetched = "N/A";
        let pwdFetched = "N/A";
        try {
          const otherDetailsResponse = await axios.get("http://localhost:8000/api/v1/otherdetails");
          let otherData = otherDetailsResponse.data?.data || otherDetailsResponse.data || [];
          if (!Array.isArray(otherData)) otherData = [otherData];

          const currentOther = otherData.find(
            info => String(info.registrationno || info.registrationNo || '').trim() === String(activeRegNo).trim()
          );

          if (currentOther) {
            categoryFetched = currentOther.category || "N/A";
            pwdFetched = currentOther.physical_disability || "N/A";
          }
        } catch (err) {
          console.error("Other details fetched failed, using defaults", err);
        }

        // 3. स्टेट को लाइव डेटा से अपडेट करें
        if (currentReg) {
          const fName = currentReg.firstName || "";
          const mName = currentReg.middleName || "";
          const lName = currentReg.lastName || "";
          const computedFullName = currentReg.fullname || `${fName} ${mName} ${lName}`.replace(/\s+/g, ' ').trim();

          setTopHeaderInfo({
            regNo: activeRegNo,
            fullname: computedFullName || "N/A",
            post: currentReg.post || "N/A",
            category: categoryFetched,
            physical_disability: pwdFetched
          });
        } else {
          setTopHeaderInfo({
            regNo: activeRegNo,
            fullname: "Not Found",
            post: "Not Found",
            category: categoryFetched,
            physical_disability: pwdFetched
          });
        }

      } catch (error) {
        console.error("Error fetching header info:", error);
        setTopHeaderInfo({ 
          regNo: activeRegNo, fullname: "Error", post: "Error", category: "Error", physical_disability: "Error" 
        });
      }
    };

    fetchCandidateAllDetails();
  }, [navigate]);

  // 🎯 फ़ील्ड चेंज हैंडलर (परसेंटेज कैलकुलेशन के साथ)
  const handleInputChange = (section, field, value) => {
    setFormData((prev) => {
      const updatedSection = { ...prev[section], [field]: value };
      
      if (field === "totalMarks" || field === "obtained") {
        const total = field === "totalMarks" ? parseFloat(value) : parseFloat(updatedSection.totalMarks);
        const obt = field === "obtained" ? parseFloat(value) : parseFloat(updatedSection.obtained);
        
        if (total && obt) {
          updatedSection.percentage = ((obt / total) * 100).toFixed(2);
        } else {
          updatedSection.percentage = "";
        }
      }
      return { ...prev, [section]: updatedSection };
    });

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
      setLoading(true);
      try {
        const payload = {
          registrationno: topHeaderInfo.regNo,
          ...formData
        };
        const response = await axios.post("http://localhost:8000/api/v1/qualification", payload);
        
        if (response.status === 200 || response.status === 201) {
          setMessage("✅ Qualification details saved successfully!");
          setTimeout(() => navigate("/Docs"), 1500); 
        }
      } catch (error) {
        if (error.response) {
          setMessage("❌ Error: " + (error.response.data.message || "Server Error"));
        } else {
          setMessage("❌ Request failed: Backend server error.");
        }
      } finally {
        setLoading(false);
      }
    } else {
      setMessage("❌ Please fill all mandatory fields.");
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const renderRow = (section, label, isMandatory) => (
    <tr key={section} className="hover:bg-gray-50">
      <td className={`border p-2 font-bold text-xs ${isMandatory ? "bg-blue-600 text-white text-center" : "bg-gray-100 text-gray-700 text-center"}`}>
        {label} {isMandatory && <span className="text-red-300">*</span>}
      </td>
      {Object.keys(initialRow).map((field) => (
        <td key={field} className="border p-1">
          {field === "mode" ? (
            <select
              value={formData[section][field]}
              onChange={(e) => handleInputChange(section, field, e.target.value)}
              className="w-full p-1 border rounded text-xs outline-none focus:border-blue-500"
            >
              <option value="Regular">Regular</option>
              <option value="Part Time">Part Time</option>
            </select>
          ) : field === "percentage" ? (
            <input
              type="text"
              readOnly
              value={formData[section][field]}
              className="w-full p-1 border rounded text-xs outline-none bg-gray-100 font-bold text-center"
              placeholder="%"
            />
          ) : (
            <input
              type={field === "totalMarks" || field === "obtained" ? "number" : "text"}
              value={formData[section][field]}
              onChange={(e) => handleInputChange(section, field, e.target.value)}
              className={`w-full p-1 border rounded text-xs outline-none ${
                errors[`${section}.${field}`] ? "border-red-500 bg-red-50" : "border-gray-300 focus:border-blue-500"
              }`}
              placeholder={field === "totalMarks" ? "Total" : field === "obtained" ? "Obtained" : field}
            />
          )}
        </td>
      ))}
    </tr>
  );

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col font-sans text-sm">
      {/* Header & Navbar Sync */}
      <Headerform regNo={topHeaderInfo.regNo} fullname={topHeaderInfo.fullname} post={topHeaderInfo.post} />
      <NavbarForm />

      <main className="grow py-8 px-4">
        <div className="max-w-7xl mx-auto space-y-6">
          
          {/* Main Card */}
          <div className="max-w-6xl mx-auto bg-white shadow-2xl rounded-xl p-6 md:p-8 border border-gray-200">
            
            {/* 🎯 टॉप हेडर लाइव इंफो सेक्शन */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 text-center">
              <div className="p-3 bg-blue-50 rounded-lg border border-gray-200 shadow-sm">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Registration No.</p>
                <p className="font-bold text-blue-900 text-sm uppercase">{topHeaderInfo.regNo}</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg border border-gray-200 shadow-sm">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Candidate Name</p>
                <p className="font-bold text-gray-700 text-sm uppercase">{topHeaderInfo.fullname}</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg border border-gray-200 shadow-sm">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Post Applied For</p>
                <p className="font-bold text-red-600 text-sm uppercase">{topHeaderInfo.post}</p>
              </div>
            </div>

            {message && (
              <div className={`p-3 rounded-lg font-bold text-center mb-4 ${message.includes('✅') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-700'}`}>
                {message}
              </div>
            )}

            {/* 🎯 पर्सनल और कैटेगरी बॉक्स (डेटाबेस से लाइव वैल्यू के साथ) */}
            <div className="bg-white rounded-xl space-y-4 border p-5 mb-6 shadow-sm">
              
              {/* Row 1: Category Selection */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                <label className="text-gray-700 font-bold">Category you applied</label>
                <div className="md:col-span-2">
                  <input
                    type="text"
                    value={topHeaderInfo.category} // 👈 लाइव कैटेगरी
                    readOnly
                    className="w-full p-2.5 border border-gray-300 rounded-md bg-gray-50 text-sm font-bold text-emerald-700 outline-none uppercase"
                  />
                </div>
              </div>

              {/* Row 2: Physical Disability status */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                <label className="text-gray-700 font-bold">Physical Disability (PwD)</label>
                <div className="md:col-span-2">
                  <input
                    type="text"
                    value={topHeaderInfo.physical_disability} // 👈 लाइव PwD स्टेटस
                    readOnly
                    className="w-full p-2.5 border border-gray-300 rounded-md bg-gray-50 text-sm font-bold text-blue-800 outline-none uppercase"
                  />
                </div>
              </div>

              {/* Row 3: GPA Question */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center pt-2 border-t">
                <label className="text-gray-700 font-bold leading-tight">
                  Have you received your Marksheets in GPA format for the qualifying degree? <span className="text-red-600">*</span>
                </label>
                <div className="md:col-span-2">
                  <select 
                    name="gpaFormat"
                    required
                    value={formData.gpaFormat || ''}
                    onChange={(e) => setFormData({...formData, gpaFormat: e.target.value})}
                    className={`w-full p-2.5 border rounded-md text-sm outline-none focus:ring-2 focus:ring-emerald-500 ${errors.gpaFormat ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                  >
                    <option value="">-- Select --</option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>
              </div>

              <div className="bg-blue-100 p-3 w-full font-bold rounded-lg text-blue-900 text-xs sm:text-sm"> 
                Prescribed Qualification for the post (Financial Stream - Senior Executive Trainee)
              </div>
              
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-5 w-full text-xs sm:text-sm text-gray-800 space-y-3">
                <p className="font-semibold">
                  CA/CMA candidates for SET_DR must be Indian nationals with the required qualification from a recognized Indian institute/university (Central/State Act, Parliament Act, or UGC Section 3 deemed university) completed by the application closing date.
                </p>
                <div className="bg-white border border-amber-300 rounded-lg p-3 flex flex-col sm:flex-row gap-2 items-start shadow-sm">
                  <span className="text-red-700 font-bold uppercase tracking-wide shrink-0">Note:</span>
                  <span className="font-medium text-gray-700">
                    Convert CGPA to percentage using the formula of a recognized Indian institute/university completed by the application closing date.
                  </span>
                </div>
              </div>
            </div>

            {/* Step Header */}
            <div className="bg-emerald-600 p-3.5 rounded-lg mb-4">
              <h2 className="text-white font-bold text-base uppercase tracking-wider text-center">Step 4: Qualification Details</h2>
            </div>

            {/* Qualification Table */}
            <div className="overflow-x-auto border rounded-lg shadow-sm">
              <table className="w-full border-collapse text-left">
                <thead className="bg-gray-100 text-gray-700 font-bold text-xs uppercase border-b text-center">
                  <tr>
                    <th className="p-3 border">Qualification</th>
                    <th className="p-3 border">Subject/Degree</th>
                    <th className="p-3 border">School/College</th>
                    <th className="p-3 border">Board/University</th>
                    <th className="p-3 border">Passing Year</th>
                    <th className="p-3 border">Total</th>
                    <th className="p-3 border">Obtained</th>
                    <th className="p-3 border">%</th>
                    <th className="p-3 border">Mode</th>
                    <th className="p-3 border">Duration (Yrs)</th>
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
            <div className={`p-4 rounded-xl flex items-start gap-3 border mt-6 ${errors.isAgreed ? 'border-red-400 bg-red-50' : 'border-amber-200 bg-amber-50'}`}>
              <input 
                type="checkbox" 
                id="isAgreed"
                className="w-5 h-5 cursor-pointer accent-emerald-600 shrink-0 mt-0.5" 
                checked={formData.isAgreed}
                onChange={(e) => setFormData({...formData, isAgreed: e.target.checked})}
              />
              <label htmlFor="isAgreed" className="text-xs text-gray-700 font-medium leading-relaxed cursor-pointer">
                Before submitting, please ensure that all fields are filled correctly. Additionally, double-check that the filled data is completely accurate.
              </label>
            </div>

            {/* Action Button */}
            <div className="flex justify-center pt-6">
              <button 
                onClick={handleSubmit}
                disabled={loading}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-16 py-3 rounded-full font-bold shadow-lg transform transition active:scale-95 uppercase tracking-wider text-sm disabled:opacity-50"
              >
                {loading ? "Saving..." : "Save & Next Step"}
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