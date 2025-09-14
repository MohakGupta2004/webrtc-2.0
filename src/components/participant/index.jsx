import { useRef, useEffect } from 'react';
import { useParticipant } from '@videosdk.live/react-sdk';

export const Participant = ({ participantId, transcriptionMuteState }) => {
  const { webcamStream, micStream, webcamOn, micOn, isLocal } =
    useParticipant(participantId);

  const micRef = useRef(null);
  const videoRef = useRef(null);

  // Determine if this participant should be muted for transcription
  // Mute the transcribing participant for non-transcribing participants
  const shouldMuteForTranscription = transcriptionMuteState?.isTranscribing && 
    transcriptionMuteState?.mutedForTranscription?.has(participantId) &&
    !isLocal;

  // Check if this participant is the one transcribing
  const isTranscribing = transcriptionMuteState?.transcribingParticipantId === participantId;

  useEffect(() => {
    if (webcamOn && webcamStream && videoRef.current) {
      const mediaStream = new MediaStream();
      mediaStream.addTrack(webcamStream.track);
      videoRef.current.srcObject = mediaStream;
      videoRef.current
        .play()
        .catch((error) =>
          console.error('videoElem.current.play() failed', error)
        );
    }
  }, [webcamStream, webcamOn]);

  useEffect(() => {
    if (micRef.current) {
      if (micOn && micStream) {
        const mediaStream = new MediaStream();
        mediaStream.addTrack(micStream.track);

        micRef.current.srcObject = mediaStream;
        micRef.current
          .play()
          .catch((error) =>
            console.error('micElem.current.play() failed', error)
          );
      } else {
        micRef.current.srcObject = null;
      }
    }
  }, [micStream, micOn]);

  return (
    <div className="relative">
      <audio ref={micRef} autoPlay muted={isLocal || shouldMuteForTranscription} />
      
      {/* Visual indicators */}
      {isTranscribing && (
        <div className="absolute top-2 left-2 bg-green-500 text-white px-2 py-1 rounded-md text-xs z-10">
          Transcribing
        </div>
      )}
      
      {shouldMuteForTranscription && (
        <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-md text-xs z-10">
          Audio Muted (Transcribing)
        </div>
      )}
      
      <div className="rounded-md">
        {webcamOn && (
          <video
            ref={videoRef}
            autoPlay
            style={{ borderRadius: '20px' }}
            className={`${isLocal ? 'absolute top-0 left-[15%] w-[70%] h-[90%] rounded-md' : 'absolute right-[50px] bottom-[150px] w-[200px]'}`}
            playsInline
          />
        )}
      </div>
    </div>
  );
};
