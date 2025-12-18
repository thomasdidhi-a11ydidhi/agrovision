import React from 'react';
import { AnalysisResult as IAnalysisResult } from '../types';
import { Sprout, Droplets, Thermometer, TrendingUp, CheckCircle2, BookOpen } from 'lucide-react';

interface AnalysisResultProps {
  data: IAnalysisResult;
  onReset: () => void;
}

export const AnalysisResult: React.FC<AnalysisResultProps> = ({ data, onReset }) => {
  return (
    <div className="max-w-2xl mx-auto p-4 pb-24 space-y-6">
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-emerald-100">
        <h2 className="text-2xl font-bold text-emerald-900 mb-4 flex items-center gap-2">
          <Sprout className="text-emerald-600" />
          Field Analysis
        </h2>
        
        <div className="grid gap-4 md:grid-cols-2">
          <div className="bg-stone-50 p-4 rounded-xl border border-stone-100">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Soil Type</span>
            <p className="text-lg font-medium text-stone-800">{data.soilType}</p>
          </div>
          <div className="bg-stone-50 p-4 rounded-xl border border-stone-100">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Condition</span>
            <p className="text-lg font-medium text-stone-800">{data.soilCondition}</p>
          </div>
        </div>
        
        <div className="mt-4 flex items-start gap-2 bg-blue-50 p-3 rounded-lg text-blue-800 text-sm">
          <Thermometer className="w-5 h-5 flex-shrink-0" />
          <p>{data.climateContext}</p>
        </div>
      </div>

      <h3 className="text-xl font-bold text-gray-800 px-1">Recommended Crops</h3>
      
      <div className="space-y-6">
        {data.recommendations.map((crop, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm overflow-hidden border border-emerald-50 hover:shadow-md transition-shadow">
            <div className="bg-emerald-600 px-4 py-3 flex justify-between items-center">
              <h4 className="text-white font-bold text-lg">{crop.name}</h4>
              <span className="bg-emerald-500 text-white text-xs px-2 py-1 rounded-full border border-emerald-400">
                {crop.difficulty}
              </span>
            </div>
            
            <div className="p-4 space-y-4">
              <p className="text-gray-600 text-sm leading-relaxed italic">
                "{crop.reason}"
              </p>
              
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-stone-50 p-2 rounded-lg">
                  <div className="flex justify-center text-blue-500 mb-1"><Droplets size={16} /></div>
                  <div className="text-[10px] text-gray-400 uppercase">Water</div>
                  <div className="text-sm font-medium text-gray-700">{crop.waterRequirement}</div>
                </div>
                <div className="bg-stone-50 p-2 rounded-lg">
                  <div className="flex justify-center text-amber-500 mb-1"><TrendingUp size={16} /></div>
                  <div className="text-[10px] text-gray-400 uppercase">Yield</div>
                  <div className="text-sm font-medium text-gray-700">{crop.estimatedYield}</div>
                </div>
                <div className="bg-stone-50 p-2 rounded-lg">
                  <div className="flex justify-center text-green-500 mb-1"><CheckCircle2 size={16} /></div>
                  <div className="text-[10px] text-gray-400 uppercase">Season</div>
                  <div className="text-sm font-medium text-gray-700">{crop.plantingSeason}</div>
                </div>
              </div>

              {/* Cultivation Steps Section */}
              <div className="mt-6 pt-4 border-t border-stone-100">
                <h5 className="text-sm font-bold text-emerald-800 flex items-center gap-2 mb-3">
                  <BookOpen size={16} />
                  How to make it grow
                </h5>
                <ul className="space-y-2">
                  {crop.cultivationSteps.map((step, sIndex) => (
                    <li key={sIndex} className="flex gap-3 text-sm text-stone-600 leading-snug">
                      <span className="flex-shrink-0 w-5 h-5 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center text-[10px] font-bold">
                        {sIndex + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={onReset}
        className="w-full py-4 bg-emerald-900 text-white rounded-xl font-semibold shadow-lg hover:bg-emerald-800 active:scale-95 transition-all fixed bottom-6 left-4 right-4 max-w-[calc(100%-2rem)] md:max-w-[42rem] md:left-1/2 md:-translate-x-1/2"
      >
        Scan Another Field
      </button>
    </div>
  );
};