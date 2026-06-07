import db from "../../db.js"; // सुनिश्चित करें कि यह कनेक्शन पूल (Promise-based) है

export const docs = async (req, res) => {
    try {
        const { examCity } = req.body; 
        const files = req.files;

        // 1. सुरक्षा कवच: चेक करें कि क्या सचमुच फाइलें सर्वर तक पहुँची हैं
        if (!files) {
            return res.status(400).json({
                success: false,
                message: "No files received on server. Please check your form."
            });
        }

        // 2. अनिवार्य फाइलों की जांच (क्रैश होने से बचाने के लिए)
        if (!files.photo || !files.sign || !files.tenth || !files.ca_cma) {
            return res.status(400).json({
                success: false,
                message: "Missing mandatory documents. Ensure Photo, Sign, 10th, and CA/CMA are uploaded."
            });
        }

        // 3. SQL Query - आपकी phpMyAdmin स्कीमा के हुबहू समान
        const sql = `INSERT INTO docs (
            examCity, 
            photo, 
            sign, 
            tenth, 
            ca_cma, 
            id_proof
        ) VALUES (?, ?, ?, ?, ?, ?)`;

        // 4. सुरक्षित तरीके से पाथ निकालें (ताकि undefined [0] की एरर कभी न आए)
        const values = [
            examCity || "",
            files.photo[0].path,
            files.sign[0].path,
            files.tenth[0].path,
            files.ca_cma[0].path,
            (files.id_proof && files.id_proof[0]) ? files.id_proof[0].path : null // id_proof NULL हो सकता है
        ];

        // 5. डेटाबेस में सुरक्षित क्वेरी रन करें
        const [result] = await db.execute(sql, values);

        // 6. सफलता का संदेश
        return res.status(201).json({
            success: true,
            message: "Documents and Exam City saved successfully in database!",
            insertedId: result.insertId
        });

    } catch (error) {
        // 🚨 यह लाइन आपके VS Code टर्मिनल में असली बीमारी का नाम प्रिंट करेगी (जैसे: Access Denied, Connection Refused आदि)
        console.error("🔥 DATABASE/SERVER CRASH ERROR:", error); 
        
        return res.status(500).json({
            success: false,
            message: "Internal Server Error: " + error.message
        });
    }
};