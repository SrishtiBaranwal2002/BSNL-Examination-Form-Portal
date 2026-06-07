import React from 'react'

const Footer = () => {
  return (
    <div>
         {/* Footer band */}
       <footer className="bg-gray-900 text-white pt-8 pb-6 mt-10">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-10 justify-center items-center">
          {/* Left Column */}
          <div>
            <h6 className="font-bold uppercase mb-2">
              BSNL - Bharat Sanchar Nigam Limited
            </h6>
            <p className="text-sm text-gray-300">
              By registering on the <strong>BSNL-BHARAT SANCHAR NIGAM LIMITED</strong> website, you agree to provide accurate
              and truthful information. False or misleading details may result
              in disqualification. Your personal data will be kept confidential
              and used solely for recruitment purposes in accordance with
              applicable laws. Ensure you meet all eligibility criteria before registering,as non-compliance may lead to rejection.
            </p>
          </div>

          {/* Right Column */}
          <div>
            <h6 className="font-bold uppercase mb-2">Support</h6>
            <p className="text-sm">
              Timing: <strong>10:00 AM - 6:00 PM</strong> (Mon-Sat)
            </p>
            <p className="text-sm">
              Helpline:{" "}
              <a href="tel:8744058995" className="font-semibold hover:underline">
                8744058995
              </a>
            </p>
            <p className="text-sm">
              Email:{" "}
              <span className="font-semibold">
                helpdesk.bsnl@cbtexam.co.in
              </span>
            </p>
          </div>
        </div>

        <div className="text-center text-sm text-gray-400 mt-6 border-t border-gray-700 pt-4">
          © 2026 BSNL. All Rights Reserved.
        </div>
      </footer>
   
   
      
    </div>
  )
}

export default Footer
