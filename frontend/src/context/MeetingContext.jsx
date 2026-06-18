import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { socket } from "../socket";

const MeetingContext = createContext();

export const useMeeting = () => useContext(MeetingContext);

export const MeetingProvider = ({ children, roomId }) => {
    const [messages, setMessages] = useState([]);
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [isParticipantsOpen, setIsParticipantsOpen] = useState(false);
    const [isNotesOpen, setIsNotesOpen] = useState(false);
    const [raisedHands, setRaisedHands] = useState([]);
    const [unreadMessages, setUnreadMessages] = useState(0);
    const [screenSharingId, setScreenSharingId] = useState(null);
    const [isSpeakerView, setIsSpeakerView] = useState(false);

    const [participantStatuses, setParticipantStatuses] = useState({});

    const isChatOpenRef = useRef(isChatOpen);

    useEffect(() => {
        isChatOpenRef.current = isChatOpen;
    }, [isChatOpen]);

    useEffect(() => {
        socket.on("receive-message", (message) => {
            setMessages((prev) => [...prev, message]);
            if (!isChatOpenRef.current) {
                setUnreadMessages((prev) => prev + 1);
            }
        });

        socket.on("hand-status-update", ({ userId, isRaised }) => {
            if (isRaised) {
                setRaisedHands((prev) => [...new Set([...prev, userId])]);
            } else {
                setRaisedHands((prev) => prev.filter(id => id !== userId));
            }
        });

        socket.on("user-audio-status", ({ userId, status }) => {
            setParticipantStatuses((prev) => ({
                ...prev,
                [userId]: { ...prev[userId], audio: status }
            }));
        });

        socket.on("user-video-status", ({ userId, status }) => {
            setParticipantStatuses((prev) => ({
                ...prev,
                [userId]: { ...prev[userId], video: status }
            }));
        });

        socket.on("user-screen-share-status", ({ userId, status }) => {
            setScreenSharingId(status ? userId : null);
            // Auto switch to speaker view when someone shares screen
            if (status) setIsSpeakerView(true);
        });

        return () => {
            socket.off("receive-message");
            socket.off("hand-status-update");
            socket.off("user-audio-status");
            socket.off("user-video-status");
            socket.off("user-screen-share-status");
        };
    }, []);

    const sendMessage = (sender, text) => {
        const message = {
            sender,
            text,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            id: Date.now() + Math.random().toString(36).substr(2, 9)
        };

        socket.emit("chat-message", { roomId, message });
        setMessages((prev) => [...prev, message]);
    };

    const toggleChat = () => {
        setIsChatOpen(!isChatOpen);
        if (!isChatOpen) setUnreadMessages(0);
        if (isParticipantsOpen) setIsParticipantsOpen(false);
        if (isNotesOpen) setIsNotesOpen(false);
    };

    const toggleParticipants = () => {
        setIsParticipantsOpen(!isParticipantsOpen);
        if (isChatOpen) setIsChatOpen(false);
        if (isNotesOpen) setIsNotesOpen(false);
    };

    const toggleNotes = () => {
        setIsNotesOpen(!isNotesOpen);
        if (isChatOpen) setIsChatOpen(false);
        if (isParticipantsOpen) setIsParticipantsOpen(false);
    };

    const toggleViewMode = () => {
        setIsSpeakerView((prev) => !prev);
    };

    const setLocalScreenShare = (status) => {
        setScreenSharingId(status ? socket.id : null);
        if (status) setIsSpeakerView(true);
    };

    return (
        <MeetingContext.Provider
            value={{
                messages,
                sendMessage,
                isChatOpen,
                toggleChat,
                isParticipantsOpen,
                toggleParticipants,
                isNotesOpen,
                toggleNotes,
                setIsNotesOpen,
                raisedHands,
                setRaisedHands,
                participantStatuses,
                unreadMessages,
                screenSharingId,
                isSpeakerView,
                toggleViewMode,
                setLocalScreenShare
            }}
        >
            {children}
        </MeetingContext.Provider>
    );
};
