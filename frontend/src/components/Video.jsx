import React, { useEffect, useRef } from "react";

function Video({ peer }) {
  const ref = useRef();

  useEffect(() => {
    if (!peer) return;

    const handleStream = (stream) => {
      console.log("Video component received stream");
      if (ref.current) {
        ref.current.srcObject = stream;
      }
    };

    // Robust check for existing streams
    const existingStream = peer.streams?.[0] || peer._remoteStreams?.[0] || (peer.getStreams && peer.getStreams()[0]);

    if (existingStream) {
      handleStream(existingStream);
    }

    peer.on("stream", handleStream);

    return () => {
      peer.off("stream", handleStream);
      if (ref.current) ref.current.srcObject = null;
    };
  }, [peer]);

  return (
    <video
      playsInline
      autoPlay
      ref={ref}
      className="w-full h-full object-cover rounded-xl"
    />
  );
}

export default Video;
