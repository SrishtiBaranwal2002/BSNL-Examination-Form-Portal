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
            sub_category|| undefiend?null, 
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
            data.category,
            data.sub_catogry ,           // Frontend key is subcatogry
            data.ncl_status ,               // Frontend key is cd_ncl
            data.is_pwd,  // Frontend key is physical_disability
            data.pwd_type ,
            data.pwd_certificate_no ,
            data.pwd_issue_date,
            data.pwd_certificate_authority ,
            data.pwd_percentagep ,
            data.require_scribe,
            data.criminal_conviction || 'No'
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