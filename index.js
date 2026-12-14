import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import cors from "cors";
import path from "path";
import multer from "multer";
import Cloth from "./model/cloth.js";
import imagekit from "./config/imagekit.js";

// const express = require('express')
// const dotenv = require('dotenv')
// const mongoose = require('mongoose')
// const cors = require('cors')
// const multer = require('multer')

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);
// const uploadDir = path.join(__dirname, 'public', 'uploads', 'cloth');
dotenv.config();
const app = express();
app.use(express.json());
app.use(
  cors({
    origin: ["http://localhost:3000", "https://pride-garment.vercel.app", "https://pride001.vercel.app", "https://pride001-1.onrender.com"],
  }),
);
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
app.use("/upload", express.static(path.join(process.cwd(), "public", "upload")));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
      return;
    }
    cb(new Error("Only image files are allowed."));
  },
});

app.post("/upload", upload.single("cloth"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "An image file is required." });
    }

    const clothInfo = req.body;
    const uploadedImage = await imagekit.upload({
      file: req.file.buffer,
      fileName: req.file.originalname,
      folder: "/garments",
    });
    console.log("saved: ", uploadedImage.url) 

    const cloth = {
      style: clothInfo.style,
      amount: clothInfo.amount,
      description: clothInfo.description,
      clothImg: req.file.originalname,
      clothImgURL: uploadedImage.url,
    };

    await new Cloth(cloth).save();
    return res.status(201).json({ message: "Successfully uploaded" });
  } catch (error) {
    console.error("Upload failed:", error);
    return res.status(500).json({ message: "Image upload failed." });
  }
});

app.get("/", (req, res) => {
  res.json("Hello world");
});

app.get('/clothings', async (req, res) => {
  try {
    const fetchingCloths = await Cloth.find();
    res.json(fetchingCloths);
  } catch (error) {
    console.error("Failed to fetch clothes:", error);
    res.status(500).json({ message: "Could not load the clothing collection." });
  }
})

app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError || error.message === "Only image files are allowed.") {
    return res.status(400).json({ message: error.message });
  }
  console.error("Unhandled request error:", error);
  return res.status(500).json({ message: "Internal server error." });
});

const port = Number(process.env.PORT) || 5000;

const startServer = async () => {
  try {
    if (!process.env.MONGO_CONNECTION) {
      throw new Error("Missing MONGO_CONNECTION");
    }
    await mongoose.connect(process.env.MONGO_CONNECTION);
    app.listen(port, () => {
      console.log("app running on port " + port);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exitCode = 1;
  }
};

startServer();
