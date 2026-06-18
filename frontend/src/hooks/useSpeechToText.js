import { useEffect, useRef } from "react";
import { socket } from "../socket";

export const useSpeechToText = (roomId, isAudioOn, speakerId, speakerName, isDemo = false) => {
  const recognitionRef = useRef(null);
  const isRecordingRef = useRef(false);

  useEffect(() => {
    if (isDemo) return;

    if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
      console.warn("Speech recognition not supported in this browser.");
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onstart = () => {
      isRecordingRef.current = true;
    };

    recognition.onresult = (event) => {
      const resultIndex = event.resultIndex;
      const transcript = event.results[resultIndex][0].transcript.trim();

      if (transcript && socket.id) {
        socket.emit("transcript-update", {
          roomId,
          text: transcript,
          timestamp: Date.now(),
          speakerId: socket.id,
          speakerName
        });
      }
    };

    recognition.onerror = (event) => {
      console.warn("Speech recognition error:", event.error);
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        isRecordingRef.current = false;
      }
    };

    recognition.onend = () => {
      isRecordingRef.current = false;
      // Restart if audio is supposed to be on
      if (isAudioOn && recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (e) {
          // ignore
        }
      }
    };

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
    };
  }, [roomId, speakerId, speakerName]);

  useEffect(() => {
    if (!recognitionRef.current) return;

    if (isAudioOn && !isRecordingRef.current) {
      try {
        recognitionRef.current.start();
      } catch (e) {}
    } else if (!isAudioOn && isRecordingRef.current) {
      recognitionRef.current.stop();
    }
  }, [isAudioOn]);
};
