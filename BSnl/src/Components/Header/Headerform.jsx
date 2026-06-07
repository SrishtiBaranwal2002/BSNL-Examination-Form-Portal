import React from 'react'

const Headerform = () => {
  return (
    <div>
       {/* Header */}
      <header className="bg-white  border-blue-950 border-b-15 pt-2">
  <div className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 lg:px-8 py-3">
    
    {/* BSNL Logo - Fixed on the Left */}
    <div className="shrink-0">
      <img
        src="/bsnl_logo_v.png"
        alt="BSNL Logo"
        className="h-12 sm:h-14 md:h-16 w-auto"
      />
    </div>

    {/* Paragraph - Positioned on the Right */}
    <p className="text-blue-700 font-semibold text-sm sm:text-lg md:text-xl lg:text-2xl text-right max-w-3xl leading-snug">
      DIRECT RECRUITMENT OF SENIOR EXECUTIVE TRAINEE (TELECOM & FINANCE) IN BSNL
      FROM EXTERNAL CANDIDATES (Advt No. BSNLCO-11/12(11)/1/2025-REACTT-CO-Part(1)
      Dt: 29.01.2026)
    </p>

  </div>
</header>

      
    </div>
  )
}

export default Headerform
