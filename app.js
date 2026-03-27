const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const axios = require("axios");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const usermodel = require("./models/signin");

dotenv.config();

const app = express();

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected");
  })
  .catch((err) => {
    console.log("MongoDB connection error:", err.message);
  });

const allowedOrigins = [
  "http://localhost:5173",
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.send("Backend is running");
});

app.post("/register", async (req, res) => {
  try {
    const { email_val, password_val } = req.body;

    if (!email_val || !password_val) {
      return res.status(400).json({
        result: false,
        description: "Email and password are required",
      });
    }

    const existingUser = await usermodel.findOne({ email: email_val });

    if (existingUser) {
      return res.json({
        result: false,
        description: "Email already registered",
      });
    }

    const hash = await bcrypt.hash(password_val, 10);

    await usermodel.create({
      email: email_val,
      password: hash,
    });

    const token = jwt.sign({ email: email_val }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
    });

    res.json({
      result: true,
      description: "Registered successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      result: false,
      description: "Server error",
    });
  }
});

app.post("/signin", async (req, res) => {
  try {
    const { email_check, password_check } = req.body;

    if (!email_check || !password_check) {
      return res.status(400).json({
        result: false,
        description: "Email and password are required",
      });
    }

    const checking = await usermodel.findOne({ email: email_check });

    if (!checking) {
      return res.json({
        result: false,
        description: "Email not found",
      });
    }

    const result = await bcrypt.compare(password_check, checking.password);

    if (!result) {
      return res.json({
        result: false,
        description: "Email or password is wrong",
      });
    }

    const token = jwt.sign({ email: email_check }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
    });

    res.json({
      result: true,
      description: "You are successfully logged in",
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      result: false,
      description: "Signin error",
    });
  }
});

app.post("/profile", async (req, res) => {
  try {
    let {
      email,
      officialemail,
      name,
      github,
      age,
      bio,
      location,
      designation,
      linkedin,
      skills,
      profilePic,
    } = req.body;

    if (!email) {
      return res.status(400).json({
        result: false,
        description: "Email is required",
      });
    }

    if (typeof skills === "string") {
      skills = skills
        .split(/[, ]+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
    }

    const updatedUser = await usermodel.findOneAndUpdate(
      { email },
      {
        officialemail,
        name,
        github,
        age,
        bio,
        location,
        designation,
        linkedin,
        skills,
        profilePic,
      },
      { new: true }
    );

    if (!updatedUser) {
      return res.json({
        result: false,
        description: "User not found",
      });
    }

    res.json({
      result: true,
      description: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      result: false,
      description: "Error updating profile",
    });
  }
});

app.post("/getprofile", async (req, res) => {
  try {
    const { email } = req.body;

    const user = await usermodel.findOne({ email });

    if (!user) {
      return res.json({
        result: false,
        description: "User not found",
      });
    }

    res.json({
      result: true,
      user,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      result: false,
      description: "Error fetching profile",
    });
  }
});

app.post("/dashboard", async (req, res) => {
  try {
    const { email } = req.body;

    const user = await usermodel.findOne({ email });

    if (!user) {
      return res.json({
        result: false,
        description: "User not found",
      });
    }

    let repos = [];
    let githubError = "";

    if (user.github) {
      try {
        const githubRes = await axios.get(
          `https://api.github.com/users/${user.github}/repos`
        );

        repos = githubRes.data.slice(0, 3);
      } catch (githubErr) {
        githubError = "GitHub user not found or repo fetch failed";
        console.log("GitHub fetch error:", githubErr.message);
      }
    }

    res.json({
      result: true,
      user,
      repos,
      githubError,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      result: false,
      description: "Dashboard error",
    });
  }
});

app.get("/logout", (req, res) => {
  res.cookie("token", "", {
    httpOnly: true,
    expires: new Date(0),
    secure: true,
    sameSite: "none",
  });

  res.json({
    result: true,
    description: "Logged out successfully",
  });
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`server running on port ${port}`);
});