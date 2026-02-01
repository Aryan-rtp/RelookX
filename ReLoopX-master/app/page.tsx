"use client";
import { useEffect, useState } from 'react';
import api from '@/lib/axios';
import Hero from "@/components/Hero";
import UploadWasteSection from "@/components/UploadWasteSection";
import NGODashboardSection from "@/components/NGODashboardSection";

export default function Home() {
  const [stats, setStats] = useState({ totalKg: 0, count: 0 });

  useEffect(() => {
    // Backend se live impact data fetch karna
    api.get('/impact-metrics')
      .then(res => setStats({
        totalKg: res.data.data.totalLandfillDiversionKg,
        count: res.data.data.totalListingsRecovered
      }))
      .catch(err => console.error("Stats fetch error"));
  }, []);

  return (
    <div className="bg-black min-h-screen text-white">
      <Hero />
      
      {/* Impact Section */}
      <section className="py-20 bg-zinc-950 border-y border-zinc-800">
        <div className="max-w-5xl mx-auto px-6 grid md:grid-cols-2 gap-8">
          <div className="bg-zinc-900 p-10 rounded-[2.5rem] border border-zinc-800 text-center">
            <p className="text-green-400 font-bold uppercase text-xs tracking-widest mb-2">Total Diversion</p>
            <h2 className="text-6xl font-black">{stats.totalKg} <span className="text-2xl text-zinc-500">KG</span></h2>
            <p className="text-zinc-500 mt-2 italic text-sm text-balance">Diverted from Delhi Landfills</p>
          </div>
          <div className="bg-zinc-900 p-10 rounded-[2.5rem] border border-zinc-800 text-center">
            <p className="text-blue-400 font-bold uppercase text-xs tracking-widest mb-2">Resource Recovery</p>
            <h2 className="text-6xl font-black">{stats.count}</h2>
            <p className="text-zinc-500 mt-2 italic text-sm text-balance">Successful Recycling Cycles</p>
          </div>
        </div>
      </section>

      <UploadWasteSection />
      <NGODashboardSection />
    </div>
  );
}