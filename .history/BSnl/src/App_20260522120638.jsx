import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Front from './Components/Front';
import Apply from './Components/Apply';
import Importantinstruction from './Components/Importantinstruction';
import Howtoapply from './Components/Howtoapply';
import OTP from './Components/OTP';

import Registraionform from './Components/Registraionform';
import Formhome from './Components/Formhome';
import Personalinfo from './Components/Personalinfo';
import Otherdetails from './Components/Otherdetails';
import Qualification from './Components/Qualification';
import Docs from './Components/Docs';
import Preview from './Components/Preview';
import Payment from './Components/Payment';
import UPloadimg from './Components/Uploadimg/Imgupload';

// ✅ Error Fixed: Pehla letter Capital rakhein


function App() {
  const[Count, setCount] = useState(0);
  return (
    <Routes>
      <Route path='/' element={<Front />} />
      <Route path='/apply' element={<Apply />} />
      <Route path='/importantinstruction' element={<Importantinstruction />} />
      <Route path='/howtoapply' element={<Howtoapply />} />
      <Route path='/registraionform' element={<Registraionform />} />
      <Route path='/otp' element={<OTP />} />
      <Route path='/formhome' element={<Formhome />} />
      <Route path='/personalinfo' element={<Personalinfo/>} />
       <Route path='/otherdetails' element={<Otherdetails/>} />
        <Route path='/qualification' element={<Qualification/>} />
        <Route path='/docs' element={<Docs/>} />
        <Route path='/preview' element={<Preview/>} />
        <Route path='/payment' element={<Payment/>} />
        

      
      {/* ✅ Name matches the import above */}
      
      
      {/* Agar Formhome use karna hai toh uska route bhi add kar sakte hain */}
      <UPloadimg />
     
    </Routes>
  );
}

export default App;