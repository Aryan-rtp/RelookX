const mongoose = require("mongoose")
const userSchema = new mongoose.Schema({
  name: String,
  username: { type: String, unique: true },
  password: String,
  role: {
    type: String,
    enum: ["user", "recycler"]
  },
  location: {
    lat: Number,
    lng: Number
  },
  
});

model = mongoose.model("USER",userSchema)

module.exports = model;