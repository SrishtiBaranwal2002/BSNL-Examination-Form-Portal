import db from "../../db.js"; 

export const docs = async (req, res) => {
    try {
        const { examCity } = req.body; 
        const files = req.files;

        // 1. फ़ाइलें सर्वर तक पहुँची या नहीं, इसका वैलिडेशन
        if (!files || !files.photo || !files.sign || !files.tenth || !files.ca_cma) {
            return res.status(400).json({
                success: false,
                message: "Missing mandatory files. Please upload them again."
            });
        }

        // 2. डायनेमिकली बेस URL बनाना (जैसे: http://localhost:8000/)
        const baseUrl = `${req.protocol}://${req.get('host')}/`;

        // 3. पाथ को सही करना और आगे Base URL जोड़कर पूरा लिंक बनाना
        const photoUrl = baseUrl + files.photo[0].path.replace(/\\/g, '/');
        const signUrl = baseUrl + files.sign[0].path.replace(/\\/g, '/');
        const tenthUrl = baseUrl + files.tenth[0].path.replace(/\\/g, '/');
        const caCmaUrl = baseUrl + files.ca_cma[0].path.replace(/\\/g, '/');
        
        // वैकल्पिक (Optional) id_proof के लिए चेक
        const idProofUrl = (files.id_proof && files.id_proof[0]) 
            ? baseUrl + files.id_proof[0].path.replace(/\\/g, '/') 
            : null;

        // 4. SQL Query
        const sql = `INSERT INTO docs (
            examCity, 
            photo, 
            sign, 
            tenth, 
            ca_cma, 
            id_proof
        ) VALUES (?, ?, ?, ?, ?, ?)`;

        const values = [
            examCity || "",
            photoUrl,   // अब डेटाबेस में पूरा URL जाएगा
            signUrl,    // अब डेटाबेस में पूरा URL जाएगा
            tenthUrl,   // अब डेटाबेस में पूरा URL जाएगा
            caCmaUrl,   // अब डेटाबेस में पूरा URL जाएगा
            idProofUrl
        ];

        // 5. डेटाबेस में क्वेरी चलाना
        let result;
        try {
            [result] = await db.execute(sql, values);
        } catch (dbError) {
            console.log("Standard execute failed, trying promise wrapper...");
            const databasePromise = db.promise ? db.promise() : db;
            [result] = await databasePromise.execute(sql, values);
        }

        return res.status(201).json({
            success: true,
            message: "Documents and full URLs saved successfully!",
            insertedId: result.insertId
        });

    } catch (error) {
        console.error("🔥 ACTUAL SERVER CRASH REASON:", error); 
        return res.status(500).json({
            success: false,
            message: "Server Error: " + error.message
        });
    }
};