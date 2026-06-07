import db from "../../db.js"; 

export const otherinfo = async (req, res) => {
    try {
        const { otherDetails } = req.body;

        if (!otherDetails) {
            return res.status(400).json({
                success: false,
                message: "Backend Error: otherDetails is missing in request body"
            });
        }

        // 1. Backticks (`) use karein multi-line query ke liye
        // 2. 'pwd_certificateno.' se dot (.) hata diya hai
        const sql = `INSERT INTO otherDetails (
            category, 
            subcatogery, 
            physical_disability, 
            pwd_type, 
            pwd_certificateno, 
            dateofissuepwdcertificate, 
            pwdcertificateauthority, 
            percentageofdisability, 
            scribe, 
            criminalconviction
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

        // 3. Mapping: Ensure karein ki spelling wahi ho jo frontend se aa rahi hai
        const otherdetails= [
            otherDetails.category ,
            otherDetails.subcatogery,
            otherDetails.physical_disability,
            otherDetails.pwd_type,
            otherDetails.pwd_certificateno,
            otherDetails.dateofissuepwdcetificate , // Check spelling: cetificate vs certificate
            otherDetails.pwdcertificateauthority,
            otherDetails.percentageofdisability,
            otherDetails.scribe,
            otherDetails.criminalconviction
        ];
        console.log(req.body);
        

        // 4. Execute
        const [result] = await db.execute(sql, values);

        res.status(201).json({
            success: true,
            message: "Data saved successfully!",
            insertId: result.insertId
        });

    } catch (error) {
        console.error("SQL Error:", error);
        res.status(500).json({
            success: false,
            message: "Database Error: " + error.message
        });
    }
};
