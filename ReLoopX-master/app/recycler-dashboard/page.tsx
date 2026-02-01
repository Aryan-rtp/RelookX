"use client";
import { useEffect, useState } from "react";
import api from "@/lib/axios";

export default function RecyclerDashboard() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWaste = async () => {
    try {
      // Backend /available-waste (15km discovery)
      const res = await api.get("/available-waste");
      setListings(res.data.data);
      setLoading(false);
    } catch (err) { console.error(err); setLoading(false); }
  };

  useEffect(() => { fetchWaste(); }, []);

  const handleAccept = async (id: string) => {
    try {
      // Backend /accept-waste/:id PATCH request
      await api.patch(`/accept-waste/${id}`);
      alert("Collection Accepted!");
      fetchWaste(); // List refresh karna
    } catch (err) { alert("Could not accept listing"); }
  };

  return (
    <div className="min-h-screen bg-black text-white p-10 font-sans">
      <h1 className="text-4xl font-black mb-10 text-green-400">RECYCLER <span className="text-white underline">PORTAL</span></h1>
      {loading ? <p className="text-zinc-600 animate-pulse font-bold">SCANNING RADIUS...</p> : (
        <div className="grid gap-6">
          {listings.map((item: any) => (
            <div key={item.id} className="bg-zinc-900 border border-zinc-800 p-6 rounded-[2.5rem] flex justify-between items-center hover:border-green-500/50 transition-all">
              <div>
                <h3 className="text-xl font-bold uppercase tracking-tighter text-white">{item.wasteType} - {item.quantity}KG</h3>
                <p className="text-zinc-500 text-sm font-bold uppercase tracking-widest mt-1">Distance: {item.distance}</p>
                <p className="text-zinc-600 text-xs italic mt-2">Pathway: {item.pathway}</p>
              </div>
              <button onClick={() => handleAccept(item.id)} className="bg-white text-black px-8 py-3 rounded-full font-black hover:bg-green-500 hover:text-white transition-all shadow-lg">
                COLLECT
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}