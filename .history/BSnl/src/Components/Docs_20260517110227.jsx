import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Headerform from './Header/Headerform';
import NavbarForm from './Navbar/NavbarForm';
import Footer from './Footer/Footer'; 
import axios from 'axios';

const Docs = () => {
  const navigate = useNavigate();
  const [examCity, setExamCity] = useState("");
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ text: "", isError: false }); // Feedback state
  
  const [uploadedFiles, setUploadedFiles] = useState({
    photo: "", sign: "", tenth: "", ca_cma: "", id_proof: ""
  });

  const cities = ["Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"];

  /**
   * Handles individual file uploads with error catching
   */
  const handleFileUpload = (id, file) => {
    setStatusMsg({ text: "", isError: false });
    
    try {
      if (!file) {
        throw new Error("No file selected. Please choose a file first.");
      }

      // Logic: Create local preview URL
      const fileURL = URL.createObjectURL(file);
      
      setUploadedFiles(prev => ({ ...prev, [id]: fileURL }));
      setStatusMsg({ text: `File "${file.name}" uploaded successfully!`, isError: false });
      alert("Uploaded successfully!");

    } catch (error) {
      console.error("Upload Error:", error);
      setStatusMsg({ text: error.message, isError: true });
      alert(`Error: ${error.message}`);
    }
  };

  /**
   * Validates state and navigates with error catching
   */
  const handleSubmit = async (e) => {
  e.preventDefault();
  setStatusMsg({ text: "", isError: false });

  try {
    // 1. वैलिडेशन चेक (API कॉल से पहले होना अनिवार्य है)
    const mandatory = ["photo", "sign", "tenth", "ca_cma"];
    const missing = mandatory.filter(id => !uploadedFiles[id]);

    if (missing.length > 0) {
      throw new Error("Missing Documents: Please upload all mandatory files before proceeding.");
    }

    if (!examCity) {
      throw new Error("Please select an Exam City.");
    }

    // 2. FormData ऑब्जेक्ट बनाना (सही नाम के साथ)
    const formDataToSend = new FormData();
    
    // 3. परीक्षा का शहर (Exam City) जोड़ना
    formDataToSend.append("examCity", examCity);

    // 4. सभी फाइल्स को FormData में अपेंड करना
    formDataToSend.append("photo", uploadedFiles.photo);
    formDataToSend.append("sign", uploadedFiles.sign);
    formDataToSend.append("tenth", uploadedFiles.tenth);
    formDataToSend.append("ca_cma", uploadedFiles.ca_cma);
    
    // अगर वैकल्पिक (Optional) आईडी प्रूफ है, तो उसे भी जोड़ें
    if (uploadedFiles.id_proof) {
      formDataToSend.append("id_proof", uploadedFiles.id_proof);
    }

    // 5. सही ऑब्जेक्ट को API रिक्वेस्ट में भेजना (headers के साथ)
    const response = await axios.post("http://localhost:8000/api/v1/docs", formDataToSend, {
      headers: {
        "Content-Type": "multipart/form-data" // फाइल्स भेजने के लिए यह जरूरी है
      }
    });

    console.log("Response saved:", response.data);

    // Success Logic
    navigate('/preview');

  } catch (error) {
    console.error("Form Submission Error:", error);
    // अगर बैकएंड से कोई एरर मैसेज आया है तो उसे दिखाएं, वरना लोकल एरर मैसेज
    const errMsg = error.response?.data?.message || error.message;
    setStatusMsg({ text: errMsg, isError: true });
    alert(errMsg);
  }
};
  return (
    <div className="min-h-screen bg-gray-50 py-4 px-2 sm:px-6 lg:px-8 font-sans text-gray-800">
      <Headerform/>
      <NavbarForm/>
      <div className="max-w-6xl mx-auto space-y-6 mt-6">
        <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-200 p-4 sm:p-8 space-y-8">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <InfoCard label="Registration No." value="2622112343" />
            <InfoCard label="Candidate Name" value="" />
            <InfoCard label="Post Applied For" value="" />
          </div>
            
          <div className="bg-pink-50 p-4 rounded-lg">
            <p className="bg-green-300 font-medium text-green-800 p-4 rounded-lg">
              <strong>File attached successfully!</strong> Plese click  on<strong>Upload</strong> to Submit your document. Ensre at the time of<strong>Upload Academic Document</strong>and <strong>Upload Certificate</strong> file should be in<strong>PDF Formate</strong>  <strong>Upload</strong> </p>
          </div>

          {/* Photo & Signature Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <UploadBox 
              id="photo" title="Upload Photo" specs="(20KB-60KB)*" accept="image/jpeg" 
              previewImg="https://via.placeholder.com/120x140?text=Photo" 
              viewLink={uploadedFiles.photo} onUpload={handleFileUpload} 
            />
            <UploadBox 
              id="sign" title="Upload Sign" specs="(10KB-60KB)*" accept="image/jpeg" 
              previewImg="https://via.placeholder.com/180x80?text=Signature" isSign 
              viewLink={uploadedFiles.sign} onUpload={handleFileUpload} 
            />
          </div>

          {/* Academic Section */}
          <div className='bg-amber-100 p-2 font-bold mt-6'> 
            Upload Academic MarkSheet <span className='text-red-500 '>(Uploaded document as a single pdf in respective qualification & pdf size 50KB to 1 MB)</span>
          </div>
          <div className="overflow-x-auto  border border-gray-200">
            <table className="w-full text-sm text-left">
              <thead className="bg-blue-100 uppercase text-[11px]">
                <tr className=' boder border-black-900'>
                  <th className="p-3 border">Qualification</th>
                  <th className="p-3 border">Subject</th>
                  <th className="p-3 border">Board</th>
                  <th className="p-3 border text-center">Total</th>
                  <th className="p-3 border text-center">Obtained</th>
                  <th className="p-3 border">Upload PDF</th>
                  <th className="p-3 border text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <AcademicRow id="tenth" label="10th" subject="Science" board="CBSE" total="600" obt="543" viewLink={uploadedFiles.tenth} onUpload={handleFileUpload} />
                <AcademicRow id="ca_cma" label="CA / CMA" subject="Finance" board="ICAI" total="600" obt="543" viewLink={uploadedFiles.ca_cma} onUpload={handleFileUpload} />
              </tbody>
            </table>
          </div>

          {/* Identity Card */}
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full text-sm text-left">
              <thead className="bg-pink-50 ">
                <tr><th colSpan="3" className="p-3">Upload Certificates</th></tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <CertificateRow id="id_proof" name="Any valid Photo identity card issued by Government of India (for eg: Adhar card,Passport,Driving License,Pan card,etc.)" required viewLink={uploadedFiles.id_proof} onUpload={handleFileUpload} />
              </tbody>
            </table>
          </div>

          {/* Exam City & Final Submit */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
              <h5 className="text-amber-800 font-bold mb-2">NOTE: EXAM CITY</h5>
              <li className='text-amber-900'>Select 1 Exam</li>
              <li className='text-amber-900'> Exam city preferance will be considerd only for successful applications.</li>
              <li className='text-amber-900'> No change in exam city will be allowed.</li>
              <div className="flex flex-col md:flex-row md:items-center gap-4">
                <label className="font-bold text-gray-700 mt-3">Exam City <span className="text-red-500">*</span></label>
                <select required value={examCity} onChange={(e) => setExamCity(e.target.value)} className="flex-1 max-w-md p-2 border rounded-lg bg-white text-sm">
                  <option value="">--- Select City ---</option>
                  {cities.map(city => <option key={city} value={city}>{city}</option>)}
                </select>
              </div>
            </div>

            <div className="bg-gray-100 rounded-2xl p-8 text-center space-y-4 border">
              <label className="flex items-center justify-center cursor-pointer">
                <input type="checkbox" required checked={isConfirmed} onChange={(e) => setIsConfirmed(e.target.checked)} className="w-5 h-5 accent-emerald-600" />
                <span className="ml-3 text-sm text-gray-600"> Before submitting ,plese ensur that all photo & Document should be clear &visible.Additionally, double-check that all data is accurate.</span>
              </label>
              <button type="submit" className={`px-12 py-3 rounded-full font-bold text-white transition-all ${isConfirmed ? 'bg-emerald-600 hover:bg-emerald-700 active:scale-95' : 'bg-gray-400 cursor-not-allowed'}`}>
                Save & Next
              </button>
            </div>
          </form>
        </div>
      </div>
      <Footer/>
    </div>
  );
};

// --- Updated Sub-Components ---

const InfoCard = ({ label, value }) => (
  <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center">
    <h5 className="text-[10px] uppercase font-bold text-gray-400">{label}</h5>
    <p className="text-sm font-bold text-gray-900">{value}</p>
  </div>
);

const UploadBox = ({ id, title, specs, accept, previewImg, isSign, viewLink, onUpload }) => {
  const fileRef = useRef(null);
  const [selected, setSelected] = useState(null);

  return (
    <div className="border border-dashed border-gray-300 rounded-xl p-4 flex flex-col items-center bg-gray-50/50">
      <div className={`border-2 border-gray-200 rounded mb-3 flex items-center justify-center bg-white overflow-hidden shadow-inner ${isSign ? 'w-45 h-20' : 'w-30 h-35'}`}>
        <img src={viewLink ? viewLink : (selected ? URL.createObjectURL(selected) : previewImg)} alt="preview" className="object-cover w-full h-full" />
      </div>
      <label className="text-[11px] font-bold text-gray-600 mb-2">{title} <span className="text-red-500">{specs}</span></label>
      <div className="flex gap-2 w-full max-w-70">
        <input type="file" ref={fileRef} accept={accept} className="hidden" onChange={(e) => setSelected(e.target.files[0])} />
        <div className="text-[10px] flex-1 border rounded p-1.5 bg-white truncate">
          {selected ? selected.name : "No file chosen"}
        </div>
        
        {viewLink ? (
          <button type="button" disabled className="bg-emerald-500 text-white text-[10px] px-3 py-1 rounded font-bold">UPLOADED</button>
        ) : (
          <button 
            type="button" 
            onClick={() => selected ? onUpload(id, selected) : fileRef.current.click()} 
            className="bg-blue-600 text-white text-[10px] px-3 py-1 rounded hover:bg-blue-700 transition-colors"
          >
            {selected ? "Confirm Upload" : "Choose File"}
          </button>
        )}
      </div>
    </div>
  );
};

const AcademicRow = ({ id, label, subject, board, total, obt, viewLink, onUpload }) => {
  const fileRef = useRef(null);
  const [file, setFile] = useState(null);

  return (
    <tr className="text-center hover:bg-gray-50 text-xs border-b">
      <td className="p-3 font-semibold">{label}</td>
      <td className="p-3">{subject} <span className="text-red-500">*</span></td>
      <td className="p-3">{board}</td>
      <td className="p-3">{total}</td>
      <td className="p-3">{obt}</td>
      <td className="p-3">
        <input type="file" ref={fileRef} accept=".pdf" className="hidden" onChange={(e) => setFile(e.target.files[0])} />
        <button type="button" onClick={() => fileRef.current.click()} className="text-[10px] border px-2 py-1 rounded bg-white w-24 truncate">
          {file ? file.name : "Select PDF"}
        </button>
      </td>
      <td className="p-3 flex justify-center gap-2">
        <button 
          type="button" 
          onClick={() => onUpload(id, file)}
          disabled={!file}
          className={`text-white text-[10px] px-3 py-1 rounded ${!file ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'}`}
        >
          Upload
        </button>
        {viewLink && (
          <a href={viewLink} target="_blank" rel="noreferrer" className="bg-emerald-500 text-white text-[10px] px-3 py-1 rounded font-bold flex items-center">
            VIEW
          </a>
        )}
      </td>
    </tr>
  );
};

const CertificateRow = ({ id, name, required, viewLink, onUpload }) => {
  const fileRef = useRef(null);
  const [file, setFile] = useState(null);

  return (
    <tr className="text-center hover:bg-gray-50 border-b">
      <td className="p-4 text-left text-[11px] text-gray-700 max-w-xs">{name} {required && <span className="text-red-500">*</span>}</td>
      <td className="p-4">
        <input type="file" ref={fileRef} accept=".pdf" className="hidden" onChange={(e) => setFile(e.target.files[0])} />
        <button type="button" onClick={() => fileRef.current.click()} className="border p-1.5 rounded bg-white text-[10px] truncate w-32 mx-auto block">
          {file ? file.name : "Choose File"}
        </button>
      </td>
      <td className=" flex flex-col  justify-center gap-2 ">
        <button type="button" onClick={() => onUpload(id, file)} disabled={!file} className={`text-white text-[10px] px-4 py-1.5 rounded ${!file ? 'bg-gray-400' : 'bg-blue-600'}`}>Upload</button>
        {viewLink && (
          <a href={viewLink} target="_blank" rel="noreferrer" className="bg-emerald-500 text-white text-[10px] px-4 py-1.5 rounded font-bold">VIEW</a>
        )}
      </td>
    </tr>
  );
};

export default Docs;