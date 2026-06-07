import React, { useState, useEffect, useRef } from 'react';
import Headerform from './Header/Headerform';
import NavbarForm from './Navbar/NavbarForm';
import { useNavigate } from "react-router-dom";
import Footer from './Footer/Footer';
import axios from 'axios';

const Personalinfo = () => {
  const navigate = useNavigate();

  // 🎯 Registration Top Info State
  const [topHeaderInfo, setTopHeaderInfo] = useState({
    regNo: "Loading...",
    fullname: "Loading...",
    post: "Loading..."
  });

  // // 1. Form States
  // const [personalDetails, setPersonalDetails] = useState({
  //   religion: "",
  //   fatherName: "",
  //   motherName: "",
  //   gender: "",
  //   maritalStatus: "",
  //   adharCard: "",
  //   mark1: "",
  //   mark2: ""
  // });

  // राज्यों को शुरू में खाली रखें
const [personalDetails, setPersonalDetails] = useState({
  religion: "", fatherName: "", motherName: "", gender: "", maritalStatus: "", adharCard: "", mark1: "", mark2: ""
});

// पेज लोड होने पर डेटा सेट करने का मास्टर लॉजिक
useEffect(() => {
  const loadFormData = async () => {
    const activeRegNo = localStorage.getItem("regNo");
    if (!activeRegNo) return;

    try {
      // 1. पहले DB से डेटा मांगें
      const response = await axios.get(`http://localhost:8000/api/v1/personalinfo/${activeRegNo}`);
      if (response.data && response.data.success && response.data.data?.personalDetails) {
        setPersonalDetails(response.data.data.personalDetails);
        return; // अगर DB में मिल गया तो यहीं रुक जाएं
      }
    } catch (err) {
      console.log("DB data not found, checking local draft...");
    }

    // 2. अगर DB में नहीं मिला, तब LocalStorage का ड्राफ्ट चेक करें
    const localDraft = localStorage.getItem("draft_personalDetails");
    if (localDraft) {
      setPersonalDetails(JSON.parse(localDraft));
    }
  };

  loadFormData();
}, []);

  const [languages, setLanguages] = useState([
    { id: 1, name: '', read: false, write: false, speak: false, mandatory: true },
    { id: 2, name: '', read: false, write: false, speak: false, mandatory: false },
    { id: 3, name: '', read: false, write: false, speak: false, mandatory: false },
  ]);

  // 🎯 Dynamic State for Family Details (शुरुआत में 2 खाली रो मिलेंगी)
  const [familyMembers, setFamilyMembers] = useState([
    { name: '', age: '', relation: '', occupation: '', location: '' },
    { name: '', age: '', relation: '', occupation: '', location: '' }
  ]);

  const [addressData, setAddressData] = useState({
    permanent: { address: '', state: '', district: '', pincode: '' },
    correspondence: { address: '', state: '', district: '', pincode: '' },
    isSame: false
  });

  const [isAgreed, setIsAgreed] = useState(false);
  const [errors, setErrors] = useState({});

  const states = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", 
    "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", 
    "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", 
    "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", 
    "Uttar Pradesh", "Uttarakhand", "West Bengal"
  ];

  // 2. useEffect to fetch Registration Data on Load
  useEffect(() => {
    const fetchRegistrationDetails = async () => {
      const activeRegNo = localStorage.getItem("regNo");
      
      if (!activeRegNo) {
        alert("Session expired. Please login again.");
        navigate("/Apply");
        return;
      }

      try {
        const response = await axios.get("http://localhost:8000/api/v1/candidate_details/register");
        
        if (response.data && Array.isArray(response.data)) {
          const currentCandidate = response.data.find(user => user.registrationno === activeRegNo);
          
          if (currentCandidate) {
            const computedFullName = currentCandidate.fullname || 
              `${currentCandidate.firstName || ''} ${currentCandidate.middleName || ''} ${currentCandidate.lastName || ''}`.trim();

            setTopHeaderInfo({
              regNo: currentCandidate.registrationno || "N/A",
              fullname: computedFullName || "N/A",
              post: currentCandidate.post || "N/A"
            });
          } else {
            setTopHeaderInfo({ regNo: activeRegNo, fullname: "Not Found", post: "Not Found" });
          }
        }
      } catch (error) {
        console.error("Error fetching header info:", error);
        setTopHeaderInfo({ regNo: activeRegNo, fullname: "Error Loading", post: "Error Loading" });
      }
    };

    fetchRegistrationDetails();
  }, [navigate]);

  useEffect(() => {
  const fetchSavedPersonalData = async () => {
    const activeRegNo = localStorage.getItem("regNo");
    if (!activeRegNo) return;

    try {
      const response = await axios.get(`http://localhost:8000/api/v1/personalinfo/${activeRegNo}`);
      
      // 1. पहले कंसोल में चेक करें कि बैकएंड असल में क्या भेज रहा है
      console.log("DB Response Data:", response.data);

      if (response.data && response.data.success) {
        // मान लेते हैं कि बैकएंड response.data.data के अंदर ऑब्जेक्ट भेज रहा है
        const dbData = response.data.data.personalDetails || response.data.personalDetails; 
        
        if (dbData) {
          // 2. 🎯 यहाँ ध्यान से देखें कि DB के वेरिएबल्स का नाम क्या है!
          setPersonalDetails({
            religion: dbData.religion || "",
            fatherName: dbData.fatherName || dbData.father_name || "", // दोनों केस संभालें
            motherName: dbData.motherName || dbData.mother_name || "",
            gender: dbData.gender || "",
            maritalStatus: dbData.maritalStatus || dbData.marital_status || "",
            adharCard: dbData.adharCard || dbData.adhar_card || "",
            mark1: dbData.mark1 || dbData.identification_mark1 || "",
            mark2: dbData.mark2 || dbData.identification_mark2 || ""
          });
        }
      }
    } catch (error) {
      console.error("Error fetching personal info from DB:", error);
    }
  };

  fetchSavedPersonalData();
}, []); // खाली एरे ताकि यह पेज लोड होते ही सिर्फ एक बार चले

  // 3. Handlers
  const handlePersonalChange = (e) => {
    const { name, value } = e.target;
    let finalValue = value;
    
    if (name === 'adharCard') finalValue = value.replace(/\D/g, '').slice(0, 12);
    if (['fatherName', 'motherName', 'mark1', 'mark2'].includes(name)) finalValue = value.toUpperCase();

    setPersonalDetails(prev => ({ ...prev, [name]: finalValue }));

    if (finalValue !== "") {
      setErrors(prev => {
        const newErrs = { ...prev };
        delete newErrs[name];
        return newErrs;
      });
    }
  };

  const handleLanguageChange = (id, field, value) => {
    setLanguages(prev => prev.map(l => (l.id === id ? { ...l, [field]: value } : l)));
    if (errors.languages) setErrors(prev => ({ ...prev, languages: null }));
  };

  // 🎯 Family Inputs Change Handler
  const handleFamilyChange = (index, field, value) => {
    const updatedMembers = [...familyMembers];
    // उम्र इनपुट में केवल नंबर अलाउ करने के लिए
    if (field === 'age') {
      updatedMembers[index][field] = value.replace(/\D/g, '').slice(0, 3);
    } else {
      updatedMembers[index][field] = value.toUpperCase(); // ऑटो कैपिटल अक्षरों के लिए
    }
    setFamilyMembers(updatedMembers);
  };

  // 🎯 नया फैमिली मेंबर रो जोड़ने के लिए
  const addFamilyMember = () => {
    setFamilyMembers([...familyMembers, { name: '', age: '', relation: '', occupation: '', location: '' }]);
  };

  // 🎯 किसी विशिष्ट मेंबर को एरे से हटाने के लिए 
  const removeFamilyMember = (index) => {
    if (familyMembers.length <= 1) {
      alert("At least one member row is required.");
      return;
    }
    const updatedMembers = familyMembers.filter((_, i) => i !== index);
    setFamilyMembers(updatedMembers);
  };

  const handleAddressChange = (section, field, value) => {
    let val = value;
    if (field === 'pincode') val = value.replace(/\D/g, '').slice(0, 6);
    
    setAddressData(prev => {
      const newData = { ...prev };
      newData[section][field] = val;
      if (newData.isSame && section === 'permanent') {
        newData.correspondence = { ...newData.permanent };
      }
      return newData;
    });

    const errKey = section === 'permanent' ? `perm_${field.slice(0, 3)}` : `corr_${field.slice(0, 3)}`;
    if (errors[errKey]) setErrors(prev => ({ ...prev, [errKey]: false }));
  };

  const handleSameAddressToggle = (e) => {
    const checked = e.target.checked;
    setAddressData(prev => ({
      ...prev,
      isSame: checked,
      correspondence: checked ? { ...prev.permanent } : prev.correspondence
    }));
  };

  // 4. Validation Logic
  const validateForm = () => {
    let newErrors = {};

    if (!personalDetails.religion) newErrors.religion = "Required";
    if (!personalDetails.fatherName || personalDetails.fatherName.length < 3) newErrors.fatherName = "Required";
    if (!personalDetails.motherName || personalDetails.motherName.length < 3) newErrors.motherName = "Required";
    if (!personalDetails.gender) newErrors.gender = "Required";
    if (!personalDetails.maritalStatus) newErrors.maritalStatus = "Required";
    if (personalDetails.adharCard.length !== 12) newErrors.adharCard = "Invalid Adhar";
    if (!personalDetails.mark1) newErrors.mark1 = "Required";

    const mandatoryLang = languages.find(l => l.mandatory);
    if (!mandatoryLang.name || (!mandatoryLang.read && !mandatoryLang.write && !mandatoryLang.speak)) {
      newErrors.languages = "Provide mandatory language with at least one skill.";
    }

    if (!addressData.permanent.address) newErrors.perm_add = true;
    if (!addressData.permanent.state) newErrors.perm_sta = true;
    if (addressData.permanent.pincode.length !== 6) newErrors.perm_pin = true;

    if (!isAgreed) newErrors.agreement = "Check declaration";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 5. Handle Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const isValid = validateForm(); 

    if (isValid) {
      // पेलोड में अब परिवार का डायनेमिक डेटा भी जा रहा है 
      const payload = {
        registrationno: topHeaderInfo.regNo, 
        personalDetails,
        languages,
        familyDetails: familyMembers.filter(m => m.name.trim() !== ""), // केवल वो भेजें जिसमें नाम भरा हो
        addressData
      };

      try {
        console.log("Submitting Data:", payload);
        const response = await axios.post('http://localhost:8000/api/v1/personalinfo', payload);
        
        if (response.data.success) {
          alert("Data saved successfully!");
          navigate('/otherdetails');
        } else {
          alert(response.data.message || "Failed to save data. Please try again.");
        }
      } catch (error) {
        console.error("Backend Error:", error);
        alert(error.response?.data?.message || "Server connection error. Please try later.");
      }
    } else {
      alert("Please check all mandatory fields."); 
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 pb-10">
      <Headerform />
      <NavbarForm />

      <main className="p-4">
        <form onSubmit={handleSubmit} className="max-w-5xl mx-auto bg-white shadow-md rounded-xl p-6 mt-4">
          
          {/* Top Info Section */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 text-center mt-4">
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
         
          {/* Personal Details Table */}
          <div className="overflow-x-auto shadow-md rounded-lg border border-gray-200 mb-10">
            <table className="w-full text-left border-collapse bg-white">
              <thead>
                <tr><th colSpan="4" className="font-bold p-4 bg-blue-100 text-lg">Personal Details</th></tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {/* Religion */}
                <tr className="flex flex-col md:table-row">
                  <td className="py-3 px-4 font-medium text-gray-700 w-full md:w-1/4">Religion</td>
                  <td className="py-2 px-4 w-full md:w-1/2">
                    <select
                      name="religion"
                      value={personalDetails.religion}
                      onChange={handlePersonalChange}
                      className={`w-full p-2 border rounded-md text-sm outline-none focus:ring-2 ${errors.religion ? 'border-red-500 ring-red-50' : 'border-gray-300 focus:ring-blue-500'}`}
                    >
                      <option value="">-- Select Religion --</option>
                      <option value="Hinduism">Hinduism</option>
                      <option value="Islam">Islam</option>
                      <option value="Christianity">Christianity</option>
                      <option value="Sikhism">Sikhism</option>
                      <option value="Buddhism">Buddhism</option>
                      <option value="Jainism">Jainism</option>
                      <option value="Other">Other</option>
                    </select>
                  </td>
                  <td className="hidden md:table-cell py-3 px-1 text-red-500 font-bold">*</td>
                  <td className="py-1 px-4 w-full md:w-1/4 h-6">
                    {errors.religion && <span className="text-[11px] text-red-500 italic">Cannot be blank</span>}
                  </td>
                </tr>

                {/* Father's Name */}
                <tr className="flex flex-col md:table-row">
                  <td className="py-3 px-4 font-medium text-gray-700">Father/Husband's Name</td>
                  <td className="py-2 px-4">
                    <input
                      type="text"
                      name="fatherName"
                      value={personalDetails.fatherName}
                      onChange={handlePersonalChange}
                      className={`w-full p-2 border rounded-md text-sm outline-none ${errors.fatherName ? 'border-red-500' : 'border-gray-300'}`}
                      placeholder="Enter Father/Husband's Name"
                    />
                  </td>
                  <td className="hidden md:table-cell py-3 px-1 text-red-500 font-bold">*</td>
                  <td className="py-1 px-4">
                    {errors.fatherName && <span className="text-[11px] text-red-500 italic">Cannot be blank</span>}
                  </td>
                </tr>

                {/* Mother's Name */}
                <tr className="flex flex-col md:table-row">
                  <td className="py-3 px-4 font-medium text-gray-700">Mother's Name</td>
                  <td className="py-2 px-4">
                    <input
                      type="text"
                      name="motherName"
                      value={personalDetails.motherName}
                      onChange={handlePersonalChange}
                      className={`w-full p-2 border rounded-md text-sm outline-none ${errors.motherName ? 'border-red-500' : 'border-gray-300'}`}
                      placeholder="Enter Mother's Name"
                    />
                  </td>
                  <td className="hidden md:table-cell py-3 px-1 text-red-500 font-bold">*</td>
                  <td className="py-1 px-4">
                    {errors.motherName && <span className="text-[11px] text-red-500 italic">Cannot be blank</span>}
                  </td>
                </tr>

                {/* Gender */}
                <tr className="flex flex-col md:table-row">
                  <td className="py-3 px-4 font-medium text-gray-700">Gender</td>
                  <td className="py-2 px-4">
                    <div className={`flex items-center space-x-4 p-2 border rounded-md ${errors.gender ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}>
                      {['Male', 'Female', 'Others'].map((g) => (
                        <label key={g} className="flex items-center cursor-pointer text-sm">
                          <input 
                            type="radio" 
                            name="gender" 
                            value={g} 
                            checked={personalDetails.gender === g}
                            onChange={handlePersonalChange}
                            className="w-4 h-4 mr-2 accent-blue-600" 
                          />
                          {g}
                        </label>
                      ))}
                    </div>
                  </td>
                  <td className="hidden md:table-cell py-3 px-1 text-red-500 font-bold">*</td>
                  <td className="py-1 px-4">{errors.gender && <span className="text-[11px] text-red-500 italic">Selection required</span>}</td>
                </tr>

                {/* Marital Status */}
                <tr className="flex flex-col md:table-row">
                  <td className="py-3 px-4 font-medium text-gray-700">Marital Status</td>
                  <td className="py-2 px-4">
                    <select
                      name="maritalStatus"
                      value={personalDetails.maritalStatus}
                      onChange={handlePersonalChange}
                      className={`w-full p-2 border rounded-md text-sm outline-none ${errors.maritalStatus ? 'border-red-500' : 'border-gray-300'}`}
                    >
                      <option value="">-- Select Status --</option>
                      <option value="Married">Married</option>
                      <option value="Unmarried">Unmarried</option>
                      <option value="Divorced">Divorced</option>
                    </select>
                  </td>
                  <td className="hidden md:table-cell py-3 px-1 text-red-500 font-bold">*</td>
                  <td className="py-1 px-4">{errors.maritalStatus && <span className="text-[11px] text-red-500 italic">Required</span>}</td>
                </tr>

                {/* Adhar Card */}
                <tr className="flex flex-col md:table-row">
                  <td className="py-3 px-4 font-medium text-gray-700">Adhar Card No.</td>
                  <td className="py-2 px-4">
                    <input
                      type="text"
                      name="adharCard"
                      maxLength={12}
                      value={personalDetails.adharCard}
                      onChange={handlePersonalChange}
                      placeholder="12 digit Adhar No."
                      className={`w-full p-2 border rounded-md text-sm outline-none ${errors.adharCard ? 'border-red-500' : 'border-gray-300'}`}
                    />
                  </td>
                  <td className="hidden md:table-cell py-3 px-1 text-red-500 font-bold">*</td>
                  <td className="py-1 px-4">{errors.adharCard && <span className="text-[11px] text-red-500 italic">Valid 12 digits required</span>}</td>
                </tr>

                {/* Identification Marks */}
                <tr className="flex flex-col md:table-row">
                  <td className="py-3 px-4 font-medium text-gray-700">Identification Mark 1</td>
                  <td className="py-2 px-4">
                    <input
                      type="text"
                      name="mark1"
                      value={personalDetails.mark1}
                      onChange={handlePersonalChange}
                      className={`w-full p-2 border rounded-md text-sm outline-none ${errors.mark1 ? 'border-red-500' : 'border-gray-300'}`}
                      placeholder="e.g. Mole on neck"
                    />
                  </td>
                  <td className="hidden md:table-cell py-3 px-1 text-red-500 font-bold">*</td>
                  <td className="py-1 px-4">{errors.mark1 && <span className="text-[11px] text-red-500 italic">Required</span>}</td>
                </tr>
                <tr className="flex flex-col md:table-row">
                  <td className="py-3 px-4 font-medium text-gray-700">Identification Mark 2</td>
                  <td className="py-2 px-4">
                    <input
                      type="text"
                      name="mark2"
                      value={personalDetails.mark2}
                      onChange={handlePersonalChange}
                      className="w-full p-2 border border-gray-300 rounded-md text-sm outline-none"
                      placeholder="Optional"
                    />
                  </td>
                  <td className="hidden md:table-cell py-3 px-1 text-red-500 font-bold"></td>
                  <td className="py-1 px-4"></td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Languages Section */}
          <div className="max-w-5xl mx-auto mb-10 border border-gray-400">
            <div className="flex justify-between items-center bg-blue-100 p-4 rounded-t-lg">
              <h2 className="text-lg font-bold">Languages Known Details</h2>
              {errors.languages && <span className="text-red-600 text-xs font-bold animate-pulse">⚠️ {errors.languages}</span>}
            </div>
            <div className="border bg-white overflow-hidden ">
              <table className="w-full text-sm text-left">
                <thead className="bg-pink-100 uppercase text-[11px] font-bold border-b text-gray-600">
                  <tr>
                    <th className="p-4 text-center w-20 ">Sl.No</th>
                    <th className="p-4">Language Name</th>
                    <th className="p-4 text-center">Read</th>
                    <th className="p-4 text-center">Write</th>
                    <th className="p-4 text-center">Speak</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {languages.map((lang, idx) => (
                    <tr key={lang.id}>
                      <td className="p-4 text-center font-bold text-gray-400">{idx + 1}</td>
                      <td className="p-4">
                        <input 
                          type="text" 
                          value={lang.name} 
                          onChange={(e) => handleLanguageChange(lang.id, 'name', e.target.value.toUpperCase())} 
                          className={`w-full border rounded-md px-3 py-2 outline-none ${errors.languages && lang.mandatory && !lang.name ? 'border-red-500 bg-red-50' : 'border-gray-300'}`} 
                          placeholder={lang.mandatory ? "REQUIRED" : "Optional"} 
                        />
                      </td>
                      {['read', 'write', 'speak'].map(skill => (
                        <td key={skill} className="p-4 text-center">
                          <input 
                            type="checkbox" 
                            checked={lang[skill]} 
                            onChange={(e) => handleLanguageChange(lang.id, skill, e.target.checked)} 
                            className="w-5 h-5 cursor-pointer accent-emerald-600" 
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 🎯 Family Tree Section - NOW DYNAMIC WITH AUTOMATIC SL.NO */}
          <div className="max-w-5xl mx-auto mb-10 border border-gray-400 rounded-lg overflow-hidden shadow-sm">
            <div className="flex justify-between items-center bg-blue-100 p-4 border-b border-gray-400">
              <h2 className="text-lg font-bold text-gray-800">Family Trees</h2>
              <button
                type="button"
                onClick={addFamilyMember}
                className="bg-blue-600 text-white px-4 py-1.5 rounded-md font-semibold text-xs hover:bg-blue-700 active:scale-95 transition-all shadow"
              >
                + Add Member
              </button>
            </div>
            <div className="w-full overflow-x-auto bg-white">
              <table className="w-full border-collapse min-w-175"> 
                <thead>
                  <tr className="bg-pink-100 text-sm font-bold text-gray-700">
                    <th className="border border-gray-400 p-3 w-16 text-center">Sl.No.</th>
                    <th className="border border-gray-400 p-3 text-left">Name</th>
                    <th className="border border-gray-400 p-3 w-24">Age</th>
                    <th className="border border-gray-400 p-3 text-left">Relation</th>
                    <th className="border border-gray-400 p-3 text-left">Occupation</th>
                    <th className="border border-gray-400 p-3 text-left">Location</th>
                    <th className="border border-gray-400 p-3 w-20 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {familyMembers.map((member, index) => (
                    <tr key={index} className="hover:bg-gray-50 transition-colors">
                      {/* 🎯 ऑटोमैटिक इंक्रीमेंट होने वाला सीरियल नंबर */}
                      <td className="border border-gray-300 p-2 text-center text-sm font-bold text-gray-500 bg-gray-50">
                        {index + 1}
                      </td>
                      <td className="border border-gray-300 p-2">
                        <input
                          type="text"
                          value={member.name}
                          onChange={(e) => handleFamilyChange(index, 'name', e.target.value)}
                          placeholder="Member Name"
                          className="w-full p-1.5 border border-gray-300 rounded text-xs uppercase outline-none focus:border-blue-500"
                        />
                      </td>
                      <td className="border border-gray-300 p-2">
                        <input
                          type="text"
                          value={member.age}
                          maxLength={3}
                          onChange={(e) => handleFamilyChange(index, 'age', e.target.value)}
                          placeholder="Age"
                          className="w-full p-1.5 border border-gray-300 rounded text-xs text-center outline-none focus:border-blue-500"
                        />
                      </td>
                      <td className="border border-gray-300 p-2">
                        <input
                          type="text"
                          value={member.relation}
                          onChange={(e) => handleFamilyChange(index, 'relation', e.target.value)}
                          placeholder="e.g. FATHER / BROTHER"
                          className="w-full p-1.5 border border-gray-300 rounded text-xs uppercase outline-none focus:border-blue-500"
                        />
                      </td>
                      <td className="border border-gray-300 p-2">
                        <input
                          type="text"
                          value={member.occupation}
                          onChange={(e) => handleFamilyChange(index, 'occupation', e.target.value)}
                          placeholder="Occupation"
                          className="w-full p-1.5 border border-gray-300 rounded text-xs uppercase outline-none focus:border-blue-500"
                        />
                      </td>
                      <td className="border border-gray-300 p-2">
                        <input
                          type="text"
                          value={member.location}
                          onChange={(e) => handleFamilyChange(index, 'location', e.target.value)}
                          placeholder="City / State"
                          className="w-full p-1.5 border border-gray-300 rounded text-xs uppercase outline-none focus:border-blue-500"
                        />
                      </td>
                      <td className="border border-gray-300 p-2 text-center">
                        <button
                          type="button"
                          onClick={() => removeFamilyMember(index)}
                          className="bg-red-100 text-red-600 hover:bg-red-600 hover:text-white px-2 py-1 rounded text-[11px] font-bold transition-all"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Address Details */}
          <div className="bg-blue-100 p-3 border border-gray-400 flex justify-between items-center mt-10">
            <h2 className="font-bold uppercase tracking-wider">Address Details</h2>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input type="checkbox" checked={addressData.isSame} onChange={handleSameAddressToggle} className="accent-amber-400 w-4 h-4" />
              <span>Same as Permanent</span>
            </label>
          </div>
          
          <div className="border border-t-0 rounded-b-lg p-6 grid md:grid-cols-2 gap-10 bg-white shadow-sm mb-10">
            {/* Permanent Address */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-emerald-800 border-b pb-1">PERMANENT ADDRESS</h3>
              <textarea 
                 rows="2" 
                 value={addressData.permanent.address} 
                 onChange={(e) => handleAddressChange('permanent', 'address', e.target.value)} 
                 className={`w-full border rounded-lg p-2 text-sm outline-none ${errors.perm_add ? 'border-red-500' : 'border-gray-300'}`} 
                 placeholder="Full Address..." 
              />
              <select 
                value={addressData.permanent.state} 
                onChange={(e) => handleAddressChange('permanent', 'state', e.target.value)} 
                className={`w-full border rounded-lg p-2 text-sm ${errors.perm_sta ? 'border-red-500' : 'border-gray-300'}`}
              >
                <option value="">Select State</option>
                {states.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input 
                  type="text" placeholder="District*" 
                  value={addressData.permanent.district} 
                  onChange={(e) => handleAddressChange('permanent', 'district', e.target.value)} 
                  className="border border-gray-300 rounded-lg p-2 text-sm" 
                />
                <input 
                  type="text" placeholder="Pincode*" 
                  value={addressData.permanent.pincode} 
                  maxLength={6}
                  onChange={(e) => handleAddressChange('permanent', 'pincode', e.target.value)} 
                  className={`border rounded-lg p-2 text-sm ${errors.perm_pin ? 'border-red-500' : 'border-gray-300'}`} 
                />
              </div>
            </div>

            {/* Correspondence Address */}
            <div className={`space-y-4 ${addressData.isSame ? 'opacity-40 pointer-events-none' : ''}`}>
              <h3 className="text-xs font-bold text-emerald-800 border-b pb-1">CORRESPONDENCE ADDRESS</h3>
              <textarea 
                rows="2" 
                value={addressData.correspondence.address} 
                onChange={(e) => handleAddressChange('correspondence', 'address', e.target.value)} 
                className="w-full border border-gray-300 rounded-lg p-2 text-sm outline-none" 
                placeholder="Full Address..." 
              />
              <select 
                value={addressData.correspondence.state} 
                onChange={(e) => handleAddressChange('correspondence', 'state', e.target.value)} 
                className="w-full border border-gray-300 rounded-lg p-2 text-sm"
              >
                <option value="">Select State</option>
                {states.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="District" value={addressData.correspondence.district} onChange={(e) => handleAddressChange('correspondence', 'district', e.target.value)} className="border border-gray-300 rounded-lg p-2 text-sm" />
                <input type="text" placeholder="Pincode" maxLength={6} value={addressData.correspondence.pincode} onChange={(e) => handleAddressChange('correspondence', 'pincode', e.target.value)} className="border border-gray-300 rounded-lg p-2 text-sm" />
              </div>
            </div>
          </div>

          {/* Declaration */}
          <div className={`p-4 rounded-lg border flex items-start gap-3 transition-all ${errors.agreement ? 'bg-red-50 border-red-300' : 'bg-amber-50 border-amber-200'}`}>
            <input 
              type="checkbox" 
              id="declaration"
              checked={isAgreed} 
              onChange={(e) => setIsAgreed(e.target.checked)} 
              className="w-5 h-5 mt-0.5 accent-emerald-600 cursor-pointer" 
            />
            <label htmlFor="declaration" className="text-sm text-gray-700 cursor-pointer font-medium">
              Before submitting, please ensure that all fields are filled out correctly and double-check that all data is accurate.
            </label>
          </div>

          {/* Submit Button */}
          <div className="mt-10 text-center">
            <button 
              type="submit" 
              disabled={!isAgreed}
              className={`px-12 py-3 rounded-full font-bold shadow-lg transition-all active:scale-95 text-white ${isAgreed ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200' : 'bg-gray-400 cursor-not-allowed'}`}
            >
              Update & Next
            </button>
          </div>
        </form>
      </main>
      <Footer/>
    </div>
  );
};

export default Personalinfo;