import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Headerform from './Header/Headerform';
import NavbarForm from './Navbar/NavbarForm';
import Footer from './Footer/Footer';
import axios from 'axios';

const OtherDetailsForm = () => {
  const navigate = useNavigate();
  //fo
  
  const [formData, setFormData] = useState({
    category: '',
    subcatogry: '',
    physical_disability: '', // SC/ST के लिए
    pwd_type: '',
    pwd_certificateno: '',
    dateofissuepwdcertificate:'',
    pwdcertificateauthority:'',
    percentageofdisability:'',
    scribe:'',
    criminalconviction:'',
    isAgreed: false,
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    setFormData((prev) => {
      const newData = { ...prev, [name]: type === 'checkbox' ? checked : value };
      
      // लॉजिक: अगर कैटेगरी बदली जाए, तो पिछली कैटेगरी की संबंधित वैल्यूज साफ कर दें
      if (name === 'category') {
        newData.cd_ncl = '';
        newData.cd_sub_category = '';
      }
      return newData;
    });

    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }));
  };

  const validate = () => {
    let newErrors = {};

    if (!formData.cd_category) newErrors.cd_category = "Category is required";
    
    // OBC Validation
    if (formData.cd_category === 'OBC' && !formData.cd_ncl) {
      newErrors.cd_ncl = "Please select NCL status";
    }

    // SC/ST Sub-category Validation
    if ((formData.cd_category === 'SC' || formData.cd_category === 'ST') && !formData.cd_sub_category) {
      newErrors.cd_sub_category = "Caste name is required";
    }

    if (!formData.cd_pwd) newErrors.cd_pwd = "PwD status is required";
    if (formData.cd_pwd === 'Yes' && !formData.cd_pwd_type) newErrors.cd_pwd_type = "Select Disability Type";
    if (!formData.cd_criminal_conviction) newErrors.cd_criminal_conviction = "Required";
    if (!formData.isAgreed) newErrors.isAgreed = "Please agree to the terms";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("http://localhost:8000/api/v1/users/register", userData);
      setMessage("✅ Registration successful: " + response.data.message);
    } catch (error) {
      // Agar backend se error response aaya
      if (error.response) {
        setMessage("❌ Error: " + error.response.data.message);
      } else {
        // Agar network ya CORS error hua
        setMessage("❌ Request failed: " + error.message);
      }
    if (formData.cd_category === 'OBC' && formData.cd_ncl === 'Yes' && !formData.obc_sub_category) {
    alert("Please enter your OBC Sub Category");
    return;
  }
}
    if (validate()) {
      navigate("/qualification");
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col font-sans">
      <Headerform />
      <NavbarForm />

      <main className="grow py-8 px-4">
        <div className="max-w-5xl mx-auto">
          
          <div className="bg-white shadow-2xl rounded-xl overflow-hidden border border-gray-200">
           

            <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
                {/* Top Info Section */}
       <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 text-center mt-4">
            <div className="p-3 bg-blue-50 rounded-lg border border-gray-200 shadow-sm">
              <p className="text-[10px] font-bold text-gray-400 uppercase">Registration No.</p>
              <p className="font-bold text-gray-700 text-sm">2621111234</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg border border-gray-200 shadow-sm">
              <p className="text-[10px] font-bold text-gray-400 uppercase">Candidate Name</p>
              <p className="font-bold text-gray-700 text-sm">SRISHTI BARANWAL</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg border border-gray-200 shadow-sm">
              <p className="text-[10px] font-bold text-gray-400 uppercase">Post Applied For</p>
              <p className="font-bold text-gray-700 text-sm">SENIOR EXECUTIVE</p>
            </div>
          </div>
           <div className="bg-emerald-600 p-4 text-white rounded-3xl">
               <h2 className="font-bold text-lg uppercase tracking-wider">Step 3: Other Details</h2>
            </div>
          
          
              
              {/* 1. Category Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start border-b pb-6">
                <label className="text-gray-700 font-bold mt-2">Category Selection <span className="text-red-500">*</span></label>
                <div>
                  <div className={`flex flex-wrap gap-3 p-3 bg-gray-50 border rounded-lg ${errors.cd_category ? 'border-red-500' : 'border-gray-200'}`}>
                    {['General', 'SC', 'ST', 'OBC', 'EWS'].map((cat) => (
                      <label key={cat} className="flex items-center space-x-2 cursor-pointer hover:text-emerald-600">
                        <input type="radio" name="cd_category" value={cat} checked={formData.cd_category === cat} onChange={handleChange} className="w-4 h-4 accent-emerald-600" />
                        <span className="text-sm font-medium">{cat}</span>
                      </label>
                    ))}
                  </div>
                  {errors.cd_category && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.cd_category}</p>}
                </div>
              </div>

              {/* 2. Conditional Field: SC/ST Sub-category */}
              {(formData.cd_category === 'SC' || formData.cd_category === 'ST') && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center border-b pb-6 animate-fadeIn">
                  <label className="text-gray-700 font-bold">Sub-category <span className="text-red-500">*</span></label>
                  <div>
                    <input 
                      type="text"
                      name="cd_sub_category"
                      value={formData.cd_sub_category}
                      onChange={(e) => handleChange({ target: { name: 'cd_sub_category', value: e.target.value.toUpperCase() }})}
                      placeholder=" Enter Subcategory"
                      className={`w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 ${errors.cd_sub_category ? 'border-red-500' : 'border-gray-300'}`}
                    />
                    {errors.cd_sub_category && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.cd_sub_category}</p>}
                  </div>
                </div>
              )}

              {/* 3. Conditional Field: OBC Creamy Layer */}
              {formData.cd_category === 'OBC' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center border-b pb-6">
                  <label className="text-gray-700 font-bold"> Are you OBC-NCL Candidate?</label>
                  <div>
                    <select name="cd_ncl" onChange={handleChange} className={`w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none ${errors.cd_ncl ? 'border-red-500' : 'border-gray-300'}`}>
                      <option value="">-- select status --</option>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                    
                    {errors.cd_ncl && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.cd_ncl}</p>}
                  </div>
                </div>
              )}
         {formData.cd_category === 'OBC' && formData.cd_ncl === 'Yes' && (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center border-b pb-6">
    <label className="text-gray-700 font-bold">
      OBC Sub Category *
    </label>

    <div>
      <input
        type="text"
        name="obc_sub_category"
        placeholder="Enter your sub-category"
        required // Browser validation ke liye
        value={formData.obc_sub_category || ''}
        onChange={handleChange}
        className={`w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none ${
          errors.obc_sub_category ? 'border-red-500' : 'border-gray-300'
        }`}
      />
      
      {/* Error message dikhane ke liye (agar aap custom validation use kar rahe hain) */}
      {errors.obc_sub_category && (
        <p className="text-red-500 text-[10px] mt-1 font-bold">
          {errors.obc_sub_category}
        </p>
      )}
    </div>
  </div>
)}
             {/* 4. PwD Section */}
<div className={`p-5 rounded-xl border ${formData.cd_pwd === 'Yes' ? 'bg-emerald-50 border-emerald-200' : 'bg-gray-50 border-gray-200'}`}>
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
    <label className="text-gray-700 font-bold">Physical Disability (40% or more)? *</label>
    <div className="flex gap-8">
      {['Yes', 'No'].map(opt => (
        <label key={opt} className="flex items-center space-x-2 cursor-pointer font-bold">
          <input 
            type="radio" 
            name="cd_pwd" 
            value={opt} 
            checked={formData.cd_pwd === opt} 
            onChange={handleChange} 
            className="w-4 h-4 accent-emerald-600" 
          /> 
          <span>{opt}</span>
        </label>
      ))}
    </div>
  </div>

  {formData.cd_pwd === 'Yes' && (
    <div className="mt-4 pt-4 border-t border-emerald-200 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
      {/* PwD Type Field */}
      <label className="text-gray-700 font-semibold text-sm">PwD Type *</label>
      <div>
        <select 
          name="cd_pwd_type" 
          value={formData.cd_pwd_type || ''} 
          onChange={handleChange} 
          className="w-full p-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="">-- select --</option>
          <option value="BL">BLIND</option>
          <option value="VI">LOW VISION</option>
          <option value="DE">DEAF</option>
          <option value="HE">HARD OF HEARING</option>
          <option value="AR">ONE ARM</option>
          <option value="ARR">BOTH ARM</option>
          <option value="LAR">ONE ARM & ONE LEG</option>
          <option value="LLAR">BOTH LEG & ONE ARM</option>
          <option value="CR">LEPROSY CURED</option>
          <option value="AC">ACID ATTACK VICTIMS</option>
          <option value="MD">MULTIPLE DISABILITIES</option>
        </select>
      </div>

      {/* PwD Certificate No Field */}
      <label className="text-gray-700 font-bold">PwD Certificate No. <span className='text-red-600'>*</span></label>
      <div>
        <input
          type="text"
          name="pwd_certificate_no"
          placeholder="Enter Certificate Number"
          required
          value={formData.pwd_certificate_no || ''}
          onChange={handleChange}
          className={`w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none ${
            errors.pwd_certificate_no ? 'border-red-500' : 'border-gray-300'
          }`}
        />
        {errors.pwd_certificate_no && (
          <p className="text-red-500 text-[10px] mt-1 font-bold">
            {errors.pwd_certificate_no}
          </p>
        )}
      </div>
     
      {/* Date of issue of PwD certificate */}
<label className="text-gray-700 font-bold">
  Date of issue of PwD certificate <span className='text-red-600'>*</span>
</label>
<div>
  <input
    type="date"
    name="pwd_issue_date"
    required
    value={formData.pwd_issue_date || ''}
    onChange={handleChange}
    className={`w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none ${
      errors.pwd_issue_date ? 'border-red-500' : 'border-gray-300'
    }`}
  />
  {errors.pwd_issue_date && (
    <p className="text-red-500 text-[10px] mt-1 font-bold">
      {errors.pwd_issue_date}
    </p>
  )}
</div>
      {/* issuing Authority */}
      
      <label className="text-gray-700 font-bold">PwD Certificate Authority <span className='text-red-600'>*</span></label>
      <div>
        <input
          type="text"
          name="pwd_certificate_Authority"
          placeholder="PwD Certificate Issuing Authority"
          required
          value={formData.pwd_certificate_Authority || ''}
          onChange={handleChange}
          className={`w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none ${
            errors.pwd_certificate_Authority ? 'border-red-500' : 'border-gray-300'
          }`}
        />
        {errors.pwd_certificate_Authority && (
          <p className="text-red-500 text-[10px] mt-1 font-bold">
            {errors.pwd_certificate_Authority}
          </p>
        )}
      </div>
     {/* Percentage of Disabilities Dropdown */}
<label className="text-gray-700 font-bold">
  Percentage of Disability (%) <span className='text-red-600'>*</span>
</label>
<div>
  <select
    name="pwd_percentage"
    required
    value={formData.pwd_percentage || ''}
    onChange={handleChange}
    className={`w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none ${
      errors.pwd_percentage ? 'border-red-500' : 'border-gray-300'
    }`}
  >
    <option value="">-- select percentage --</option>
    {/* Loop to generate options from 1 to 100 */}
    {Array.from({ length: 100 }, (_, i) => i + 1).map((num) => (
      <option key={num} value={num}>
        {num}%
      </option>
    ))}
  </select>

  {/* Helpful Note */}
  <p className="text-gray-500 text-[10px] mt-1 italic">
    Note: Usually 40% or above is considered for PwD benefits.
  </p>

  {errors.pwd_percentage && (
    <p className="text-red-500 text-[10px] mt-1 font-bold">
      {errors.pwd_percentage}
    </p>
  )}
</div>
{/* Require Scribe */}
<div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center border-b pb-6">
  <label className="text-gray-700 font-bold">
    Do you require a scribe <span className='text-red-600'>*</span>
  </label>
  <div>
    <select
      name="require_scribe"
      required
      value={formData.require_scribe || ''}
      onChange={handleChange}
      className={`w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none ${
        errors.require_scribe ? 'border-red-500' : 'border-gray-300'
      }`}
    >
      <option value="">-- select --</option>
      <option value="Yes">Yes</option>
      <option value="No">No</option>
    </select>
    
    {errors.require_scribe && (
      <p className="text-red-500 text-[10px] mt-1 font-bold">
        {errors.require_scribe}
      </p>
    )}
    
   
  </div>

</div>

    </div>
    
  )}
   
  
</div>
<div className="bg-blue-100 p-4 flex flex-col md:flex-row justify-between items-center gap-4 rounded-lg"> 
  
  {/* Left Part: Label */}
  <label className="text-gray-700 font-bold w-full md:w-auto text-center md:text-left">
    Date of Birth
  </label>

  {/* Right Part: Value */}
  <span className="bg-white px-4 py-2 rounded border border-blue-200 font-semibold text-blue-800 w-full md:w-auto text-center">
    02/26/2002
  </span>

</div>

              {/* 5. Criminal Conviction */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center border-b pb-6">
                <label className="text-gray-700 font-bold">Any Criminal Conviction? *</label>
                <select name="cd_criminal_conviction" onChange={handleChange} className="w-full p-2.5 border border-gray-300 rounded-lg outline-none">
                  <option value="">--- select ---</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>

              {/* 6. Declaration & Submit */}
              <div className="mt-8 bg-amber-50 rounded-xl p-6 border border-amber-200">
                <div className="flex items-start space-x-3">
                  <input type="checkbox" id="isAgreed" name="isAgreed" checked={formData.isAgreed} onChange={handleChange} className="w-6 h-6 accent-emerald-600 cursor-pointer" />
                  <label htmlFor="isAgreed" className="text-xs text-gray-700 font-bold cursor-pointer">
                    I hereby declare that all information provided is true and correct.
                  </label>
                </div>
                {errors.isAgreed && <p className="text-red-500 text-[10px] font-bold mt-2">{errors.isAgreed}</p>}
                
                <div className="mt-6 text-center">
                  <button type="submit" className="px-16 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-full shadow-lg transition-all active:scale-95 uppercase tracking-widest text-sm">
                    Save & Next Step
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