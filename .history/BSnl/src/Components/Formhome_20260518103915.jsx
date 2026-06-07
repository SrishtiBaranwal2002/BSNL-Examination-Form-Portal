import React, { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import Headerform from './Header/Headerform';
import Navbarform from './Navbar/NavbarForm';
import Footer from './Footer/Footer';
import axios from 'axios';

const Formhome = () => {
  const navigate = useNavigate();
  const [candidateData, setCandidateData] = useState({
    post: "",
    regNo: "",
    fullname: "",
    dob: "",
    phone: "",
    email: "",
    nationality: "Indian",
    status: "h",
    photo: null // 🌟 खाली स्ट्रिंग की जगह null किया ताकि पहली बार में एरर न आए
  });
  const [loading, setLoading] = useState(true);

  // डिफ़ॉल्ट प्लेसहोल्डर इमेज (अगर बैकएंड से फोटो न मिले तो यह दिखेगी)
  const defaultAvatar = "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";

  useEffect(() => {
    fetchCandidate();
  }, []);

  const fetchCandidate = async () => {
    try {
      const response = await axios.get("http://localhost:8000/api/v1/candidate_details/register");
      
      // डेटा एरे हैंडलिंग
      const data = Array.isArray(response.data) ? response.data[33] : response.data;
      
      if (data) {
        // बैकएंड से आने वाले डेटा की मैपिंग सुनिश्चित करना
        setCandidateData({
          post: data.post || "N/A",
          regNo: data.registrationno || "N/A",
          fullname: data.fullname || `${data.firstName || ''} ${data.lastName || ''}`.trim() || "N/A",
          dob: data.dob ? data.dob.split('T')[0] : "N/A",
          phone: data.mobile || data.phone || "N/A",
          email: data.email || "N/A",
          nationality: data.citizen === "Yes" ? "Indian" : (data.nationality || "Indian"),
          status: data.status || "Pending",
          photo: data.photo || null // 🌟 यहाँ भी सुरक्षित रूप से null पास कर रहे हैं
        });
      }
    } catch (error) {
      console.error("Error fetching candidate:", error);
    } finaly {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    // अगर टोकन या लोकलस्टोरेज हटाना हो, तो यहाँ हटाएँ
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

        {/* Main Content Area */}
        <div className="container mx-auto max-w-6xl px-4 py-8 grow">
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            
            {/* LEFT SIDE: Profile & Actions */}
            <div className="w-full lg:w-1/4 space-y-4">
              <div className="bg-white border border-gray-200 rounded-xl shadow-md p-6 text-center">
                <div className="relative inline-block mb-6">
                  <div className="w-36 h-36 rounded-full border-4 border-white shadow-lg overflow-hidden ring-2 ring-gray-100 mx-auto bg-gray-50 flex items-center justify-center">
                    {/* 🌟 एरर फिक्स: src में "" जाने से रोका और onError को सेफ किया */}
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
                  
                  {/* 🌟 डबल onClick को हटाकर सिंगल क्लीन क्लिक हैंडलर सेट किया */}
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
            {/* End Right Side */}
          </div>
        </div>

        <Footer />
      </div>
    </main>
  );
};

export default Formhome;