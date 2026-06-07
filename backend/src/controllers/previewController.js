import db from "../../db.js";

export const getFullPreview = async (req, res) => {
    try {
        const { registrationno } = req.params;

        // Har table se data fetch karne ke liye queries
        const [personal] = await db.execute("SELECT * FROM personal_info WHERE registrationno = ?", [registrationno]);
        const [otherDetails] = await db.execute("SELECT * FROM addresses WHERE registrationno = ?", [registrationno]);
        const [Qualification] = await db.execute("SELECT * FROM languages WHERE registrationno = ?", [registrationno]);
        const [docs] = await db.execute("SELECT * FROM docs WHERE registrationno = ?", [registrationno]);

        // Agar user ka record hi nahi mila
        if (personal.length === 0) {
            return res.status(404).json({ success: false, message: "No data found for this registration number" });
        }

        // Saara data ek object mein combine karke frontend ko bhej dein
        res.status(200).json({
            success: true,
            data: {
                personal: personal[0],
                address: address[0] || null,
                languages: languages[0]?.languages || [],
                docs: docs[0] || null
            }
        });
    } catch (error) {
        console.error("Preview Fetch Error:", error);
        res.status(500).json({ success: false, message: "Server Error: " + error.message });
    }
};