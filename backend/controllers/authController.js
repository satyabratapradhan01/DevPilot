import User from "../models/User.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import otpGenerator from "otp-generator";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",

  port: 465,

  secure: true,

  auth: {
    user: process.env.EMAIL,

    pass: process.env.EMAIL_PASS,
  },
});

// SIGNUP

export const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    let user = await User.findOne({
      email,
    });

    if (user) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    const hash = await bcrypt.hash(password, 10);

    user = await User.create({
      name,
      email,
      password: hash,
    });

    res.status(201).json({
      message: "Signup success",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// LOGIN

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email,
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(401).json({
        message: "Wrong password",
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
      },

      process.env.JWT_SECRET,

      {
        expiresIn: "7d",
      },
    );

    res.json({
      token,
      message: "Login success",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// SEND OTP

export const sendOTP = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({
      email,
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const otp = otpGenerator.generate(6, {
      upperCaseAlphabets: false,
      lowerCaseAlphabets: false,
      specialChars: false,
    });

    user.otp = otp;

    user.otpExpire = Date.now() + 5 * 60 * 1000;

    await user.save();

    await transporter.sendMail({
      from: process.env.EMAIL,

      to: email,

      subject: "Password Reset OTP",

      text: `Your OTP is ${otp}`,
    });

    res.json({
      message: "OTP sent successfully",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// FORGOT PASSWORD

export const forgotPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    const user = await User.findOne({
      email,
    });

    if (!user || user.otp !== otp || user.otpExpire < Date.now()) {
      return res.status(400).json({
        message: "Invalid OTP",
      });
    }

    const hash = await bcrypt.hash(newPassword, 10);

    user.password = hash;

    user.otp = undefined;

    user.otpExpire = undefined;

    await user.save();

    res.json({
      message: "Password reset success",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};
