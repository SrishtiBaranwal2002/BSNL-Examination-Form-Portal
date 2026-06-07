import db from "../../db.js"; 

export const otherinfo = async (req, res) => {
    try {
        // Frontend direct formData bhej raha hai, isliye direct req.body use karein
        const data = req.body; 

        if (!data || Object.keys(data).length === 0) {
            return res.status(400).json({ success: false, message: "No data received" });
        }

        // Database Structure ke exact columns:
        const sql = `INSERT INTO otherDetails (
            category||null
            sub_category|| undefiend ? null, 
            ncl_status||nul, 
            is_pwd||null, 
            pwd_type||null, 
            pwd_certificate_no||null, 
            pwd_issue_date||null, 
            pwd_certificate_authority||null, 
            pwd_percentage||null, 
            require_scribe, 
            criminal_conviction
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

        // Values mapping (Frontend keys vs DB columns)
       const values = [
    req.body.category || null,                          // 1. category
    req.body.subcatogry === undefined ? null : req.body.subcatogry, // 2. sub_category
    req.body.cd_ncl === undefined ? null : req.body.cd_ncl,         // 3. ncl_status
    req.body.physical_disability || 'No',               // 4. is_pwd
    req.body.pwd_type || null,                          // 5. pwd_type
    req.body.pwd_certificateno || null,                 // 6. pwd_certificate_no
    req.body.dateofissuepwdcertificate || null,         // 7. pwd_issue_date
    req.body.pwdcertificateauthority || null,           // 8. pwd_certificate_authority
    req.body.percentageofdisability === undefined ? null : req.body.percentageofdisability, // 9. pwd_percentage
    req.body.scribe || null,                            // 10. require_scribe
    req.body.criminalconviction || 'No'                 // 11. criminal_conviction
];

        console.log("Attempting to save values:", values);

        // Execute query (Variable name should be 'values')
        const [result] = await db.execute(sql, values);

        res.status(201).json({
            success: true,
            message: "Data saved successfully!",
            insertId: result.insertId
        });

    } catch (error) {
        // Console check karein exact MySQL error dekhne ke liye
        console.error("SQL ERROR:", error.message);
        res.status(500).json({
            success: false,
            message: "Database Error: " + error.message
        });
    }
};