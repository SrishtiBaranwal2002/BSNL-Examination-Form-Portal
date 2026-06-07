import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js'; // Your DB connection file

const User = sequelize.define('candidate_details', {
    firstName: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    middleName: {
        type: DataTypes.STRING,
        allowNull: true
    },
    lastName: {
        type: DataTypes.STRING,
        allowNull: true
    },
    mobile: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isNumeric: true,
            len: [10, 15]
        }
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true
        }
    },
    citizen: {
        type: DataTypes.ENUM('Yes', 'No'),
        allowNull: false
    },
    dob: {
        type: DataTypes.DATEONLY, // Stores YYYY-MM-DD
        allowNull: false
    },
    post: {
        type: DataTypes.STRING,
        allowNull: false
    },
    declaration: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }
}, {
    timestamps: true // Adds createdAt and updatedAt automatically
});

export default User;