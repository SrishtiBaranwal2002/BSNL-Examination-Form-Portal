import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from "react-router-dom";
import Headerform from './Header/Headerform';
import Navbarform from './Navbar/NavbarForm';
import Footer from './Footer/Footer';
import axios from 'axios';

const Formhome = () => {
  const navigate = useNavigate();
  
  // State Management
  const [candidateData, setCandidateData] = useState({
    post: "",
    regNo: "",       
    fullname: "",    
    dob: "",
    phone: "",       
    email: "",
    nationality: "Indian",
    status: "Pending",
    photo: ""
  });
  const [loading, setLoading] = useState(true);

  // Fetch Function: रजिस्ट्रेशन नंबर के आधार पर सही कैंडिडेट का डेटा ढूंढना
  const fetchCandidate = useCallback(async (loginRegNo) => {
    try {
      const response = await axios.get("http://localhost:8000/api/v1/candidate_details/register");
      
      // सुनिश्चित करें कि बैकएंड से रिस्पॉन्स एक एरे (Array) के रूप में ही आ रहा है
      const allCandidates = Array.isArray(response.data) ? response.data : [];
      
      // ✅ हार्डकोडेड इंडेक्स [2] हटाकर .find() से सही रजिस्ट्रेशन नंबर मैच किया
      const data = allCandidates.find(cand => String(cand.registrationno) === String(loginRegNo));
      
      if (data) {
        // फर्स्ट, मिडिल और लास्ट नेम को कंबाइन करने का सुरक्षित लॉजिक
        const computedFullName = data.fullname || 
          `${data.firstName || ''} ${data.middleName || ''} ${data.lastName || ''}`.replace(/\s+/g, ' ').trim();

        setCandidateData({
          post: data.post || "N/A",
          regNo: data.registrationno || "N/A", 
          fullname: computedFullName || "N/A", 
          dob: data.dob ? data.dob.split('T')[0] : "N/A", 
          phone: data.mobile || "N/A",         
          email: data.email || "N/A",
          nationality: data.citizen === "Yes" ? "Indian" : (data.citizen || "N/A"),
          status: data.status || "Pending",
          // विंडोज़ बैकस्लैश (\) पाथ को एक्सप्रेस स्टैटिक पाथ (/) में बदला
          photo: data.photo ? `http://localhost:8000/${data.photo.replace(/\\/g, '/')}` : ""              
        });
      } else {
        console.error(`Candidate with Registration No: ${loginRegNo} not found in database.`);
      }
    } catch (error) {
      console.error("Error fetching candidate:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // 💡 लॉगिन स्क्रीन पर सेट किया गया रजिस्ट्रेशन नंबर लोकल स्टोरेज से प्राप्त करें
    const savedRegNo = localStorage.getItem("loggedInRegNo"); 

    if (!savedRegNo) {
      console.warn("No active session found. Redirecting to login...");
      navigate("/login"); 
      return;
    }

    fetchCandidate(savedRegNo);
  }, [navigate, fetchCandidate]);

  // लॉगआउट हैंडलर
  const handleLogout = () => {
    localStorage.removeItem("loggedInRegNo"); // सेशन टोकन/आईडी डिलीट करें
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <p className="text-gray-600 font-semibold animate-pulse">Loading candidate data...</p>
      </div>
    );
  }

  return (
    <main className="bg-gray-50 min-h-screen flex flex-col">
      <Headerform />
      <Navbarform />

      {/* Main Content Area */}
      <div className="container mx-auto max-w-6xl px-4 py-8 grow">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          
          {/* LEFT SIDE: Profile & Actions */}
          <div className="w-full lg:w-1/4 space-y-4">
            <div className="bg-white border border-gray-200 rounded-xl shadow-md p-6 text-center">
              <div className="relative inline-block mb-6">
                <div className="w-36 h-36 rounded-full border-4 border-white shadow-lg overflow-hidden ring-2 ring-gray-100 mx-auto bg-gray-50 flex items-center justify-center">
                  <img
                    src={candidateData.photo || "/default-avatar.png"}
                    alt="Candidate profile"
                    className="w-full h-full object-cover"
                    onError={(e) => { e.target.src = "/default-avatar.png"; }} 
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
    </main>
  );
};

export default Formhome;