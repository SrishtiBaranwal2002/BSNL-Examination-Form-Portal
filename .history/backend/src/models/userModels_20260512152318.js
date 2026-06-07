import { Sequelize } from 'sequelize';

// Database config
export const sequelize = new Sequelize('bsnl_db', 'root', '', {
    host: 'localhost',
    dialect: 'mysql', // Yeh Sequelize ko batata hai mysql2 use karne ko
    logging: false, 
});

// Test connection & Sync
const connectDB = async () => {
    try {
        await sequelize.authenticate();
        console.log('✅ MySQL Database Connected via Sequelize');
        
        // Isse table apne aap create ho jayegi agar nahi bani hogi
        await sequelize.sync({ alter: true }); 
        console.log('✅ Models Synced successfully');
    } catch (error) {
        console.error('❌ Database Connection Error:', error);
    }
};

connectDB();