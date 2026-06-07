import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Headerform from './Header/Headerform';
import NavbarForm from './Navbar/NavbarForm';
import Footer from './Footer/Footer'; 
import axios from 'axios';

const Docs = () => {
  const navigate = useNavigate();
  
  // 🎯 Top Header Info State (लॉगिन यूजर का डेटा स्टोर करने के लिए)
  const [topHeaderInfo, setTopHeaderInfo] = useState({
    regNo: "Loading...",
    fullname: "Loading...",
    post: "Loading..."
  });

  const [examCity, setExamCity] = useState("");
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ text: "", isError: false });
  
  // स्टेट: इसमें सीधे असली 'File Object' स्टोर होगा
  const [uploadedFiles, setUploadedFiles] = useState({
    photo: null, sign: null, tenth: null, ca_cma: null, id_proof: null
  });

  const cities = ["Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"];

  // 🎯 useEffect: LocalStorage से एक्टिव लॉगिन यूजर का डेटा सटीक रूप से फ़ेच करने के लिए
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
        
        if (response.data) {
          let candidatesList = [];
          if (Array.isArray(response.data)) {
            candidatesList = response.data;
          } else if (response.data.data && Array.isArray(response.data.data)) {
            candidatesList = response.data.data;
          }

          // करंट लॉगिन रजिस्ट्रेशन नंबर से मिलान (Case-Insensitive & Trimmed)
          const currentCandidate = candidatesList.find(
            user => String(user.registrationno || user.registrationNo || '').trim() === String(activeRegNo).trim()
          );
          
          if (currentCandidate) {
            const fName = currentCandidate.firstName || "";
            const mName = currentCandidate.middleName || "";
            const lName = currentCandidate.lastName || "";
            const computedFullName = currentCandidate.fullname || `${fName} ${mName} ${lName}`.replace(/\s+/g, ' ').trim();

            setTopHeaderInfo({
              regNo: currentCandidate.registrationno || currentCandidate.registrationNo || activeRegNo,
              fullname: computedFullName || "N/A",
              post: currentCandidate.post || "N/A"
            });
          } else {
            setTopHeaderInfo({ regNo: activeRegNo, fullname: "Not Found In DB", post: "Not Found In DB" });
          }
        }
      } catch (error) {
        console.error("Error fetching header info:", error);
        setTopHeaderInfo({ regNo: activeRegNo, fullname: "Error Loading", post: "Error Loading" });
      }
    };

    fetchRegistrationDetails();
  }, [navigate]);

  /**
   * Handles individual file uploads
   */
  const handleFileUpload = (id, file) => {
    setStatusMsg({ text: "", isError: false });
    
    try {
      if (!file) {
        throw new Error("No file selected. Please choose a file first.");
      }
      
      setUploadedFiles(prev => ({ ...prev, [id]: file }));
      setStatusMsg({ text: `File "${file.name}" uploaded successfully!`, isError: false });
      alert("Uploaded successfully!");

    } catch (error) {
      console.error("Upload Error:", error);
      setStatusMsg({ text: error.message, isError: true });
      alert(`Error: ${error.message}`);
    }
  };

  /**
   * Final Form Submit
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg({ text: "", isError: false });

    try {
      const mandatory = ["photo", "sign", "tenth", "ca_cma"];
      const missing = mandatory.filter(id => !uploadedFiles[id]);

      if (missing.length > 0) {
        throw new Error("Missing Documents: Please upload all mandatory files before proceeding.");
      }

      if (!examCity) {
        throw new Error("Please select an Exam City.");
      }

      const formDataToSend = new FormData();
      formDataToSend.append("registrationno", topHeaderInfo.regNo); // लॉगिन रजिस्ट्रेशन नंबर भेजना
      formDataToSend.append("examCity", examCity);

      // असली बाइनरी फाइल ऑब्जेक्ट्स ट्रांसफर
      formDataToSend.append("photo", uploadedFiles.photo);
      formDataToSend.append("sign", uploadedFiles.sign);
      formDataToSend.append("tenth", uploadedFiles.tenth);
      formDataToSend.append("ca_cma", uploadedFiles.ca_cma);
      
      if (uploadedFiles.id_proof) {
        formDataToSend.append("id_proof", uploadedFiles.id_proof);
      }

      const response = await axios.post("http://localhost:8000/api/v1/docs", formDataToSend, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });

      console.log("Response saved:", response.data);
      alert("Documents submitted successfully!");
      navigate('/preview');

    } catch (error) {
      console.error("Form Submission Error:", error);
      const errMsg = error.response?.data?.message || error.message;
      setStatusMsg({ text: errMsg, isError: true });
      alert(errMsg);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-4 px-2 sm:px-6 lg:px-8 font-sans text-gray-800">
      {/* 1. Header & Navbar Dynamic Props Sync */}
      <Headerform regNo={topHeaderInfo.regNo} fullname={topHeaderInfo.fullname} post={topHeaderInfo.post} />
      <NavbarForm />
      
      <div className="max-w-6xl mx-auto space-y-6 mt-6">
        <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-200 p-4 sm:p-8 space-y-8">
          
          {/* 🎯 लाइव कैंडिडेट इंफॉर्मेशन कार्ड्स */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <InfoCard label="Registration No." value={topHeaderInfo.regNo} />
            <InfoCard label="Candidate Name" value={topHeaderInfo.fullname} />
            <InfoCard className="text-red-600" label="Post Applied For" value={topHeaderInfo.post} />
          </div>
            
          {/* स्टेटस मैसेज */}
          {statusMsg.text && (
            <div className={`p-4 rounded-lg font-bold text-center ${statusMsg.isError ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-800'}`}>
              {statusMsg.text}
            </div>
          )}

          <div className="bg-pink-50 p-4 rounded-lg">
            <p className="bg-green-100 font-medium text-green-800 p-4 rounded-lg border border-green-200">
              <strong>File attached successfully!</strong> Please click on <strong>Upload</strong> to Submit your document. Ensure at the time of <strong>Upload Academic Document</strong> and <strong>Upload Certificate</strong> file should be in <strong>PDF Format</strong>.
            </p>
          </div>

          {/* Photo & Signature Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <UploadBox 
              id="photo" title="Upload Photo" specs="(20KB-60KB)*" accept="image/jpeg, image/jpg" 
              previewImg="https://via.placeholder.com/120x140?text=Photo" 
              fileObj={uploadedFiles.photo} onUpload={handleFileUpload} 
            />
            <UploadBox 
              id="sign" title="Upload Sign" specs="(10KB-60KB)*" accept="image/jpeg, image/jpg" 
              previewImg="https://via.placeholder.com/180x80?text=Signature" isSign 
              fileObj={uploadedFiles.sign} onUpload={handleFileUpload} 
            />
          </div>

          {/* Academic Section */}
          <div className='bg-amber-100 p-2.5 font-bold mt-6 text-amber-900 rounded-lg text-xs sm:text-sm'> 
            Upload Academic MarkSheet <span className='text-red-600 font-medium'>(Uploaded document as a single pdf in respective qualification & pdf size 50KB to 1 MB)</span>
          </div>
          <div className="overflow-x-auto border border-gray-200 rounded-xl shadow-sm">
            <table className="w-full text-sm text-left">
              <thead className="bg-blue-100 uppercase text-[11px] text-gray-700 border-b text-center">
                <tr>
                  <th className="p-3 border">Qualification</th>
                  <th className="p-3 border">Subject</th>
                  <th className="p-3 border">Board</th>
                  <th className="p-3 border">Total</th>
                  <th className="p-3 border">Obtained</th>
                  <th className="p-3 border">Upload PDF</th>
                  <th className="p-3 border">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-center">
                <AcademicRow id="tenth" label="10th" subject="Science" board="CBSE" total="600" obt="543" fileObj={uploadedFiles.tenth} onUpload={handleFileUpload} />
                <AcademicRow id="ca_cma" label="CA / CMA" subject="Finance" board="ICAI" total="600" obt="543" fileObj={uploadedFiles.ca_cma} onUpload={handleFileUpload} />
              </tbody>
            </table>
          </div>

          {/* Identity Card Certificate */}
          <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
            <table className="w-full text-sm text-left">
              <thead className="bg-pink-50 text-gray-800 font-bold">
                <tr><th colSpan="3" className="p-3">Upload Certificates</th></tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <CertificateRow id="id_proof" name="Any valid Photo identity card issued by Government of India (for eg: Aadhaar card, Passport, Driving License, PAN card, etc.)" required fileObj={uploadedFiles.id_proof} onUpload={handleFileUpload} />
              </tbody>
            </table>
          </div>

          {/* Exam City & Final Submit */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
              <h5 className="text-amber-800 font-bold mb-2 text-sm sm:text-base">NOTE: EXAM CITY</h5>
              <ul className="list-disc pl-5 space-y-1 text-amber-900 text-xs sm:text-sm font-medium">
                <li>Select 1 Exam City</li>
                <li>Exam city preference will be considered only for successful applications.</li>
                <li>No change in exam city will be allowed.</li>
              </ul>
              <div className="flex flex-col md:flex-row md:items-center gap-4 mt-4">
                <label className="font-bold text-gray-700 text-sm">Exam City <span className="text-red-500">*</span></label>
                <select required value={examCity} onChange={(e) => setExamCity(e.target.value)} className="flex-1 max-w-md p-2.5 border rounded-lg bg-white text-sm outline-none focus:border-emerald-500">
                  <option value="">--- Select City ---</option>
                  {cities.map(city => <option key={city} value={city}>{city}</option>)}
                </select>
              </div>
            </div>

            <div className="bg-gray-100 rounded-2xl p-6 text-center space-y-4 border">
              <label className="flex items-start justify-center cursor-pointer max-w-3xl mx-auto">
                <input type="checkbox" required checked={isConfirmed} onChange={(e) => setIsConfirmed(e.target.checked)} className="w-5 h-5 accent-emerald-600 shrink-0 mt-0.5" />
                <span className="ml-3 text-xs sm:text-sm text-gray-600 font-medium text-left leading-relaxed"> Before submitting, please ensure that all photos & Documents are clear & visible. Additionally, double-check that all data is accurate.</span>
              </label>
              <button type="submit" disabled={!isConfirmed} className={`px-16 py-3 rounded-full font-bold text-white transition-all text-sm uppercase tracking-wider ${isConfirmed ? 'bg-emerald-600 hover:bg-emerald-700 active:scale-95 shadow-lg' : 'bg-gray-400 cursor-not-allowed'}`}>
                Save & Next Step
              </button>
            </div>
          </form>
        </div>
      </div>
      <Footer/>
    </div>
  );
};

// --- Sub-Components ---

const InfoCard = ({ label, value }) => (
  <div className="bg-blue-50/50 p-3 rounded-xl shadow-sm border border-gray-200 text-center">
    <h5 className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-1">{label}</h5>
    <p className="text-sm font-bold text-gray-800 uppercase">{value || "N/A"}</p>
  </div>
);

const UploadBox = ({ id, title, specs, accept, previewImg, isSign, fileObj, onUpload }) => {
  const fileRef = useRef(null);
  const [selected, setSelected] = useState(null);

  // यदि स्टेट में फ़ाइल ऑब्जेक्ट है, तो उसका लोकल ब्लॉब यूआरएल बनाकर लाइव प्रीव्यू दिखाएं
  const imgPreviewSrc = fileObj ? URL.createObjectURL(fileObj) : (selected ? URL.createObjectURL(selected) : previewImg);

  return (
    <div className="border border-dashed border-gray-300 rounded-xl p-4 flex flex-col items-center bg-gray-50/50">
      <div className={`border-2 border-gray-200 rounded mb-3 flex items-center justify-center bg-white overflow-hidden shadow-inner ${isSign ? 'w-52 h-20' : 'w-32 h-40'}`}>
        <img src={imgPreviewSrc} alt="preview" className="object-cover w-full h-full" />
      </div>
      <label className="text-[11px] font-bold text-gray-600 mb-2">{title} <span className="text-red-500">{specs}</span></label>
      <div className="flex gap-2 w-full max-w-xs">
        <input type="file" ref={fileRef} accept={accept} className="hidden" onChange={(e) => setSelected(e.target.files[0])} />
        <div className="text-[10px] flex-1 border rounded p-2 bg-white truncate font-medium text-gray-500">
          {selected ? selected.name : (fileObj ? fileObj.name : "No file chosen")}
        </div>
        
        {fileObj ? (
          <button type="button" disabled className="bg-emerald-500 text-white text-[10px] px-3 py-1 rounded font-black cursor-default">UPLOADED</button>
        ) : (
          <button 
            type="button" 
            onClick={() => selected ? onUpload(id, selected) : fileRef.current.click()} 
            className="bg-blue-600 text-white text-[10px] px-3 py-1 rounded hover:bg-blue-700 font-bold transition-colors shrink-0"
          >
            {selected ? "Confirm Upload" : "Choose File"}
          </button>
        )}
      </div>
    </div>
  );
};

const AcademicRow = ({ id, label, subject, board, total, obt, fileObj, onUpload }) => {
  const fileRef = useRef(null);
  const [file, setFile] = useState(null);

  return (
    <tr className="hover:bg-gray-50 text-xs border-b">
      <td className="p-3 font-bold text-gray-700">{label}</td>
      <td className="p-3 font-medium">{subject} <span className="text-red-500">*</span></td>
      <td className="p-3 font-medium text-gray-600">{board}</td>
      <td className="p-3 font-semibold">{total}</td>
      <td className="p-3 font-semibold">{obt}</td>
      <td className="p-3">
        <input type="file" ref={fileRef} accept=".pdf" className="hidden" onChange={(e) => setFile(e.target.files[0])} />
        <button type="button" onClick={() => fileRef.current.click()} className="text-[10px] border px-2 py-1.5 rounded bg-white w-28 truncate font-medium text-gray-600 outline-none hover:border-gray-400">
          {file ? file.name : (fileObj ? fileObj.name : "Select PDF")}
        </button>
      </td>
      <td className="p-3 flex justify-center gap-2">
        <button 
          type="button" 
          onClick={() => onUpload(id, file)}
          disabled={!file}
          className={`text-white text-[10px] px-3 py-1.5 rounded font-bold ${!file ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
        >
          Upload
        </button>
        {fileObj && (
          <a href={URL.createObjectURL(fileObj)} target="_blank" rel="noreferrer" className="bg-emerald-500 text-white text-[10px] px-3 py-1.5 rounded font-bold flex items-center hover:bg-emerald-600">
            VIEW
          </a>
        )}
      </td>
    </tr>
  );
};

const CertificateRow = ({ id, name, required, fileObj, onUpload }) => {
  const fileRef = useRef(null);
  const [file, setFile] = useState(null);

  return (
    <tr className="hover:bg-gray-50 border-b text-xs text-center">
      <td className="p-4 text-left text-[11px] text-gray-700 font-medium max-w-xs sm:max-w-md">{name} {required && <span className="text-red-500">*</span>}</td>
      <td className="p-4">
        <input type="file" ref={fileRef} accept=".pdf" className="hidden" onChange={(e) => setFile(e.target.files[0])} />
        <button type="button" onClick={() => fileRef.current.click()} className="border p-1.5 rounded bg-white text-[10px] font-medium text-gray-600 truncate w-32 mx-auto block hover:border-gray-400">
          {file ? file.name : (fileObj ? fileObj.name : "Choose File")}
        </button>
      </td>
      <td className="p-4 flex justify-center items-center gap-2">
        <button 
          type="button" 
          onClick={() => onUpload(id, file)} 
          disabled={!file} 
          className={`text-white text-[10px] px-4 py-1.5 rounded font-bold ${!file ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
        >
          Upload
        </button>
        {fileObj && (
          <a href={URL.createObjectURL(fileObj)} target="_blank" rel="noreferrer" className="bg-emerald-500 text-white text-[10px] px-4 py-1.5 rounded font-bold text-center block hover:bg-emerald-600">VIEW</a>
        )}
      </td>
    </tr>
  );
};

export default Docs;