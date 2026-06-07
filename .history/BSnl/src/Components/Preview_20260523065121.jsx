import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Headerform from "./Header/Headerform";
import NavbarForm from "./Navbar/NavbarForm";
import Footer from "./Footer/Footer";
import axios from "axios";

// Responsive DataRow Component
const DataRow = ({ label, value, colSpan = "3" }) => (
  <tr className="border-b border-gray-300 hover:bg-gray-50 transition-colors text-xs sm:text-sm">
    <td className="p-3 font-medium text-gray-700 bg-gray-50/50 w-36 sm:w-62.5 border-r border-gray-200">
      {label}
    </td>
    <td colSpan={colSpan} className="p-3 text-gray-600 uppercase">
      {value || "-"}
    </td>
  </tr>
);

const Preview = () => {
  const navigate = useNavigate();
  const [isChecked, setIsChecked] = useState(false);
  const [loading, setLoading] = useState(true);

  // 🎯 सभी पेजों का कंबाइंड स्टेट (Combined State for All Pages)
  const [formData, setFormData] = useState({
    post: "",
    regNo: "",
    name: "",
    father: "",
    mother: "",
    marital: "",
    religion: "",
    dob: "",
    gender: "",
    age: "",
    aadhar: "",
    mobile: "",
    email: "",
    citizen: "Yes",
    
    // Address Details
    permanentAddress: "Loading...",
    correspondenceAddress: "Loading...",

    // Languages State
    languages: [],

    // Documents URLs (Backend uploads path)
    photoUrl: "",
    signUrl: ""
  });

  useEffect(() => {
    const fetchAllPagesData = async () => {
      const activeRegNo = localStorage.getItem("regNo");
      if (!activeRegNo) {
        alert("Session expired. Please login again.");
        navigate("/Apply");
        return;
      }

      const cleanReg = String(activeRegNo).trim();

      try {
        // 1. 🎯 Fetch Registration & Personal Details
        const regRes = await axios.get("http://localhost:8000/api/v1/candidate_details/register");
        const candidateList = regRes.data?.data || regRes.data || [];
        const currentCandidate = (Array.isArray(candidateList) ? candidateList : [candidateList]).find(
          u => String(u.registrationno || u.registrationNo || '').trim() === cleanReg
        );

        // 2. 🎯 Fetch Address Details
        let addressStr = { perm: "Not Provided", corr: "Not Provided" };
        try {
          const addrRes = await axios.get(`http://localhost:8000/api/v1/address`); 
          const addrList = addrRes.data?.data || addrRes.data || [];
          const currentAddr = (Array.isArray(addrList) ? addrList : [addrList]).find(
            a => String(a.registrationno || a.registrationNo || '').trim() === cleanReg
          );
          if (currentAddr) {
            addressStr.perm = `${currentAddr.permanent?.houseNo || ""}, ${currentAddr.permanent?.street || ""}, ${currentAddr.permanent?.city || ""}, ${currentAddr.permanent?.state || ""} - ${currentAddr.permanent?.pincode || ""}`.replace(/^,\s*|,\s*$/g, '');
            addressStr.corr = `${currentAddr.correspondence?.houseNo || ""}, ${currentAddr.correspondence?.street || ""}, ${currentAddr.correspondence?.city || ""}, ${currentAddr.correspondence?.state || ""} - ${currentAddr.correspondence?.pincode || ""}`.replace(/^,\s*|,\s*$/g, '');
          }
        } catch (e) { console.error("Address fetch error", e); }

        // 3. 🎯 Fetch Languages
        let langArr = [];
        try {
          const langRes = await axios.get("http://localhost:8000/api/v1/languages");
          const langList = langRes.data?.data || langRes.data || [];
          const currentLang = (Array.isArray(langList) ? langList : [langList]).find(
            l => String(l.registrationno || l.registrationNo || '').trim() === cleanReg
          );
          if (currentLang?.languages) {
            langArr = currentLang.languages; // Expected format: [{name: 'Hindi', read: 'Yes', write: 'Yes'}]
          }
        } catch (e) { console.error("Languages fetch error", e); }

        // 4. 🎯 Fetch Uploaded Documents (Photo & Sign)
        let docsObj = { photo: "", sign: "" };
        try {
          const docsRes = await axios.get("http://localhost:8000/api/v1/docs");
          const docsList = docsRes.data?.data || docsRes.data || [];
          const currentDocs = (Array.isArray(docsList) ? docsList : [docsList]).find(
            d => String(d.registrationno || d.registrationNo || '').trim() === cleanReg
          );
          if (currentDocs) {
            docsObj.photo = currentDocs.photoUrl || currentDocs.photo || "";
            docsObj.sign = currentDocs.signUrl || currentDocs.sign || "";
          }
        } catch (e) { console.error("Docs fetch error", e); }

        // State Mapping
        if (currentCandidate) {
          const fName = currentCandidate.firstName || "";
          const mName = currentCandidate.middleName || "";
          const lName = currentCandidate.lastName || "";
          const fullNm = currentCandidate.fullname || `${fName} ${mName} ${lName}`.replace(/\s+/g, ' ').trim();
          console.log("Fetched Data:", { 
  candidate: currentCandidate, 
  address: currentAddr, 
  lang: currentLang, 
  docs: currentDocs 
});

          setFormData({
            regNo: cleanReg,
            post: currentCandidate.post || "N/A",
            name: fullNm || "N/A",
            father: currentCandidate.fatherName || currentCandidate.father || "N/A",
            mother: currentCandidate.motherName || currentCandidate.mother || "N/A",
            marital: currentCandidate.maritalStatus || "N/A",
            religion: currentCandidate.religion || "N/A",
            dob: currentCandidate.dob || "N/A",
            gender: currentCandidate.gender || "N/A",
            age: currentCandidate.age || "N/A",
            aadhar: currentCandidate.aadharNo || currentCandidate.aadhar || "N/A",
            mobile: currentCandidate.mobile || "N/A",
            email: currentCandidate.email || "N/A",
            citizen: currentCandidate.citizen || "YES",
            permanentAddress: addressStr.perm,
            correspondenceAddress: addressStr.corr,
            languages: langArr,
            photoUrl: docsObj.photo,
            signUrl: docsObj.sign
          });
        }
        setLoading(false);
      } catch (error) {
        console.error("Error combined loading preview data:", error);
        setLoading(false);
      }
    };

    fetchAllPagesData();
  }, [navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 font-bold text-gray-600">
        Loading Full Application Preview...
      </div>
    );
  }

  return (
    <div className="bg-gray-100 min-h-screen flex flex-col font-sans">
      <Headerform regNo={formData.regNo} fullname={formData.name} post={formData.post} />
      <NavbarForm />
      
      <main className="grow py-4 sm:py-6 px-2 sm:px-4">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-200">
            
            {/* Top Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 sm:p-4 bg-gray-50 border-b">
              <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-200 text-center">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Registration No.</p>
                <p className="font-bold text-gray-900 text-sm sm:text-base">{formData.regNo}</p>
              </div>
              <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-200 text-center">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Candidate Name</p>
                <p className="font-bold text-gray-900 text-sm sm:text-base uppercase">{formData.name}</p>
              </div>
              <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-200 text-center">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Post Applied For</p>
                <p className="font-bold text-red-600 text-xs uppercase leading-tight">{formData.post}</p>
              </div>
            </div>

            {/* Notice Section */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg m-3 sm:m-4 p-4 text-center">
              <p className="text-blue-800 text-xs sm:text-sm">
                <span className="text-red-600 font-bold">Preview Notice:</span> Please review all details carefully before final submission. Changes may not be allowed after this.
              </p>
            </div>

            <div className="p-2 sm:p-8">
              <div className="overflow-x-auto border border-gray-300 rounded-lg shadow-inner">
                <table className="w-full border-collapse min-w-187.5 bg-white">
                  <tbody>
                    
                    {/* Top Row With Images Side-by-Side */}
                    <tr className="border-b border-gray-300">
                      <td className="p-3 font-medium text-gray-700 bg-gray-50/50 w-62.5 border-r border-gray-200 text-xs sm:text-sm">Post Applied For</td>
                      <td colSpan="2" className="p-3 text-blue-700 font-bold uppercase text-xs sm:text-sm">{formData.post}</td>
                      <td rowSpan="6" className="p-4 text-center w-48 bg-gray-50/30 border-l border-gray-300 align-top">
                        <div className="space-y-3">
                          <div className="border border-gray-300 p-1 bg-white rounded shadow-sm">
                            {formData.photoUrl ? (
                              <img src={`http://localhost:8000/${formData.photoUrl}`} alt="Candidate" className="w-full h-32 object-contain" />
                            ) : (
                              <div className="w-full h-32 bg-gray-100 flex items-center justify-center text-gray-400 text-[10px] font-bold uppercase">No Photo</div>
                            )}
                          </div>
                          <div className="border border-gray-300 p-1 bg-white rounded shadow-sm">
                            {formData.signUrl ? (
                              <img src={`http://localhost:8000/${formData.signUrl}`} alt="Signature" className="w-full h-12 object-contain" />
                            ) : (
                              <div className="w-full h-12 bg-gray-100 flex items-center justify-center text-gray-400 text-[10px] font-bold uppercase">No Sign</div>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>

                    <DataRow label="Registration No" value={<span className="font-bold text-gray-900">{formData.regNo}</span>} colSpan="2" />
                    <DataRow label="Candidate Name" value={formData.name} colSpan="2" />
                    <DataRow label="Father's Name" value={formData.father} colSpan="2" />
                    <DataRow label="Mother's Name" value={formData.mother} colSpan="2" />
                    <DataRow label="Marital Status" value={formData.marital} colSpan="2" />

                    <DataRow label="Religion" value={formData.religion} />
                    <DataRow label="Date of Birth" value={formData.dob} />
                    <DataRow label="Gender" value={formData.gender} />
                    <DataRow label="Age" value={formData.age} />

                    <tr className="border-b border-gray-300 text-xs sm:text-sm">
                      <td className="p-3 font-medium text-gray-700 bg-gray-50/50 border-r border-gray-200">Aadhar No</td>
                      <td className="p-3 text-gray-600 border-r border-gray-200">[Aadhaar Redacted]</td>
                      <td className="p-3 font-medium text-gray-700 bg-gray-50/50 w-36 border-r border-gray-200">Mobile No</td>
                      <td className="p-3 text-gray-600">{formData.mobile}</td>
                    </tr>
                    
                    <tr className="border-b border-gray-300 text-xs sm:text-sm">
                      <td className="p-3 font-medium text-gray-700 bg-gray-50/50 border-r border-gray-200">Indian Citizen</td>
                      <td className="p-3 text-gray-600 border-r border-gray-200">{formData.citizen}</td>
                      <td className="p-3 font-medium text-gray-700 bg-gray-50/50 w-36 border-r border-gray-200">Email</td>
                      <td className="p-3 text-gray-600 break-all uppercase">{formData.email}</td>
                    </tr>

                    {/* Section: Other Information */}
                    <tr>
                      <td colSpan="4" className="bg-pink-100 p-2 font-bold border-y border-gray-300 text-pink-900 uppercase text-[10px] sm:text-[11px] tracking-wider">Other Information</td>
                    </tr>
                    <tr className="border-b border-gray-300 text-xs sm:text-sm">
                      <td colSpan="3" className="p-3 text-gray-700">Criminal Case pending or convicted?</td>
                      <td className="p-3 text-red-600 font-bold text-center border-l border-gray-200">NO</td>
                    </tr>

                    {/* Section: Languages Row Render Dynamically */}
                    <tr>
                      <td colSpan="4" className="bg-pink-100 p-2 font-bold border-y border-gray-300 text-pink-900 uppercase text-[10px] sm:text-[11px] tracking-wider">Languages Known</td>
                    </tr>
                    <tr className="bg-gray-100 text-center font-bold text-xs text-gray-700 border-b">
                      <td className="p-2 border-r">Sl.No.</td>
                      <td className="p-2 border-r">Language Name</td>
                      <td className="p-2 border-r">Read</td>
                      <td className="p-2">Write</td>
                    </tr>
                    {formData.languages.length > 0 ? (
                      formData.languages.map((lang, idx) => (
                        <tr key={idx} className="text-center text-xs text-gray-600 border-b hover:bg-gray-50 uppercase">
                          <td className="p-2.5 border-r font-medium">{idx + 1}</td>
                          <td className="p-2.5 border-r font-semibold text-gray-800">{lang.name || lang.language}</td>
                          <td className="p-2.5 border-r">{lang.read || "YES"}</td>
                          <td className="p-2.5">{lang.write || "YES"}</td>
                        </tr>
                      ))
                    ) : (
                      <tr className="text-center text-xs text-gray-400 border-b">
                        <td colSpan="4" className="p-3 italic">No languages data fetched. Default: Hindi/English is set.</td>
                      </tr>
                    )}

                    {/* Address Section */}
                    <tr>
                      <td colSpan="4" className="text-pink-900 p-2 font-bold border-y border-gray-300 bg-pink-100 uppercase text-[10px] sm:text-[11px]">Address Details</td>
                    </tr>
                    <tr className="border-b border-gray-300 text-xs sm:text-sm">
                      <td colSpan="2" className="p-4 border-r border-gray-200 align-top bg-white">
                        <span className="block font-bold text-[10px] text-gray-400 uppercase mb-2 tracking-wide">Permanent Address</span>
                        <p className="text-gray-700 leading-relaxed font-medium uppercase">{formData.permanentAddress}</p>
                      </td>
                      <td colSpan="2" className="p-4 align-top bg-white">
                        <span className="block font-bold text-[10px] text-gray-400 uppercase mb-2 tracking-wide">Correspondence Address</span>
                        <p className="text-gray-700 leading-relaxed font-medium uppercase">{formData.correspondenceAddress}</p>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Declaration & Action Button */}
              <div className="mt-8 bg-amber-50 border border-amber-200 rounded-xl p-4 sm:p-6 shadow-sm">
                <div className="flex items-start gap-3 sm:gap-4 mb-6">
                  <input
                    type="checkbox"
                    id="confirm"
                    className="w-5 h-5 mt-1 accent-emerald-600 shrink-0 cursor-pointer"
                    checked={isChecked}
                    onChange={(e) => setIsChecked(e.target.checked)}
                  />
                  <label htmlFor="confirm" className="text-xs sm:text-sm text-gray-700 leading-relaxed cursor-pointer font-medium text-justify">
                    I hereby declare that all the information provided in this application is true, complete and correct to the best of my knowledge and belief.
                  </label>
                </div>

                <div className="text-center">
                  <button
                    onClick={() => isChecked && navigate("/payment")}
                    disabled={!isChecked}
                    className={`w-full sm:w-auto px-12 sm:px-20 py-3 sm:py-4 rounded-full font-bold uppercase tracking-widest transition-all shadow-lg ${
                      isChecked 
                        ? "bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95 shadow-emerald-200" 
                        : "bg-gray-300 text-gray-500 cursor-not-allowed shadow-none"
                    }`}
                  >
                    Proceed to Payment
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Preview;