import React, { useRef, useEffect, useState, useCallback } from 'react';
import { RefreshCw, X, Camera as CameraIcon, AlertCircle } from 'lucide-react';

interface CameraCaptureProps {
  onCapture: (imageBase64: string) => void;
  onClose: () => void;
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [error, setError] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    setIsInitializing(true);
    setError(null);
    stopCamera();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError("Your browser doesn't support camera access or you're not on a secure (HTTPS) connection.");
      setIsInitializing(false);
      return;
    }

    try {
      const constraints: MediaStreamConstraints = {
        video: { 
          facingMode: { ideal: facingMode },
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      };

      const newStream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = newStream;

      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
        // On mobile, play() must be handled carefully
        try {
          await videoRef.current.play();
        } catch (playErr) {
          console.error("Video play failed:", playErr);
          // If auto-play fails, we might need a user gesture, 
          // but since this is inside a component mounted via click, it usually works.
        }
      }
    } catch (err: any) {
      console.error("Error accessing camera:", err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError("Camera permission was denied. Please allow camera access in your browser settings and try again.");
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setError("No camera found on this device.");
      } else {
        setError("Could not start the camera. Please ensure no other app is using it.");
      }
    } finally {
      setIsInitializing(false);
    }
  }, [facingMode, stopCamera]);

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, [startCamera, stopCamera]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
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
          <div className="text-white p-6 text-center max-w-sm">
            <div className="bg-red-500/10 border border-red-500/30 p-6 rounded-3xl mb-6">
              <AlertCircle size={40} className="mx-auto mb-4 text-red-400" />
              <h4 className="text-lg font-bold mb-2">Camera Error</h4>
              <p className="text-sm text-red-100/70">{error}</p>
            </div>
            <button 
              onClick={onClose}
              className="px-8 py-3 bg-white text-black rounded-2xl font-bold shadow-lg active:scale-95 transition"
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
            className={`w-full h-full object-cover transition-opacity duration-500 ${isInitializing ? 'opacity-0' : 'opacity-100'}`}
          />
        )}
        
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-3 bg-black/40 backdrop-blur-md text-white rounded-full hover:bg-black/60 transition active:scale-90"
        >
          <X size={24} />
        </button>
      </div>

      <div className="h-40 bg-zinc-950 flex items-center justify-around px-10 pb-10 pt-4">
        <button 
          onClick={toggleCamera}
          disabled={isInitializing || !!error}
          className="p-4 bg-zinc-800/80 backdrop-blur-sm rounded-full text-white active:scale-90 transition disabled:opacity-30"
          title="Switch Camera"
        >
          <RefreshCw size={28} />
        </button>
        
        <button 
          onClick={handleCapture}
          disabled={isInitializing || !!error}
          className="w-24 h-24 rounded-full border-4 border-white bg-white/10 flex items-center justify-center active:scale-90 transition disabled:opacity-30 group shadow-2xl"
        >
          <div className="w-20 h-20 bg-white rounded-full group-hover:scale-95 transition-transform" />
        </button>
        
        <div className="w-16" /> {/* Spacer for UI balance */}
      </div>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};