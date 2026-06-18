import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function JoinMeeting() {

  const [name, setName] = useState("");
  const [roomId, setRoomId] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/signin");
      return;
    }
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        if (user && user.name) {
          setName(user.name);
        }
      } catch (e) {}
    }
  }, [navigate]);

  const joinMeeting = () => {

    if (!name || !roomId) {
      alert("Please enter name and room ID");
      return;
    }

    navigate(`/room/${roomId}?name=${name}`);

  };

  return (
    <div className="h-screen flex items-center justify-center bg-[#181818] text-white">

      <div className="bg-[#2b2b2b] p-10 rounded-lg w-96">

        <h1 className="text-2xl mb-6 text-center">
          Join Meeting
        </h1>

        <input
          type="text"
          placeholder="Enter your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full mb-4 p-2 bg-[#1f1f1f] rounded"
        />

        <input
          type="text"
          placeholder="Enter Room ID"
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
          className="w-full mb-6 p-2 bg-[#1f1f1f] rounded"
        />

        <button
          onClick={joinMeeting}
          className="w-full bg-blue-600 hover:bg-blue-700 py-3 rounded-lg font-semibold transition mt-2 text-center"
        >
          Join Meeting
        </button>
        
        <button
          onClick={() => {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            navigate("/");
          }}
          className="w-full bg-red-600 hover:bg-red-700 py-2 mt-4 rounded-lg font-medium transition text-center"
        >
          Logout
        </button>

      </div>

    </div>
  );
}

export default JoinMeeting;