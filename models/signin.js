const mongoose = require('mongoose');

mongoose.connect('mongodb://127.0.0.1:27017/user_details');

const userSchema = mongoose.Schema({
    name: {
        type: String,
       
    },

    email: {   // login email
        type: String,
        required: true,
        unique: true
    },
    officialemail: {   // login email
        type: String,
    },

    password: {
        type: String,
        required: true
    },

    github: {
        type: String
    },

    age: {
        type: Number
    },

    bio: {
        type: String
    },

    location: {
        type: String
    },

    designation: {
        type: String
    },

    linkedin: {
        type: String
    },

    skills: {
        type: [String],
        default: []
    },

    profilePic: {
        type: String   // image URL / filename
    }

}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);