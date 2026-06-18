import React, { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { useWebRTC } from "../hooks/useWebRTC";
import { useSpeechToText } from "../hooks/useSpeechToText";
import MeetingHeader from "../components/MeetingHeader";
import VideoGrid from "../components/VideoGrid";
import MeetingControls from "../components/MeetingControls";
import { MeetingProvider } from "../context/MeetingContext";
import ChatPanel from "../components/ChatPanel";
import ParticipantsPanel from "../components/ParticipantsPanel";
import NotesPanel from "../components/NotesPanel";
import { socket } from "../socket";

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

export default function MeetingRoom() {
  const { roomId } = useParams();
  const query = useQuery();
  const name = query.get("name") || "Guest";
  const isDemo = query.get("demo") === "true";
  const navigate = useNavigate();

  useEffect(() => {
    if (!isDemo && !localStorage.getItem("token")) {
      navigate("/signin");
    }
  }, [navigate, isDemo]);

  const {
    peers,
    userVideo,
    toggleAudio,
    toggleVideo,
    isAudioOn,
    isVideoOn,
    isScreenSharing,
    startScreenShare,
    stopScreenShare,
    activeSpeakerId,
    toggleRaiseHand,
    isRecording,
    startRecording,
    stopRecording,
    localStream
  } = useWebRTC(roomId, name);

  useSpeechToText(roomId, isAudioOn, socket.id, name, isDemo);

  const [liveSubtitles, setLiveSubtitles] = useState({});
  const [showEndPopup, setShowEndPopup] = useState(false);

  useEffect(() => {
    const handleTranscript = (data) => {
      setLiveSubtitles(prev => ({
        ...prev,
        [data.speakerId]: { text: data.text, timestamp: Date.now() }
      }));
    };

    socket.on("transcript-update", handleTranscript);

    const interval = setInterval(() => {
      setLiveSubtitles(prev => {
        const now = Date.now();
        let changed = false;
        const next = { ...prev };
        
        Object.keys(next).forEach(key => {
          if (next[key] && next[key].text !== "" && now - next[key].timestamp > 3500) {
            next[key] = { ...next[key], text: "" };
            changed = true;
          }
        });
        
        return changed ? next : prev;
      });
    }, 1000);

    return () => {
      socket.off("transcript-update", handleTranscript);
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (!isDemo) return;

    const demoTranscript = [
      "Today we are discussing artificial intelligence and its impact on modern society.",
      "AI refers to the simulation of human intelligence in machines.",
      "It is widely used in healthcare, finance, transportation, and education.",
      "AI helps in early disease detection and personalized treatments.",
      "Autonomous vehicles use AI to navigate and improve road safety.",
      "AI also affects the job market by automating repetitive tasks.",
      "However, it creates new opportunities in data science and AI engineering.",
      "There are ethical concerns like data privacy and algorithmic bias.",
      "Governments are working to regulate AI technologies.",
      "In conclusion, AI is transforming the world with both benefits and challenges."
    ];

    let index = 0;
    const interval = setInterval(() => {
      if (index < demoTranscript.length) {
        const textToSpeak = demoTranscript[index];
        socket.emit("transcript-update", {
          roomId,
          text: textToSpeak,
          timestamp: Date.now(),
          speakerId: socket.id || "demo123",
          speakerName: name
        });
        
        // Speak the text
        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        utterance.rate = 0.9; // Slightly slower for better comprehension
        utterance.pitch = 1;
        window.speechSynthesis.speak(utterance);

        index++;
      } else {
        clearInterval(interval);
        // Auto-generate notes after last sentence
        setTimeout(async () => {
          try {
            const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
            await fetch(`${API_URL}/api/notes/generate`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ roomId })
            });
            setShowEndPopup(true);
          } catch(e) {
            console.error("Demo API error", e);
          }
        }, 1500);
      }
    }, 3000);

    return () => {
      clearInterval(interval);
      window.speechSynthesis.cancel();
    };
  }, [isDemo, roomId, name]);

  const leaveMeeting = () => {
    if (window.confirm("Are you sure you want to leave the meeting?")) {
      window.location.href = "/";
    }
  };

  const overrideToggleAudio = () => {
    if (isDemo) {
      alert("Microphone is disabled in Demo Mode.");
      return;
    }
    toggleAudio();
  };

  return (
    <MeetingProvider roomId={roomId}>
      <div className="flex flex-col h-screen bg-[#181818] overflow-hidden relative">
        {isDemo && (
          <div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-[100] bg-orange-600/90 text-white px-5 py-2 rounded-full text-sm font-bold shadow-[0_0_15px_rgba(234,88,12,0.5)] border border-orange-400 backdrop-blur-md flex items-center gap-2 animate-bounce">
            ⚠️ Demo Mode Active
          </div>
        )}

        {showEndPopup && (
          <div className="absolute inset-0 bg-black/80 z-[200] flex items-center justify-center backdrop-blur-sm">
            <div className="bg-[#2b2b2b] p-8 rounded-2xl shadow-2xl text-center max-w-md border border-gray-700 w-full mx-4 relative overflow-hidden animate-fade-in">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-500"></div>
              
              <div className="w-16 h-16 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Meeting Completed</h2>
              <p className="text-gray-400 mb-6">AI Notes have been generated successfully.</p>
              <div className="flex gap-4">
                <button onClick={() => { document.getElementById("btn-dl-pdf")?.click(); setShowEndPopup(false); }} className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-semibold transition shadow-lg shadow-red-500/20">
                  Download PDF
                </button>
                <button onClick={() => { document.getElementById("btn-dl-docx")?.click(); setShowEndPopup(false); }} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold transition shadow-lg shadow-blue-500/20">
                  Download DOCX
                </button>
              </div>
              <button onClick={() => setShowEndPopup(false)} className="mt-6 text-gray-500 hover:text-white transition underline text-sm">
                Return to Meeting Room
              </button>
            </div>
          </div>
        )}

        {/* Top Header */}
        <MeetingHeader
          roomId={roomId}
          participantCount={peers.length + 1}
        />

        {/* Center Content */}
        <div className="flex flex-1 overflow-hidden h-full">
          {/* Video Grid */}
          <VideoGrid
            peers={peers}
            userVideo={userVideo}
            localStream={localStream}
            name={name}
            activeSpeakerId={isDemo ? (socket.id || "demo123") : activeSpeakerId}
            isAudioOn={isAudioOn}
            isVideoOn={isVideoOn}
            liveSubtitles={
              Object.keys(liveSubtitles).reduce((acc, key) => {
                acc[key] = liveSubtitles[key]?.text || "";
                return acc;
              }, {})
            }
          />

          {/* Side Panels */}
          <ChatPanel userName={name} />
          <ParticipantsPanel
            localId={socket.id}
            localName={name}
            peers={peers}
            localAudio={isAudioOn}
            localVideo={isVideoOn}
          />
          <NotesPanel roomId={roomId} />
        </div>

        {/* Bottom Control Bar */}
        <MeetingControls
          toggleAudio={overrideToggleAudio}
          toggleVideo={toggleVideo}
          leaveMeeting={leaveMeeting}
          isAudioOn={isAudioOn}
          isVideoOn={isVideoOn}
          isScreenSharing={isScreenSharing}
          startScreenShare={startScreenShare}
          stopScreenShare={stopScreenShare}
          toggleRaiseHand={toggleRaiseHand}
          isRecording={isRecording}
          startRecording={startRecording}
          stopRecording={stopRecording}
        />
      </div>
    </MeetingProvider>
  );
}
