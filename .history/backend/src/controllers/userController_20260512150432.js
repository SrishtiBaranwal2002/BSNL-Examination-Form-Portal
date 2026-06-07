import User from "../models/userModels.js"; // Aapka Sequelize model

export const registerUser = async (req, res) => {
  try {
    // Frontend se data extract karein
    const { firstName, middleName, lastName, mobile, email, citizen, dob, post, declaration } = req.body;

    // Sequelize ka use karke database mein save karein
    const newUser = await User.create({
      firstName,
      middleName,
      lastName,
      mobile,
      email,
      citizen,
      dob,
      post,
      declaration
    });

    res.status(201).json({ 
      success: true, 
      message: "✅ User registered successfully!", 
      data: newUser 
    });

  } catch (error) {
    console.error("❌ DB Error:", error);
    
    // Email ya Mobile already exists hone par error handle karein
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ error: "Email or Mobile already registered!" });
    }
    
    res.status(500).json({ error: "Registration failed. Please try again." });
  }
};