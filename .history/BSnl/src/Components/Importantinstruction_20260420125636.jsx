import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBullhorn,
  faBriefcase,
  faGraduationCap,
  faBirthdayCake,
  faCreditCard,
  faCalendar,
  faSitemap,
} from "@fortawesome/free-solid-svg-icons";
import {  Navigate,useNavigate } from "react-router-dom";
import Header from "./Header/Header";
import Footer from "./Footer/Footer";

const ImportantInstruction = () => {
     const Navigate = useNavigate();

  return (
    <div className="bg-gray-100 min-h-screen">
        <Header />
      {/* Main Content */}
      <main className="max-w-7xl mx-auto border border-blue-500 mt-7 px-3 sm:px-6 lg:px-8 py-6 ">
        {/* Heading */}
        <h3 className="font-bold text-blue-700 text-2xl mb-2 flex items-center gap-2">
          <FontAwesomeIcon icon={faBullhorn} />
          RECRUITMENT OF SENIOR EXECUTIVE TRAINEE (TELECOM & FINANCE) IN BSNL
        </h3>

        {/* Badges */}
        <div className="mb-4 text-sm border-blue-500">
          <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full mr-2">
            Advt. No.:{" "}
            <strong>BSNLCO-11/12(11)/1/2025-RECTT-CO-Part(1)</strong>
          </span>
          <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
            Engagement: <strong>Regular</strong>
          </span>
        </div>

        {/* Important Alert */}
        <div className="bg-blue-100 text-blue-800 border border-blue-200 font-bold p-4 rounded-md mb-6 ">
          ONLY ONLINE APPLICATIONS WILL BE ACCEPTED. Last Date:{" "}
          <strong>30 April 2026 (10:00 Hrs)</strong>
        </div>

        {/* Reusable Card Component */}
        {[
          {
            icon: faBriefcase,
            title: "Posts",
            content: (
              <ul className="list-disc pl-5">
                <li>
                  <strong>Senior Executive Trainee (DR)</strong> - Telecom
                  Stream
                </li>
                <li>
                  <strong>Senior Executive Trainee (DR)</strong> - Finance
                  Stream
                </li>
              </ul>
            ),
          },
          {
            icon: faGraduationCap,
            title: "Essential Qualification",
            content: (
              <>
                <p className="mb-2">As per discipline requirements:</p>
                <ul className="list-disc pl-5 space-y-2">
                  <li>
                    <strong>
                      Senior Executive Trainee (DR) - Telecom Stream:
                    </strong>{" "}
                    BE/BTech or equivalent full-time engineering degree with a
                    minimum of 60% marks in relevant disciplines.
                  </li>
                  <li>
                    <strong>
                      Senior Executive Trainee (DR) - Finance Stream:
                    </strong>{" "}
                    CA/CMA candidates with qualifications from a recognized
                    Indian institute/university.
                  </li>
                </ul>
              </>
            ),
          },
          {
            icon: faBirthdayCake,
            title: "Age Criteria",
            content: (
              <>
                <p className="mb-2">
                  Cut-off date: <strong>15 April 2026</strong>
                </p>
                <ul className="list-disc pl-5">
                  <li>
                    <strong>GEN / EWS / OBC (CL):</strong> 21–30 years
                  </li>
                  <li>
                    <strong>OBC (NCL):</strong> +3 years relaxation
                  </li>
                  <li>
                    <strong>SC/ST:</strong> +5 years relaxation
                  </li>
                  <li>
                    <strong>PwD:</strong> +10 years relaxation
                  </li>
                </ul>
                <p className="text-sm text-gray-500 mt-2">
                  Maximum age with relaxation cannot exceed 45 years.
                </p>
              </>
            ),
          },
          {
            icon: faCreditCard,
            title: "Application Fee",
            content: (
              <>
                <ul className="list-disc pl-5">
                  <li>
                    <strong>₹2500</strong>: GEN / EWS / OBC
                  </li>
                  <li>
                    <strong>₹1250</strong>: SC / ST / PwD
                  </li>
                </ul>
                <p className="text-sm text-gray-500 mt-2">
                  Fee is non-refundable.
                </p>
              </>
            ),
          },
          {
            icon: faCalendar,
            title: "Important Dates",
            content: (
              <ul className="list-disc pl-5">
                <li>
                  <strong>Cut-off date for age/qualification:</strong> 30 April
                  2026
                </li>
                <li>
                  <strong>Start date for online application:</strong> 5 February
                  2026 (10:00 hrs)
                </li>
                <li>
                  <strong>Last date for online application:</strong> 30 April
                  2026 (10:00 hrs)
                </li>
              </ul>
            ),
          },
          {
            icon: faSitemap,
            title: "How to Apply",
            content: (
              <>
                <ol className="list-decimal pl-5 space-y-1">
                  <li>Register on the portal</li>
                  <li>Fill personal details</li>
                  <li>
                    Upload documents (Photo & Signature, Marks Cards,
                    Educational Certificates, ID Proof, Caste/EWS/PwD
                    Certificate, etc.)
                  </li>
                  <li>Preview & Proceed for payment</li>
                  <li>Pay Application Fee</li>
                  <li>Take a print or save the application as PDF</li>
                </ol>

                {/* Important Notice */}
                <div className="bg-red-100 text-red-800 border border-red-200 rounded-md p-4 mt-4">
                  <h5 className="font-bold mb-2">⚠ Important Notice</h5>
                  <p className="mb-2">
                    Once <strong>Final Submit</strong> is done, the form cannot
                    be modified after the closing of the editing window.
                  </p>

                  <div className="bg-blue-100 text-blue-800 border border-blue-200 rounded-md p-3 mt-2">
                    <strong>Edit Window:</strong> Available from{" "}
                    <strong>01-05-2026 (10:00 AM)</strong> to{" "}
                    <strong>08-05-2026 (10:00 AM)</strong>.
                  </div>
                </div>
              </>
            ),
          },
        ].map((section, index) => (
          <div
            key={index}
            className="bg-white rounded-lg shadow-md border border-blue-200 mb-6"
          >
            <div className="bg-blue-50 px-4 py-3 font-bold text-gray-800 flex items-center gap-2">
              <FontAwesomeIcon
                icon={section.icon}
                className="text-blue-600"
              />
              {section.title}
            </div>
            <div className="p-4 text-gray-700">{section.content}</div>
          </div>
        ))}

        {/* Closing Message */}
        <p className="font-bold text-center text-blue-700 mt-6">
          All the best!
        </p>
      </main>

      {/* Footer */}
    <Footer />
    </div>
  );
};

export default ImportantInstruction;