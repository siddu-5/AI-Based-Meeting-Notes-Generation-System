import React from "react";
import { Video, Info, ShieldCheck, Users, Layout, Monitor } from "lucide-react";
import { useMeeting } from "../context/MeetingContext";

const MeetingHeader = ({ roomId, participantCount }) => {
    const { isSpeakerView, toggleViewMode, screenSharingId } = useMeeting();

    return (
        <header className="h-[60px] bg-[#1f1f1f] text-white flex items-center justify-between px-6 z-50 border-b border-gray-700/50 shadow-lg shrink-0">
            <div className="flex items-center gap-3">
                <div className="bg-blue-600 p-2 rounded-lg">
                    <Video size={20} className="text-white" />
                </div>
                <div className="flex flex-col">
                    <h1 className="text-sm font-semibold flex items-center gap-2">
                        Zoom Meeting
                        <ShieldCheck size={14} className="text-green-500" />
                    </h1>
                    <div className="flex items-center gap-2 text-[10px] text-gray-400">
                        <span className="bg-gray-800 px-1.5 py-0.5 rounded text-gray-300 font-mono">
                            {roomId}
                        </span>
                        <span className="flex items-center gap-1 border-l border-gray-700 pl-2">
                            <Users size={12} />
                            {participantCount} participants
                        </span>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-4">
                {/* View Mode Toggle */}
                <button
                    onClick={toggleViewMode}
                    className="flex items-center gap-2 bg-[#2b2b2b] hover:bg-[#3b3b3b] px-3 py-1.5 rounded-lg border border-gray-700 transition-all duration-200 text-sm font-medium"
                >
                    {isSpeakerView ? (
                        <>
                            <Layout size={16} className="text-blue-400" />
                            <span>Grid View</span>
                        </>
                    ) : (
                        <>
                            <Monitor size={16} className="text-blue-400" />
                            <span>Speaker View</span>
                        </>
                    )}
                </button>

                <div className="bg-gray-800 p-2 rounded-lg cursor-pointer hover:bg-gray-700 transition-colors">
                    <Info size={18} className="text-gray-300" />
                </div>
            </div>
        </header>
    );
};

export default MeetingHeader;
