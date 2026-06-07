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
    ca_cma: { subject: "Loading...", board: "Loading...", totalMarks: "-", obtained: "-" },
    twelfth:{  subject: "Loading...", board: "Loading...", totalMarks: "-", obtained: "-" }
  });

  const [examCity, setExamCity] = useState("");
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ text: "", isError: false });
  const [loading, setLoading] = useState(false);
  
  // 🌟 File object (लोकल फ़ाइल) या DB से आए हुए String URL दोनों को स्टोर करने की स्टेट
  const [uploadedFiles, setUploadedFiles] = useState({
    photo: null, sign: null, tenth: null, ca_cma: null, id_proof: null,  twelfth: null
  });

  const cities = ["Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"];

  const sizeRules = {
    photo: { min: 20 * 1024, max: 60 * 1024, text: "20KB to 60KB" },
    sign: { min: 10 * 1024, max: 60 * 1024, text: "10KB to 60KB" },
    tenth: { min: 50 * 1024, max: 1024 * 1024, text: "50KB to 1MB" },
    twelfth: { min: 50 * 1024, max: 1024 * 1024, text: "50KB to 1MB" },
    ca_cma: { min: 50 * 1024, max: 1024 * 1024, text: "50KB to 1MB" },
    id_proof: { min: 50 * 1024, max: 1024 * 1024, text: "50KB to 1MB" }
  };

  useEffect(() => {
    const fetchAllData = async () => {
      const activeRegNo = localStorage.getItem("regNo") || localStorage.getItem("registrationno");
      
      if (!activeRegNo) {
        alert("Session expired or Registration No. not found. Please login again.");
        navigate("/Apply");
        return;
      }

      const cleanRegNo = String(activeRegNo).trim();
      setTopHeaderInfo(prev => ({ ...prev, regNo: cleanRegNo }));

      // --- 1. Candidate Personal Details Fetch ---
      try {
        const regRes = await axios.get("http://localhost:8000/api/v1/candidate_details/register");
        const candidates = regRes.data?.data || regRes.data || [];
        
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
        }
      } catch (err) {
        console.error("Error fetching header info:", err);
      }

      // --- 2. Qualification Details Fetch ---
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
            },
            twelfth: {
              subject: currentQual.ca_subject || "",
              board: currentQual.ca_board || currentQual.ca_school || "N/A",
              totalMarks: currentQual.ca_total || "-",
              obtained: currentQual.ca_obtained || "-"
            }
          });
        }
      } catch (err) {
        console.error("Error fetching qualification info:", err);
      }

      // --- 3. 🌟 DB से पहले से अपलोडेड डाक्यूमेंट्स और सिटी फ़ेच करके फ्रंटएंड पर दिखाना ---
      try {
        const docsRes = await axios.get(`http://localhost:8000/api/v1/docs/${cleanRegNo}`);
        
        if (docsRes.data && docsRes.data.success && docsRes.data.data) {
          const savedDocs = docsRes.data.data;
          console.log("DB से आया फाइल्स का डेटा:", savedDocs);
          
          setUploadedFiles({
            photo: savedDocs.photo || null,
            sign: savedDocs.sign || null,
            tenth: savedDocs.tenth || null,
            twelfth: savedDocs.tenth || null,
            ca_cma: savedDocs.ca_cma || null,
            id_proof: savedDocs.id_proof || null
          });

          if (savedDocs.examCity) {
            setExamCity(savedDocs.examCity);
          }
        }
      } catch (err) {
        console.log("No previous documents found in Db for this candidate. Ready for fresh upload.");
      }
    };

    fetchAllData();
  }, [navigate]);

  const handleFileUpload = (id, file) => {
    setStatusMsg({ text: "", isError: false });
    try {
      if (!file) return;
      
      const rule = sizeRules[id];
      if (file.size < rule.min || file.size > rule.max) {
        throw new Error(`Invalid File Size! "${file.name}" is ${(file.size / 1024).toFixed(1)}KB. Required size must be between ${rule.text}.`);
      }

      setUploadedFiles(prev => ({ ...prev, [id]: file }));
      setStatusMsg({ text: `File "${file.name}" selected successfully!`, isError: false });
    } catch (error) {
      setStatusMsg({ text: error.message, isError: true });
      alert(`Error: ${error.message}`);
    }
  };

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
      
      // 🌟 सुरक्षा जांच: बैकएंड पर सिर्फ नई चुनी हुई फाइल्स (File Object) ही भेजें, पुरानी DB Strings नहीं
      if (uploadedFiles.photo instanceof File) formDataToSend.append("photo", uploadedFiles.photo);
      if (uploadedFiles.sign instanceof File) formDataToSend.append("sign", uploadedFiles.sign);
      if (uploadedFiles.tenth instanceof File) formDataToSend.append("tenth", uploadedFiles.tenth);
      if (uploadedFiles.ca_cma instanceof File) formDataToSend.append("ca_cma", uploadedFiles.ca_cma);
      if (uploadedFiles.id_proof instanceof File) formDataToSend.append("id_proof", uploadedFiles.id_proof);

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
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-4 px-2 sm:px-6 lg:px-8 font-sans text-gray-800">
      <Headerform regNo={topHeaderInfo.regNo} fullname={topHeaderInfo.fullname} post={topHeaderInfo.post} />
      <NavbarForm />
      
      <div className="max-w-6xl mx-auto space-y-6 mt-6">
        <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-200 p-4 sm:p-8 space-y-8">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <InfoCard label="Registration No." value={topHeaderInfo.regNo} />
            <InfoCard label="Candidate Name" value={topHeaderInfo.fullname} />
            <InfoCard label="Post Applied For" value={topHeaderInfo.post} />
          </div>
            
          {statusMsg.text && (
            <div className={`p-4 rounded-lg font-bold text-center border ${statusMsg.isError ? 'bg-red-50 text-red-700 border-red-200' : 'bg-green-50 text-green-800 border-green-200'}`}>
              {statusMsg.text}
            </div>
          )}

          <div className="bg-pink-50 p-4 rounded-lg">
            <p className="bg-green-100 font-medium text-green-800 p-4 rounded-lg border border-green-200 text-sm">
              <strong>Strict Instructions:</strong> Please select files adhering strictly to size parameters. Photo/Sign must be <strong>JPG/JPEG</strong> format and Academic certificates must be in <strong>PDF Format</strong>.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <UploadBox id="photo" title="Upload Photo" specs="(20KB - 60KB)*" accept="image/jpeg, image/jpg" previewImg="https://via.placeholder.com/120x140?text=Photo" fileObj={uploadedFiles.photo} onUpload={handleFileUpload} />
            <UploadBox id="sign" title="Upload Sign" specs="(10KB - 60KB)*" accept="image/jpeg, image/jpg" previewImg="https://via.placeholder.com/180x80?text=Signature" isSign fileObj={uploadedFiles.sign} onUpload={handleFileUpload} />
          </div>

          <div className='bg-amber-100 p-2.5 font-bold mt-6 text-amber-900 rounded-lg text-xs sm:text-sm'> 
            Upload Academic MarkSheet <span className='text-red-600 font-medium'>(Uploaded document as a single pdf in respective qualification & pdf size 50KB to 1 MB)</span>
          </div>
          
          <div className="overflow-x-auto border border-gray-200 rounded-xl shadow-sm">
            <table className="w-full text-sm text-left">
              <thead className="bg-blue-100 uppercase text-[11px] text-gray-700 border-b text-center">
                <tr>
                  <th className="p-3 border">Qualification</th>
                  <th className="p-3 border">Subject / Degree Name</th>
                  <th className="p-3 border">Board / University Name</th>
                  <th className="p-3 border">Total Marks</th>
                  <th className="p-3 border">Obtained Marks</th>
                  <th className="p-3 border">Upload PDF (50KB-1MB)</th>
                  <th className="p-3 border">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-center">
                <AcademicRow 
                  key={`10th-${qualData.tenth.board}-${uploadedFiles.tenth ? 'uploaded' : 'empty'}`}
                  id="tenth" label="10th" subject={qualData.tenth.subject} board={qualData.tenth.board} total={qualData.tenth.totalMarks} obt={qualData.tenth.obtained} fileObj={uploadedFiles.tenth} onUpload={handleFileUpload} 
                />
                <AcademicRow 
                  key={`ca-${qualData.ca_cma.board}-${uploadedFiles.ca_cma ? 'uploaded' : 'empty'}`}
                  id="ca_cma" label="CA / CMA" subject={qualData.ca_cma.subject} board={qualData.ca_cma.board} total={qualData.ca_cma.totalMarks} obt={qualData.ca_cma.obtained} fileObj={uploadedFiles.ca_cma} onUpload={handleFileUpload} 
                />
                 <AcademicRow 
                  key={`12th-${qualData.twelfth.board}-${uploadedFiles.twelfth ? 'uploaded' : 'empty'}`}
                  id="twelfth" label="12th" subject={qualData.twelfth.subject} board={qualData.twelfth.board} total={qualData.twelfth.totalMarks} obt={qualData.twelfth.obtained} fileObj={uploadedFiles.twelfth} onUpload={handleFileUpload} 
                />
              </tbody>
            </table>
          </div>

          <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
            <table className="w-full text-sm text-left">
              <thead className="bg-pink-50 text-gray-800 font-bold">
                <tr><th colSpan="3" className="p-3">Upload Certificates (50KB-1MB)</th></tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <CertificateRow 
                  key={`id_proof-${uploadedFiles.id_proof ? 'uploaded' : 'empty'}`}
                  id="id_proof" name="Any valid Photo identity card issued by Government of India" required fileObj={uploadedFiles.id_proof} onUpload={handleFileUpload} 
                />
              </tbody>
            </table>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
              <h5 className="text-amber-800 font-bold mb-2 text-sm sm:text-base">NOTE: EXAM CITY</h5>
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
                <span className="ml-3 text-xs sm:text-sm text-gray-600 font-medium text-left leading-relaxed"> Before submitting, please ensure that all photos & Documents are clear & visible.</span>
              </label>
              <button type="submit" disabled={!isConfirmed || loading} className={`px-16 py-3 rounded-full font-bold text-white transition-all text-sm uppercase tracking-wider ${isConfirmed && !loading ? 'bg-emerald-600 hover:bg-emerald-700 active:scale-95 shadow-lg' : 'bg-gray-400 cursor-not-allowed'}`}>
                {loading ? "Uploading to DB..." : "Save & Next Step"}
              </button>
            </div>
          </form>
        </div>
      </div>
      <Footer/>
    </div>
  );
};

// --- Sub-Components (With Seamless DB URL + Local File Object Preview Engine) ---

const InfoCard = ({ label, value }) => {
  const isPostCard = label.toLowerCase().includes("post");
  return (
    <div className="bg-blue-50/50 p-3 rounded-xl shadow-sm border border-gray-200 text-center">
      <h5 className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-1">{label}</h5>
      <p className={`text-sm font-bold uppercase ${isPostCard ? 'text-red-600' : 'text-gray-800'}`}>{value || "N/A"}</p>
    </div>
  );
};

const UploadBox = ({ id, title, specs, accept, previewImg, isSign, fileObj, onUpload }) => {
  const fileRef = useRef(null);
  const [imgSrc, setImgSrc] = useState(previewImg);

  useEffect(() => {
    if (!fileObj) {
      setImgSrc(previewImg);
    } else if (fileObj instanceof File) {
      // जब नया लोकल सिस्टम फ़ाइल चुना गया हो
      const url = URL.createObjectURL(fileObj);
      setImgSrc(url);
      return () => URL.revokeObjectURL(url);
    } else if (typeof fileObj === 'string') {
      // 🌟 DB से आया हुआ पाथ/URL सिंक करें (यदि उसमें 'uploads/' या ऐसा कोई फोल्डर नेम जुड़ा है तो वो भी दिखेगा)
      setImgSrc(fileObj.startsWith('http') ? fileObj : `http://localhost:8000/${fileObj}`);
    }
  }, [fileObj, previewImg]);

  const getFileName = () => {
    if (fileObj instanceof File) return fileObj.name;
    if (typeof fileObj === 'string') {
      return fileObj.split('/').pop() || "Uploaded_File.jpg";
    }
    return "No file chosen";
  };

  return (
    <div className="border border-dashed border-gray-300 rounded-xl p-4 flex flex-col items-center bg-gray-50/50">
      <div className={`border-2 border-gray-200 rounded mb-3 flex items-center justify-center bg-white overflow-hidden shadow-inner ${isSign ? 'w-52 h-20' : 'w-32 h-40'}`}>
        <img src={imgSrc} alt="preview" className="object-cover w-full h-full" onError={(e) => { e.target.src = previewImg; }} />
      </div>
      <label className="text-[11px] font-bold text-gray-600 mb-2">{title} <span className="text-red-500">{specs}</span></label>
      <div className="flex gap-2 w-full max-w-xs">
        <input type="file" accept={accept} ref={fileRef} className="hidden" onChange={(e) => { if(e.target.files[0]) onUpload(id, e.target.files[0]); }} />
        <div className="text-[10px] flex-1 border rounded p-2 bg-white truncate font-medium text-gray-500">
          {getFileName()}
        </div>
        <button type="button" onClick={() => fileRef.current.click()} className="bg-blue-600 text-white text-[10px] px-3 py-1 rounded hover:bg-blue-700 font-bold transition-colors shrink-0">
          {fileObj ? "Change" : "Choose File"}
        </button>
      </div>
    </div>
  );
};

const AcademicRow = ({ label, subject, board, total, obt, fileObj, onUpload, id }) => {
  const fileRef = useRef(null);
  const [pdfUrl, setPdfUrl] = useState("");

  useEffect(() => {
    if (!fileObj) {
      setPdfUrl("");
      return;
    }
    if (fileObj instanceof File) {
      const url = URL.createObjectURL(fileObj);
      setPdfUrl(url);
      return () => URL.revokeObjectURL(url);
    } else if (typeof fileObj === 'string') {
      // 🌟 DB से आया हुआ सुरक्षित PDF पाथ सिंक करें
      setPdfUrl(fileObj.startsWith('http') ? fileObj : `http://localhost:8000/${fileObj}`);
    }
  }, [fileObj]);

  const getFileName = () => {
    if (fileObj instanceof File) return fileObj.name;
    if (typeof fileObj === 'string') return "Document.pdf";
    return "Select PDF";
  };

  return (
    <tr className="hover:bg-gray-50 text-xs border-b">
      <td className="p-3 font-bold text-gray-700">{label}</td>
      <td className="p-3 font-medium uppercase text-gray-600">{subject}</td>
      <td className="p-3 font-medium text-gray-600 uppercase">{board}</td>
      <td className="p-3 font-semibold text-blue-600">{total}</td>
      <td className="p-3 font-semibold text-emerald-600">{obt}</td>
      <td className="p-3">
        <input type="file" accept=".pdf" ref={fileRef} className="hidden" onChange={(e) => { if(e.target.files[0]) onUpload(id, e.target.files[0]); }} />
        <button type="button" onClick={() => fileRef.current.click()} className="text-[10px] border px-2 py-1.5 rounded bg-white w-32 truncate font-medium text-gray-600 outline-none hover:border-gray-400">
          {getFileName()}
        </button>
      </td>
      <td className="p-3 flex justify-center gap-2">
        <button type="button" onClick={() => fileRef.current.click()} className="bg-amber-500 text-white text-[10px] px-2 py-1.5 rounded font-bold hover:bg-amber-600">Change</button>
        {fileObj && pdfUrl && (
          <a href={pdfUrl} target="_blank" rel="noreferrer" className="bg-emerald-500 text-white text-[10px] px-3 py-1.5 rounded font-bold flex items-center hover:bg-emerald-600">VIEW</a>
        )}
      </td>
    </tr>
  );
};

const CertificateRow = ({ id, name, required, fileObj, onUpload }) => {
  const fileRef = useRef(null);
  const [pdfUrl, setPdfUrl] = useState("");

  useEffect(() => {
    if (!fileObj) {
      setPdfUrl("");
      return;
    }
    if (fileObj instanceof File) {
      const url = URL.createObjectURL(fileObj);
      setPdfUrl(url);
      return () => URL.revokeObjectURL(url);
    } else if (typeof fileObj === 'string') {
      setPdfUrl(fileObj.startsWith('http') ? fileObj : `http://localhost:8000/${fileObj}`);
    }
  }, [fileObj]);

  return (
    <tr className="hover:bg-gray-50 border-b text-xs text-center">
      <td className="p-4 text-left text-[11px] text-gray-700 font-medium max-w-xs sm:max-w-md">{name} {required && <span className="text-red-500">*</span>}</td>
      <td className="p-4">
        <input type="file" accept=".pdf" ref={fileRef} className="hidden" onChange={(e) => { if(e.target.files[0]) onUpload(id, e.target.files[0]); }} />
        <button type="button" onClick={() => fileRef.current.click()} className="border p-1.5 rounded bg-white text-[10px] font-medium text-gray-600 truncate w-32 mx-auto block hover:border-gray-400">
          {fileObj instanceof File ? fileObj.name : (typeof fileObj === 'string' ? "ID_Proof.pdf" : "Choose File")}
        </button>
      </td>
      <td className="p-4 flex justify-center items-center gap-2">
        <button type="button" onClick={() => fileRef.current.click()} className="bg-amber-500 text-white text-[10px] px-3 py-1.5 rounded font-bold hover:bg-amber-600">Change</button>
        {fileObj && pdfUrl && (
          <a href={pdfUrl} target="_blank" rel="noreferrer" className="bg-emerald-500 text-white text-[10px] px-4 py-1.5 rounded font-bold text-center block hover:bg-emerald-600">VIEW</a>
        )}
      </td>
    </tr>
  );
};

export default Docs;