"use client";

import { useEffect, useState, useRef } from "react";
import type Peer from "peerjs";
import type { MediaConnection } from "peerjs";

export default function VoiceChat() {
  const [myId, setMyId] = useState<string>("");
  const [remoteId, setRemoteId] = useState<string>("");
  
  const peerInstance = useRef<Peer | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let peer: Peer;

    // Dynamically import PeerJS so it only runs in the browser
    import("peerjs").then(({ default: PeerClass }) => {
      peer = new PeerClass({
        config: {
          iceServers: [
            { urls: "stun:stun.l.google.com:19302" },
            { urls: "stun:stun1.l.google.com:19302" },
            { urls: "stun:global.stun.twilio.com:3478" }
          ]
        }
      });

      peer.on("open", (id: string) => {
        setMyId(id);
      });

      peer.on("call", (call: MediaConnection) => {
        navigator.mediaDevices.getUserMedia({ audio: true }).then((stream: MediaStream) => {
          call.answer(stream);
          
          call.on("stream", (remoteStream: MediaStream) => {
            if (audioRef.current) {
              audioRef.current.srcObject = remoteStream;
            }
          });
        });
      });

      peerInstance.current = peer;
    });

    return () => {
      if (peer) {
        peer.destroy();
      }
    };
  }, []);

  const callUser = () => {
    if (!peerInstance.current) return;

    navigator.mediaDevices.getUserMedia({ audio: true }).then((stream: MediaStream) => {
      const call = peerInstance.current!.call(remoteId, stream);
      
      call.on("stream", (remoteStream: MediaStream) => {
        if (audioRef.current) {
          audioRef.current.srcObject = remoteStream;
        }
      });
    });
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-6 p-8 font-sans bg-white dark:bg-gray-900 text-black dark:text-white">
      <h1 className="text-3xl font-bold">Secure Voice Chat</h1>
      
      <div className="p-4 bg-gray-100 rounded-lg dark:bg-gray-800">
        <p className="text-sm text-gray-500 dark:text-gray-400">Share this ID with your friend:</p>
        <p className="text-xl font-mono font-semibold text-blue-600 dark:text-blue-400">
          {myId || "Generating ID..."}
        </p>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Enter friend's ID"
          value={remoteId}
          onChange={(e) => setRemoteId(e.target.value)}
          className="px-4 py-2 text-black border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button 
          onClick={callUser} 
          className="px-6 py-2 text-white bg-blue-600 rounded shadow hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Call
        </button>
      </div>

      <audio ref={audioRef} autoPlay />
    </div>
  );
}