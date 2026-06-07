import React, { useState, useEffect } from 'react';
import Headerform from './Header/Headerform';
import NavbarForm from './Navbar/NavbarForm';
import { useNavigate } from "react-router-dom";
import Footer from './Footer/Footer';
import axios from 'react-scaled'; // structural update fallback placeholder or default axios

// Safe initialization defaults
const initialAddressState = {
  permanent: { address: '', state: '', district: '', pincode: '' },
  correspondence: { address: '', state: '', district: '', pincode: '' },
  isSame: false
};

const Personalinfo = () => {
  const navigate = useNavigate();

  // 🎯 Registration Top Info State
  const [topHeaderInfo, setTopHeaderInfo] = useState({
    regNo: "Loading...",
    fullname: "Loading...",
    post: "Loading..."
  });

  // 1. Form States
  const [personalDetails, setPersonalDetails] = useState({
    religion: "", 
    father_name: "", 
    mother_name: "", 
    gender: "", 
    marital_status: "", 
    adhar_card: "", 
    mark1: "", 
    mark2: ""
  });

  const [languages, setLanguages] = useState([
    { id: 1, name: '', read: false, write: false, speak: false, mandatory: true },
    { id: 2, name: '', read: false, write: false, speak: false, mandatory: false },
    { id: 3, name: '', read: false, write: false, speak: false, mandatory: false },
  ]);

  const [familyMembers, setFamilyMembers] = useState([
    { name: '', age: '', relation: '', occupation: '', location: '' },
    { name: '', age: '', relation: '', occupation: '', location: '' }
  ]);

  // 🛠️ React State (Structure protected)
  const [addressData, setAddressData] = useState(initialAddressState);

  const [isAgreed, setIsAgreed] = useState(false);
  const [errors, setErrors] = useState({});

  const states = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", 
    "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", 
    "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", 
    "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", 
    "Uttar Pradesh", "Uttarakhand", "West Bengal"
  ];

  // 🎯 फॉर्म रीसेट सुरक्षा फंक्शन
  const resetFormFields = () => {
    setPersonalDetails({
      religion: "", father_name: "", mother_name: "", gender: "", 
      marital_status: "", adhar_card: "", mark1: "", mark2: ""
    });
    setLanguages([
      { id: 1, name: '', read: false, write: false, speak: false, mandatory: true },
      { id: 2, name: '', read: false, write: false, speak: false, mandatory: false },
      { id: 3, name: '', read: false, write: false, speak: false, mandatory: false },
    ]);
    setFamilyMembers([
      { name: '', age: '', relation: '', occupation: '', location: '' },
      { name: '', age: '', relation: '', occupation: '', location: '' }
    ]);
    setAddressData({
      permanent: { address: '', state: '', district: '', pincode: '' },
      correspondence: { address: '', state: '', district: '', pincode: '' },
      isSame: false
    });
    setIsAgreed(false);
    setErrors({});
  };

  // 🎯 सुरक्षित JSON पार्सिंग हेल्पर
  const safeJsonParse = (rawStr) => {
    if (!rawStr) return null;
    if (typeof rawStr !== 'string') return rawStr;
    try {
      return JSON.parse(rawStr);
    } catch (e) {
      try {
        let cleanStr = rawStr.trim();
        if (cleanStr.startsWith("'") && cleanStr.endsWith("'")) {
          cleanStr = cleanStr.slice(1, -1);
        }
        cleanStr = cleanStr.replace(/'/g, '"');
        return JSON.parse(cleanStr);
      } catch (err) {
        console.warn("⚠️ JSON Format invalid or truncated.");
        return null; 
      }
    }
  };

  // 🎯 डेटा लोड और सिंक करने का लॉजिक (DB Schema के अनुसार परफेक्ट मैपिंग)
  useEffect(() => {
    const loadFormData = async () => {
      const activeRegNo = localStorage.getItem("regNo");
      if (!activeRegNo) {
        alert("Session expired. Please login again.");
        navigate("/Apply");
        return;
      }

      resetFormFields();

      // --- 1. टॉप हेडर इंफो ---
      try {
        const regResponse = await axios.get("http://localhost:8000/api/v1/candidate_details/register");
        if (regResponse.data && Array.isArray(regResponse.data)) {
          const currentCandidate = regResponse.data.find(user => user.registrationno === activeRegNo);
          if (currentCandidate) {
            const computedFullName = currentCandidate.fullname || 
              `${currentCandidate.firstName || ''} ${currentCandidate.middleName || ''} ${currentCandidate.lastName || ''}`.trim();

            setTopHeaderInfo({
              regNo: currentCandidate.registrationno || "N/A",
              fullname: computedFullName || "N/A",
              post: currentCandidate.post || "N/A"
            });
          }
        }
      } catch (error) {
        console.error("Error fetching header info:", error);
        setTopHeaderInfo({ regNo: activeRegNo, fullname: "Error Loading", post: "Error Loading" });
      }

      // --- 2. डेटाबेस से पर्सनल इंफो फ़ेच और सटीक मैप करना ---
      let dbDataFetched = false; 

      try {
        const response = await axios.get(`http://localhost:8000/api/v1/personalinfo/${activeRegNo}`);
        
        if (response.data && response.data.success && response.data.data) {
          const dbRow = response.data.data;
          dbDataFetched = true; 
          
          // केस-इन्सेंसिटिविटी और सेफ्टी हेल्पर
          const getVal = (exactKey) => {
            if (dbRow[exactKey] !== undefined && dbRow[exactKey] !== null) return dbRow[exactKey];
            const lowerKey = exactKey.toLowerCase();
            if (dbRow[lowerKey] !== undefined && dbRow[lowerKey] !== null) return dbRow[lowerKey];
            return "";
          };

          setPersonalDetails({
            religion: getVal("religion"),
            father_name: getVal("father_name"),
            mother_name: getVal("mother_name"),
            gender: getVal("gender"),
            marital_status: getVal("marital_status"),
            adhar_card: getVal("adhar_card"),
            mark1: getVal("mark1"),
            mark2: getVal("mark2")
          });

          // Language Data Parsing
          let parsedLanguages = [
            { id: 1, name: '', read: false, write: false, speak: false, mandatory: true },
            { id: 2, name: '', read: false, write: false, speak: false, mandatory: false },
            { id: 3, name: '', read: false, write: false, speak: false, mandatory: false },
          ];
          const languageRaw = getVal("LanguageName");
          const languageParsed = safeJsonParse(languageRaw);
          if (languageParsed && Array.isArray(languageParsed) && languageParsed.length > 0) {
            parsedLanguages = parsedLanguages.map((defaultLang, idx) => {
              const savedLang = languageParsed.find(l => l.id === defaultLang.id || idx === languageParsed.indexOf(l));
              return savedLang ? { ...defaultLang, ...savedLang } : defaultLang;
            });
          }
          setLanguages(parsedLanguages);

          // Family Data Parsing
          let parsedFamily = [
            { name: '', age: '', relation: '', occupation: '', location: '' },
            { name: '', age: '', relation: '', occupation: '', location: '' }
          ];
          const familyRaw = getVal("FamilyName");
          const familyParsed = safeJsonParse(familyRaw);
          if (familyParsed && Array.isArray(familyParsed) && familyParsed.length > 0) {
            parsedFamily = familyParsed;
          }
          setFamilyMembers(parsedFamily);

          // 🛠️ आपके DB SCHEMA के अनुसार सटीक फेचिंग
          const permAddress  = getVal("PermanentfullAddress") || getVal("permanentfulladdress");
          const permState    = getVal("PermanentState") || getVal("permanentstate");
          const permDistrict = getVal("PermanentDistrict") || getVal("permanentdistrict");
          const permPincode  = getVal("PermanentPincode") || getVal("permanentpincode");

          const corrAddress  = getVal("CorrespondanceAddress") || getVal("correspondanceaddress");
          const corrState    = getVal("CorrancepondanceState") || getVal("corrancepondandestate");
          const corrDistrict = getVal("CorrencepondaceDistrict") || getVal("correncepondacedistrict"); 
          const corrPincode  = getVal("CorrencepondacePincode") || getVal("correncepondacepincode");

          setAddressData({
            permanent: { 
              address: permAddress ? String(permAddress).trim() : "", 
              state: permState ? String(permState).trim() : "", 
              district: permDistrict ? String(permDistrict).trim() : "", 
              pincode: permPincode ? String(permPincode).trim() : "" 
            },
            correspondence: { 
              address: corrAddress ? String(corrAddress).trim() : "", 
              state: corrState ? String(corrState).trim() : "", 
              district: corrDistrict ? String(corrDistrict).trim() : "", 
              pincode: corrPincode ? String(corrPincode).trim() : "" 
            },
            isSame: (permAddress && corrAddress) ? (String(permAddress).trim() === String(corrAddress).trim()) : false
          });
        }
      } catch (err) {
        console.log("New user context or network error. Checking local draft...");
      }

      // --- 3. लोकल ड्राफ्ट सुरक्षा जांच ---
      if (!dbDataFetched) {
        const localDraft = localStorage.getItem("draft_personalDetails");
        if (localDraft) {
          try {
            const parsedDraft = JSON.parse(localDraft);
            if (parsedDraft.draftRegNo === activeRegNo) {
              if (parsedDraft.personalDetails) setPersonalDetails(parsedDraft.personalDetails);
              if (parsedDraft.languages) setLanguages(parsedDraft.languages);
              if (parsedDraft.familyMembers) setFamilyMembers(parsedDraft.familyMembers);
              if (parsedDraft.addressData) {
                setAddressData({
                  permanent: { ...initialAddressState.permanent, ...parsedDraft.addressData.permanent },
                  correspondence: { ...initialAddressState.correspondence, ...parsedDraft.addressData.correspondence },
                  isSame: !!parsedDraft.addressData.isSame
                });
              }
            } else {
              localStorage.removeItem("draft_personalDetails");
            }
          } catch(e) {
            console.error("Error reading draft JSON:", e);
          }
        }
      }
    };

    loadFormData();
  }, [navigate]);

  // 3. Handlers
  const handlePersonalChange = (e) => {
    const { name, value } = e.target;
    let finalValue = value;
    
    if (name === 'adhar_card') finalValue = value.replace(/\D/g, '').slice(0, 12);
    if (['father_name', 'mother_name', 'mark1', 'mark2'].includes(name)) finalValue = value.toUpperCase();

    setPersonalDetails(prev => {
      const updated = { ...prev, [name]: finalValue };
      const activeRegNo = localStorage.getItem("regNo");
      localStorage.setItem("draft_personalDetails", JSON.stringify({
        draftRegNo: activeRegNo, personalDetails: updated, languages, familyMembers, addressData
      }));
      return updated;
    });

    if (finalValue !== "") {
      setErrors(prev => {
        const newErrs = { ...prev };
        delete newErrs[name];
        return newErrs;
      });
    }
  };

  const handleLanguageChange = (id, field, value) => {
    setLanguages(prev => {
      const updated = prev.map(l => (l.id === id ? { ...l, [field]: value } : l));
      const activeRegNo = localStorage.getItem("regNo");
      localStorage.setItem("draft_personalDetails", JSON.stringify({
        draftRegNo: activeRegNo, personalDetails, languages: updated, familyMembers, addressData
      }));
      return updated;
    });
    if (errors.languages) setErrors(prev => ({ ...prev, languages: null }));
  };

  const handleFamilyChange = (index, field, value) => {
    const updatedMembers = [...familyMembers];
    if (field === 'age') {
      updatedMembers[index][field] = value.replace(/\D/g, '').slice(0, 3);
    } else {
      updatedMembers[index][field] = value.toUpperCase();
    }
    setFamilyMembers(updatedMembers);

    const activeRegNo = localStorage.getItem("regNo");
    localStorage.setItem("draft_personalDetails", JSON.stringify({
      draftRegNo: activeRegNo, personalDetails, languages, familyMembers: updatedMembers, addressData
    }));
  };

  const addFamilyMember = () => {
    setFamilyMembers([...familyMembers, { name: '', age: '', relation: '', occupation: '', location: '' }]);
  };

  const removeFamilyMember = (index) => {
    if (familyMembers.length <= 1) {
      alert("At least one member row is required.");
      return;
    }
    setFamilyMembers(familyMembers.filter((_, i) => i !== index));
  };

  const handleAddressChange = (section, field, value) => {
    let val = value;
    if (field === 'pincode') val = value.replace(/\D/g, '').slice(0, 6);
    
    setAddressData(prev => {
      const newData = {
        permanent: { ...initialAddressState.permanent, ...prev?.permanent },
        correspondence: { ...initialAddressState.correspondence, ...prev?.correspondence },
        isSame: !!prev?.isSame
      };
      
      if (newData[section]) {
        newData[section][field] = val;
      }
      if (newData.isSame && section === 'permanent') {
        newData.correspondence = { ...newData.permanent };
      }
      const activeRegNo = localStorage.getItem("regNo");
      localStorage.setItem("draft_personalDetails", JSON.stringify({
        draftRegNo: activeRegNo, personalDetails, languages, familyMembers, addressData: newData
      }));
      return newData;
    });
  };

  const handleSameAddressToggle = (e) => {
    const checked = e.target.checked;
    setAddressData(prev => {
      const updated = {
        permanent: { ...initialAddressState.permanent, ...prev?.permanent },
        isSame: checked,
        correspondence: checked 
          ? { ...initialAddressState.permanent, ...prev?.permanent } 
          : { ...initialAddressState.correspondence, ...prev?.correspondence }
      };
      const activeRegNo = localStorage.getItem("regNo");
      localStorage.setItem("draft_personalDetails", JSON.stringify({
        draftRegNo: activeRegNo, personalDetails, languages, familyMembers, addressData: updated
      }));
      return updated;
    });
  };

  const validateForm = () => {
    let newErrors = {};

    if (!personalDetails.religion) newErrors.religion = "Required";
    if (!personalDetails.father_name || personalDetails.father_name.length < 3) newErrors.father_name = "Required";
    if (!personalDetails.mother_name || personalDetails.mother_name.length < 3) newErrors.mother_name = "Required";
    if (!personalDetails.gender) newErrors.gender = "Required";
    if (!personalDetails.marital_status) newErrors.marital_status = "Required";
    if (personalDetails.adhar_card.length !== 12) newErrors.adhar_card = "Invalid Adhar";
    if (!personalDetails.mark1) newErrors.mark1 = "Required";

    const mandatoryLang = languages.find(l => l.mandatory);
    if (!mandatoryLang?.name || (!mandatoryLang.read && !mandatoryLang.write && !mandatoryLang.speak)) {
      newErrors.languages = "Provide mandatory language with at least one skill.";
    }

    if (!addressData?.permanent?.address) newErrors.perm_add = true;
    if (!addressData?.permanent?.state) newErrors.perm_sta = true;
    if (addressData?.permanent?.pincode?.length !== 6) newErrors.perm_pin = true;

    if (!isAgreed) newErrors.agreement = "Check declaration";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    const isValid = validateForm(); 

    if (isValid) {
      const validFamily = familyMembers.filter(m => m.name && m.name.trim() !== "");
      
      // 🛠️ Crash Proof Payload via Optional Chaining (?.) and Fallbacks
      const payload = {
        registrationno: topHeaderInfo.regNo,
        religion: personalDetails.religion,
        father_name: personalDetails.father_name,
        mother_name: personalDetails.mother_name,
        gender: personalDetails.gender,
        marital_status: personalDetails.marital_status,
        adhar_card: personalDetails.adhar_card,
        mark1: personalDetails.mark1,
        mark2: personalDetails.mark2,

        LanguageName: JSON.stringify(languages), 
        FamilyName: JSON.stringify(validFamily.length > 0 ? validFamily : []),

        // Permanent Address Columns
        PermanentfullAddress: addressData?.permanent?.address || "",
        PermanentState: addressData?.permanent?.state || "",
        PermanentDistrict: addressData?.permanent?.district || "",
        PermanentPincode: addressData?.permanent?.pincode ? parseInt(addressData.permanent.pincode, 10) : null,

        // Correspondence Address Columns (Handling exact database spellings safely)
        CorrespondanceAddress: addressData?.correspondence?.address || "",
        CorrancepondanceState: addressData?.correspondence?.state || "",
        CorrencepondaceDistrict: addressData?.correspondence?.district || "", 
        CorrencepondacePincode: addressData?.correspondence?.pincode ? parseInt(addressData.correspondence.pincode, 10) : null
      };

      try {
        const response = await axios.post('http://localhost:8000/api/v1/personalinfo', payload);
        if (response.data && response.data.success) {
          alert("Data saved successfully!");
          localStorage.removeItem("draft_personalDetails");
          navigate('/otherdetails');
        } else {
          alert(response.data.message || "Failed to save data.");
        }
      } catch (error) {
        alert(error.response?.data?.message || "Server connection error.");
      }
    } else {
      alert("Please check all mandatory fields."); 
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 pb-10">
      <Headerform regNo={topHeaderInfo.regNo} fullname={topHeaderInfo.fullname} post={topHeaderInfo.post} />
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
                      value={personalDetails.religion || ""}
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
                      name="father_name"
                      value={personalDetails.father_name || ""}
                      onChange={handlePersonalChange}
                      className={`w-full p-2 border rounded-md text-sm outline-none ${errors.father_name ? 'border-red-500' : 'border-gray-300'}`}
                      placeholder="Enter Father/Husband's Name"
                    />
                  </td>
                  <td className="hidden md:table-cell py-3 px-1 text-red-500 font-bold">*</td>
                  <td className="py-1 px-4">
                    {errors.father_name && <span className="text-[11px] text-red-500 italic">Cannot be blank</span>}
                  </td>
                </tr>

                {/* Mother's Name */}
                <tr className="flex flex-col md:table-row">
                  <td className="py-3 px-4 font-medium text-gray-700">Mother's Name</td>
                  <td className="py-2 px-4">
                    <input
                      type="text"
                      name="mother_name"
                      value={personalDetails.mother_name || ""}
                      onChange={handlePersonalChange}
                      className={`w-full p-2 border rounded-md text-sm outline-none ${errors.mother_name ? 'border-red-500' : 'border-gray-300'}`}
                      placeholder="Enter Mother's Name"
                    />
                  </td>
                  <td className="hidden md:table-cell py-3 px-1 text-red-500 font-bold">*</td>
                  <td className="py-1 px-4">
                    {errors.mother_name && <span className="text-[11px] text-red-500 italic">Cannot be blank</span>}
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
                      name="marital_status"
                      value={personalDetails.marital_status || ""}
                      onChange={handlePersonalChange}
                      className={`w-full p-2 border rounded-md text-sm outline-none ${errors.marital_status ? 'border-red-500' : 'border-gray-300'}`}
                    >
                      <option value="">-- Select Status --</option>
                      <option value="Married">Married</option>
                      <option value="Unmarried">Unmarried</option>
                      <option value="Divorced">Divorced</option>
                    </select>
                  </td>
                  <td className="hidden md:table-cell py-3 px-1 text-red-500 font-bold">*</td>
                  <td className="py-1 px-4">{errors.marital_status && <span className="text-[11px] text-red-500 italic">Required</span>}</td>
                </tr>

                {/* Adhar Card */}
                <tr className="flex flex-col md:table-row">
                  <td className="py-3 px-4 font-medium text-gray-700">Adhar Card No.</td>
                  <td className="py-2 px-4">
                    <input
                      type="text"
                      name="adhar_card"
                      maxLength={12}
                      value={personalDetails.adhar_card || ""}
                      onChange={handlePersonalChange}
                      placeholder="12 digit Adhar No."
                      className={`w-full p-2 border rounded-md text-sm outline-none ${errors.adhar_card ? 'border-red-500' : 'border-gray-300'}`}
                    />
                  </td>
                  <td className="hidden md:table-cell py-3 px-1 text-red-500 font-bold">*</td>
                  <td className="py-1 px-4">{errors.adhar_card && <span className="text-[11px] text-red-500 italic">Valid 12 digits required</span>}</td>
                </tr>

                {/* Identification Marks */}
                <tr className="flex flex-col md:table-row">
                  <td className="py-3 px-4 font-medium text-gray-700">Identification Mark 1</td>
                  <td className="py-2 px-4">
                    <input
                      type="text"
                      name="mark1"
                      value={personalDetails.mark1 || ""}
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
                      value={personalDetails.mark2 || ""}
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
                    <tr key={lang?.id || idx}>
                      <td className="p-4 text-center font-bold text-gray-400">{idx + 1}</td>
                      <td className="p-4">
                        <input 
                          type="text" 
                          value={lang?.name || ""} 
                          onChange={(e) => handleLanguageChange(lang.id, 'name', e.target.value.toUpperCase())} 
                          className={`w-full border rounded-md px-3 py-2 outline-none ${errors.languages && lang?.mandatory && !lang?.name ? 'border-red-500 bg-red-50' : 'border-gray-300'}`} 
                          placeholder={lang?.mandatory ? "REQUIRED" : "Optional"} 
                        />
                      </td>
                      {['read', 'write', 'speak'].map(skill => (
                        <td key={skill} className="p-4 text-center">
                          <input 
                            type="checkbox" 
                            checked={!!lang?.[skill]} 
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

          {/* Family Section */}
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
                      <td className="border border-gray-300 p-2 text-center text-sm font-bold text-gray-500 bg-gray-50">
                        {index + 1}
                      </td>
                      <td className="border border-gray-300 p-2">
                        <input
                          type="text"
                          value={member?.name || ""}
                          onChange={(e) => handleFamilyChange(index, 'name', e.target.value)}
                          placeholder="Member Name"
                          className="w-full p-1.5 border border-gray-300 rounded text-xs uppercase outline-none focus:border-blue-500"
                        />
                      </td>
                      <td className="border border-gray-300 p-2">
                        <input
                          type="text"
                          value={member?.age || ""}
                          maxLength={3}
                          onChange={(e) => handleFamilyChange(index, 'age', e.target.value)}
                          placeholder="Age"
                          className="w-full p-1.5 border border-gray-300 rounded text-xs text-center outline-none focus:border-blue-500"
                        />
                      </td>
                      <td className="border border-gray-300 p-2">
                        <input
                          type="text"
                          value={member?.relation || ""}
                          onChange={(e) => handleFamilyChange(index, 'relation', e.target.value)}
                          placeholder="e.g. FATHER / BROTHER"
                          className="w-full p-1.5 border border-gray-300 rounded text-xs uppercase outline-none focus:border-blue-500"
                        />
                      </td>
                      <td className="border border-gray-300 p-2">
                        <input
                          type="text"
                          value={member?.occupation || ""}
                          onChange={(e) => handleFamilyChange(index, 'occupation', e.target.value)}
                          placeholder="Occupation"
                          className="w-full p-1.5 border border-gray-300 rounded text-xs uppercase outline-none focus:border-blue-500"
                        />
                      </td>
                      <td className="border border-gray-300 p-2">
                        <input
                          type="text"
                          value={member?.location || ""}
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
              <input type="checkbox" checked={!!addressData?.isSame} onChange={handleSameAddressToggle} className="accent-amber-400 w-4 h-4" />
              <span>Same as Permanent</span>
            </label>
          </div>
          
          <div className="border border-t-0 rounded-b-lg p-6 grid md:grid-cols-2 gap-10 bg-white shadow-sm mb-10">
            {/* Permanent Address */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-emerald-800 border-b pb-1">PERMANENT ADDRESS</h3>
              <textarea 
                 rows="2" 
                 value={addressData?.permanent?.address || ""} 
                 onChange={(e) => handleAddressChange('permanent', 'address', e.target.value)} 
                 className={`w-full border rounded-lg p-2 text-sm outline-none ${errors.perm_add ? 'border-red-500' : 'border-gray-300'}`} 
                 placeholder="Full Address..." 
              />
              <select 
                value={addressData?.permanent?.state || ""} 
                onChange={(e) => handleAddressChange('permanent', 'state', e.target.value)} 
                className={`w-full border rounded-lg p-2 text-sm ${errors.perm_sta ? 'border-red-500' : 'border-gray-300'}`}
              >
                <option value="">Select State</option>
                {states.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input 
                  type="text" placeholder="District*" 
                  value={addressData?.permanent?.district || ""} 
                  onChange={(e) => handleAddressChange('permanent', 'district', e.target.value)} 
                  className="border border-gray-300 rounded-lg p-2 text-sm" 
                />
                <input 
                  type="text" placeholder="Pincode*" 
                  value={addressData?.permanent?.pincode || ""} 
                  maxLength={6}
                  onChange={(e) => handleAddressChange('permanent', 'pincode', e.target.value)} 
                  className={`border rounded-lg p-2 text-sm ${errors.perm_pin ? 'border-red-500' : 'border-gray-300'}`} 
                />
              </div>
            </div>

            {/* Correspondence Address */}
            <div className={`space-y-4 ${addressData?.isSame ? 'opacity-40 pointer-events-none' : ''}`}>
              <h3 className="text-xs font-bold text-emerald-800 border-b pb-1">CORRESPONDENCE ADDRESS</h3>
              <textarea 
                rows="2" 
                value={addressData?.correspondence?.address || ""} 
                onChange={(e) => handleAddressChange('correspondence', 'address', e.target.value)} 
                className="w-full border border-gray-300 rounded-lg p-2 text-sm outline-none" 
                placeholder="Full Address..." 
              />
              <select 
                value={addressData?.correspondence?.state || ""} 
                onChange={(e) => handleAddressChange('correspondence', 'state', e.target.value)} 
                className="w-full border border-gray-300 rounded-lg p-2 text-sm"
              >
                <option value="">Select State</option>
                {states.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="District" value={addressData?.correspondence?.district || ""} onChange={(e) => handleAddressChange('correspondence', 'district', e.target.value)} className="border border-gray-300 rounded-lg p-2 text-sm" />
                <input type="text" placeholder="Pincode" maxLength={6} value={addressData?.correspondence?.pincode || ""} onChange={(e) => handleAddressChange('correspondence', 'pincode', e.target.value)} className="border border-gray-300 rounded-lg p-2 text-sm" />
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