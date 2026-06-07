import db from "../../db.js";

export const registerUser = (req, res) => {
  const { firstName, middleName, lastName, mobile, email, citizen, dob, post } = req.body;

  const sql = `
    INSERT INTO candidate_details 
    (firstName, middleName, lastName, mobile, email, citizen, dob, post) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(sql, [firstName, middleName, lastName, mobile, email, citizen, dob, post],
    (err, result) => {
      if (err) {
        console.error("❌ DB Error:", err);
        return res.status(500).json({ error: "Database insert failed" });
      }
      res.json({ message: "✅ User registered successfully!", id: result.insertId });
    }
  )};
export const getUsers = (req, res) => {
  const sql = "SELECT * FROM users";

  db.query(sql, (err, result) => {
    if (err) {
      console.error("❌ DB Error:", err);
      return res.status(500).json({ error: "Database fetch failed" });
    }

    // ✅ Add fullName before sending response
    const usersWithFullName = result.map(user => ({
      ...user,
      fullname: `${user.firstName} ${user.middleName || ""} ${user.lastName || ""}`.trim()
    }));

    res.json(usersWithFullName);
  });
};


