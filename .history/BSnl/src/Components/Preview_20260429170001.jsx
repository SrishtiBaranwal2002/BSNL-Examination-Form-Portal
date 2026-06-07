import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Headerform from "./Header/Headerform";
import NavbarForm from "./Navbar/NavbarForm";
import Footer from "./Footer/Footer";

// Responsive DataRow Component
const DataRow = ({ label, value, colSpan = "3" }) => (
  <tr className="border-b border-gray-300 hover:bg-gray-50 transition-colors text-xs sm:text-sm">
    <td className="p-3 font-medium text-gray-700 bg-gray-50/50 w-35sm:w-[250px] border-r border-gray-200">
      {label}
    </td>
    <td colSpan={colSpan} className="p-3 text-gray-600">
      {value || "-"}
    </td>
  </tr>
);

const Preview = () => {
  const navigate = useNavigate();
  const [isChecked, setIsChecked] = useState(false);

  const data = {
    post: "Finance Stream - Senior Executive Trainee (DR)",
    regNo: "2622112343",
    name: "SRISHTI BARANWAL",
    father: "KAMLESH KUMAR BARANWAL",
    mother: "SUMAN DEVI",
    marital: "Unmarried",
    religion: "Hindu",
    dob: "2002-02-16",
    gender: "Female",
    age: "24 years, 1 months, and 30 days",
    aadhar: "[Aadhaar Redacted]",
    mobile: "6392346922",
    email: "srishtibaranwal0852@gmail.com",
    category: "General",
    citizen: "Yes",
    IdentificationMark1: "Mole on left hand",
    IdentificationMark2: "None",
    Subcatogery: "None",
  };

  return (
    <div className="bg-gray-100 min-h-screen flex flex-col font-sans">
      <Headerform />
      <NavbarForm />
      
      <main className="-grow py-4 sm:py-6 px-2 sm:px-4">
        <div className="max-w-6xl mx-auto">
          
          <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-200">
            
            {/* Top Info Cards - Responsive Grid (1 col on mobile, 3 on desktop) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 sm:p-4 bg-gray-50 border-b">
              <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-200 text-center">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Registration No.</p>
                <p className="font-bold text-gray-800 text-sm sm:text-base">{data.regNo}</p>
              </div>
              <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-200 text-center">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Candidate Name</p>
                <p className="font-bold text-gray-800 text-sm sm:text-base">{data.name}</p>
              </div>
              <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-200 text-center">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Post Applied For</p>
                <p className="font-bold text-gray-800 text-xs leading-tight">{data.post}</p>
              </div>
            </div>

            {/* Notice Section */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg m-3 sm:m-4 p-4 text-center">
              <p className="text-blue-800 text-xs sm:text-sm">
                <span className="text-red-600 font-bold">Preview Notice:</span> Please review all details carefully before final submission. Changes may not be allowed after this.
              </p>
            </div>

            <div className="p-2 sm:p-8">
              {/* Important: Responsive Table Wrapper */}
              <div className="overflow-x-auto border border-gray-300 rounded-lg shadow-inner">
                <table className="w-full border-collapse min-w-187.5 bg-white">
                  <tbody>
                    {/* Header/Photo Row */}
                    <tr className="border-b border-gray-300">
                      <td className="p-3 font-medium text-gray-700 bg-gray-50/50 w-62.5border-r border-gray-200 text-xs sm:text-sm">Post Applied For</td>
                      <td colSpan="2" className="p-3 text-blue-700 font-bold uppercase text-xs sm:text-sm">{data.post}</td>
                      <td rowSpan="6" className="p-4 text-center w-45 bg-gray-50/30 border-l border-gray-300 align-top">
                        <div className="space-y-3">
                          <div className="border border-gray-300 p-1 bg-white rounded shadow-sm">
                            <div className="w-full h-32 bg-gray-100 flex items-center justify-center text-gray-400 text-[10px] font-bold uppercase">Photo</div>
                          </div>
                          <div className="border border-gray-300 p-1 bg-white rounded shadow-sm">
                            <div className="w-full h-12 bg-gray-100 flex items-center justify-center text-gray-400 text-[10px] font-bold uppercase">Signature</div>
                          </div>
                        </div>
                      </td>
                    </tr>

                    <DataRow label="Registration No" value={<span className="font-bold text-gray-900">{data.regNo}</span>} colSpan="2" />
                    <DataRow label="Candidate Name" value={data.name} colSpan="2" />
                    <DataRow label="Father's Name" value={data.father} colSpan="2" />
                    <DataRow label="Mother's Name" value={data.mother} colSpan="2" />
                    <DataRow label="Marital Status" value={data.marital} colSpan="2" />

                    <DataRow label="Religion" value={data.religion} />
                    <DataRow label="Date of Birth" value={data.dob} />
                    <DataRow label="Gender" value={data.gender} />
                    <DataRow label="Age (as on 15-04-2026)" value={data.age} />

                    <tr className="border-b border-gray-300 text-xs sm:text-sm">
                      <td className="p-3 font-medium text-gray-700 bg-gray-50/50 border-r border-gray-200">Aadhar No</td>
                      <td className="p-3 text-gray-600 border-r border-gray-200">{data.aadhar}</td>
                      <td className="p-3 font-medium text-gray-700 bg-gray-50/50 w-37.5 border-r border-gray-200">Mobile No</td>
                      <td className="p-3 text-gray-600">{data.mobile}</td>
                    </tr>
                    
                    <tr className="border-b border-gray-300 text-xs sm:text-sm">
                      <td className="p-3 font-medium text-gray-700 bg-gray-50/50 border-r border-gray-200">Indian Citizen</td>
                      <td className="p-3 text-gray-600 border-r border-gray-200">{data.citizen}</td>
                      <td className="p-3 font-medium text-gray-700 bg-gray-50/50 w-37.5 border-r border-gray-200">Email</td>
                      <td className="p-3 text-gray-600 break-all">{data.email}</td>
                    </tr>

                    {/* Section Headers */}
                    <tr>
                      <td colSpan="4" className="bg-pink-100 p-2 font-bold border-y border-gray-300 text-pink-900 uppercase text-[10px] sm:text-[11px] tracking-wider">Other Information</td>
                    </tr>
                    <tr className="border-b border-gray-300 text-xs sm:text-sm">
                      <td colSpan="3" className="p-3 text-gray-700">Criminal Case pending or convicted?</td>
                      <td className="p-3 text-gray-600 font-bold text-center border-l border-gray-200">No</td>
                    </tr>
                    <tr className="border-b border-gray-300 text-xs sm:text-sm">
                      <td colSpan="3" className="p-3 text-gray-700">Have you been convicted of any criminal offence?</td>
                      <td className="p-3 text-gray-600 font-bold text-center border-l border-gray-200">No</td>
                    </tr>
                     {/* Section Headers */}
                    <tr>
                      <td colSpan="4" className="bg-pink-100 p-2 font-bold border-y border-gray-300 text-pink-900 uppercase text-[10px] sm:text-[11px] tracking-wider">Languges</td>
                    </tr>
                    <tr className="text-sm p-3 m-4">
                      <td>Sl.No.</td> 
                    <td>Name</td>
                    <td> Read</td>
                    <td>Write</td>
                    </tr>
                    


                    


                   

                    <tr>
                      <td colSpan="4" className="text-pink-900 p-2 font-bold border-y border-gray-300 bg-pink-100 uppercase text-[10px] sm:text-[11px]">Address Details</td>
                    </tr>
                    <tr className="border-b border-gray-300 text-xs sm:text-sm p-5">
                      <td colSpan="2" className="p-4 border-r border-gray-200 align-top">
                        <span className="block font-bold text-[9px] text-gray-400 uppercase mb-2">Permanent Address</span>
                        <p className="text-gray-600 leading-relaxed italic font-medium">H No. 123, Sector 4, Varanasi, UP - 221001</p>
                      </td>
                      <td colSpan="2" className="p-4 align-top">
                        <span className="block font-bold text-[9px] text-gray-400 uppercase mb-2">Correspondence Address</span>
                        <p className="text-gray-600 leading-relaxed italic font-medium">H No. 123, Sector 4, Varanasi, UP - 221001</p>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Declaration & Action Button */}
              <div className="mt-8 bg-amber-50 border border-amber-200 rounded-xl p-4 sm:p-6 shadow-sm">
                <div className="flex items-start gap-3 sm:gap-4 mb-6">
                  <input
                    type="checkbox"
                    id="confirm"
                    className="w-5 h-5 mt-1 accent-emerald-600 shrink-0 cursor-pointer"
                    checked={isChecked}
                    onChange={(e) => setIsChecked(e.target.checked)}
                  />
                  <label htmlFor="confirm" className="text-xs sm:text-sm text-gray-700 leading-relaxed cursor-pointer italic text-justify">
                    I hereby declare that all the information provided in this application is true, complete and correct...
                  </label>
                </div>

                <div className="text-center">
                  <button
                    onClick={() => isChecked && navigate("/payment")}
                    disabled={!isChecked}
                    className={`w-full sm:w-auto px-12 sm:px-20 py-3 sm:py-4 rounded-full font-bold uppercase tracking-widest transition-all shadow-lg ${
                      isChecked 
                        ? "bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95 shadow-emerald-200" 
                        : "bg-gray-300 text-gray-500 cursor-not-allowed shadow-none"
                    }`}
                  >
                    Proceed to Payment
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Preview;