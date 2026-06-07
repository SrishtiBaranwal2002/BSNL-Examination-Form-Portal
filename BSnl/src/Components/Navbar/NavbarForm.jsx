import React, { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';

const NavbarForm = () => {
  const [isOpen, setIsOpen] = useState(false); // मोबाइल मेनू के लिए स्टेट
  const location = useLocation();
  const currentPath = location.pathname.replace("/", "") || "home";

  const navLinks = [
    { name: "Home", href: "formhome" },
    { name: "Personal Info", href: "Personalinfo" },
    { name: "Other Details", href: "Otherdetails" },
    { name: "Qualification", href: "Qualification" },
    { name: "Upload Docs", href: "Docs" },
    { name: "Preview", href: "Preview" },
    { name: "Payment", href: "Payment" },
  ];

  return (
    <nav className="bg-blue-900 shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between py-3">
        
        {/* मोबाइल के लिए Hamburger Icon (LG स्क्रीन से पहले दिखेगा) */}
        <div className="lg:hidden flex items-center">
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="text-white focus:outline-none p-2 rounded-md bg-blue-800"
          >
            {isOpen ? (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
          <span className="ml-3 text-white font-bold text-sm uppercase">Menu</span>
        </div>

        {/* डेस्कटॉप मेनू (LG स्क्रीन पर दिखेगा) */}
        <div className="hidden lg:flex flex-1 items-center overflow-x-auto no-scrollbar">
          <div className="flex bg-gray-100 rounded-lg overflow-hidden border border-gray-300">
            {navLinks.map((link, index) => {
              const isActive = currentPath === link.href;
              return (
                <Link
                  key={link.href}
                  to={`/${link.href}`}
                  className={`relative px-6 py-2 text-sm font-bold transition-all duration-200 uppercase
                    ${isActive ? 'bg-orange-500 text-white z-10' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'}
                    ${index !== 0 ? 'border-l border-white' : ''}
                  `}
                  style={{
                    clipPath: "polygon(0% 0%, 92% 0%, 100% 50%, 92% 100%, 0% 100%, 8% 50%)",
                    marginLeft: index === 0 ? "0" : "-10px",
                    paddingLeft: index === 0 ? "15px" : "25px"
                  }}
                >
                  {link.name}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Logout Button (हमेशा दिखेगा) */}
        <div className="shrink-0">
          <Link 
            to="/Apply" 
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm font-bold flex items-center gap-2 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span className="hidden sm:inline">Logout</span>
          </Link>
        </div>
      </div>

      {/* मोबाइल ड्रॉपडाउन मेनू (केवल तब दिखेगा जब isOpen true हो) */}
      <div className={`${isOpen ? 'block' : 'hidden'} lg:hidden bg-blue-800 border-t border-blue-700`}>
        <div className="flex flex-col p-2 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={`/${link.href}`}
              onClick={() => setIsOpen(false)} // लिंक क्लिक करने पर मेनू बंद हो जाए
              className={`px-4 py-3 rounded-md text-sm font-bold uppercase transition-colors
                ${currentPath === link.href 
                  ? 'bg-orange-500 text-white' 
                  : 'text-gray-200 hover:bg-blue-700'}
              `}
            >
              {link.name}
            </Link>
          ))}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </nav>
  );
};

export default NavbarForm;