import React from "react";
import { X, Mic, MicOff, Video, VideoOff, Hand } from "lucide-react";
import { useMeeting } from "../context/MeetingContext";

const ParticipantsPanel = ({ localId, localName, peers, localAudio, localVideo }) => {
    const { isParticipantsOpen, toggleParticipants, raisedHands, participantStatuses } = useMeeting();

    if (!isParticipantsOpen) return null;

    // Combine local user and remote peers into a single list
    const allParticipants = [
        {
            id: localId || "local",
            name: localName + " (Me)",
            audio: localAudio,
            video: localVideo,
            isLocal: true
        },
        ...peers.map(p => ({
            id: p.peerID,
            name: p.name || "Guest",
            audio: participantStatuses[p.peerID]?.audio ?? true,
            video: participantStatuses[p.peerID]?.video ?? true,
            isLocal: false
        }))
    ];

    return (
        <aside className="h-full w-[350px] bg-[#1f1f1f] border-l border-gray-700 shadow-2xl flex flex-col z-40 animate-slide-in shrink-0">
            {/* Header */}
            <div className="p-4 border-b border-gray-700 flex items-center justify-between bg-[#2b2b2b]">
                <h2 className="text-lg font-semibold text-white">Participants ({allParticipants.length})</h2>
                <button onClick={toggleParticipants} className="p-1 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors">
                    <X size={20} />
                </button>
            </div>

            {/* Participants List */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {allParticipants.map((p) => {
                    const isHandRaised = raisedHands.includes(p.id);
                    return (
                        <div key={p.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-[#2b2b2b] transition-colors group">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold uppercase">
                                    {p.name.charAt(0)}
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-sm font-medium text-gray-200">{p.name}</span>
                                    {isHandRaised && (
                                        <span className="text-[10px] text-yellow-500 flex items-center gap-1 font-bold">
                                            <Hand size={10} /> Hand Raised
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                {isHandRaised && <Hand size={16} className="text-yellow-500 animate-bounce" />}
                                <div className="flex items-center gap-2 px-2 py-1 bg-[#181818] rounded-lg border border-gray-800">
                                    {p.audio ? <Mic size={14} className="text-gray-400" /> : <MicOff size={14} className="text-red-500" />}
                                    {p.video ? <Video size={14} className="text-gray-400" /> : <VideoOff size={14} className="text-red-500" />}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Footer Info */}
            <div className="p-4 bg-[#1f1f1f] border-t border-gray-700 text-center">
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">
                    Meeting Room ID: {window.location.pathname.split('/').pop()}
                </p>
            </div>
        </aside>
    );
};

export default ParticipantsPanel;
