import db from "../../db.js"; 

export const docs = async (req, res) => {
    try {
        // 1. React फ़ॉर्म से आया हुआ टेक्स्ट डेटा (Exam City)
        const { examCity } = req.body; 

        // 2. Multer द्वारा प्रोसेस की गई फ़ाइलें
        const files = req.files;

        // 3. वैलिडेशन (Validation): चेक करें कि सभी अनिवार्य फ़ाइलें आई हैं या नहीं
        if (!files || !files.photo || !files.sign || !files.tenth || !files.ca_cma) {
            return res.status(400).json({
                success: false,
                message: "Missing Documents: Please upload all required mandatory files."
            });
        }

        if (!examCity) {
            return res.status(400).json({
                success: false,
                message: "Please select an Exam City."
            });
        }

        // 4. SQL Query (placeholders '?' के साथ)
        // सुनिश्चित करें कि आपकी 'docs' टेबल में ये 6 कॉलम्स मौजूद हैं
        const sql = `INSERT INTO docs (
            examCity, 
            photo, 
            sign, 
            tenth, 
            ca_cma, 
            id_proof
        ) VALUES (?, ?, ?, ?, ?, ?)`;

        // 5. सभी फ़ाइलों का सर्वर पाथ (Path) वैल्यूज एरे में डालें
        const values = [
            examCity,
            files.photo[0].path,                            // photo का लोकल सर्वर पाथ
            files.sign[0].path,                             // sign का लोकल सर्वर पाथ
            files.tenth[0].path,                            // 10th PDF का पाथ
            files.ca_cma[0].path,                           // CA/CMA PDF का पाथ
            files.id_proof ? files.id_proof[0].path : null  // वैकल्पिक (Optional) ID Proof पाथ
        ];

        // 6. डेटाबेस में क्वेरी एक्जीक्यूट करें
        const [result] = await db.execute(sql, values);

        // 7. सफलता का रिस्पॉन्स भेजें (ताकि React ऐप अगले पेज पर जा सके)
        return res.status(201).json({
            success: true,
            message: "Documents and Exam City saved successfully!",
            insertedId: result.insertId
        });

    } catch (error) {
        console.error("SQL ERROR:", error.message);
        return res.status(500).json({
            success: false,
            message: "Database Error: " + error.message
        });
    }
};