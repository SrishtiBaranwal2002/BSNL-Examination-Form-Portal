import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Headerform from './Header/Headerform';
import NavbarForm from './Navbar/NavbarForm';
import Footer from './Footer/Footer';
import axios from 'axios';

const OtherDetailsForm = () => {
  const navigate = useNavigate();
  
  // 🎯 Top Header Info State (लॉगिन यूजर का डेटा लाइव दिखाने के लिए)
  const [topHeaderInfo, setTopHeaderInfo] = useState({
    regNo: "Loading...",
    fullname: "Loading...",
    post: "Loading..."
  });

  const [message, setMessage] = useState("");

  // 🎯 फॉर्म स्टेट स्ट्रक्चर
  const [formData, setFormData] = useState({
    category: '',
    subcatogry: '', 
    cd_ncl: '',
    physical_disability: '', 
    pwd_type: '',
    pwd_certificateno: '',  
    dateofissuepwdcertificate: '', 
    pwdcertificateauthority: '', 
    percentageofdisability: '', 
    scribe: '', 
    criminalconviction: '', 
    isAgreed: false,
  });
  
  const [errors, setErrors] = useState({});

  // =========================================================================
  // 🎯 EFFECT 1: लॉगिन यूजर का Name, RegNo और Post लाइव फ़ेच करने के लिए
  // =========================================================================
  useEffect(() => {
    const fetchRegistrationDetails = async () => {
      const activeRegNo = localStorage.getItem("regNo");
      
      if (!activeRegNo) {
        alert("Session expired. Please login again.");
        navigate("/Apply");
        return;
      }

      try {
        // कैंडिडेट रजिस्टर डिटेल्स निकालने के लिए API कॉल
        const response = await axios.get("http://localhost:8000/api/v1/candidate_details/register");
        
        if (response.data) {
          let candidatesList = [];
          if (Array.isArray(response.data)) {
            candidatesList = response.data;
          } else if (response.data.data && Array.isArray(response.data.data)) {
            candidatesList = response.data.data;
          } else if (typeof response.data === 'object') {
            candidatesList = [response.data];
          }

          // करंट लॉगिन रजिस्ट्रेशन नंबर से मिलान
          const currentCandidate = candidatesList.find(
            user => String(user.registrationno || user.registrationNo || '').trim() === String(activeRegNo).trim()
          );
          
          if (currentCandidate) {
            const fName = currentCandidate.firstName || "";
            const mName = currentCandidate.middleName || "";
            const lName = currentCandidate.lastName || "";
            
            const computedFullName = currentCandidate.fullname || `${fName} ${mName} ${lName}`.replace(/\s+/g, ' ').trim();

            // लाइव डेटा स्टेट में सेव हो रहा है
            setTopHeaderInfo({
              regNo: currentCandidate.registrationno || currentCandidate.registrationNo || activeRegNo,
              fullname: computedFullName || "N/A",
              post: currentCandidate.post || "N/A"
            });
          } else {
            setTopHeaderInfo({ 
              regNo: activeRegNo, 
              fullname: "Not Found In DB", 
              post: "Not Found In DB" 
            });
          }
        }
      } catch (error) {
        console.error("Error fetching header info:", error);
        setTopHeaderInfo({ 
          regNo: activeRegNo, 
          fullname: "Error Loading Data", 
          post: "Error Loading Data" 
        });
      }
    };

    fetchRegistrationDetails();
  }, [navigate]);

  // =========================================================================
  // 🎯 EFFECT 2: अगर इस RegNo से पहले कोई डेटा सेव है, तो उसे फॉर्म में भरने के लिए
  // =========================================================================
  useEffect(() => {
    const fetchExistingData = async () => {
      const activeRegNo = localStorage.getItem("regNo");
      if (!activeRegNo) return;

      try {
        const response = await axios.get(`http://localhost:8000/api/v1/otherdetails/${activeRegNo}`);
        
        if (response.data && response.data.success) {
          const dbData = response.data.data;
          
          setFormData({
            category: dbData.category || '',
            subcatogry: dbData.sub_category || '', 
            cd_ncl: dbData.ncl_status || '',
            physical_disability: dbData.is_pwd || '', 
            pwd_type: dbData.pwd_type || '',
            pwd_certificateno: dbData.pwd_certificate_no || '',  
            dateofissuepwdcertificate: dbData.pwd_issue_date ? dbData.pwd_issue_date.split('T')[0] : '', 
            pwdcertificateauthority: dbData.pwd_certificate_authority || '', 
            percentageofdisability: dbData.pwd_percentage || '', 
            scribe: dbData.require_scribe || '', 
            criminalconviction: dbData.criminal_conviction || '', 
            isAgreed: true, 
          });
        }
      } catch (error) {
        console.log("Fresh form or no previous details found for this candidate.");
      }
    };

    fetchExistingData();
  }, []);

  // 🎯 क्रैश-फ्री handleChange
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    setFormData((prev) => {
      let finalValue = type === 'checkbox' ? checked : value;
      if (name === 'subcatogry' && typeof finalValue === 'string') {
        finalValue = finalValue.toUpperCase();
      }

      const newData = { ...prev, [name]: finalValue };
      
      if (name === 'category') {
        newData.cd_ncl = '';
        newData.subcatogry = '';
      }
      if (name === 'physical_disability' && value === 'No') {
        newData.pwd_type = '';
        newData.pwd_certificateno = '';
        newData.dateofissuepwdcertificate = '';
        newData.pwdcertificateauthority = '';
        newData.percentageofdisability = '';
        newData.scribe = '';
      }
      return newData;
    });

    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }));
  };

  // 🎯 फ्रंटएंड फॉर्म वैलिडेशन
  const validate = () => {
    let newErrors = {};

    if (!formData.category) newErrors.category = "Category is required";
    
    if (formData.category === 'OBC' && !formData.cd_ncl) {
      newErrors.cd_ncl = "Please select NCL status";
    }

    if ((formData.category === 'SC' || formData.category === 'ST' || (formData.category === 'OBC' && formData.cd_ncl === 'Yes')) && !formData.subcatogry) {
      newErrors.subcatogry = "Caste/Sub-category is required";
    }

    if (!formData.physical_disability) newErrors.physical_disability = "PwD status is required";
    
    if (formData.physical_disability === 'Yes') {
      if (!formData.pwd_type) newErrors.pwd_type = "Select Disability Type";
      if (!formData.pwd_certificateno) newErrors.pwd_certificateno = "Certificate No is required";
      if (!formData.dateofissuepwdcertificate) newErrors.dateofissuepwdcertificate = "Issue date is required";
      if (!formData.pwdcertificateauthority) newErrors.pwdcertificateauthority = "Authority is required";
      if (!formData.percentageofdisability) newErrors.percentageofdisability = "Percentage is required";
      if (!formData.scribe) newErrors.scribe = "Scribe requirement is required";
    }

    if (!formData.criminalconviction) newErrors.criminalconviction = "Required";
    if (!formData.isAgreed) newErrors.isAgreed = "Please agree to the terms";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 🎯 सबमिट हैंडलर
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (validate()) {
      try {
        const payload = {
          registrationno: topHeaderInfo.regNo,
          ...formData
        };

        const response = await axios.post("http://localhost:8000/api/v1/otherdetails", payload);
        
        if (response.data.success || response.status === 200 || response.status === 201) {
          alert("Other details saved successfully!");
          navigate("/Qualification"); 
        }
      } catch (error) {
        if (error.response) {
          setMessage("❌ Error: " + (error.response.data.message || "Something went wrong"));
        } else {
          setMessage("❌ Request failed: " + error.message);
        }
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col font-sans text-sm">
      <Headerform regNo={topHeaderInfo.regNo} fullname={topHeaderInfo.fullname} post={topHeaderInfo.post} />
      <NavbarForm />

      <main className="grow py-8 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="bg-white shadow-2xl rounded-xl overflow-hidden border border-gray-200">
            <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
              
              {/* 🎯 टॉप हेडर लाइव इंफो सेक्शन जो अब डेटाबेस से कनेक्टेड है */}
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

              <div className="bg-emerald-600 p-4 text-white rounded-3xl mb-4">
                <h2 className="font-bold text-lg uppercase tracking-wider text-center">Step 3: Other Details</h2>
              </div>

              {message && <div className="p-3 bg-red-100 text-red-700 rounded-lg font-bold text-center">{message}</div>}

              {/* 1. Category Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start border-b pb-6">
                <label className="text-gray-700 font-bold">Category Selection <span className="text-red-500">*</span></label>
                <div>
                  <div className={`flex flex-wrap gap-3 p-3 bg-gray-50 border rounded-lg ${errors.category ? 'border-red-500' : 'border-gray-200'}`}>
                    {['General', 'SC', 'ST', 'OBC', 'EWS'].map((cat) => (
                      <label key={cat} className="flex items-center space-x-2 cursor-pointer hover:text-emerald-600">
                        <input type="radio" name="category" value={cat} checked={formData.category === cat} onChange={handleChange} className="w-4 h-4 accent-emerald-600" />
                        <span className="font-medium">{cat}</span>
                      </label>
                    ))}
                  </div>
                  {errors.category && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.category}</p>}
                </div>
              </div>

              {/* OBC NCL Check */}
              {formData.category === 'OBC' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center border-b pb-6">
                  <label className="text-gray-700 font-bold">Are you OBC-NCL Candidate? *</label>
                  <div>
                    <select name="cd_ncl" value={formData.cd_ncl} onChange={handleChange} className={`w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none ${errors.cd_ncl ? 'border-red-500' : 'border-gray-300'}`}>
                      <option value="">-- select status --</option>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                    {errors.cd_ncl && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.cd_ncl}</p>}
                  </div>
                </div>
              )}

              {/* Sub-category logic */}
              {(formData.category === 'SC' || formData.category === 'ST' || (formData.category === 'OBC' && formData.cd_ncl === 'Yes')) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center border-b pb-6">
                  <label className="text-gray-700 font-bold">Caste / Sub-category Name <span className="text-red-500">*</span></label>
                  <div>
                    <input 
                      type="text"
                      name="subcatogry"
                      value={formData.subcatogry}
                      onChange={handleChange}
                      placeholder="Enter Caste Name"
                      className={`w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 ${errors.subcatogry ? 'border-red-500' : 'border-gray-300'}`}
                    />
                    {errors.subcatogry && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.subcatogry}</p>}
                  </div>
                </div>
              )}

              {/* PwD Section */}
              <div className={`p-5 rounded-xl border ${formData.physical_disability === 'Yes' ? 'bg-emerald-50 border-emerald-200' : 'bg-gray-50 border-gray-200'}`}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                  <label className="text-gray-700 font-bold">Physical Disability (40% or more)? *</label>
                  <div className="flex gap-8">
                    {['Yes', 'No'].map(opt => (
                      <label key={opt} className="flex items-center space-x-2 cursor-pointer font-bold">
                        <input type="radio" name="physical_disability" value={opt} checked={formData.physical_disability === opt} onChange={handleChange} className="w-4 h-4 accent-emerald-600" /> 
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>
                {errors.physical_disability && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.physical_disability}</p>}

                {formData.physical_disability === 'Yes' && (
                  <div className="mt-4 pt-4 border-t border-emerald-200 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                      <label className="text-gray-700 font-bold">PwD Type *</label>
                      <select name="pwd_type" value={formData.pwd_type} onChange={handleChange} className={`w-full p-2.5 border rounded-lg ${errors.pwd_type ? 'border-red-500' : 'border-gray-300'}`}>
                        <option value="">-- select --</option>
                        <option value="BL">BLIND</option>
                        <option value="VI">LOW VISION</option>
                        <option value="DE">DEAF</option>
                        <option value="HE">HARD OF HEARING</option>
                        <option value="AR">ONE ARM</option>
                        <option value="MD">MULTIPLE DISABILITIES</option>
                      </select>
                      {errors.pwd_type && <p className="text-red-500 text-[10px] font-bold">{errors.pwd_type}</p>}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                      <label className="text-gray-700 font-bold">PwD Certificate No. *</label>
                      <input type="text" name="pwd_certificateno" value={formData.pwd_certificateno} onChange={handleChange} className={`w-full p-2.5 border rounded-lg ${errors.pwd_certificateno ? 'border-red-500' : 'border-gray-300'}`} />
                      {errors.pwd_certificateno && <p className="text-red-500 text-[10px] font-bold">{errors.pwd_certificateno}</p>}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                      <label className="text-gray-700 font-bold">Date of Issue *</label>
                      <input type="date" name="dateofissuepwdcertificate" value={formData.dateofissuepwdcertificate} onChange={handleChange} className={`w-full p-2.5 border rounded-lg ${errors.dateofissuepwdcertificate ? 'border-red-500' : 'border-gray-300'}`} />
                      {errors.dateofissuepwdcertificate && <p className="text-red-500 text-[10px] font-bold">{errors.dateofissuepwdcertificate}</p>}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                      <label className="text-gray-700 font-bold">Issuing Authority *</label>
                      <input type="text" name="pwdcertificateauthority" value={formData.pwdcertificateauthority} onChange={handleChange} className={`w-full p-2.5 border rounded-lg ${errors.pwdcertificateauthority ? 'border-red-500' : 'border-gray-300'}`} />
                      {errors.pwdcertificateauthority && <p className="text-red-500 text-[10px] font-bold">{errors.pwdcertificateauthority}</p>}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                      <label className="text-gray-700 font-bold">Percentage (%) *</label>
                      <select name="percentageofdisability" value={formData.percentageofdisability} onChange={handleChange} className={`w-full p-2.5 border rounded-lg ${errors.percentageofdisability ? 'border-red-500' : 'border-gray-300'}`}>
                        <option value="">-- select --</option>
                        {Array.from({ length: 61 }, (_, i) => i + 40).map(num => <option key={num} value={num}>{num}%</option>)}
                      </select>
                      {errors.percentageofdisability && <p className="text-red-500 text-[10px] font-bold">{errors.percentageofdisability}</p>}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                      <label className="text-gray-700 font-bold">Require Scribe? *</label>
                      <select name="scribe" value={formData.scribe} onChange={handleChange} className={`w-full p-2.5 border rounded-lg ${errors.scribe ? 'border-red-500' : 'border-gray-300'}`}>
                        <option value="">-- select --</option>
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                      </select>
                      {errors.scribe && <p className="text-red-500 text-[10px] font-bold">{errors.scribe}</p>}
                    </div>
                  </div>
                )}
              </div>

              {/* Criminal Conviction */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center border-b pb-6">
                <label className="text-gray-700 font-bold">Any Criminal Conviction? *</label>
                <div>
                  <select name="criminalconviction" value={formData.criminalconviction} onChange={handleChange} className={`w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none ${errors.criminalconviction ? 'border-red-500' : 'border-gray-300'}`}>
                    <option value="">--- select ---</option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                  {errors.criminalconviction && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.criminalconviction}</p>}
                </div>
              </div>

              {/* Declaration */}
              <div className="mt-8 bg-amber-50 rounded-xl p-6 border border-amber-200">
                <div className="flex items-start space-x-3">
                  <input type="checkbox" id="isAgreed" name="isAgreed" checked={formData.isAgreed} onChange={handleChange} className="w-5 h-5 accent-emerald-600 cursor-pointer" />
                  <label htmlFor="isAgreed" className="text-xs text-gray-700 font-bold cursor-pointer">
                    I hereby declare that all information provided is true and correct.
                  </label>
                </div>
                {errors.isAgreed && <p className="text-red-500 text-[10px] font-bold mt-2">{errors.isAgreed}</p>}
                
                <div className="mt-6 text-center">
                  <button type="submit" className="px-16 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-full shadow-lg transition-all active:scale-95 uppercase tracking-widest text-sm">
                    Save & Next
                  </button>
                </div>
              </div>
            </form>
             
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default OtherDetailsForm;