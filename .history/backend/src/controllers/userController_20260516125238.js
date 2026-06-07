import db from "../../db.js";

// Pehla Export: registerUser
export const registerUser = async (req, res) => {
  try {
    const {  registrationno, firstName, middleName, lastName,email, mobile, citizen, dob,post } = req.body;
    console.log(req.body);
    
  
    
    
   const sql = `INSERT INTO candidate_details (registrationno, firstName, middleName, lastName,email, mobile, dob,citizen,post)     VALUES (?, ?, ?, ?, ?, ?, ?, ?,?)`
};