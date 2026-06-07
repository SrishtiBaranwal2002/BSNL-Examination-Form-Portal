import db from "../../db.js"; 

export const docs = async (req, res) => {
    try {
        const { examCity } = req.body; 
        const files = req.files;

        // 1. फ़ाइलें सर्वर तक पहुँची या नहीं, इसका कड़ा वैलिडेशन
        if (!files || !files.photo || !files.sign || !files.tenth || !files.ca_cma) {
            return res.status(400).json({
                success: false,
                message: "Missing mandatory files. Please upload them again."
            });
        }

        // 2. SQL Query - आपकी phpMyAdmin स्कीमा के हुबहू समान
        const sql = `INSERT INTO docs (
            examCity, 
            photo, 
            sign, 
            tenth, 
            ca_cma, 
            id_proof
        ) VALUES (?, ?, ?, ?, ?, ?)`;

        // बैकस्लैश (\) को फॉरवर्ड स्लैश (/) में बदलना (Windows path फ़िक्स)
        const values = [
            examCity || "",
            files.photo[0].path.replace(/\\/g, '/'),
            files.sign[0].path.replace(/\\/g, '/'),
            files.tenth[0].path.replace(/\\/g, '/'),
            files.ca_cma[0].path.replace(/\\/g, '/'),
            (files.id_proof && files.id_proof[0]) ? files.id_proof[0].path.replace(/\\/g, '/') : null
        ];

        // 3. डेटाबेस में क्वेरी चलाना (सुरक्षित बैकअप के साथ)
        let result;
        try {
            // अगर db.execute प्रॉमिस बेस्ड है
            [result] = await db.execute(sql, values);
        } catch (dbError) {
            // बैकअप: अगर साधारणmysql कनेक्शन है तो प्रॉमिस में बदल कर चलाएगा
            console.log("Standard execute failed, trying promise wrapper...");
            const databasePromise = db.promise ? db.promise() : db;
            [result] = await databasePromise.execute(sql, values);
        }

        return res.status(201).json({
            success: true,
            message: "Documents saved successfully!",
            insertedId: result.insertId
        });

    } catch (error) {
        // 🚨 यह आपके VS Code / Nodemon टर्मिनल में असली बीमारी प्रिंट करेगा
        console.error("🔥 ACTUAL SERVER CRASH REASON:", error); 
        
        return res.status(500).json({
            success: false,
            message: "Server Error: " + error.message
        });
    }
};