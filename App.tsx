import { useState } from 'react';
import { Camera, MapPin, Leaf, Loader2, AlertTriangle } from 'lucide-react';
import { CameraCapture } from './components/CameraCapture';
import { AnalysisResult } from './components/AnalysisResult';
import { analyzeFarmImage } from './services/geminiService';
import { AppState, AnalysisResult as AnalysisResultType, LocationData } from './types';

function App() {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [analysisData, setAnalysisData] = useState<AnalysisResultType | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [location, setLocation] = useState<LocationData | null>(null);

  const startProcess = async () => {
    // Try to get location first, but don't block heavily on it
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        (err) => {
          console.log("Geolocation skipped or denied:", err);
          // Continue anyway
        },
        { timeout: 5000 }
      );
    }
    setAppState(AppState.CAMERA);
  };

  const handleImageCaptured = async (base64Image: string) => {
    setAppState(AppState.ANALYZING);
    try {
      const result = await analyzeFarmImage(base64Image, location || undefined);
      setAnalysisData(result);
      setAppState(AppState.RESULTS);
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to analyze the image. Please try again or ensure the image is clear.");
      setAppState(AppState.ERROR);
    }
  };

  const resetApp = () => {
    setAppState(AppState.IDLE);
    setAnalysisData(null);
    setErrorMsg(null);
  };

  return (
    <div className="min-h-screen bg-stone-50 font-sans text-stone-900">
      {/* Header */}
      <header className="bg-white border-b border-stone-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-emerald-600 p-2 rounded-lg text-white">
              <Leaf size={20} fill="currentColor" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-emerald-950">AgroVision</h1>
          </div>
          {location && (
            <div className="flex items-center gap-1 text-xs text-stone-400 bg-stone-100 px-2 py-1 rounded-full">
              <MapPin size={12} />
              <span>GPS Active</span>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-2xl mx-auto">
        {appState === AppState.IDLE && (
          <div className="p-6 flex flex-col items-center justify-center min-h-[80vh] text-center space-y-8">
            <div className="space-y-4 max-w-sm">
              <div className="w-48 h-48 bg-emerald-100 rounded-full mx-auto flex items-center justify-center mb-6 shadow-inner">
                <Camera size={64} className="text-emerald-600" />
              </div>
              <h2 className="text-3xl font-bold text-stone-800">Smart Crop Advisor</h2>
              <p className="text-stone-600 leading-relaxed">
                Take a photo of your field or soil. Our AI will analyze the terrain and recommend the best crops for your land.
              </p>
            </div>

            <button
              onClick={startProcess}
              className="group relative w-full max-w-xs flex items-center justify-center gap-3 px-8 py-4 bg-emerald-600 text-white rounded-2xl text-lg font-semibold shadow-emerald-200 shadow-xl hover:bg-emerald-700 active:scale-95 transition-all"
            >
              <Camera className="w-6 h-6 group-hover:rotate-12 transition-transform" />
              <span>Scan Field</span>
            </button>
            
            <p className="text-xs text-stone-400 max-w-xs">
              Requires camera access. Location access is recommended for better climate accuracy.
            </p>
          </div>
        )}

        {appState === AppState.CAMERA && (
          <CameraCapture 
            onCapture={handleImageCaptured} 
            onClose={() => setAppState(AppState.IDLE)} 
          />
        )}

        {appState === AppState.ANALYZING && (
          <div className="fixed inset-0 bg-white/90 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-6 text-center">
            <div className="relative mb-8">
              <div className="absolute inset-0 bg-emerald-200 rounded-full blur-xl opacity-50 animate-pulse"></div>
              <Loader2 className="w-16 h-16 text-emerald-600 animate-spin relative z-10" />
            </div>
            <h3 className="text-2xl font-bold text-emerald-900 mb-2">Analyzing Soil...</h3>
            <p className="text-stone-500 animate-pulse">Identifying texture, moisture, and suitable crops.</p>
          </div>
        )}

        {appState === AppState.RESULTS && analysisData && (
          <AnalysisResult data={analysisData} onReset={resetApp} />
        )}

        {appState === AppState.ERROR && (
          <div className="p-6 flex flex-col items-center justify-center min-h-[60vh] text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-6 text-red-500">
              <AlertTriangle size={32} />
            </div>
            <h3 className="text-xl font-bold text-stone-800 mb-2">Analysis Failed</h3>
            <p className="text-stone-600 mb-8 max-w-xs mx-auto">
              {errorMsg || "Something went wrong. Please check your connection and try again."}
            </p>
            <button
              onClick={resetApp}
              className="px-6 py-3 bg-stone-800 text-white rounded-xl font-medium hover:bg-stone-700 transition"
            >
              Try Again
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;