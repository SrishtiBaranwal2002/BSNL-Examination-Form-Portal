import React from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPhone, faEnvelope, faClock } from "@fortawesome/free-solid-svg-icons";





// SidebarCard Component
const SidebarCard = ({ title, children }) => {
  const Navigate = useNavigate();

  
  return (
    <div className="bg-white rounded-lg shadow-md border p-5">
      <div className="bg-blue-600 text-white px-4 py-2 rounded-t-lg font-semibold ">
        {title}
      </div>
      <div className="p-4 text-sm text-gray-700">{children}</div>
    </div>
  );
};

const Front = () => {
    const Navigate = useNavigate();
  return (
    <div className="bg-gray-100 min-h-screen  h-full ">
      {/* Header */}
      <header className="bg-white border-b-15 border-blue-700">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center gap-3 mb-3 sm:mb-0">
            <img
              src="/bsnl_logo_v.png"
              alt="BSNL Logo"
              className=" sm:h-14 md:h-16 w-full mt-5 h-auto  "
            />
          </div>
          <h1 className="text-blue-700 font-bold text-4xl sm:text-2xl md:text-3xl lg:text-4xl text-center sm:text-right">
            Recruitment - 2026
          </h1>
        </div>
      </header>

      {/* Main Section */}
      <div className="grid md:grid-cols-4 gap-10 mt-4 justify-between p-5 w-full ">
        {/* Left Column */}
        <div className="md:col-span-2 w-auto">
          <div className=" rounded-lg shadow-md border">
            <div className= "bg-blue-600 text-white border border-blue-500 px-4 py-2  rounded-t-xl font-semibold">
              Recruitment Notifications
            </div>
            <div className="p-4  bg-white">
               <h2 className=" bg-blue-100  rounded-l font-semibold text-gray-800  border border-gray-400rounded-lg p-4">
                DIRECT RECRUITMENT OF SENIOR EXECUTIVE TRAINEE (TELECOM & FINANCE)
                IN BSNL FROM EXTERNAL CANDIDATES
                Advt. No: BSNLCO-11/12(11)/1/2025-RECTT-CO-Part (1)
                 Dt: 29.01.2026 | Updated: 05-02-2026 | 10:00 AM
                 <span className="inline-block mt-2 px-3 py-1 text-xs font-semibold text-red bg-red-500 text-white rounded animate-pulse ml-2 p-4 border border-red-500">
                LIVE NOW
              </span>
              </h2>
              
              
              

              <div  className="mt-4  flex gap-3 sm:flex-row">
                <button  onClick={()=>navigate('/apply')}className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                  Apply Now
                  
                </button>
<a
  href="/Sample.pdf"
  target="_blank"
  rel="noopener noreferrer"
  className="bg-yellow-400 text-gray-800 px-4 py-2 rounded hover:bg-yellow-500 inline-block"
>
  Know More
</a>
                
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6 col-span-2 pr-2 ">
          <SidebarCard title="Admit Card">
            <p className="text-gray-600 ">
              Links will appear here once released.
            </p>
          </SidebarCard>

          <SidebarCard title="Notice">
            <ul className="list-disc pl-5 space-y-1">
              <li>
                Extension of last date of registration for Senior Executive
                Trainee recruitment.
              </li>
            </ul>
          </SidebarCard>

          <SidebarCard title="Important Instructions">
         <div className="h-40 overflow-hidden border p-3 group">
  <ul
    className="list-disc pl-5 space-y-2 text-gray-700 
    animate-[slideUp_10s_linear_infinite]
    group-hover:[animation-play-state:paused]"
  >
    <li>Register on the portal</li>
    <li>Fill personal details carefully</li>
    <li>Check eligibility carefully</li>
    <li>Verify age & qualification</li>
    <li>Incomplete forms will be rejected</li>
    <li>Upload required documents clearly</li>
    <li>Help Desk available for support</li>
  </ul>
</div>
        </SidebarCard>

          <SidebarCard title="Help Desk">
            <p><FontAwesomeIcon icon={faPhone}  className="text-green-600 mr-2"/> 8744058995</p>
            <p><FontAwesomeIcon icon={faPhone}  className="text-green-600 mr-2"/> 011-35808328</p>
            <p><FontAwesomeIcon icon={ faEnvelope} className="text-red-500 mr-2" />helpdesk.bsnl@cbtexam.co.in</p>
            <p> <FontAwesomeIcon icon={ faClock} className= "text-blue-600 mr-2" />10 AM - 6 PM (Mon-Sat)</p>
          </SidebarCard>
        </div>
      </div>
    </div>
  );
};

export default Front;