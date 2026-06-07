import React from 'react'
import { useNavigate } from "react-router-dom";

const Header = () => {
    const navigate = useNavigate();
  return (

    <div>
         {/* Header */}
      <header className="bg-white border-b-15 border-blue-700 pt-2 ">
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
       <nav className="bg-blue-500 text-white px-6 py-3">

       <div className="flex gap-4 items-center">
         <button onClick={()=>navigate('/')} className="bg-blue-800 text-white text-xl font-bold px-4 py-1 rounded ">
           Home
         </button>

         <div className="flex gap-6 ml-4 text-sm font-medium border-b-2 border-white cursor-pointer ">
        
  <h2 onClick={()=>navigate('/importantinstruction')}>Important Dates & Instruction</h2>


  <h2  onClick={()=>navigate('/howtoapply')} className=" cursor-pointer inline-block">How to Apply</h2>

         </div>
         
       </div>

       {/* Ticker */}
       
   </nav>
   <div className="overflow-hidden  bg-amber-100  p-2">
         <p className="whitespace-nowrap animate-marquee text-red-600 hover:[animation-play-state:paused]">
          LAST DATE FOR SUBMISSION OF APPLICATION - 30April2026 10:00:00AM || All updates / shotlistwill be published on BSNL website only.
        
         </p>
       </div>
      
    </div>
  )
}

export default Header
