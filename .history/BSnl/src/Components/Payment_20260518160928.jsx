import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Headerform from "./Header/Headerform";
import NavbarForm from "./Navbar/NavbarForm";
import Footer from "./Footer/Footer";
import axios from "axios";

const PaymentPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  // 🎯 Live Payment Details State
  const [paymentInfo, setPaymentInfo] = useState({
    regNo: "Loading...",
    candidateName: "Loading...",
    postApplied: "Loading...",
    category: "General",
    feeAmount: "2,500.00", 
    pwbd: "No"
  });

  // 🎯 useEffect: लाइव कैंडिडेट इंफॉर्मेशन फ़ेच करना
  useEffect(() => {
    const fetchPaymentDetails = async () => {
      const activeRegNo = localStorage.getItem("regNo");
      
      if (!activeRegNo) {
        alert("Session expired. Please login again.");
        navigate("/Apply");
        return;
      }

      const cleanReg = String(activeRegNo).trim();

      try {
        // कैंडिडेट पर्सनल डिटेल्स एपीआई कॉल
        const response = await axios.get("http://localhost:8000/api/v1/candidate_details/register");
        let candidatesList = response.data?.data || response.data || [];
        if (!Array.isArray(candidatesList)) candidatesList = [candidatesList];

        // रजिस्ट्रेशन नंबर के आधार पर सही कैंडिडेट ढूंढना
        const currentCandidate = candidatesList.find(
          user => String(user.registrationno || user.registrationNo || '').trim() === cleanReg
        );

        if (currentCandidate) {
          const fName = currentCandidate.firstName || "";
          const mName = currentCandidate.middleName || "";
          const lName = currentCandidate.lastName || "";
          const computedFullName = currentCandidate.fullname || `${fName} ${mName} ${lName}`.replace(/\s+/g, ' ').trim();
          
          // कैटेगरी के हिसाब से फीस डायनेमिक करने के लिए
          const cat = currentCandidate.category || "General";
          let computedFee = "2,500.00";
          if (cat.toUpperCase() === "SC" || cat.toUpperCase() === "ST" || currentCandidate.pwbd?.toUpperCase() === "YES") {
            computedFee = "0.00"; 
          }

          setPaymentInfo({
            regNo: cleanReg,
            candidateName: computedFullName || "N/A",
            postApplied: currentCandidate.post || "N/A",
            category: cat,
            feeAmount: currentCandidate.feeAmount || computedFee,
            pwbd: currentCandidate.pwbd || "No"
          });
        }
        setLoading(false);
      } catch (error) {
        console.error("Error fetching payment screen details:", error);
        setLoading(false);
      }
    };

    fetchPaymentDetails();
  }, [navigate]);

  const handlePayment = (e) => {
    e.preventDefault();
    alert("Redirecting to Payment Gateway...");
    // navigate('/success'); // पेमेंट गेटवे इंटिग्रेशन के बाद का लॉजिक यहाँ आएगा
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 font-bold text-gray-600">
        Loading Payment Portal...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col font-sans">
      {/* Headerform में भी post को लाल रंग में दिखाने के लिए स्टेट पास कर दी गई है */}
      <Headerform regNo={paymentInfo.regNo} fullname={paymentInfo.candidateName} post={paymentInfo.postApplied} />
      <NavbarForm />

      <main className="grow py-4 md:py-8 px-2 sm:px-4">
        <div className="max-w-7xl mx-auto">
          
          {/* Top Info Section - Live Content */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
            <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-200 text-center">
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Registration No.</p>
              <p className="font-bold text-gray-800 text-sm md:text-base">{paymentInfo.regNo}</p>
            </div>
            <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-200 text-center">
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Candidate Name</p>
              <p className="font-bold text-gray-800 text-sm md:text-base uppercase">{paymentInfo.candidateName}</p>
            </div>
            <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-200 text-center">
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Post Applied For</p>
              {/* 🎯 Post Applied text changed to Red (text-red-600) */}
              <p className="font-bold text-red-600 text-[11px] leading-tight mt-1 uppercase">
                {paymentInfo.postApplied}
              </p>
            </div>
          </div>

          {/* Main Card Container */}
          <div className="max-w-2xl mx-auto bg-white shadow-2xl rounded-3xl overflow-hidden border border-gray-100">
            {/* Header */}
            <div className="bg-linear-to-r from-blue-900 to-blue-700 p-5">
              <h2 className="text-white font-extrabold text-lg uppercase tracking-widest text-center">
                Fee Payment Details
              </h2>
            </div>

            <div className="p-4 sm:p-8 md:p-10">
              {/* Payment Info Table */}
              <div className="overflow-hidden border border-gray-200 rounded-2xl mb-8">
                <table className="w-full text-left border-collapse">
                  <tbody className="divide-y divide-gray-100">
                    <tr className="flex flex-col sm:table-row border-b sm:border-b-0">
                      <td className="p-4 bg-gray-50/80 font-bold text-gray-500 text-xs uppercase tracking-tighter sm:w-1/2">PwBD</td>
                      <td className="p-4 text-gray-800 font-medium bg-white uppercase">{paymentInfo.pwbd}</td>
                    </tr>
                    <tr className="flex flex-col sm:table-row border-b sm:border-b-0">
                      <td className="p-4 bg-gray-50/80 font-bold text-gray-500 text-xs uppercase tracking-tighter">Category</td>
                      <td className="p-4 text-gray-800 font-medium bg-white uppercase">{paymentInfo.category}</td>
                    </tr>
                    <tr className="flex flex-col sm:table-row border-b sm:border-b-0">
                      <td className="p-4 bg-gray-50/80 font-bold text-gray-500 text-xs uppercase tracking-tighter">Registration Fee</td>
                      <td className="p-4 text-2xl font-black text-blue-600 bg-white">₹ {paymentInfo.feeAmount}</td>
                    </tr>
                    <tr className="flex flex-col sm:table-row">
                      <td className="p-4 bg-gray-50/80 font-bold text-gray-500 text-xs uppercase tracking-tighter">Payment Status</td>
                      <td className="p-4 bg-white">
                        <span className="inline-flex items-center px-4 py-1 bg-red-100 text-red-700 font-black rounded-full text-[10px] uppercase tracking-widest animate-pulse border border-red-200">
                          Pending
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Pay Button Section */}
              <div className="text-center bg-blue-50/50 p-6 sm:p-8 rounded-3xl border-2 border-dashed border-blue-200 transition-all hover:bg-blue-50">
                <form onSubmit={handlePayment}>
                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex items-center justify-center px-16 py-4 font-black text-white transition-all duration-300 bg-orange-500 rounded-2xl hover:bg-orange-600 hover:scale-[1.02] active:scale-95 shadow-xl shadow-orange-200 uppercase tracking-widest text-lg"
                  >
                    PAY NOW
                  </button>
                </form>
                <p className="mt-4 text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                  Secure Payment Gateway Access
                </p>
              </div>

              {/* Instructions Section */}
              <div className="mt-10 bg-rose-50 border-l-4 border-rose-500 p-6 rounded-r-2xl">
                <div className="flex items-center gap-2 mb-3">
                   <svg className="w-5 h-5 text-rose-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                   </svg>
                   <h5 className="text-rose-900 font-black uppercase text-xs tracking-wider">
                      Important Instructions
                   </h5>
                </div>
                <ul className="space-y-3 text-[13px] text-rose-800 font-semibold leading-relaxed">
                  <li className="flex gap-2">
                    <span className="text-rose-500">1.</span>
                    <span>Do not refresh or close the browser during the payment process.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-rose-500">2.</span>
                    <span>If money is deducted but status is "Pending", please wait for 24-48 hours before trying again.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-rose-500">3.</span>
                    <span>Fee is non-refundable once the transaction is successful.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Back Button */}
          <div className="text-center mt-8 mb-4">
             <button 
                type="button"
                onClick={() => navigate('/formhome')} 
                className="group inline-flex items-center text-gray-500 hover:text-blue-700 text-sm font-bold transition-all duration-300"
             >
                <div className="bg-white p-2 rounded-full shadow-sm mr-3 group-hover:bg-blue-50 transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                </div>
                Back to Dashboard
             </button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PaymentPage;