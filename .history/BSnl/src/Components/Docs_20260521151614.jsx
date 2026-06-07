import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Headerform from './Header/Headerform';
import NavbarForm from './Navbar/NavbarForm';
import Footer from './Footer/Footer'; 
import axios from 'axios';

const Docs = () => {
  const navigate = useNavigate();
  
  // 🎯 Top Header Info State
  const [topHeaderInfo, setTopHeaderInfo] = useState({
    regNo: "Loading...",
    fullname: "Loading...",
    post: "Loading..."
  });

  // 🎯 Qualification Live Data State
  const [qualData, setQualData] = useState({
    tenth: { subject: "Loading...", board: "Loading...", totalMarks: "-", obtained: "-" },
    ca_cma: { subject: "Loading...", board: "Loading...", totalMarks: "-", obtained: "-" }
  });

  const [examCity, setExamCity] = useState("");
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ text: "", isError: false });
  const [loading, setLoading] = useState(false);
  
  const [uploadedFiles, setUploadedFiles] = useState({
    photo: null, sign: null, tenth: null, ca_cma: null, id_proof: null
  });

  const cities = ["Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"];

  // 🎯 फ़ाइल साइज़ रूल्स (Bytes में)
  const sizeRules = {
    photo: { min: 20 * 1024, max: 60 * 1024, text: "20KB to 60KB" },
    sign: { min: 10 * 1024, max: 60 * 1024, text: "10KB to 60KB" },
    tenth: { min: 50 * 1024, max: 1024 * 1024, text: "50KB to 1MB" },
    ca_cma: { min: 50 * 1024, max: 1024 * 1024, text: "50KB to 1MB" },
    id_proof: { min: 50 * 1024, max: 1024 * 1024, text: "50KB to 1MB" }
  };

  useEffect(() => {
    const fetchAllData = async () => {
      // 🛠️ Check both potential keys in localStorage to be safe
      const activeRegNo = localStorage.getItem("regNo") || localStorage.getItem("registrationno");
      
      if (!activeRegNo) {
        alert("Session expired or Registration No. not found. Please login again.");
        navigate("/Apply");
        return;
      }

      const cleanRegNo = String(activeRegNo).trim();

      // 🌟 FIX: API call se pehle hi localStorage wala registration number UI me set karein
      setTopHeaderInfo(prev => ({ ...prev, regNo: cleanRegNo }));

      // 1. Candidate Personal Details Fetch
      try {
        const regRes = await axios.get("http://localhost:8000/api/v1/candidate_details/register");
        const candidates = regRes.data?.data || regRes.data || [];
        
        // 🌟 FIX: Case-insensitive and dynamic key comparison for safety
        const currentCandidate = (Array.isArray(candidates) ? candidates : [candidates]).find(user => {
          const apiReg = String(user.registrationno || user.registrationNo || user.regNo || '').trim().toLowerCase();
          return apiReg === cleanRegNo.toLowerCase();
        });
        
        if (currentCandidate) {
          const fullName = currentCandidate.fullname || `${currentCandidate.firstName || ""} ${currentCandidate.middleName || ""} ${currentCandidate.lastName || ""}`.replace(/\s+/g, ' ').trim();
          setTopHeaderInfo({
            regNo: cleanRegNo,
            fullname: fullName || "N/A",
            post: currentCandidate.post || "N/A"
          });
        } else {
          setTopHeaderInfo(prev => ({
            ...prev,
            fullname: "Not Found in Database",
            post: "Not Found in Database"
          }));
        }
      } catch (err) {
        console.error("Error fetching header info:", err);
        setTopHeaderInfo(prev => ({ ...prev, fullname: "Error Loading", post: "Error Loading" }));
      }

      // 2. Qualification Details Fetch
      try {
        const qualRes = await axios.get(`http://localhost:8000/api/v1/qualification/${cleanRegNo}`);
        if (qualRes.data && qualRes.data.success && qualRes.data.data) {
          const currentQual = qualRes.data.data;
          setQualData({
            tenth: {
              subject: currentQual.tenth_subject || "General",
              board: currentQual.tenth_board || currentQual.tenth_school || "N/A",
              totalMarks: currentQual.tenth_total || "-",
              obtained: currentQual.tenth_obtained || "-"
            },
            ca_cma: {
              subject: currentQual.ca_subject || "Finance",
              board: currentQual.ca_board || currentQual.ca_school || "N/A",
              totalMarks: currentQual.ca_total || "-",
              obtained: currentQual.ca_obtained || "-"
            }
          });
        } else {
          setQualData({
            tenth: { subject: "Not Filled", board: "Not Filled", totalMarks: "-", obtained: "-" },
            ca_cma: { subject: "Not Filled", board: "Not Filled", totalMarks: "-", obtained: "-" }
          });
        }
      } catch (err) {
        console.error("Error fetching qualification info:", err);
        setQualData({
          tenth: { subject: "Error Loading", board: "Error Loading", totalMarks: "-", obtained: "-" },
          ca_cma: { subject: "Error Loading", board: "Error Loading", totalMarks: "-", obtained: "-" }
        });
      }
    };

    fetchAllData();
  }, [navigate]);

  // ✅ Client-side file validation
  const handleFileUpload = (id, file) => {
    setStatusMsg({ text: "", isError: false });
    try {
      if (!file) return;
      
      const rule = sizeRules[id];
      if (file.size < rule.min || file.size > rule.max) {
        throw new Error(`Invalid File Size! "${file.name}" is ${(file.size / 1024).toFixed(1)}KB. Required size must be between ${rule.text}.`);
      }

      setUploadedFiles(prev => ({ ...prev, [id]: file }));
      setStatusMsg({ text: `File "${file.name}" selected and validated successfully!`, isError: false });
    } catch (error) {
      setStatusMsg({ text: error.message, isError: true });
      alert(`Error: ${error.message}`);
    }
  };

  // ✅ Final Submission logic
  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg({ text: "", isError: false });
    setLoading(true);

    try {
      const mandatory = ["photo", "sign", "tenth", "ca_cma"];
      const missing = mandatory.filter(id => !uploadedFiles[id]);

      if (missing.length > 0) throw new Error("Missing Documents: Please select all mandatory files.");
      if (!examCity) throw new Error("Please select an Exam City.");

      const formDataToSend = new FormData();
      formDataToSend.append("registrationno", topHeaderInfo.regNo);
      formDataToSend.append("examCity", examCity);
      formDataToSend.append("photo", uploadedFiles.photo);
      formDataToSend.append("sign", uploadedFiles.sign);
      formDataToSend.append("tenth", uploadedFiles.tenth);
      formDataToSend.append("ca_cma", uploadedFiles.ca_cma);
      
      if (uploadedFiles.id_proof) formDataToSend.append("id_proof", uploadedFiles.id_proof);

      const response = await axios.post("http://localhost:8000/api/v1/docs", formDataToSend, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      if (response.status === 200 || response.status === 201) {
        alert("Documents & Exam City submitted successfully!");
        navigate('/preview');
      }
    } catch (error) {
      const errMsg = error.response?.data?.message || error.message;
      setStatusMsg({ text: errMsg, isError: true });
      alert(errMsg);
    } finaly {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py