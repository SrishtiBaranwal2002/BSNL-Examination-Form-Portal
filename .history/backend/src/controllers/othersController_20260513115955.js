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
            dateofissuepwdcetificate, 
            pwdcertificateauthority, 
            percentageofdisability, 
            scribe, 
            criminalconviction
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

        // 3. Mapping: Ensure karein ki spelling wahi ho jo frontend se aa rahi hai
        const values = [
            otherDetails.category || null,
            otherDetails.subcatogery || null,
            otherDetails.physical_disability || null,
            otherDetails.pwd_type || null,
            otherDetails.pwd_certificateno || null,
            otherDetails.dateofissuepwdcetificate || null, // Check spelling: cetificate vs certificate
            otherDetails.pwdcertificateauthority || null,
            otherDetails.percentageofdisability || null,
            otherDetails.scribe || null,
            otherDetails.criminalconviction || null
        ];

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