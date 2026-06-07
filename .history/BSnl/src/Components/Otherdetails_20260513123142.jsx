import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Save } from 'lucide-react'; // Icons ke liye
import axios from 'axios';

// Components (Assuming they exist)
import Headerform from './Header/Headerform';
import NavbarForm from './Navbar/NavbarForm';
import Footer from './Footer/Footer';

const OtherDetailsForm = () => {
  const navigate = useNavigate();
  
  // 1. All States
  const [formData, setFormData] = useState({
    cd_category: '',
    cd_ncl: '',
    cd_sub_category: '', 
    obc_sub_category: '',
    cd_pwd: '',
    cd_pwd_type: '',
    pwd_certificate_no: '',
    pwd_issue_date: '',
    pwd_certificate_Authority: '',
    pwd_percentage: '',
    require_scribe: '',
    cd_criminal_conviction: '',
    isAgreed: false,
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  // 2. Input Handler
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setMessage({ type: '', text: '' }); // Clear message on change

    setFormData((prev) => {
      const newData = { ...prev, [name]: type === 'checkbox' ? checked : value };
      
      // Category change logic
      if (name === 'cd_category') {
        newData.cd_ncl = '';
        newData.cd_sub_category = '';
        newData.obc_sub_category = '';
      }
      // PwD change logic
      if (name === 'cd_pwd' && value === 'No') {
        newData.cd_pwd_type = '';
        newData.pwd_certificate_no = '';
        newData.pwd_percentage = '';
      }
      return newData;
    });

    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }));
  };

  // 3. Validation Logic
  const validate = () => {
    let newErrors = {};

    if (!formData.cd_category) newErrors.cd_category = "Category is required";
    
    if (formData.cd_category === 'OBC' && !formData.cd_ncl) {
      newErrors.cd_ncl = "Please select NCL status";
    }

    if (formData.cd_ncl === 'Yes' && !formData.obc_sub_category) {
      newErrors.obc_sub_category = "OBC Sub-category is required";
    }

    if ((formData.cd_category === 'SC' || formData.cd_category === 'ST') && !formData.cd_sub_category) {
      newErrors.cd_sub_category = "Caste name is required";
    }

    if (!formData.cd_pwd) newErrors.cd_pwd = "PwD status is required";
    
    if (formData.cd_pwd === 'Yes') {
      if (!formData.cd_pwd_type) newErrors.cd_pwd_type = "Disability type required";
      if (!formData.pwd_certificate_no) newErrors.pwd_certificate_no = "Certificate No. required";
      if (!formData.pwd_percentage) newErrors.pwd_percentage = "Percentage required";
    }

    if (!formData.cd_criminal_conviction) newErrors.cd_criminal_conviction = "Criminal status required";
    if (!formData.isAgreed) newErrors.isAgreed = "You must agree to the terms";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 4. Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setLoading(true);
    try {
      // Backend mapping
      const payload = {
        otherDetails: {
          category: formData.cd_category,
          subcatogery: formData.cd_sub_category || formData.obc_sub_category,
          physical_disability: formData.cd_pwd,
          pwd_type: formData.cd_pwd_type,
          pwd_certificateno: formData.pwd_certificate_no,
          dateofissuepwdcetificate: formData.pwd_issue_date,
          pwdcertificateauthority: formData.pwd_certificate_Authority,
          percentageofdisability: formData.pwd_percentage,
          scribe: formData.require_scribe,
          criminalconviction: formData.cd_criminal_conviction
        }
      };

      const response = await axios.post("http://localhost:8000/api/v1/otherdetails", payload);

      if (response.data.success) {
        setMessage({ type: 'success', text: '✅ Details saved successfully!' });
        setTimeout(() => navigate("/qualification"), 1500);
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message;
      setMessage({ type: 'error', text: `❌ Error: ${errorMsg}` });
    } finally {
      setLoading(false);
    }
  };

  // Input Class Helper
  const inputClass = (name) => `w-full p-2.5 border rounded-lg outline-none transition-all focus:ring-2 focus:ring-emerald-500 ${errors[name] ? 'border-red-500 bg-red-50' : 'border-gray-300'}`;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <Headerform />
      <NavbarForm />

      <main className="grow py-10 px-4">
        <div className="max-w-4xl mx-auto">
          
          {/* Status Messages */}
          {message.text && (
            <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 animate-slideDown ${message.type === 'success' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-red-100 text-red-800 border border-red-200'}`}>
              {message.type === 'success' ? <CheckCircle2 size={20}/> : <AlertCircle size={20}/>}
              <span className="font-semibold">{message.text}</span>
            </div>
          )}

          <div className="bg-white shadow-xl rounded-2xl border border-slate-200 overflow-hidden">
            {/* Header Section */}
            <div className="bg-emerald-600 p-6 text-white flex justify-between items-center">
               <h2 className="font-bold text-xl tracking-wide uppercase">Step 3: Other Details</h2>
               <span className="bg-emerald-500/30 px-3 py-1 rounded-full text-xs font-medium">3 of 5 Completed</span>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-8">
              
              {/* 1. Category Section */}
              <section className="space-y-4">
                <h3 className="text-emerald-700 font-bold flex items-center gap-2 border-b pb-2">
                  <div className="w-2 h-6 bg-emerald-500 rounded-full" /> Social Category
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-slate-700">Select Category <span className="text-red-500">*</span></label>
                    <div className="flex flex-wrap gap-2">
                      {['General', 'SC', 'ST', 'OBC', 'EWS'].map((cat) => (
                        <label key={cat} className={`flex-1 min-w-[80px] flex items-center justify-center p-2.5 border rounded-lg cursor-pointer transition-all ${formData.cd_category === cat ? 'bg-emerald-50 border-emerald-500 text-emerald-700 ring-1 ring-emerald-500' : 'bg-white border-gray-200 hover:border-emerald-300'}`}>
                          <input type="radio" name="cd_category" value={cat} checked={formData.cd_category === cat} onChange={handleChange} className="hidden" />
                          <span className="text-sm font-bold">{cat}</span>
                        </label>
                      ))}
                    </div>
                    {errors.cd_category && <p className="text-red-500 text-xs font-bold">{errors.cd_category}</p>}
                  </div>

                  {formData.cd_category === 'OBC' && (
                    <div className="space-y-2 animate-fadeIn">
                      <label className="block text-sm font-bold text-slate-700">OBC-NCL Status <span className="text-red-500">*</span></label>
                      <select name="cd_ncl" value={formData.cd_ncl} onChange={handleChange} className={inputClass('cd_ncl')}>
                        <option value="">-- select --</option>
                        <option value="Yes">Yes (Non-Creamy Layer)</option>
                        <option value="No">No (Creamy Layer)</option>
                      </select>
                    </div>
                  )}
                </div>

                {/* Sub-category inputs */}
                {(formData.cd_category === 'SC' || formData.cd_category === 'ST' || (formData.cd_category === 'OBC' && formData.cd_ncl === 'Yes')) && (
                  <div className="bg-slate-50 p-4 rounded-xl border border-dashed border-slate-300 animate-fadeIn">
                    <label className="block text-sm font-bold text-slate-700 mb-2">Specify Caste / Sub-category <span className="text-red-500">*</span></label>
                    <input 
                      type="text"
                      name={formData.cd_category === 'OBC' ? "obc_sub_category" : "cd_sub_category"}
                      value={formData.cd_category === 'OBC' ? formData.obc_sub_category : formData.cd_sub_category}
                      onChange={handleChange}
                      placeholder="Type your caste name here..."
                      className={inputClass(formData.cd_category === 'OBC' ? 'obc_sub_category' : 'cd_sub_category')}
                    />
                  </div>
                )}
              </section>

              {/* 2. PwD Section */}
              <section className="space-y-4">
                <h3 className="text-emerald-700 font-bold flex items-center gap-2 border-b pb-2">
                  <div className="w-2 h-6 bg-emerald-500 rounded-full" /> PwD Information
                </h3>
                <div className={`p-5 rounded-2xl border-2 transition-all ${formData.cd_pwd === 'Yes' ? 'bg-emerald-50/50 border-emerald-100' : 'bg-slate-50 border-slate-100'}`}>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <label className="text-sm font-bold text-slate-700 italic">Are you a Person with Benchmark Disability (40% or more)?</label>
                    <div className="flex bg-white p-1 rounded-lg border border-slate-200">
                      {['Yes', 'No'].map(opt => (
                        <button type="button" key={opt} onClick={() => handleChange({target: {name: 'cd_pwd', value: opt}})} className={`px-6 py-1.5 rounded-md text-sm font-black transition-all ${formData.cd_pwd === opt ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100'}`}>
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {formData.cd_pwd === 'Yes' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6 pt-6 border-t border-emerald-100 animate-fadeIn">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-500 uppercase">Disability Type</label>
                        <select name="cd_pwd_type" value={formData.cd_pwd_type} onChange={handleChange} className={inputClass()}>
                          <option value="">-- select type --</option>
                          <option value="VI">Visual Impairment</option>
                          <option value="HI">Hearing Impairment</option>
                          <option value="LD">Locomotor Disability</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-500 uppercase">Certificate Number</label>
                        <input type="text" name="pwd_certificate_no" value={formData.pwd_certificate_no} onChange={handleChange} className={inputClass()} placeholder="CERT/1234/2024" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-500 uppercase">Disability Percentage (%)</label>
                        <input type="number" name="pwd_percentage" value={formData.pwd_percentage} onChange={handleChange} className={inputClass()} placeholder="40" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-500 uppercase">Require Scribe?</label>
                        <select name="require_scribe" value={formData.require_scribe} onChange={handleChange} className={inputClass()}>
                          <option value="">-- select --</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              </section>

              {/* 3. Legal Section */}
              <section className="space-y-4">
                <h3 className="text-emerald-700 font-bold flex items-center gap-2 border-b pb-2">
                  <div className="w-2 h-6 bg-emerald-500 rounded-full" /> Legal Declaration
                </h3>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <label className="text-sm font-bold text-slate-700">Have you ever been convicted by a Court of Law?</label>
                  <select name="cd_criminal_conviction" value={formData.cd_criminal_conviction} onChange={handleChange} className="w-full md:w-48 p-2 border border-slate-300 rounded-lg font-bold text-sm">
                    <option value="">-- select --</option>
                    <option value="No">No, Never</option>
                    <option value="Yes">Yes, I Have</option>
                  </select>
                </div>
              </section>

              {/* 4. Final Agreement */}
              <div className="mt-10 p-6 bg-slate-900 rounded-2xl text-white shadow-xl">
                <label className="flex items-start gap-4 cursor-pointer group">
                  <input 
                    type="checkbox" 
                    name="isAgreed" 
                    checked={formData.isAgreed} 
                    onChange={handleChange} 
                    className="w-6 h-6 mt-1 rounded border-none accent-emerald-500" 
                  />
                  <span className="text-sm leading-relaxed text-slate-300 group-hover:text-white transition-colors">
                    I, <span className="text-emerald-400 font-bold">SRISHTI BARANWAL</span>, hereby declare that the information furnished above is true, complete and correct to the best of my knowledge and belief. I understand that in the event of any information being found false, my candidature is liable to be cancelled.
                  </span>
                </label>
                {errors.isAgreed && <p className="text-red-400 text-xs mt-3 font-bold flex items-center gap-1"><AlertCircle size={14}/> {errors.isAgreed}</p>}
                
                <div className="mt-8 flex justify-center">
                  <button 
                    type="submit" 
                    disabled={loading}
                    className={`flex items-center gap-3 px-12 py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-full shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all active:scale-95 uppercase tracking-widest text-sm ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                  >
                    {loading ? "Processing..." : <><Save size={18}/> Save & Continue</>}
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