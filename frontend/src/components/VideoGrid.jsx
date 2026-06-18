import React from "react";
import VideoTile from "./VideoTile";
import { useMeeting } from "../context/MeetingContext";
import { socket } from "../socket";

/**
 * VideoGrid Component
 * @param {Object} props
 * @param {Array} props.peers - Remote peers
 * @param {Object} props.userVideo - Local video ref
 * @param {string} props.name - Local user name
 * @param {string} props.activeSpeakerId - ID of active speaker
 * @param {boolean} props.isAudioOn - Local audio status
 * @param {boolean} props.isVideoOn - Local video status
 * @param {Object} props.liveSubtitles - Map of speakerId to subtitle text
 */
const VideoGrid = ({ peers, userVideo, localStream, name, activeSpeakerId, isAudioOn, isVideoOn, liveSubtitles = {} }) => {
    const { raisedHands, participantStatuses, isSpeakerView, screenSharingId } = useMeeting();

    // Combine local and remote participants for easier layout logic
    const allParticipants = [
        {
            id: socket.id || "local",
            isLocal: true,
            videoRef: userVideo,
            localStream: localStream,
            name: name,
            muted: !isAudioOn,
            isVideoOn: isVideoOn,
            isSpeaking: activeSpeakerId === "local",
            isHandRaised: raisedHands.includes(socket.id)
        },
        ...peers.map(p => ({
            id: p.peerID,
            isLocal: false,
            peer: p.peer,
            name: p.name,
            muted: !(participantStatuses[p.peerID]?.audio ?? true),
            isVideoOn: participantStatuses[p.peerID]?.video ?? true,
            isSpeaking: activeSpeakerId === p.peerID,
            isHandRaised: raisedHands.includes(p.peerID)
        }))
    ];

    // Determine focused participant for Speaker View
    // Priority: Screen Sharer > Active Speaker > First Participant
    const focusedId = screenSharingId || (activeSpeakerId === "local" ? (socket.id || "local") : activeSpeakerId) || allParticipants[0]?.id;
    const focusedParticipant = allParticipants.find(p => p.id === focusedId) || allParticipants[0];
    const otherParticipants = allParticipants.filter(p => p.id !== focusedId);

    if (isSpeakerView && allParticipants.length > 1) {
        return (
            <main className="flex-1 bg-[#121212] flex flex-col overflow-hidden">
                {/* Top Bar for Other Participants */}
                <div className="h-[140px] w-full bg-[#181818] border-b border-white/5 flex items-center px-4 overflow-x-auto gap-3 scrollbar-none shrink-0 py-2">
                    {otherParticipants.map((p) => (
                        <div key={p.id} className="h-full aspect-video shrink-0">
                            <VideoTile
                                isLocal={p.isLocal}
                                peer={p.peer}
                                videoRef={p.videoRef}
                                localStream={p.localStream}
                                name={p.name}
                                muted={p.muted}
                                isVideoOn={p.isVideoOn}
                                isSpeaking={p.isSpeaking}
                                isHandRaised={p.isHandRaised}
                                subtitle={liveSubtitles[p.id]}
                            />
                        </div>
                    ))}
                </div>

                {/* Main Focused Participant */}
                <div className="flex-1 p-4 flex items-center justify-center overflow-hidden">
                    <div className="w-full h-full max-w-[1400px] aspect-video">
                        <VideoTile
                            key={focusedParticipant.id}
                            isLocal={focusedParticipant.isLocal}
                            peer={focusedParticipant.peer}
                            videoRef={focusedParticipant.videoRef}
                            localStream={focusedParticipant.localStream}
                            name={focusedParticipant.name}
                            muted={focusedParticipant.muted}
                            isVideoOn={focusedParticipant.isVideoOn}
                            isSpeaking={focusedParticipant.isSpeaking}
                            isHandRaised={focusedParticipant.isHandRaised}
                            subtitle={liveSubtitles[focusedParticipant.id]}
                        />
                    </div>
                </div>
            </main>
        );
    }

    // Default Grid View
    const totalTiles = allParticipants.length;
    const cols = totalTiles === 1 ? 1 : totalTiles <= 2 ? 2 : totalTiles <= 4 ? 2 : totalTiles <= 6 ? 3 : 3;
    const rows = Math.ceil(totalTiles / cols);

    return (
        <main className="flex-1 bg-[#121212] p-4 flex items-center justify-center overflow-hidden">
            <div
                className="w-full h-full max-w-[1600px] grid gap-4 items-center justify-center"
                style={{
                    gridTemplateColumns: `repeat(${cols}, 1fr)`,
                    gridTemplateRows: `repeat(${rows}, 1fr)`,
                    aspectRatio: "16/9"
                }}
            >
                {allParticipants.map((p) => (
                    <VideoTile
                        key={p.id}
                        isLocal={p.isLocal}
                        peer={p.peer}
                        videoRef={p.videoRef}
                        localStream={p.localStream}
                        name={p.name}
                        muted={p.muted}
                        isVideoOn={p.isVideoOn}
                        isSpeaking={p.isSpeaking}
                        isHandRaised={p.isHandRaised}
                        subtitle={liveSubtitles[p.id]}
                    />
                ))}
            </div>
        </main>
    );
};

export default VideoGrid;
