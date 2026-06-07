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

  // 🎯 useEffect: पिछले पेजों का डेटा लाइव फ़ेच करना और सेव्ड डेटा को री-पॉपुलेट करना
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
            
            // ✅ फ्लैट डेटाबेस रिस्पॉन्स को फ्रंटएंड के नेस्टेड स्टेट स्ट्रक्चर में परफेक्टली मैप करें
            setFormData({
              tenth: {
                subject: savedData.tenth_subject || "",
                school: savedData.tenth_school || "",
                board: savedData.tenth_board || "",
                year: savedData.tenth_year || "",
                totalMarks: savedData.tenth_total || "",
                obtained: savedData.tenth_obtained || "",
                percentage: savedData.tenth_percentage || "",
                mode: savedData.tenth_mode || "Regular",
                years: savedData.tenth_years || ""
              },
              twelfth: {
                subject: savedData.twelfth_subject || "",
                school: savedData.twelfth_school || "",
                board: savedData.twelfth_board || "",
                year: savedData.twelfth_year || "",
                totalMarks: savedData.twelfth_total || "",
                obtained: savedData.twelfth_obtained || "",
                percentage: savedData.twelfth_percentage || "",
                mode: savedData.twelfth_mode || "Regular",
                years: savedData.twelfth_years || ""
              },
              ca_cma: {
                subject: savedData.ca_subject || "",
                school: savedData.ca_school || "",
                board: savedData.ca_board || "",
                year: savedData.ca_year || "",
                totalMarks: savedData.ca_total || "",
                obtained: savedData.ca_obtained || "",
                percentage: savedData.ca_percentage || "",
                mode: savedData.ca_mode || "Regular",
                years: savedData.ca_years || ""
              },
              gpaFormat: savedData.gpa_format || "",
              isAgreed: true
            });
          }
        } catch (e) {
          console.log("No previous qualification data found, rendering empty form.", e);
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
const handleSubmit = async (e) => {
  e.preventDefault();
  if (validate()) {
    setLoading(true);
    
    // डेटा को 'Flatten' करें ताकि बैकएंड इसे आसानी से पढ़ सके
    const payload = {
      registrationno: candidateInfo.regNo,
      // 10th
      tenth_subject: formData.tenth.subject,
      tenth_school: formData.tenth.school,
      tenth_board: formData.tenth.board,
      tenth_year: formData.tenth.year,
      tenth_total: formData.tenth.totalMarks,
      tenth_obtained: formData.tenth.obtained,
      tenth_percentage: formData.tenth.percentage,
      tenth_mode: formData.tenth.mode,
      tenth_years: formData.tenth.years,
      // 12th
      twelfth_subject: formData.twelfth.subject,
      twelfth_school: formData.twelfth.school,
      twelfth_board: formData.twelfth.board,
      twelfth_year: formData.twelfth.year,
      twelfth_total: formData.twelfth.totalMarks,
      twelfth_obtained: formData.twelfth.obtained,
      twelfth_percentage: formData.twelfth.percentage,
      twelfth_mode: formData.twelfth.mode,
      twelfth_years: formData.twelfth.years,
      // CA
      ca_subject: formData.ca_cma.subject,
      ca_school: formData.ca_cma.school,
      ca_board: formData.ca_cma.board,
      ca_year: formData.ca_cma.year,
      ca_total: formData.ca_cma.totalMarks,
      ca_obtained: formData.ca_cma.obtained,
      ca_percentage: formData.ca_cma.percentage,
      ca_mode: formData.ca_cma.mode,
      ca_years: formData.ca_cma.years,
      
      gpaFormat: formData.gpaFormat
    };
      try {
        const payload = {
          registrationno: candidateInfo.regNo,
          ...formData
        };
        
       
        console.log("SENDING TO BACKEND:", payload); // ⚠️ Yahan check karein kya 'twelfth' object ke andar data hai?
        const qualResponse = await axios.get(`http://localhost:8000/api/v1/qualification/${cleanReg}`);
  console.log("🔥 Backend से मिला डेटा:", qualResponse.data);
       const response = await axios.post('http://localhost:8000/api/v1/candidate_details/register', finalData);
        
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

          {message && (
            <div className={`p-4 mb-4 rounded-xl text-center font-bold text-sm border shadow-sm ${message.includes("✅") ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-red-50 text-red-800 border-red-200"}`}>
              {message}
            </div>
          )}

          <div className="bg-white shadow-xl rounded-2xl border border-gray-200 overflow-hidden p-4 sm:p-8">
            <div className="space-y-4">
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center border-b pb-4 md:border-none md:pb-0">
                <label className="text-gray-700 font-bold text-sm tracking-wide">Category you applied</label>
                <div className="md:col-span-2">
                  <input
                    type="text"
                    value={candidateInfo.category}
                    readOnly
                    className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-100 text-sm font-black text-emerald-700 tracking-wider outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center border-b pb-4 md:border-none md:pb-0">
                <label className="text-gray-700 font-bold text-sm tracking-wide">Physical Disability (PwBD)</label>
                <div className="md:col-span-2">
                  <input
                    type="text"
                    value={candidateInfo.pwbd}
                    readOnly
                    className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-100 text-sm font-black text-amber-700 tracking-wider outline-none"
                  />
                </div>
              </div>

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

              <div className="bg-gradient-to-r from-blue-50 to-sky-50 border border-blue-200 rounded-xl p-4 mt-4">
                <p className="bg-blue-600 text-white p-2.5 font-bold rounded-lg text-xs sm:text-sm uppercase tracking-wider mb-3 shadow-inner"> 
                  Prescribed Qualification for the post: {candidateInfo.post}
                </p>
                <div className="text-gray-700 text-xs sm:text-sm font-medium space-y-2 leading-relaxed">
                  <p>CA/CMA candidates must be Indian nationals with the required qualification from a recognized Indian institute/university completed by the application closing date.</p>
                </div>
              </div>
            </div>

            <div className="bg-emerald-600 p-4 rounded-xl mb-4 mt-8 shadow-md">
              <h2 className="text-white font-bold text-base sm:text-lg uppercase tracking-widest text-center sm:text-left">
                Step 4: Qualification Details
              </h2>
            </div>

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