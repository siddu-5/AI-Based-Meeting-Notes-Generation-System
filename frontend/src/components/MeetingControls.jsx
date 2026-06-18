import React from "react";
import {
    Mic, MicOff,
    Video, VideoOff,
    ScreenShare,
    PhoneOff,
    MessageSquare,
    Users as UsersIcon,
    FileText,
    Hand,
    Circle,
    Square
} from "lucide-react";
import { useMeeting } from "../context/MeetingContext";
import { socket } from "../socket";

/**
 * MeetingControls Component
 * @param {Object} props
 * @param {Function} props.toggleAudio - Function to toggle audio
 * @param {Function} props.toggleVideo - Function to toggle video
 * @param {Function} props.leaveMeeting - Function to leave the meeting
 * @param {boolean} props.isAudioOn - Whether audio is currently on
 * @param {boolean} props.isVideoOn - Whether video is currently on
 * @param {boolean} props.isScreenSharing - Whether screen sharing is currently on
 * @param {Function} props.startScreenShare - Function to start screen sharing
 * @param {Function} props.stopScreenShare - Function to stop screen sharing
 */
const MeetingControls = ({
    toggleAudio,
    toggleVideo,
    leaveMeeting,
    isAudioOn,
    isVideoOn,
    isScreenSharing,
    startScreenShare,
    stopScreenShare,
    toggleRaiseHand,
    isRecording,
    startRecording,
    stopRecording
}) => {
    const { toggleChat, isChatOpen, toggleParticipants, isParticipantsOpen, toggleNotes, isNotesOpen, raisedHands, setRaisedHands, unreadMessages, setLocalScreenShare } = useMeeting();
    return (
        <footer className="h-[80px] bg-[#1f1f1f] flex items-center justify-center px-8 z-50 border-t border-gray-700/50 shadow-2xl shrink-0">
            <div className="flex items-center gap-6">
                {/* Toggle Mic */}
                <button
                    onClick={toggleAudio}
                    className={`group flex flex-col items-center gap-1 transition-all duration-200`}
                >
                    <div className={`flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-200 ${!isAudioOn ? "bg-red-500 hover:bg-red-600 text-white" : "bg-[#2b2b2b] hover:bg-[#3b3b3b] text-white"
                        }`}>
                        {!isAudioOn ? <MicOff size={22} /> : <Mic size={22} />}
                    </div>
                    <span className="text-[10px] text-gray-400 font-medium group-hover:text-white transition-colors">
                        {isAudioOn ? "Mute" : "Unmute"}
                    </span>
                </button>

                {/* Toggle Camera */}
                <button
                    onClick={toggleVideo}
                    className={`group flex flex-col items-center gap-1 transition-all duration-200`}
                >
                    <div className={`flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-200 ${!isVideoOn ? "bg-red-500 hover:bg-red-600 text-white" : "bg-[#2b2b2b] hover:bg-[#3b3b3b] text-white"
                        }`}>
                        {!isVideoOn ? <VideoOff size={22} /> : <Video size={22} />}
                    </div>
                    <span className="text-[10px] text-gray-400 font-medium group-hover:text-white transition-colors">
                        {isVideoOn ? "Stop Video" : "Start Video"}
                    </span>
                </button>

                {/* Share Screen */}
                <button
                    onClick={() => {
                        if (isScreenSharing) {
                            stopScreenShare();
                            setLocalScreenShare(false);
                        } else {
                            startScreenShare();
                            setLocalScreenShare(true);
                        }
                    }}
                    className="group flex flex-col items-center gap-1 transition-all duration-200"
                >
                    <div className={`flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-200 ${isScreenSharing ? "bg-green-600 text-white" : "bg-[#2b2b2b] hover:bg-[#3b3b3b] text-green-400"
                        }`}>
                        <ScreenShare size={22} />
                    </div>
                    <span className="text-[10px] text-gray-400 font-medium group-hover:text-white transition-colors">
                        {isScreenSharing ? "Stop Sharing" : "Share Screen"}
                    </span>
                </button>

                {/* Chat Toggle */}
                <button
                    onClick={toggleChat}
                    className="group flex flex-col items-center gap-1 transition-all duration-200 relative"
                >
                    <div className={`flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-200 ${isChatOpen ? "bg-blue-600 text-white" : "bg-[#2b2b2b] hover:bg-[#3b3b3b] text-gray-400"
                        }`}>
                        <MessageSquare size={22} />

                        {/* Unread Message Badge */}
                        {!isChatOpen && unreadMessages > 0 && (
                            <div className="absolute top-0 right-0 transform translate-x-1/2 -translate-y-1/2">
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-[#1f1f1f] shadow-lg animate-fade-in">
                                    {unreadMessages > 9 ? "9+" : unreadMessages}
                                </span>
                            </div>
                        )}
                    </div>
                    <span className="text-[10px] text-gray-400 font-medium group-hover:text-white transition-colors">
                        Chat
                    </span>
                </button>

                {/* Participants Toggle */}
                <button
                    onClick={toggleParticipants}
                    className="group flex flex-col items-center gap-1 transition-all duration-200"
                >
                    <div className={`flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-200 ${isParticipantsOpen ? "bg-blue-600 text-white" : "bg-[#2b2b2b] hover:bg-[#3b3b3b] text-gray-400"
                        }`}>
                        <UsersIcon size={22} />
                    </div>
                    <span className="text-[10px] text-gray-400 font-medium group-hover:text-white transition-colors">
                        Participants
                    </span>
                </button>

                {/* Notes Toggle */}
                <button
                    onClick={toggleNotes}
                    className="group flex flex-col items-center gap-1 transition-all duration-200"
                >
                    <div className={`flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-200 ${isNotesOpen ? "bg-blue-600 text-white" : "bg-[#2b2b2b] hover:bg-[#3b3b3b] text-gray-400"
                        }`}>
                        <FileText size={22} />
                    </div>
                    <span className="text-[10px] text-gray-400 font-medium group-hover:text-white transition-colors">
                        Notes
                    </span>
                </button>

                {/* Raise Hand */}
                <button
                    onClick={() => {
                        const isRaised = !raisedHands.includes(socket.id);
                        toggleRaiseHand(isRaised);
                        if (isRaised) {
                            setRaisedHands(prev => [...new Set([...prev, socket.id])]);
                        } else {
                            setRaisedHands(prev => prev.filter(id => id !== socket.id));
                        }
                    }}
                    className="group flex flex-col items-center gap-1 transition-all duration-200"
                >
                    <div className={`flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-200 ${raisedHands.includes(socket.id) ? "bg-yellow-500 text-white shadow-[0_0_15px_rgba(234,179,8,0.4)]" : "bg-[#2b2b2b] hover:bg-[#3b3b3b] text-gray-400"
                        }`}>
                        <Hand size={22} fill={raisedHands.includes(socket.id) ? "currentColor" : "none"} />
                    </div>
                    <span className="text-[10px] text-gray-400 font-medium group-hover:text-white transition-colors">
                        Hand
                    </span>
                </button>

                {/* Recording Toggle */}
                <button
                    onClick={isRecording ? stopRecording : startRecording}
                    className="group flex flex-col items-center gap-1 transition-all duration-200"
                >
                    <div className={`flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-200 ${isRecording ? "bg-red-600 text-white animate-pulse" : "bg-[#2b2b2b] hover:bg-[#3b3b3b] text-gray-400"
                        }`}>
                        {isRecording ? <Square size={20} fill="currentColor" /> : <Circle size={20} fill="currentColor" />}
                    </div>
                    <span className="text-[10px] text-gray-400 font-medium group-hover:text-white transition-colors">
                        {isRecording ? "Stop" : "Record"}
                    </span>
                </button>

                {/* Leave Meeting */}
                <button
                    onClick={leaveMeeting}
                    className="group flex flex-col items-center gap-1 transition-all duration-200 ml-8"
                >
                    <div className="flex items-center justify-center px-6 h-12 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold transition-all duration-200 shadow-lg shadow-red-900/20">
                        <div className="flex items-center gap-2">
                            <PhoneOff size={18} />
                            <span>Leave</span>
                        </div>
                    </div>
                    <span className="text-[10px] text-red-500 font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                        End Call
                    </span>
                </button>
            </div>
        </footer>
    );
};

export default MeetingControls;
