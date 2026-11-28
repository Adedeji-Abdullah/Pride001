import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import cors from "cors";
import path from "path";
import multer from "multer";
import fs from 'fs'
import Cloth from "./model/cloth.js";
import { imagekit } from './config/imagekit.js';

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

// Ensure upload directory exists
const uploadDir = "./public/upload"
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage
});

app.post("/upload", upload.single("cloth"), async (req, res) => {
  const clothInfo = req.body;
  const clothImg = req.file;
  console.log(req.file);
  const image = fs.readFileSync(req.file.path);
  const uploadedImage = await imagekit.upload({
    file: image,
    fileName: req.file.originalname,
    folder: "/garments"
  })

  const cloth = {
    style: clothInfo.style,
    amount: clothInfo.amount,
    description: clothInfo.description
  };

  try {
    if (req.file) {
      cloth.clothImg = clothImg.filename;
      // cloth.clothImgURL = `/upload/${req.file.filename}`;
      cloth.clothImgURL = uploadedImage.url;
    }
    console.log(cloth);
    console.log("clothImg " + clothImg);
    const uploadingCloth = await new Cloth(cloth)
    const result = uploadingCloth.save()
    console.log(result)
    res.json({ message: "Successfully uploaded" });
  } catch (error) {
    res.json({ message: "Successfully failed " + error });
  }
});

app.get("/", (req, res) => {
  res.json("Hello world");
});

app.get('/clothings', async (req, res) => {
  const fetchingCloths = await Cloth.find()
  // const result = fetchingCloths.json()
  res.json(fetchingCloths)
  console.log(fetchingCloths)
})


const port = process.env.PORT;
app.listen(port, async () => {
  try {
    await mongoose.connect(process.env.MONGO_CONNECTION);
    console.log("app running on port " + port);
  } catch (error) {
    console.log(error);
  }
});
