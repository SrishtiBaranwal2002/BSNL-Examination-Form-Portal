import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Footer from "./Footer/Footer";
import Headerform from "./Header/Headerform";
import NavbarForm from "./Navbar/NavbarForm";
import axios from 'axios';

const QualificationForm = () => {
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  // टॉप इंफो और प्री-फ़िल डेटा के लिए स्टेट
  const [candidateInfo, setCandidateInfo] = useState({
    regNo: "",
    name: "",
    post: "",
    category: "",
    pwbd: ""
  });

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

  // 🎯 useEffect: पिछले पेजों का डेटा लाइव फ़ेच करना
  useEffect(() => {
    const fetchCandidateData = async () => {
      const activeRegNo = localStorage.getItem("regNo");
      if (!activeRegNo) {
        alert("Session expired. Please login again.");
        navigate("/Apply");
        return;
      }

      const cleanReg = String(activeRegNo).trim();

      try {
        const response = await axios.get("http://localhost:8000/api/v1/candidate_details/register");
        let candidatesList = response.data?.data || response.data || [];
        if (!Array.isArray(candidatesList)) candidatesList = [candidatesList];

        const currentCandidate = candidatesList.find(
          user => String(user.registrationno || user.registrationNo || '').trim() === cleanReg
        );

        if (currentCandidate) {
          const fName = currentCandidate.firstName || "";
          const mName = currentCandidate.middleName || "";
          const lName = currentCandidate.lastName || "";
          const computedFullName = currentCandidate.fullname || `${fName} ${mName} ${lName}`.replace(/\s+/g, ' ').trim();

          setCandidateInfo({
            regNo: cleanReg,
            name: computedFullName || "N/A",
            post: currentCandidate.post || "N/A",
            category: (currentCandidate.category || "GENERAL").toUpperCase(),
            pwbd: (currentCandidate.pwbd || currentCandidate.isPwbd || "NO").toUpperCase()
          });

          // अगर क्वालिफिकेशन का डेटा पहले से सेव है, तो उसे प्री-फ़िल करना (Optional)
          try {
            const qualResponse = await axios.get(`http://localhost:8000/api/v1/qualification/${cleanReg}`);
            if (qualResponse.data?.data) {
              setFormData(qualResponse.data.data);
            }
          } catch (e) {
            console.log("No previous qualification data found, fresh form enabled.");
          }
        }
        setLoading(false);
      } catch (error) {
        console.error("Error fetching live workflow details:", error);
        setLoading(false);
      }
    };

    fetchCandidateData();
  }, [navigate]);

  // 🎯 इनपुट चेंज हैंडलर + ऑटो प्रतिशत कैलकुलेशन
  const handleInputChange = (section, field, value) => {
    setFormData((prev) => {
      const updatedSection = { ...prev[section], [field]: value };

      // अगर Total या Obtained मार्क्स बदले हैं, तो प्रतिशत खुद कैलकुलेट होगा
      if (field === "totalMarks" || field === "obtained") {
        const total = parseFloat(field === "totalMarks" ? value : prev[section].totalMarks);
        const obtained = parseFloat(field === "obtained" ? value : prev[section].obtained);

        if (total > 0 && obtained >= 0) {
          updatedSection.percentage = ((obtained / total) * 100).toFixed(2);
        } else {
          updatedSection.percentage = "";
        }
      }

      return {
        ...prev,
        [section]: updatedSection,
      };
    });

    if (errors[`${section}.${field}`]) {
      const newErrors = { ...errors };
      delete newErrors[`${section}.${field}`];
      setErrors(newErrors);
    }
  };

  const validate = () => {
    let newErrors = {};
    // 10th और CA/CMA अनिवार्य (Mandatory) हैं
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
        // डेटाबेस में रजिस्ट्रेशन नंबर के साथ क्वालिफिकेशन भेजना
        const payload = {
          registrationNo: candidateInfo.regNo,
          ...formData
        };
        
        const response = await axios.post("http://localhost:8000/api/v1/qualification", payload);
        
        if (response.status === 200 || response.status === 201) {
          setMessage("✅ Data saved successfully!");
          setTimeout(() => navigate("/Docs"), 1500); 
        }
      } catch (error) {
        if (error.response) {
          setMessage("❌ Error: " + (error.response.data.message || "Server Error"));
        } else {
          setMessage("❌ Request failed: Make sure Backend server is active");
        }
      } finally {
        setLoading(false);
      }
    } else {
      setMessage("❌ Please fill all mandatory fields correctly.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const renderRow = (section, label, isMandatory) => (
    <tr key={section} className="hover:bg-gray-50/50 transition-colors">
      <td className={`border p-3 font-bold text-xs sm:text-sm text-center tracking-wide ${isMandatory ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700"}`}>
        {label} {isMandatory && <span className="text-red-400 font-black">*</span>}
      </td>
      {Object.keys(initialRow).map((field) => (
        <td key={field} className="border p-2">
          {field === "mode" ? (
            <select
              value={formData[section][field]}
              onChange={(e) => handleInputChange(section, field, e.target.value)}
              className="w-full p-2 border border-gray-300 rounded text-xs bg-white outline-none focus:ring-1 focus:ring-blue-500 font-medium"
            >
              <option value="Regular">Regular</option>
              <option value="Part Time">Part Time</option>
              <option value="Distance">Distance</option>
            </select>
          ) : field === "percentage" ? (
            <input
              type="text"
              readOnly
              value={formData[section][field]}
              className="w-full p-2 border border-gray-200 rounded text-xs bg-gray-100 text-gray-800 font-bold text-center outline-none"
              placeholder="Auto %"
            />
          ) : (
            <input
              type={field === "totalMarks" || field === "obtained" ? "number" : "text"}
              value={formData[section][field]}
              onChange={(e) => handleInputChange(section, field, e.target.value)}
              className={`w-full p-2 border rounded text-xs outline-none uppercase transition-all ${
                errors[`${section}.${field}`] 
                  ? "border-red-500 bg-red-50 animate-shake" 
                  : "border-gray-300 focus:border-blue-500"
              }`}
              placeholder={
                field === "subject" ? "Subject/Degree" :
                field === "school" ? "School/College" :
                field === "board" ? "Board/Univ" :
                field === "year" ? "Passing Year" :
                field === "totalMarks" ? "Total" :
                field === "obtained" ? "Obtained" : "Duration Years"
              }
            />
          )}
        </td>
      ))}
    </tr>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 font-bold text-gray-600">
        Loading Educational Qualification Desk...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col font-sans">
      <Headerform regNo={candidateInfo.regNo} fullname={candidateInfo.name} post={candidateInfo.post} />
      <NavbarForm />

      <main className="grow py-6 px-2 sm:px-4">
        <div className="max-w-7xl mx-auto">
          
          {/* Top Info Grid - Live Synchronized */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 text-center">
            <div className="p-3 bg-white rounded-xl border border-gray-200 shadow-sm">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Registration No.</p>
              <p className="font-bold text-gray-800 text-sm mt-0.5">{candidateInfo.regNo}</p>
            </div>
            <div className="p-3 bg-white rounded-xl border border-gray-200 shadow-sm">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Candidate Name</p>
              <p className="font-bold text-gray-800 text-sm uppercase mt-0.5">{candidateInfo.name}</p>
            </div>
            <div className="p-3 bg-white rounded-xl border border-gray-200 shadow-sm">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Post Applied For</p>
              <p className="font-bold text-red-600 text-xs uppercase mt-0.5">{candidateInfo.post}</p>
            </div>
          </div>

          {/* Alert Status Banner */}
          {message && (
            <div className={`p-4 mb-4 rounded-xl text-center font-bold text-sm border shadow-sm ${message.includes("✅") ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-red-50 text-red-800 border-red-200"}`}>
              {message}
            </div>
          )}

          {/* Form Content Card */}
          <div className="bg-white shadow-xl rounded-2xl border border-gray-200 overflow-hidden p-4 sm:p-8">
            <div className="space-y-4">
              
              {/* Category Applied (Auto-filled & Read Only) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center border-b pb-4 md:border-none md:pb-0">
                <label className="text-gray-700 font-bold text-sm tracking-wide">
                  Category you applied
                </label>
                <div className="md:col-span-2">
                  <input
                    type="text"
                    value={candidateInfo.category}
                    readOnly
                    className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-100 text-sm font-black text-gray-800 tracking-wider outline-none"
                  />
                </div>
              </div>

              {/* Physical Disability (Auto-filled & Read Only) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center border-b pb-4 md:border-none md:pb-0">
                <label className="text-gray-700 font-bold text-sm tracking-wide">
                  Physical Disability (PwBD)
                </label>
                <div className="md:col-span-2">
                  <input
                    type="text"
                    value={candidateInfo.pwbd}
                    readOnly
                    className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-100 text-sm font-black text-gray-800 tracking-wider outline-none"
                  />
                </div>
              </div>

              {/* GPA Question Dropdown */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                <label className="text-gray-700 text-sm font-semibold leading-tight">
                  Have you received your Marksheets in GPA format for the qualifying degree? <span className="text-red-600 font-bold">*</span>
                </label>
                <div className="md:col-span-2">
                  <select 
                    name="gpaFormat"
                    required
                    value={formData.gpaFormat}
                    onChange={(e) => setFormData({...formData, gpaFormat: e.target.value})}
                    className={`w-full p-2.5 border rounded-lg text-sm bg-white font-medium focus:ring-2 focus:ring-blue-500 outline-none transition-all ${errors.gpaFormat ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                  >
                    <option value="">-- Select --</option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>
              </div>

              {/* Prescribed Eligibility Notice Box */}
              <div className="bg-gradient-to-r from-blue-50 to-sky-50 border border-blue-200 rounded-xl p-4 mt-4">
                <p className="bg-blue-600 text-white p-2.5 font-bold rounded-lg text-xs sm:text-sm uppercase tracking-wider mb-3 shadow-inner"> 
                  Prescribed Qualification for the post: {candidateInfo.post}
                </p>
                <div className="text-gray-700 text-xs sm:text-sm font-medium space-y-2 leading-relaxed">
                  <p>CA/CMA candidates for SET_DR must be Indian nationals with the required qualification from a recognized Indian institute/university (Central/State Act, Parliament Act, or UGC Section 3 deemed university) completed by the application closing date.</p>
                  
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 sm:p-4 flex gap-2.5 items-start mt-4">
                    <span className="text-amber-800 font-black uppercase text-xs sm:text-sm tracking-wider shrink-0 mt-0.5">
                      Note:
                    </span>
                    <span className="text-gray-600 font-semibold text-xs sm:text-sm">
                      Convert CGPA to percentage using the formula of a recognized Indian institute/university completed by the application closing date.
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Header: Qualification Details */}
            <div className="bg-emerald-600 p-4 rounded-xl mb-4 mt-8 shadow-md">
              <h2 className="text-white font-bold text-base sm:text-lg uppercase tracking-widest text-center sm:text-left">
                Step 4: Qualification Details
              </h2>
            </div>

            {/* Matrix Data Table */}
            <div className="overflow-x-auto border border-gray-300 rounded-xl shadow-inner bg-white">
              <table className="w-full border-collapse min-w-[1000px]">
                <thead className="bg-gray-100 border-b border-gray-300 text-gray-700 text-xs uppercase tracking-wider font-bold">
                  <tr>
                    <th className="p-3 border text-center w-36">Qualification</th>
                    <th className="p-3 border text-left">Subject/Degree name</th>
                    <th className="p-3 border text-left">School/College Name</th>
                    <th className="p-3 border text-left">Board/University Name</th>
                    <th className="p-3 border text-center w-28">Passing Year</th>
                    <th className="p-3 border text-center w-24">Total Marks</th>
                    <th className="p-3 border text-center w-24">Obtained</th>
                    <th className="p-3 border text-center w-24">% Score</th>
                    <th className="p-3 border text-center w-32">Course Mode</th>
                    <th className="p-3 border text-center w-28">Duration (Yrs)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {renderRow("tenth", "10th", true)}
                  {renderRow("twelfth", "12th / Diploma", false)}
                  {renderRow("ca_cma", "CA / CMA", true)}
                </tbody>
              </table>
            </div>

            {/* Declaration Checkbox */}
            <div className={`p-4 rounded-xl flex items-start gap-4 border mt-8 transition-all ${errors.isAgreed ? 'bg-red-50 border-red-300' : 'bg-amber-50 border-amber-200'}`}>
              <input 
                type="checkbox" 
                id="isAgreed"
                className="w-5 h-5 mt-0.5 accent-emerald-600 cursor-pointer shrink-0" 
                checked={formData.isAgreed}
                onChange={(e) => setFormData({...formData, isAgreed: e.target.checked})}
              />
              <label htmlFor="isAgreed" className="text-xs sm:text-sm leading-relaxed text-amber-900 font-semibold cursor-pointer text-justify">
                Before submitting, please ensure that all fields are filled correctly. Additionally, double-check that the filled educational data matches perfectly with your genuine legal marksheets.
              </label>
            </div>

            {/* Action Submit Button */}
            <div className="flex justify-center pt-8">
              <button 
                onClick={handleSubmit}
                disabled={loading}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-16 py-3.5 rounded-full font-bold uppercase tracking-widest shadow-lg transform transition active:scale-95 disabled:bg-gray-400"
              >
                {loading ? "Saving Details..." : "Update & Next"}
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