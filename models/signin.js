const mongoose = require("mongoose");

const userSchema = mongoose.Schema(
  {
    name: {
      type: String,
    },

    email: {
      type: String,
      required: true,
      unique: true,
    },

    officialemail: {
      type: String,
    },

    password: {
      type: String,
      required: true,
    },

    github: {
      type: String,
    },

    age: {
      type: Number,
    },

    bio: {
      type: String,
    },

    location: {
      type: String,
    },

    designation: {
      type: String,
    },

    linkedin: {
      type: String,
    },

    skills: {
      type: [String],
      default: [],
    },

    profilePic: {
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);