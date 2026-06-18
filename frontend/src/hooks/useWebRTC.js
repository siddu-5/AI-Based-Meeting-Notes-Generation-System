import { useEffect, useRef, useState } from "react";
import Peer from "simple-peer";
import { socket } from "../socket";

export const useWebRTC = (roomId, name) => {
  const [peers, setPeers] = useState([]);
  const userVideo = useRef();
  const peersRef = useRef([]);
  const streamRef = useRef();
  const knownNamesRef = useRef({}); // userId -> name
  const isInitialized = useRef(false);

  const [isAudioOn, setIsAudioOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [activeSpeakerId, setActiveSpeakerId] = useState(null);
  const [localStream, setLocalStream] = useState(null);

  const [isRecording, setIsRecording] = useState(false);

  const screenStreamRef = useRef();
  const audioContextRef = useRef();
  const analysersRef = useRef({}); // userId -> AnalyserNode
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);

  useEffect(() => {
    let mounted = true;
    if (isInitialized.current) return;
    isInitialized.current = true;

    const init = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true
        });

        if (!mounted) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }

        streamRef.current = stream;
        if (userVideo.current) {
          userVideo.current.srcObject = stream;
        }
        setLocalStream(stream);

        startAudioAnalysis(stream, "local");

        socket.emit("join-room", { roomId, userId: socket.id, userName: name });
        knownNamesRef.current[socket.id] = name;

        socket.on("all-users", (users) => {
          console.log("Existing users names mapped:", users);
          users.forEach(u => {
            knownNamesRef.current[u.id] = u.name;
          });
        });

        socket.on("user-joined", (payload) => {
          if (!mounted) return;
          console.log("User joined, initiating connection:", payload.id);
          knownNamesRef.current[payload.id] = payload.name;

          if (peersRef.current.find(p => p.peerID === payload.id)) return;

          const peer = createPeer(payload.id, socket.id, stream, name);
          const peerObj = { peerID: payload.id, peer, name: payload.name };

          peersRef.current.push(peerObj);
          setPeers((prev) => {
            if (prev.find(p => p.peerID === payload.id)) return prev;
            return [...prev, peerObj];
          });
        });

        socket.on("user-signal", (payload) => {
          if (!mounted) return;
          console.log("Received signal from:", payload.callerId);

          // Update known name if provided in signal
          if (payload.callerName) {
            knownNamesRef.current[payload.callerId] = payload.callerName;
          }

          const existingPeer = peersRef.current.find(p => p.peerID === payload.callerId);

          if (existingPeer) {
            if (!existingPeer.peer.destroyed && !existingPeer.peer.connected) {
              try {
                existingPeer.peer.signal(payload.signal);
              } catch (e) {
                console.warn("Signal failed for", payload.callerId, e);
              }
            }
            return;
          }

          const peer = addPeer(payload.signal, payload.callerId, stream);
          const peerName = knownNamesRef.current[payload.callerId] || payload.callerName || "Participant";
          const peerObj = { peerID: payload.callerId, peer, name: peerName };

          peersRef.current.push(peerObj);
          setPeers((prev) => {
            if (prev.find(p => p.peerID === payload.callerId)) return prev;
            return [...prev, peerObj];
          });
        });

        socket.on("receiving-returned-signal", (payload) => {
          if (!mounted) return;
          console.log("Received returned signal from:", payload.id);
          const item = peersRef.current.find((p) => p.peerID === payload.id);
          if (item && !item.peer.destroyed && !item.peer.connected) {
            try {
              item.peer.signal(payload.signal);
            } catch (err) {
              console.warn("Signal error for", payload.id, err);
            }
          }
        });

        socket.on("user-left", (id) => {
          if (!mounted) return;
          console.log("User left:", id);
          const peerObj = peersRef.current.find((p) => p.peerID === id);
          if (peerObj) {
            peerObj.peer.destroy();
          }
          if (analysersRef.current[id]) {
            delete analysersRef.current[id];
          }
          peersRef.current = peersRef.current.filter((p) => p.peerID !== id);
          setPeers((prev) => prev.filter((p) => p.peerID !== id));
        });
      } catch (err) {
        console.error("Failed to get user media", err);
      }
    };

    init();

    const checkVolume = () => {
      let maxVolume = -1;
      let loudestId = null;

      Object.entries(analysersRef.current).forEach(([id, analyser]) => {
        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(dataArray);

        const volume = dataArray.reduce((acc, val) => acc + val, 0) / dataArray.length;

        if (volume > 40 && volume > maxVolume) {
          maxVolume = volume;
          loudestId = id;
        }
      });

      setActiveSpeakerId(loudestId);
    };

    const interval = setInterval(checkVolume, 500);

    return () => {
      mounted = false;
      isInitialized.current = false;
      clearInterval(interval);

      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach(track => track.stop());
      }

      peersRef.current.forEach(p => {
        if (!p.peer.destroyed) p.peer.destroy();
      });

      if (audioContextRef.current) {
        audioContextRef.current.close();
      }

      socket.off("all-users");
      socket.off("user-joined");
      socket.off("user-signal");
      socket.off("receiving-returned-signal");
      socket.off("user-left");

      peersRef.current = [];
      setPeers([]);
    };
  }, [roomId, name]);

  const toggleAudio = () => {
    if (streamRef.current) {
      const audioTrack = streamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioOn(audioTrack.enabled);
        socket.emit("toggle-audio", { roomId, status: audioTrack.enabled });
      }
    }
  };

  const toggleVideo = () => {
    if (streamRef.current) {
      const videoTrack = streamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoOn(videoTrack.enabled);
        socket.emit("toggle-video", { roomId, status: videoTrack.enabled });
      }
    }
  };

  const startScreenShare = async () => {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      screenStreamRef.current = screenStream;
      const screenTrack = screenStream.getVideoTracks()[0];

      // 1. SIGNAL FIRST so peers switch to Speaker View immediately
      setIsScreenSharing(true);
      setLocalStream(screenStream);
      socket.emit("toggle-screen-share", { roomId, status: true });

      // 2. Replace track for all peers DEFENSIVELY
      peersRef.current.forEach(peerObj => {
        try {
          const p = peerObj.peer;
          if (p.destroyed || !p.connected) return;

          const currentTrack = streamRef.current.getVideoTracks()[0];
          if (currentTrack && screenTrack) {
            p.replaceTrack(currentTrack, screenTrack, streamRef.current);
          }
        } catch (err) {
          console.error(`Failed to replace track for peer ${peerObj.peerID}:`, err);
        }
      });

      // Update local video
      if (userVideo.current) {
        userVideo.current.srcObject = screenStream;
      }

      screenTrack.onended = () => {
        stopScreenShare();
      };
    } catch (err) {
      console.error("Failed to start screen share", err);
      // Reset state if it fails early
      setIsScreenSharing(false);
      setLocalStream(streamRef.current);
    }
  };

  const stopScreenShare = () => {
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach(track => track.stop());
      const screenTrack = screenStreamRef.current.getVideoTracks()[0];
      const videoTrack = streamRef.current.getVideoTracks()[0];

      // Restore webcam track for all peers defensively
      peersRef.current.forEach(peerObj => {
        try {
          const p = peerObj.peer;
          if (p.destroyed || !p.connected) return;

          if (screenTrack && videoTrack) {
            p.replaceTrack(screenTrack, videoTrack, streamRef.current);
          }
        } catch (err) {
          console.warn(`Failed to restore webcam track for peer ${peerObj.peerID}:`, err);
        }
      });

      // Restore local UI
      if (userVideo.current) {
        userVideo.current.srcObject = streamRef.current;
      }

      setIsScreenSharing(false);
      setLocalStream(streamRef.current);
      screenStreamRef.current = null;
      socket.emit("toggle-screen-share", { roomId, status: false });
    }
  };

  const startAudioAnalysis = (stream, userId) => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }

      const context = audioContextRef.current;
      const source = context.createMediaStreamSource(stream);
      const analyser = context.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.8;
      source.connect(analyser);
      analysersRef.current[userId] = analyser;
    } catch (err) {
      console.warn("Failed to start audio analysis for", userId, err);
    }
  };

  const toggleRaiseHand = (isRaised) => {
    socket.emit("raise-hand", { roomId, isRaised });
  };

  const startRecording = () => {
    if (!streamRef.current) return;

    recordedChunksRef.current = [];
    const mediaRecorder = new MediaRecorder(streamRef.current, { mimeType: "video/webm;codecs=vp9" });

    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        recordedChunksRef.current.push(e.data);
      }
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(recordedChunksRef.current, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `meeting-record-${Date.now()}.webm`;
      a.click();
      URL.revokeObjectURL(url);
    };

    mediaRecorder.start();
    mediaRecorderRef.current = mediaRecorder;
    setIsRecording(true);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const createPeer = (userToSignal, callerID, stream, callerName) => {
    const peer = new Peer({
      initiator: true,
      trickle: false,
      stream
    });

    peer.on("signal", (signal) => {
      socket.emit("sending-signal", {
        userToSignal,
        callerId: callerID,
        callerName: callerName,
        signal
      });
    });

    peer.on("stream", (stream) => {
      startAudioAnalysis(stream, userToSignal);
    });

    return peer;
  };

  const addPeer = (incomingSignal, callerID, stream) => {
    const peer = new Peer({
      initiator: false,
      trickle: false,
      stream
    });

    peer.on("signal", (signal) => {
      socket.emit("returning-signal", {
        signal,
        callerId: callerID
      });
    });

    peer.on("stream", (stream) => {
      startAudioAnalysis(stream, callerID);
    });

    peer.signal(incomingSignal);
    return peer;
  };

  return {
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
    localStream,
    isRecording,
    startRecording,
    stopRecording
  };
};