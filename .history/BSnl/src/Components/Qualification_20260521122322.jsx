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

  // 🎯 टॉप इंफो और प्री-फ़िल डेटा के लिए लाइव स्टेट
  const [candidateInfo, setCandidateInfo] = useState({
    regNo: "",
    name: "Loading...",
    post: "Loading...",
    category: "Loading...",
    pwbd: "Loading..."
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

  // 🎯 useEffect: पिछले पेजों (Basic Registration + Other Details) का डेटा लाइव फ़ेच करना
  useEffect(() => {
    const fetchAllLiveDetails = async () => {
      const activeRegNo = localStorage.getItem("regNo");
      if (!activeRegNo) {
        alert("Session expired. Please login again.");
        navigate("/Apply");
        return;
      }

      const cleanReg = String(activeRegNo).trim();

      try {
        // 1️⃣ API Call: बेसिक डिटेल्स (Name & Post) के लिए
        const regResponse = await axios.get("http://localhost:8000/api/v1/candidate_details/register");
        let candidatesList = regResponse.data?.data || regResponse.data || [];
        if (!Array.isArray(candidatesList)) candidatesList = [candidatesList];

        const currentCandidate = candidatesList.find(
          user => String(user.registrationno || user.registrationNo || '').trim() === cleanReg
        );

        let liveName = "N/A";
        let livePost = "N/A";
        let liveCategory = "PENDING";
        let livePwbd = "PENDING";

        if (currentCandidate) {
          const fName = currentCandidate.firstName || "";
          const mName = currentCandidate.middleName || "";
          const lName = currentCandidate.lastName || "";
          liveName = currentCandidate.fullname || `${fName} ${mName} ${lName}`.replace(/\s+/g, ' ').trim();
          livePost = currentCandidate.post || "N/A";
        }

        // 2️⃣ API Call: Step 3 से Category और PwD स्टेटस लाइव निकालने के लिए
        try {
          const otherDetailsResponse = await axios.get(`http://localhost:8000/api/v1/otherdetails/${cleanReg}`);
          if (otherDetailsResponse.data && otherDetailsResponse.data.success) {
            const otherDbData = otherDetailsResponse.data.data;
            liveCategory = (otherDbData.category || "GENERAL").toUpperCase();
            livePwbd = (otherDbData.is_pwd || "NO").toUpperCase();
          }
        } catch (err) {
          console.log("Other details not filled yet or endpoint error.");
        }

        // 3️⃣ स्टेट अपडेट करें जो स्क्रीन पर लाइव दिखेगा
        setCandidateInfo({
          regNo: cleanReg,
          name: liveName,
          post: livePost,
          category: liveCategory,
          pwbd: livePwbd
        });

        // 4️⃣ API Call: अगर क्वालिफिकेशन पहले से सेव है, तो उसे फॉर्म में वापस दिखाना (GET)
        try {
          const qualResponse = await axios.get(`http://localhost:8000/api/v1/qualification/${cleanReg}`);
          if (qualResponse.data && qualResponse.data.success && qualResponse.data.data) {
            const savedData = qualResponse.data.data;
            // यदि बैकएंड से JSON स्ट्रिंग आ रही है तो उसे ऑब्जेक्ट में बदलें, अन्यथा डायरेक्ट सेट करें
            setFormData({
              tenth: typeof savedData.tenth === 'string' ? JSON.parse(savedData.tenth) : savedData.tenth || { ...initialRow },
              twelfth: typeof savedData.twelfth === 'string' ? JSON.parse(savedData.twelfth) : savedData.twelfth || { ...initialRow },
              ca_cma: typeof savedData.ca_cma === 'string' ? JSON.parse(savedData.ca_cma) : savedData.ca_cma || { ...initialRow },
              gpaFormat: savedData.gpa_format || savedData.gpaFormat || "",
              isAgreed: true
            });
          }
        } catch (e) {
          console.log("No previous qualification data found, rendering empty form.");
        }

        setLoading(false);
      } catch (error) {
        console.error("Error fetching live workflow details:", error);
        setLoading(false);
      }
    };

    fetchAllLiveDetails();
  }, [navigate]);

  // 🎯 इनपुट चेंज हैंडलर + ऑटो प्रतिशत कैलकुलेशन
  const handleInputChange = (section, field, value) => {
    setFormData((prev) => {
      const updatedSection = { ...prev[section], [field]: value };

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

 // 5. Handle Submit (Updated to package data properly for the Controller)
  const handleSubmit = async (e) => {
    e.preventDefault();
    const isValid = validateForm(); 

    if (isValid) {
      // 🎯 Grouping the structural data objects together to match Controller destructuring
      const payload = {
        registrationno: topHeaderInfo.regNo,
        
        personalDetails: {
          religion: personalDetails.religion,
          father_name: personalDetails.father_name,
          mother_name: personalDetails.mother_name,
          gender: personalDetails.gender,
          marital_status: personalDetails.marital_status,
          adhar_card: personalDetails.adhar_card,
          mark1: personalDetails.mark1,
          mark2: personalDetails.mark2
        },

        languages: languages, // Sending the array directly, backend handles stringifying

        familyDetails: familyMembers.filter(m => m.name && m.name.trim() !== ""),

        addressData: {
          PermanentfullAddress: addressData.permanent.address,
          PermanentState: addressData.permanent.state,
          PermanentDistrict: addressData.permanent.district,
          PermanentPincode: addressData.permanent.pincode ? parseInt(addressData.permanent.pincode, 10) : null,
          CorrespondanceAddress: addressData.correspondence.address,
          CorrancepondanceState: addressData.correspondence.state,
          CorrencepondaceDistrict: addressData.correspondence.district,
          CorrencepondacePincode: addressData.correspondence.pincode ? parseInt(addressData.correspondence.pincode, 10) : null
        }
      };

      try {
        console.log("Submitting Schema Matched Data:", payload);
        const response = await axios.post('http://localhost:8000/api/v1/personalinfo', payload);
        
        if (response.data && response.data.success) {
          alert("Data saved successfully!");
          localStorage.removeItem("draft_personalDetails");
          navigate('/otherdetails');
        } else {
          alert(response.data.message || "Failed to save data.");
        }
      } catch (error) {
        console.error("Backend Connection Error:", error);
        alert(error.response?.data?.message || "Server connection error.");
      }
    } else {
      alert("Please check all mandatory fields."); 
      window.scrollTo({ top: 0, behavior: 'smooth' });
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
              <p className="font-bold text-blue-900 text-sm mt-0.5 tracking-wide">{candidateInfo.regNo}</p>
            </div>
            <div className="p-3 bg-white rounded-xl border border-gray-200 shadow-sm">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Candidate Name</p>
              <p className="font-bold text-gray-700 text-sm uppercase mt-0.5">{candidateInfo.name}</p>
            </div>
            <div className="p-3 bg-white rounded-xl border border-gray-200 shadow-sm">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Post Applied For</p>
              <p className="font-bold text-red-600 text-sm uppercase mt-0.5">{candidateInfo.post}</p>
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
              
              {/* Category Applied (Auto-filled & Live Read Only) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center border-b pb-4 md:border-none md:pb-0">
                <label className="text-gray-700 font-bold text-sm tracking-wide">
                  Category you applied
                </label>
                <div className="md:col-span-2">
                  <input
                    type="text"
                    value={candidateInfo.category}
                    readOnly
                    className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-100 text-sm font-black text-emerald-700 tracking-wider outline-none"
                  />
                </div>
              </div>

              {/* Physical Disability (Auto-filled & Live Read Only) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center border-b pb-4 md:border-none md:pb-0">
                <label className="text-gray-700 font-bold text-sm tracking-wide">
                  Physical Disability (PwBD)
                </label>
                <div className="md:col-span-2">
                  <input
                    type="text"
                    value={candidateInfo.pwbd}
                    readOnly
                    className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-100 text-sm font-black text-amber-700 tracking-wider outline-none"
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

              {/* Notice Box */}
              <div className="bg-gradient-to-r from-blue-50 to-sky-50 border border-blue-200 rounded-xl p-4 mt-4">
                <p className="bg-blue-600 text-white p-2.5 font-bold rounded-lg text-xs sm:text-sm uppercase tracking-wider mb-3 shadow-inner"> 
                  Prescribed Qualification for the post: {candidateInfo.post}
                </p>
                <div className="text-gray-700 text-xs sm:text-sm font-medium space-y-2 leading-relaxed">
                  <p>CA/CMA candidates must be Indian nationals with the required qualification from a recognized Indian institute/university completed by the application closing date.</p>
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