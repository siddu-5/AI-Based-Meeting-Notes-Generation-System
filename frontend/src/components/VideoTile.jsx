import Video from "./Video";
import LocalVideo from "./LocalVideo";
import { MicOff, Hand, User } from "lucide-react";

/**
 * VideoTile Component
 * @param {Object} props
 * @param {Object} props.peer - Remote peer object
 * @param {Object} props.videoRef - Ref for the video element (legacy)
 * @param {MediaStream} props.localStream - Local media stream
 * @param {string} props.name - Participant name
 * @param {boolean} props.muted - Audio mute status (true if muted)
 * @param {boolean} props.isVideoOn - Video enabled status
 * @param {boolean} props.isLocal - Whether this is the local user
 * @param {boolean} props.isSpeaking - Whether this participant is currently speaking
 * @param {boolean} props.isHandRaised - Whether this participant has their hand raised
 * @param {string} props.subtitle - Live subtitle text
 */
const VideoTile = ({ peer, videoRef, localStream, name, muted, isVideoOn = true, isLocal, isSpeaking, isHandRaised, subtitle }) => {
    return (
        <div className={`relative group w-full h-full bg-[#1e1e1e] rounded-xl overflow-hidden shadow-2xl border transition-all duration-300 flex items-center justify-center ${isSpeaking
            ? "border-blue-500 scale-[1.02] ring-4 ring-blue-500/30 z-10 shadow-[0_0_20px_rgba(59,130,246,0.5)]"
            : "border-gray-700/50 hover:border-blue-500/50"
            }`}>

            {/* Video or Placeholder */}
            {isVideoOn ? (
                isLocal ? (
                    <LocalVideo stream={localStream} />
                ) : (
                    <Video peer={peer} />
                )
            ) : (
                <div className="w-full h-full bg-[#121212] flex flex-col items-center justify-center animate-fade-in">
                    <div className="w-24 h-24 rounded-full bg-[#2b2b2b] flex items-center justify-center shadow-lg border border-white/5">
                        <User size={48} className="text-gray-400" />
                    </div>
                </div>
            )}

            {/* Local Mute Indicator (Requested in 4th image) */}
            {muted && (
                <div className="absolute left-3 top-3 z-30 bg-red-600/90 text-white p-1.5 rounded-lg border border-red-400/30 shadow-lg animate-fade-in">
                    <MicOff size={14} className="animate-pulse" />
                </div>
            )}

            {/* Name Overlay */}
            <div className="absolute bottom-3 left-3 flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 max-w-[80%] z-20">
                <span className="text-sm font-medium text-white truncate">
                    {isLocal ? `You${name ? ` (${name})` : ""}` : (name || "Participant")}
                </span>
                {muted && (
                    <MicOff size={14} className="text-red-400 shrink-0 ml-1" />
                )}
            </div>

            {/* Raised Hand Indicator */}
            {isHandRaised && (
                <div className="absolute top-3 right-10 z-20 animate-bounce">
                    <div className="bg-yellow-500 text-white p-2 rounded-full shadow-lg border-2 border-white/20">
                        <Hand size={18} fill="currentColor" />
                    </div>
                </div>
            )}

            {/* Speaking Indicator Pulse */}
            {isSpeaking && (
                <div className="absolute top-3 right-3 z-20">
                    <div className="bg-blue-600/80 backdrop-blur-sm p-1.5 rounded-full border border-blue-400/30 shadow-lg">
                        <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                    </div>
                </div>
            )}

            {/* Live Subtitle Overlay */}
            {subtitle && (
                <div className="subtitle-overlay">
                    {subtitle}
                </div>
            )}
        </div>
    );
};

export default VideoTile;
