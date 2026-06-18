import React, { useEffect, useRef } from "react";

/**
 * LocalVideo Component
 * Ensures the local stream is correctly attached to the video element
 * even if the component remounts or the stream changes.
 * @param {Object} props
 * @param {MediaStream} props.stream - The local MediaStream object
 */
const LocalVideo = ({ stream }) => {
    const videoRef = useRef();

    useEffect(() => {
        if (videoRef.current && stream) {
            videoRef.current.srcObject = stream;
        }
    }, [stream]);

    return (
        <video
            ref={videoRef}
            muted
            autoPlay
            playsInline
            className="w-full h-full object-cover"
        />
    );
};

export default LocalVideo;
