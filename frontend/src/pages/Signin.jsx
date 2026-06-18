import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Signin() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    
    try {
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
      const res = await fetch(`${API_URL}/api/auth/signin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Signin failed");
      
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      
      navigate("/home");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-[#181818] text-white">
      <form onSubmit={handleSubmit} className="bg-[#2b2b2b] p-10 rounded-lg w-96 shadow-lg">
        <h1 className="text-2xl mb-6 text-center font-bold">Sign In</h1>
        
        {error && <div className="bg-red-500/20 border border-red-500 text-red-300 p-2 rounded mb-4 text-center">{error}</div>}
        
        <input
          type="email"
          placeholder="Email Address"
          required
          value={formData.email}
          onChange={e => setFormData({...formData, email: e.target.value})}
          className="w-full mb-4 p-3 bg-[#1f1f1f] border border-gray-700 rounded focus:outline-none focus:border-blue-500"
        />

        <input
          type="password"
          placeholder="Password"
          required
          value={formData.password}
          onChange={e => setFormData({...formData, password: e.target.value})}
          className="w-full mb-6 p-3 bg-[#1f1f1f] border border-gray-700 rounded focus:outline-none focus:border-blue-500"
        />

        <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 py-3 rounded-lg font-semibold transition text-center">
          Sign In
        </button>
        
        <p className="mt-4 text-center text-sm text-gray-400">
          Don't have an account? <span onClick={() => navigate("/signup")} className="text-blue-400 cursor-pointer hover:underline">Sign Up</span>
        </p>
      </form>
    </div>
  );
}
