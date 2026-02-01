"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const [user, setUser] = useState<{ username: string; role: string } | null>(null);
  const [open, setOpen] = useState(false);
  const router = useRouter();

  // Component mount hone par check karein ki user login hai ya nahi
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser)); // LocalStorage se user data lena
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user"); // Session clear karna
    setUser(null);
    router.push("/auth"); // Login page par bhejna
  };

  return (
    <nav className="bg-black/80 backdrop-blur shadow-md sticky top-0 z-50 border-b border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
        
        {/* Logo */}
        <Link href="/" className="text-2xl font-black text-green-400 tracking-tighter">
          ReLoop<span className="text-white">X</span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex gap-6 items-center">
          {user ? (
            <>
              <span className="text-zinc-400 text-sm font-bold uppercase tracking-widest">
                Hi, {user.username} 👋
              </span>

              {/* Role Based Navigation */}
              {user.role === "recycler" ? (
                <Link href="/recycler-dashboard" className="text-white hover:text-green-400 font-bold transition">
                  Discovery Map
                </Link>
              ) : (
                <Link href="/user-dashboard" className="text-white hover:text-green-400 font-bold transition">
                  My Listings
                </Link>
              )}

              <button
                onClick={handleLogout}
                className="bg-zinc-800 text-white px-5 py-2 rounded-full font-bold hover:bg-red-600 transition text-sm"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              href="/auth"
              className="bg-green-600 text-white px-6 py-2 rounded-full font-bold hover:bg-green-500 transition shadow-lg shadow-green-900/20"
            >
              Get Started
            </Link>
          )}
        </div>

        {/* Mobile Toggle */}
        <button className="md:hidden text-2xl text-white" onClick={() => setOpen(!open)}>
          ☰
        </button>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className="md:hidden bg-zinc-900 border-t border-zinc-800 p-6 space-y-4 animate-fadeIn">
          {user ? (
            <>
              <p className="text-center text-zinc-500 font-bold uppercase text-xs">Logged as {user.role}</p>
              
              <Link 
                href={user.role === "recycler" ? "/recycler-dashboard" : "/user-dashboard"}
                className="block text-center text-white font-bold text-lg"
                onClick={() => setOpen(false)}
              >
                Go to Dashboard
              </Link>

              <button
                onClick={() => { handleLogout(); setOpen(false); }}
                className="w-full bg-red-600 text-white py-3 rounded-2xl font-bold"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              href="/auth"
              className="block bg-green-600 text-white py-4 rounded-2xl font-bold text-center"
              onClick={() => setOpen(false)}
            >
              Get Started
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}