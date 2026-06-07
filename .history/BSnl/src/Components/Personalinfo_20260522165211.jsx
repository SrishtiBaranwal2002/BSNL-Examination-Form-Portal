import React, { useState, useEffect } from 'react';
import Headerform from './Header/Headerform';
import NavbarForm from './Navbar/NavbarForm';
import { useNavigate } from "react-router-dom";
import Footer from './Footer/Footer';
import axios from 'axios';

const Personalinfo = () => {
  const navigate = useNavigate();

  const [topHeaderInfo, setTopHeaderInfo] = useState({ regNo: "Loading...", fullname: "Loading...", post: "Loading..." });
  const [personalDetails, setPersonalDetails] = useState({ religion: "", father_name: "", mother_name: "", gender: "", marital_status: "", adhar_card: "", mark1: "", mark2: "" });
  const [languages, setLanguages] = useState([
    { id: 1, name: '', read: false, write: false, speak: false, mandatory: true },
    { id: 2, name: '', read: false, write: false, speak: false, mandatory: false },
    { id: 3, name: '', read: false, write: false, speak: false, mandatory: false },
  ]);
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

  // ... [Keep your 'states' array here] ...

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      alert("Please check all mandatory fields.");
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const validFamily = familyMembers.filter(m => m.name && m.name.trim() !== "");

    // 🛠️ CORRECTED PAYLOAD MAPPING
    const payload = {
      registrationno: topHeaderInfo.regNo,
      ...personalDetails,
      LanguageName: JSON.stringify(languages),
      FamilyName: JSON.stringify(validFamily),

      // Permanent
      PermanentfullAddress: addressData.permanent.address,
      PermanentState: addressData.permanent.state,
      PermanentDistrict: addressData.permanent.district,
      PermanentPincode: parseInt(addressData.permanent.pincode, 10) || null,

      // Correspondence (Using correct state path: addressData.correspondence)
      CorrespondanceAddress: addressData.correspondence.address,
      CorrancepondanceState: addressData.correspondence.state,
      CorrencepondaceDistrict: addressData.correspondence.district,
      CorrencepondacePincode: parseInt(addressData.correspondence.pincode, 10) || null
    };

    try {
      const response = await axios.post('http://localhost:8000/api/v1/personalinfo', payload);
      if (response.data?.success) {
        alert("Data saved successfully!");
        localStorage.removeItem("draft_personalDetails");
        navigate('/otherdetails');
      } else {
        alert(response.data?.message || "Failed to save.");
      }
    } catch (error) {
      console.error("Submission Error:", error);
      alert("Server connection error.");
    }
  };

  // ... [Keep your existing Handlers, useEffect, and Return (JSX) here]
  return (
    <div className="min-h-screen bg-gray-100 pb-10">
      <Headerform regNo={topHeaderInfo.regNo} fullname={topHeaderInfo.fullname} post={topHeaderInfo.post} />
      <NavbarForm />
      {/* ... Rest of your form JSX ... */}
      <Footer/>
    </div>
  );
};

export default Personalinfo;