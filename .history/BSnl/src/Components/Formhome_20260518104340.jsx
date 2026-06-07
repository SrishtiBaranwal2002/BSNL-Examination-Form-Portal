import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from "react-router-dom";
import Headerform from './Header/Headerform';
import Navbarform from './Navbar/NavbarForm';
import Footer from './Footer/Footer';
import axios from 'axios';

const Formhome = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [candidateData, setCandidateData] = useState({
    post: "",
    regNo: "",
    fullname: "",
    dob: "",
    phone: "",
    email: "",
    nationality: "Indian",
    status: "Pending",
    photo: null 
  });
  const [loading, setLoading] = useState(true);

  // डिफ़ॉल्ट प्लेसहोल्डर इमेज 
  const defaultAvatar = "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";

  useEffect(() => {
    // 🎯 लॉगिन या रजिस्ट्रेशन से आ रहे यूजर का Reg No. निकालें
    const activeRegNo = location.state?.user?.registrationno || location.state?.registrationno || localStorage.getItem("regNo");
    
    if (!activeRegNo) {
      alert("Session expired. Please login again.");
      navigate("/Apply"); // या आपके लॉगिन पेज का जो भी पाथ हो
      return;
    }

    // सेशन बरकरार रखने के लिए स्टोर करें
    localStorage.setItem("regNo", activeRegNo);
    fetchCandidate(activeRegNo);
  }, []);

  const fetchCandidate = async (regNo) => {
    try {
      const response = await axios.get("http://localhost:8000/api/v1/candidate_details/register");
      
      if (response.data && Array.isArray(response.data)) {
        // 🎯 [33] हटाने के बाद: पूरे एरे में से केवल लॉगिन किए हुए यूजर का डेटा ढूंढना
        const currentCandidate = response.data.find(user => user.registrationno === regNo) || response.data[response.data.length - 1];
        
        if (currentCandidate) {
          const computedFullName = currentCandidate.fullname || 
            `${currentCandidate.firstName || ''} ${currentCandidate.lastName || ''}`.trim();

          setCandidateData({
            post: currentCandidate.post || "N/A",
            regNo: currentCandidate.registrationno || "N/A",
            fullname: computedFullName || "N/A",
            dob: currentCandidate.dob ? currentCandidate.dob.split('T')[0] : "N/A",
            phone: currentCandidate.mobile || currentCandidate.phone || "N/A",
            email: currentCandidate.email || "N/A",
            nationality: currentCandidate.citizen === "Yes" ? "Indian" : "N/A",
            status: currentCandidate.status || "Pending",
            photo: currentCandidate.photo || null
          });
        }
      }
    } catch (error) {
      console.error("Error fetching candidate:", error);
    } finally { // 🎯 यहाँ स्पेलिंग 'finally' कर दी गई है (Fixed)
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("regNo"); 
    navigate("/Apply");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <p className="text-gray-600 font-semibold animate-pulse">Loading candidate data...</p>
      </div>
    );
  }

  return (
    <main>
      <div className="bg-gray-50 min-h-screen flex flex-col">
        <Headerform />
        <Navbarform />

        <div className="container mx-auto max-w-6xl px-4 py-8 grow">
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            
            {/* LEFT SIDE: Profile */}
            <div className="w-full lg:w-1/4 space-y-4">
              <div className="bg-white border border-gray-200 rounded-xl shadow-md p-6 text-center">
                <div className="relative inline-block mb-6">
                  <div className="w-36 h-36 rounded-full border-4 border-white shadow-lg overflow-hidden ring-2 ring-gray-100 mx-auto bg-gray-50 flex items-center justify-center">
                    <img
                      src={candidateData.photo || defaultAvatar}
                      alt="Candidate profile"
                      className="w-full h-full object-cover"
                      onError={(e) => { 
                        e.target.onerror = null; 
                        e.target.src = defaultAvatar; 
                      }}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <button 
                    className="w-full bg-blue-900 text-white font-semibold py-2.5 px-4 rounded-lg hover:bg-blue-800 transition-colors shadow-sm"
                    onClick={() => navigate("/personalinfo")}
                  >
                    Welcome
                  </button>
                  
                  <button
                    onClick={handleLogout}
                    className="w-full border-2 border-red-500 text-red-600 font-bold py-2 px-4 rounded-lg hover:bg-red-500 hover:text-white transition-all shadow-sm"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT SIDE: Information Card */}
            <div className="w-full lg:w-3/4 bg-white border border-gray-200 rounded-xl shadow-md overflow-hidden">
              <div className="p-4 border-b border-gray-100 bg-white">
                <p className="text-sm md:text-base text-gray-700">
                  Post Applied For : <span className="text-red-600 font-bold">{candidateData.post}</span>
                </p>
              </div>

              <div className="bg-gray-100 px-4 py-2 font-bold text-gray-800">
                Candidate Dashboard
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <tbody className="divide-y divide-gray-200">
                    <tr className="hover:bg-gray-50 transition-colors">
                      <td className="p-4 text-gray-500 w-1/3 text-sm font-medium">Registration No.</td>
                      <td className="p-4 font-bold uppercase text-gray-900">{candidateData.regNo}</td>
                    </tr>
                    <tr className="hover:bg-gray-50 transition-colors">
                      <td className="p-4 text-gray-500 text-sm font-medium">Candidate's Name</td>
                      <td className="p-4 font-bold uppercase text-gray-900">{candidateData.fullname}</td>
                    </tr>
                    <tr className="hover:bg-gray-50 transition-colors">
                      <td className="p-4 text-gray-500 text-sm font-medium">Date of Birth</td>
                      <td className="p-4 text-gray-900">{candidateData.dob}</td>
                    </tr>
                    <tr className="hover:bg-gray-50 transition-colors">
                      <td className="p-4 text-gray-500 text-sm font-medium">Phone No</td>
                      <td className="p-4 text-gray-900">{candidateData.phone}</td>
                    </tr>
                    <tr className="hover:bg-gray-50 transition-colors">
                      <td className="p-4 text-gray-500 text-sm font-medium">Email ID</td>
                      <td className="p-4 italic text-blue-600 lowercase break-all">{candidateData.email}</td>
                    </tr>
                    <tr className="hover:bg-gray-50 transition-colors">
                      <td className="p-4 text-gray-500 text-sm font-medium">Nationality</td>
                      <td className="p-4 text-gray-900">{candidateData.nationality}</td>
                    </tr>
                    <tr className="bg-red-50/50 transition-colors">
                      <td className="p-4 text-gray-500 text-sm font-medium">Form Status</td>
                      <td className="p-4">
                        <span className="font-bold text-red-600 animate-pulse">
                          {candidateData.status}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        </div>
        <Footer />
      </div>
    </main>
  );
};

export default Formhome;