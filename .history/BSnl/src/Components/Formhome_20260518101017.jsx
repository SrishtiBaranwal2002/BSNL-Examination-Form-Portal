import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from "react-router-dom"; // useParams agar URL se id le rahe hain
import Headerform from './Header/Headerform';
import Navbarform from './Navbar/NavbarForm';
import Footer from './Footer/Footer';
import axios from 'react-axios'; // ya normal axios

const Formhome = () => {
  const navigate = useNavigate();
  const { regNo } = useParams(); // URL se registration number nikalne ke liye
  
  const [candidateData, setCandidateData] = useState(null); // Shuru me null rakhein taaki check aasan ho
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); // Error track karne ke liye

  useEffect(() => {
    // Agar URL me regNo hai toh fetch karein, nahi toh localstorage check karein
    const currentRegNo = regNo || localStorage.getItem("registrationNo");
    
    if (currentRegNo) {
      fetchCandidate(currentRegNo);
    } else {
      setError("Registration number nahi mila.");
      setLoading(false);
    }
  }, [regNo]);

  const fetchCandidate = async (registrationno) => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`http://localhost:8000/api/v1/candidate_details/register/${registrationno}`);
      
      // Backend data ko state me save karein
      setCandidateData(response.data);
    } catch (err) {
      console.error("Error fetching candidate:", err);
      setError("Data fetch karne me dikkat aayi. Kripya dobara koshish karein.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("registrationNo"); // Agar use kar rahe hain toh clear karein
    navigate("/");
  };

  // 1. Agar loading chal rahi hai
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <p className="text-xl font-semibold text-gray-600 animate-pulse">Loading Candidate Details...</p>
      </div>
    );
  }

  // 2. Agar koi error aaya hai
  if (error) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen bg-gray-50 gap-4">
        <p className="text-red-600 font-bold text-lg">{error}</p>
        <button onClick={() => navigate("/")} className="bg-blue-900 text-white px-4 py-2 rounded">
          Go Back
        </button>
      </div>
    );
  }

  // 3. Agar data nahi mila aur loading khatam ho gayi
  if (!candidateData) return null;

  return (
    <main>
      <div className="bg-gray-50 min-h-screen flex flex-col">
        <Headerform />
        <Navbarform />

        <div className="container mx-auto max-w-6xl px-4 py-8 grow">
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            
            {/* LEFT SIDE: Profile & Actions */}
            <div className="w-full lg:w-1/4 space-y-4">
              <div className="bg-white border border-gray-200 rounded-xl shadow-md p-6 text-center">
                <div className="relative inline-block mb-6">
                  <div className="w-36 h-36 rounded-full border-4 border-white shadow-lg overflow-hidden ring-2 ring-gray-100 mx-auto">
                    <img
                      src={candidateData?.photo || "/default-avatar.png"}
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
                  Post Applied For : <span className="text-red-600 font-bold">{candidateData?.post || "N/A"}</span>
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
                      <td className="p-4 font-bold uppercase text-gray-900">{candidateData?.regNo || ""}</td>
                    </tr>
                    <tr className="hover:bg-gray-50 transition-colors">
                      <td className="p-4 text-gray-500 text-sm font-medium">Candidate's Name</td>
                      <td className="p-4 font-bold uppercase text-gray-900">{candidateData?.fullname || ""}</td>
                    </tr>
                    <tr className="hover:bg-gray-50 transition-colors">
                      <td className="p-4 text-gray-500 text-sm font-medium">Date of Birth</td>
                      <td className="p-4 text-gray-900">{candidateData?.dob || ""}</td>
                    </tr>
                    <tr className="hover:bg-gray-50 transition-colors">
                      <td className="p-4 text-gray-500 text-sm font-medium">Phone No</td>
                      <td className="p-4 text-gray-900">{candidateData?.phone || ""}</td>
                    </tr>
                    <tr className="hover:bg-gray-50 transition-colors">
                      <td className="p-4 text-gray-500 text-sm font-medium">Email ID</td>
                      <td className="p-4 italic text-blue-600 lowercase break-all">{candidateData?.email || ""}</td>
                    </tr>
                    <tr className="hover:bg-gray-50 transition-colors">
                      <td className="p-4 text-gray-500 text-sm font-medium">Nationality</td>
                      <td className="p-4 text-gray-900">{candidateData?.nationality || ""}</td>
                    </tr>
                    <tr className="bg-red-50/50 transition-colors">
                      <td className="p-4 text-gray-500 text-sm font-medium">Form Status</td>
                      <td className="p-4">
                        <span className="font-bold text-red-600 animate-pulse">
                          {candidateData?.status || "Pending"}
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