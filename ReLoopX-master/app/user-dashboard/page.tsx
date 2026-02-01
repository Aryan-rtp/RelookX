"use client";
import { useState } from "react";
import api from "@/lib/axios";

export default function UserDashboard() {
  const [weight, setWeight] = useState("");
  const [type, setType] = useState("Plastic");
  const [loading, setLoading] = useState(false);

  const handleList = () => {
    if (!weight) return alert("Weight?");
    setLoading(true);

    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        await api.post("/list-waste", {
          username: user.username,
          wasteType: type,
          quantity: Number(weight),
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        });
        alert("Listed on MongoDB!");
        setWeight("");
      } catch (err) { alert("Server error"); }
      setLoading(false);
    }, () => setLoading(false));
  };

  return (
    <div className="min-h-screen bg-black text-white p-10">
      <div className="max-w-xl mx-auto bg-zinc-900 border border-zinc-800 p-8 rounded-[2rem]">
        <h2 className="text-2xl font-bold text-green-400 mb-6">List Waste</h2>
        <select className="w-full bg-black border border-zinc-800 p-4 rounded-2xl mb-4" onChange={(e) => setType(e.target.value)}>
          <option>Plastic</option><option>Metal</option><option>Paper</option>
        </select>
        <input type="number" placeholder="Weight (KG)" className="w-full bg-black border border-zinc-800 p-4 rounded-2xl mb-6" value={weight} onChange={(e)=>setWeight(e.target.value)} />
        <button onClick={handleList} disabled={loading} className="w-full bg-green-600 py-4 rounded-2xl font-bold">
          {loading ? "Tagging Location..." : "Submit Listing"}
        </button>
      </div>
    </div>
  );
}