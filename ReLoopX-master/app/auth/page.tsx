"use client";
import { useState } from "react";
import api from "@/lib/axios"; 
import { useRouter } from "next/navigation";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", username: "", password: "", role: "user" });
  const router = useRouter();

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        // Backend /login endpoint
        const res = await api.post("/login", { username: form.username, password: form.password });
        localStorage.setItem("userRole", res.data.role); // Role store karna
        router.push(res.data.role === "recycler" ? "/recycler-dashboard" : "/user-dashboard");
      } else {
        // Backend /register endpoint with Geolocation
        navigator.geolocation.getCurrentPosition(async (pos) => {
          const payload = { ...form, lat: pos.coords.latitude, lng: pos.coords.longitude };
          await api.post("/register", payload);
          alert("Registration Successful! Now Login.");
          setIsLogin(true);
          setLoading(false);
        }, (err) => {
          alert("Location required for ReLoopX registration.");
          setLoading(false);
        });
      }
    } catch (err: any) {
      alert(err.response?.data?.message || "Connection Error");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6">
      <form onSubmit={handleSubmit} className="bg-zinc-900 border border-zinc-800 p-8 rounded-[2.5rem] w-full max-w-md shadow-2xl">
        <h1 className="text-4xl font-black text-center text-green-400 mb-8 italic">ReLoopX</h1>
        <div className="space-y-4">
          {!isLogin && <input required placeholder="Full Name" className="w-full bg-black border border-zinc-800 p-4 rounded-2xl text-white outline-none focus:ring-2 focus:ring-green-500" onChange={(e) => setForm({...form, name: e.target.value})} />}
          <input required placeholder="Username" className="w-full bg-black border border-zinc-800 p-4 rounded-2xl text-white outline-none focus:ring-2 focus:ring-green-500" onChange={(e) => setForm({...form, username: e.target.value})} />
          <input required type="password" placeholder="Password" className="w-full bg-black border border-zinc-800 p-4 rounded-2xl text-white outline-none focus:ring-2 focus:ring-green-500" onChange={(e) => setForm({...form, password: e.target.value})} />
          {!isLogin && (
            <select className="w-full bg-black border border-zinc-800 p-4 rounded-2xl text-white outline-none cursor-pointer" onChange={(e) => setForm({...form, role: e.target.value})}>
              <option value="user">Generator (User)</option>
              <option value="recycler">Recycler (Business)</option>
            </select>
          )}
          <button type="submit" disabled={loading} className="w-full bg-green-600 text-white py-4 rounded-2xl font-bold hover:bg-green-700 transition shadow-lg shadow-green-900/20">
            {loading ? "Capturing Location..." : (isLogin ? "Login" : "Join Platform")}
          </button>
          <p className="text-center text-zinc-500 text-sm mt-4 cursor-pointer hover:text-green-400" onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? "Don't have an account? Register" : "Already a member? Login"}
          </p>
        </div>
      </form>
    </div>
  );
}