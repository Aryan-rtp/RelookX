const express = require("express");
const jwt = require("jsonwebtoken");
const Listing = require("../model/listing.model"); // Naya model
const classifyWaste = require("../utils/classifyWaste"); // Aapka function
const roleCheck = require("../middleware/role.middleware");
const User = require("../model/app.model");
 // Jisme recyclers hain
const distance = require("../utils/distance");
const auth = require("../middleware/auth.middleware");


const router = express.Router();

/*REGISTER*/
router.post("/register", async (req, res) => {
  const { name, username, password, role, lat, lng } = req.body;

  if (!["user", "recycler"].includes(role)) {
    return res.status(400).json({ message: "Invalid role" });
  }

  if (role === "recycler" && (lat == null || lng == null)) {
    return res.status(400).json({ message: "Location required" });
  }

  const exist = await User.findOne({ username });
  if (exist) {
    return res.status(409).json({ message: "User already exists" });
  }

  const user = await User.create({
    name,
    username,
    password,
    role,
    location: role === "recycler" ? { lat, lng } : undefined
  });

  const token = jwt.sign({ id: user._id }, process.env.JSON_TOKEN);
  res.cookie("token", token, { httpOnly: true });

  res.json({ message: "Registered", role: user.role });
});

 //LOGIN 
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  const user = await User.findOne({ username });
  if (!user || password !== user.password) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const token = jwt.sign({ id: user._id }, process.env.JSON_TOKEN);
  res.cookie("token", token, { httpOnly: true });

  res.json({ message: "Login success", role: user.role });
});

/* USER DASHBOARD */
router.get("/user", auth, (req, res) => {
  res.json({
    message: `Welcome ${req.user.username}`,
    role: req.user.role
  });
});




// POST: /api/list-waste
router.post("/list-waste", auth, roleCheck("user"), async (req, res) => {
  try {
    const { wasteType, quantity, lat, lng } = req.body;

    // 1. Pathway decide karna (Aapka logic use ho raha hai)
    const suggestedPathway = classifyWaste(wasteType);

    // 2. Database mein store karna
    const listing = await Listing.create({
      generator: req.user._id, // Auth middleware se user ID mil rahi hai
      wasteType,
      quantity,
      pathway: suggestedPathway,
      location: { lat, lng }
    });

    res.status(201).json({
      message: "Waste listed successfully!",
      pathway: suggestedPathway,
      data: listing
    });

  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.get("/discovery", auth, async (req, res) => {
  const { lat, lng } = req.user.location; // User/Recycler ki apni location
  const userRole = req.user.role; // Login wale ka role

  if (userRole === "user") {
    // 1. User login hai -> Use nearby RECYCLERS dikhao
    const recyclers = await User.find({ role: "recycler" });
    const matches = recyclers.filter(r => distance(lat, lng, r.location.lat, r.location.lng) <= 15);
    return res.json({ title: "Nearby Recyclers", data: matches });

  } else if (userRole === "recycler") {
    // 2. Recycler login hai -> Use nearby WASTE LISTINGS dikhao
    const Listing = require("../model/listing.model");
    const allListings = await Listing.find({ status: "pending" });
    const matches = allListings.filter(l => distance(lat, lng, l.location.lat, l.location.lng) <= 15);
    return res.json({ title: "Available Waste Near You", data: matches });
  }
});
// GET: /api/match/:listingId
router.get("/match/:listingId", auth, async (req, res) => {
  try {
    // 1. Pehle us specific listing ko dhundo jo user ne upload ki hai
    const Listing = require("../model/listing.model");
    const listing = await Listing.findById(req.params.listingId);

    if (!listing) return res.status(404).json({ message: "Listing not found" });

    // 2. Saare Recyclers ko fetch karo
    // Filter: Role 'recycler' ho aur wo ye wasteType accept karta ho
    const potentialRecyclers = await User.find({ 
      role: "recycler"
    });

    // 3. Distance calculation (Aapka distance.js use karke)
    const matches = potentialRecyclers.filter(recycler => {
      // Check distance (Delhi ke liye 10-15km standard hai)
      const d = distance(
        listing.location.lat, 
        listing.location.lng, 
        recycler.location.lat, 
        recycler.location.lng
      );
      
      return d <= 15; // Sirf 15km ke andar waale recyclers
    }).map(r => ({
      name: r.name,
      distance: distance(listing.location.lat, listing.location.lng, r.location.lat, r.location.lng).toFixed(2) + " km",
      lat: r.location.lat,
      lng: r.location.lng
    }));

    res.json({
      wasteType: listing.wasteType,
      pathway: listing.pathway,
      nearbyRecyclers: matches
    });

  } catch (error) {
    res.status(500).json({ message: "Matching failed", error: error.message });
  }
});



// GET: /api/available-waste
// Sirf Recyclers ke liye taaki wo apne area ka kachra dekh sakein
router.get("/available-waste", auth, roleCheck("recycler"), async (req, res) => {
  try {
    // 1. Recycler ki apni location (Jo login ke waqt store hui thi)
    const { lat, lng } = req.user.location;

    // 2. Woh listings uthao jo abhi tak kisi ne collect nahi ki (status: pending)
    const allPendingListings = await Listing.find({ status: "pending" }).populate("generator", "name");

    // 3. Distance check logic (Aapka distance.js use karke)
    const nearbyWaste = allPendingListings.filter(listing => {
      const d = distance(lat, lng, listing.location.lat, listing.location.lng);
      return d <= 15; // 15km ka radius
    }).map(listing => ({
      id: listing._id,
      wasteType: listing.wasteType,
      quantity: listing.quantity,
      pathway: listing.pathway,
      postedBy: listing.generator.name,
      distance: distance(lat, lng, listing.location.lat, listing.location.lng).toFixed(2) + " km",
      location: listing.location
    }));

    res.json({
      message: "Nearby waste listings found",
      count: nearbyWaste.length,
      data: nearbyWaste
    });

  } catch (error) {
    res.status(500).json({ message: "Error fetching waste", error: error.message });
  }
});


// PATCH: /api/accept-waste/:id
router.patch("/accept-waste/:id", auth, roleCheck("recycler"), async (req, res) => {
  try {
    const Listing = require("../model/listing.model"); // Listing model import karein
    
    // 1. Listing ko ID se find karein
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({ message: "Listing not found" });
    }

    // 2. Check karein ki kachra pehle se kisi ne utha toh nahi liya
    if (listing.status !== "pending") {
      return res.status(400).json({ message: "This waste is already accepted or processed" });
    }

    // 3. Status update karein aur Recycler ki details save karein
    listing.status = "accepted";
    listing.collectedBy = req.user._id; // Auth middleware se recycler ki ID mil jayegi
    
    await listing.save();

    res.json({ 
      message: "Waste accepted for collection!", 
      status: listing.status,
      collector: req.user.name 
    });

  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// PATCH: /api/complete-waste/:id
router.patch("/complete-waste/:id", auth, roleCheck("recycler"), async (req, res) => {
  try {
    const Listing = require("../model/listing.model");
    const listing = await Listing.findById(req.params.id);

    if (!listing) return res.status(404).json({ message: "Listing not found" });

    // Check: Sirf wahi recycler complete kar sakta hai jisne accept kiya tha
    if (listing.collectedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to complete this collection" });
    }

    listing.status = "completed";
    await listing.save();

    res.json({ 
      message: "Waste processing completed! Impact metrics updated.", 
      status: listing.status 
    });
  } catch (error) {
    res.status(500).json({ message: "Error updating status", error: error.message });
  }
});

// GET: /api/impact-metrics
// GET: /api/impact-metrics
router.get("/impact-metrics", async (req, res) => {
  try {
    const Listing = require("../model/listing.model");

    // 1. Sirf 'completed' listings ka data nikaalna
    const completedListings = await Listing.find({ status: "completed" });

    // 2. Total Waste Diverted (Sum of quantity)
    const totalWeightDiverted = completedListings.reduce((sum, item) => sum + item.quantity, 0);

    // 3. Category wise breakdown (Optional but good for Dashboard)
    const breakdown = {
      organic: completedListings.filter(l => l.wasteType === "organic").length,
      plastic: completedListings.filter(l => l.wasteType === "plastic").length,
      eWaste: completedListings.filter(l => l.wasteType === "e-waste").length
    };

    res.json({
      success: true,
      data: {
        totalLandfillDiversionKg: totalWeightDiverted, // Problem Statement Requirement
        totalListingsRecovered: completedListings.length,
        categoryBreakdown: breakdown
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching impact data" });
  }
});
/* LOGOUT */
router.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out" });
});

module.exports = router;
