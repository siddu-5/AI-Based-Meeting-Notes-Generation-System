import React from "react";
import { useNavigate } from "react-router-dom";

export default function Welcome() {
  const navigate = useNavigate();

  return (
    <div className="h-screen flex flex-col items-center justify-center bg-[#181818] text-white">
      <div className="bg-[#2b2b2b] p-12 rounded-xl text-center shadow-lg w-full max-w-md">
        <h1 className="text-4xl font-bold mb-8 text-blue-500">REUNRISE</h1>
        <p className="text-gray-300 mb-10 text-lg">Connect with your team from anywhere.</p>
        
        <div className="flex flex-col space-y-4">
          <button
            onClick={() => navigate("/signup")}
            className="w-full bg-blue-600 hover:bg-blue-700 transition py-3 rounded-lg text-lg font-semibold text-center"
          >
            Sign Up Free
          </button>
          <button
            onClick={() => navigate("/signin")}
            className="w-full bg-[#1f1f1f] hover:bg-[#333] border border-gray-600 transition py-3 rounded-lg text-lg font-semibold text-center"
          >
            Sign In
          </button>

          <div className="pt-4 mt-4 border-t border-gray-700/50">
            <button
              onClick={() => {
                const demoId = "demo-room-" + Date.now();
                navigate(`/room/${demoId}?name=Demo+User&demo=true`);
              }}
              className="w-full bg-green-600 hover:bg-green-700 transition py-3 rounded-lg text-lg font-semibold shadow-[0_0_15px_rgba(22,163,74,0.3)] flex items-center justify-center gap-2"
            >
              🚀 Start AI Demo Session
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
