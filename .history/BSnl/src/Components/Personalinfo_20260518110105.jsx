import React, { useState, useEffect } from 'react';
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

  // 1. Form States
  const [personalDetails, setPersonalDetails] = useState({
    religion: "",
    fatherName: "",
    motherName: "",
    gender: "",
    maritalStatus: "",
    adharCard: "",
    mark1: "",
    mark2: ""
  });

  const [languages, setLanguages] = useState([
    { id: 1, name: '', read: false, write: false, speak: false, mandatory: true },
    { id: 2, name: '', read: false, write: false, speak: false, mandatory: false },
    { id: 3, name: '', read: false, write: false, speak: false, mandatory: false },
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

  // 🎯 2. useEffect to fetch Registration Data on Load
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
          // एक्टिव यूजर का रजिस्ट्रेशन रिकॉर्ड ढूंढें
          const currentCandidate = response.data.find(user => user.registrationno === activeRegNo);
          
          if (currentCandidate) {
            const computedFullName = currentCandidate.fullname || 
              `${currentCandidate.firstName || ''} ${currentCandidate.lastName || ''}`.trim();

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
      // 🎯 पेलोड में एक्टिव रजिस्ट्रेशन नंबर भी जोड़ें ताकि बैकएंड पहचान सके
      const payload = {
        registrationno: topHeaderInfo.regNo, 
        personalDetails,
        languages,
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
          
          {/* 🎯 Top Info Section - Now Dynamically Displays Fetched Data */}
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
                    {errors.