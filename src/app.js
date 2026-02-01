const express = require("express");
const routes = require("./Routes/app.routes");
const cookieparser = require("cookie-parser");
const cors = require("cors"); // 1. CORS import karein

let app = express();

// 2. CORS configuration (Zaroori!)
app.use(cors({
  origin: "http://localhost:3001", // Aapke Next.js ka port
  credentials: true // Cookies allow karne ke liye
}));

app.use(express.json());
app.use(cookieparser());

// Aapka prefix "/Auth" hai
app.use("/Auth", routes); 

module.exports = app;