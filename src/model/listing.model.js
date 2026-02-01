const mongoose = require("mongoose");

const listingSchema = new mongoose.Schema({
    collectedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "USER" // Recycler ki ID store hogi yahan
  },
  generator: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "USER", // Jisne kachra list kiya
    required: true 
  },
  wasteType: { 
    type: String, 
    required: true // e.g., "organic", "plastic"
  },
  quantity: { 
    type: Number, 
    required: true 
  },
  pathway: { 
    type: String // Ye classifyWaste function se aayega
  },
  location: {
    lat: Number,
    lng: Number
  },
  status: { 
    type: String, 
    enum: ["pending", "accepted", "completed"], 
    default: "pending" 
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Listing", listingSchema);