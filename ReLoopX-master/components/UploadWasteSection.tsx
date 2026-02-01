"use client";
import { useState } from "react";
import api from "@/lib/axios"; // Isme withCredentials: true hona chahiye

export default function UploadWasteSection() {
  const [file, setFile] = useState<File | null>(null);
  const [weight, setWeight] = useState("");
  const [detected, setDetected] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleProcess = async () => {
    if (!file || !weight) return alert("Photo aur Weight dono zaroori hain!");
    setLoading(true);

    try {
      // 1. AI Classification Call
      const formData = new FormData();
      formData.append("file", file);

      const classifyRes = await fetch("/api/classify", { method: "POST", body: formData });
      const { type } = await classifyRes.json();
      setDetected(type);

      // 2. Geolocation + Backend Save
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            // Backend endpoint: /Auth/list-waste
            // Token automatically cookies se chala jayega agar axios configured hai
            const response = await api.post("/list-waste", {
              wasteType: type,
              quantity: Number(weight),
              lat: pos.coords.latitude, //
              lng: pos.coords.longitude  //
            });

            alert(`Success! Pathway: ${response.data.pathway}`); //
            setWeight("");
            setFile(null);
          } catch (err: any) {
            // Agar token expire ho gaya ya role 'user' nahi hai
            alert("Database Error: " + (err.response?.data?.message || "Unauthorized"));
          } finally {
            setLoading(false);
          }
        },
        (geoErr) => {
          alert("Location required to list waste!");
          setLoading(false);
        }
      );
    } catch (err) {
      setLoading(false);
      alert("AI Classification failed.");
    }
  };

  return (
    <div className="bg-zinc-900 p-8 rounded-[2rem] border border-zinc-800 text-left max-w-2xl mx-auto shadow-2xl">
      <h2 className="text-2xl font-black text-green-400 mb-6 italic italic">NEW LISTING</h2>
      
      <div className="space-y-4">
        <label className="block text-zinc-500 text-xs font-bold uppercase tracking-widest">Step 1: Upload Photo</label>
        <input 
          type="file" 
          className="w-full bg-black border border-zinc-800 p-4 rounded-2xl text-zinc-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-zinc-800 file:text-zinc-300 hover:file:bg-zinc-700" 
          onChange={(e) => setFile(e.target.files?.[0] || null)} 
        />
        
        <label className="block text-zinc-500 text-xs font-bold uppercase tracking-widest">Step 2: Weight (KG)</label>
        <input 
          type="number" 
          placeholder="e.g. 15" 
          value={weight}
          className="w-full bg-black border border-zinc-800 p-5 rounded-2xl text-white text-xl font-bold outline-none focus:ring-2 focus:ring-green-500" 
          onChange={(e) => setWeight(e.target.value)} 
        />

        <button 
          onClick={handleProcess} 
          disabled={loading} 
          className="w-full bg-green-600 py-5 rounded-3xl font-black text-xl hover:bg-green-500 transition-all active:scale-95 disabled:bg-zinc-800 disabled:text-zinc-600"
        >
          {loading ? "IDENTIFYING & SAVING..." : "IDENTIFY & LIST WASTE"}
        </button>

        {detected && (
          <div className="mt-4 p-4 bg-green-900/20 border border-green-500/30 rounded-2xl text-center animate-pulse">
            <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest">AI Detection Results</p>
            <p className="text-2xl font-black text-green-400">{detected.toUpperCase()}</p>
          </div>
        )}
      </div>
    </div>
  );
}