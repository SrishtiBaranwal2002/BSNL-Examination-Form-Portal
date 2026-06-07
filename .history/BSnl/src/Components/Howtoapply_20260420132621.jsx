import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faListAlt,
  faUser,
  faGraduationCap,
  faUserPlus,
  faSignInAlt,
  faUpload,
  faEye,
  faCheckCircle,
} from "@fortawesome/free-solid-svg-icons";

import Header from "./Header/Header";
import Footer from "./Footer/Footer";

const steps = [
  {
    icon: faUserPlus,
    title: "1. Registration",
    desc: "New candidates must register by providing basic details such as Name, Date of Birth, Email ID, and Mobile Number. A unique Registration Number and Password will be generated.",
  },
  {
    icon: faSignInAlt,
    title: "2. Login",
    desc: "Log in using the Registration Number and Password received after registration.",
  },
  {
    icon: faUser,
    title: "3. Personal Details",
    desc: "Fill in personal details such as gender, category, communication address, and other required details.",
  },
  {
    icon: faListAlt,
    title: "4. Other Information",
    desc: "Provide Category Certificate, PwD details (if applicable) and other declarations required for the post.",
  },
  {
    icon: faGraduationCap,
    title: "5. Qualification",
    desc: "Enter educational qualifications as per official notification.",
  },
  {
    icon: faUpload,
    title: "6. Upload Documents",
    desc: "Upload photo, signature, educational certificates, caste/category certificates, PwD certificates, etc.",
  },
  {
    icon: faEye,
    title: "7. Preview",
    desc: "Review all details carefully before final submission.",
  },
  {
    icon: null,
    title: "₹ 8. Payment",
    desc: "Pay application fee using UPI, Debit Card, Credit Card, Internet Banking or Wallet.",
  },
  {
    icon: faCheckCircle,
    title: "9. Final Submit",
    desc: "Submit the application. Once submitted, it cannot be modified. Download and print for future reference.",
  },
];

const Howtoapply = () => {
  return (
    <div className="bg-gray-100 min-h-screen flex flex-col">
      
      {/* Header */}
      <Header />

      {/* Content */}
      <div className="p-4 sm:p-6 md:p-8 grow max-w-5xl mx-auto w-full">

        {/* Steps */}
        <div className="space-y-4">
          {steps.map((step, index) => (
            <div
              key={index}
              className="border rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition"
            >
              <h5 className="font-semibold flex items-center gap-2 text-base sm:text-lg">
                {step.icon && <FontAwesomeIcon icon={step.icon} />}
                {step.title}
              </h5>
              <p className="text-gray-700 text-sm mt-1">{step.desc}</p>
            </div>
          ))}
        </div>

        {/* Important Notice */}
        <div className="bg-red-100 border border-red-400 p-4 rounded mt-6">
          <h5 className="font-bold text-red-700 mb-2">⚠ Important Notice</h5>
          <p className="text-sm text-red-700">
            Once Final Submit is done, form cannot be modified after edit window closes.
          </p>

          <div className="bg-blue-100 text-blue-800 p-2 mt-3 rounded text-sm">
            <strong>Edit Window:</strong> 01-05-2026 (10:00 AM) to 08-05-2026 (10:00 AM)
          </div>
        </div>

      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Howtoapply;