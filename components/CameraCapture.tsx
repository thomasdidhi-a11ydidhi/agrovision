import React, { useRef, useEffect, useState, useCallback } from 'react';
import { RefreshCw, X, Camera as CameraIcon } from 'lucide-react';

interface CameraCaptureProps {
  onCapture: (imageBase64: string) => void;
  onClose: () => void;
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [error, setError] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const startCamera = useCallback(async () => {
    setIsInitializing(true);
    try {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      
      const constraints: MediaStreamConstraints = {
        video: { 
          facingMode: { ideal: facingMode },
          // Using slightly lower ideal resolution for broader device compatibility
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      };

      const newStream = await navigator.mediaDevices.getUserMedia(constraints);
      
      setStream(newStream);
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
        // Ensure the video plays
        await videoRef.current.play().catch(e => console.error("Auto-play failed:", e));
      }
      setError(null);
    } catch (err: any) {
      console.error("Error accessing camera:", err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError("Camera access denied. Please enable camera permissions in your browser settings.");
      } else {
        setError("Could not access the back camera. Please try refreshing or checking your hardware.");
      }
    } finally {
      setIsInitializing(false);
    }
  }, [facingMode]);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [startCamera]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // Sync canvas dimensions with actual video feed dimensions
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Handle potential mirroring if using front camera (optional, but good for UX)
        if (facingMode === 'user') {
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
        }
        
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        const base64 = dataUrl.split(',')[1];
        onCapture(base64);
      }
    }
  };

  const toggleCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      <div className="relative flex-1 bg-black overflow-hidden flex items-center justify-center">
        {isInitializing && !error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-white gap-4">
            <RefreshCw className="w-8 h-8 animate-spin text-emerald-500" />
            <p className="text-sm font-medium">Opening lens...</p>
          </div>
        )}

        {error ? (
          <div className="text-white p-6 text-center max-w-xs">
            <div className="bg-red-500/20 p-4 rounded-2xl mb-4">
              <CameraIcon size={32} className="mx-auto mb-2 text-red-400" />
              <p className="text-sm">{error}</p>
            </div>
            <button 
              onClick={() => onClose()}
              className="px-6 py-2 bg-white text-black rounded-xl font-bold"
            >
              Go Back
            </button>
          </div>
        ) : (
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted 
            className={`w-full h-full object-cover transition-opacity duration-300 ${isInitializing ? 'opacity-0' : 'opacity-100'}`}
          />
        )}
        
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-3 bg-black/40 backdrop-blur-md text-white rounded-full hover:bg-black/60 transition"
        >
          <X size={24} />
        </button>
      </div>

      <div className="h-32 bg-zinc-950 flex items-center justify-around px-8 pb-8 pt-4">
        <button 
          onClick={toggleCamera}
          disabled={isInitializing}
          className="p-4 bg-zinc-800/80 backdrop-blur-sm rounded-full text-white active:scale-90 transition disabled:opacity-50"
          title="Switch Camera"
        >
          <RefreshCw size={24} />
        </button>
        
        <button 
          onClick={handleCapture}
          disabled={isInitializing || !!error}
          className="w-20 h-20 rounded-full border-4 border-white bg-white/10 flex items-center justify-center active:scale-90 transition disabled:opacity-50 group"
        >
          <div className="w-16 h-16 bg-white rounded-full group-hover:scale-95 transition-transform shadow-lg" />
        </button>
        
        <div className="w-14" /> {/* Visual Balance */}
      </div>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};