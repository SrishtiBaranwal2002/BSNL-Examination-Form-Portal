
import { sequelize } from '../../db.js'; // Your DB connection file

const User = sequelize.define('candidate_details', {
    firstName: {
    
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    middleName: {
      
        allowNull: true
    },
    lastName: {
       
        allowNull: true
    },
    mobile: {
       
        allowNull: false,
        unique: true,
        validate: {
            isNumeric: true,
            len: [10, 15]
        }
    },
    email: {
        
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true
        }
    },
    citizen: {
      
        allowNull: false
    },
    dob: {
       
        allowNull: false
    },
    post: {
       
        allowNull: false
    },
    declaration: {
       
        defaultValue: false
    }
}, {
    timestamps: true // Adds createdAt and updatedAt automatically
});

export default User;