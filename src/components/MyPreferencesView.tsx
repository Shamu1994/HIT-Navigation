/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Coins, 
  MapPin, 
  ShieldCheck, 
  Droplet, 
  Zap, 
  Wifi, 
  Users, 
  RotateCcw, 
  CheckCircle,
  AlertTriangle 
} from 'lucide-react';
import { PreferenceWeights, INITIAL_WEIGHTS } from '../types';

interface MyPreferencesViewProps {
  initialPreferences: PreferenceWeights;
  onSavePreferences: (preferences: PreferenceWeights) => void;
}

export default function MyPreferencesView({
  initialPreferences,
  onSavePreferences
}: MyPreferencesViewProps) {
  const [preferences, setPreferences] = useState<PreferenceWeights>({ ...initialPreferences });
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Synchronize when outer values change
  useEffect(() => {
    setPreferences({ ...initialPreferences });
  }, [initialPreferences]);

  // Calculate the current active weights sum
  const totalWeight = 
    preferences.affordability +
    preferences.distance +
    preferences.security +
    preferences.water +
    preferences.electricity +
    preferences.internet +
    preferences.roomOccupancy;

  const handleSliderChange = (key: keyof PreferenceWeights, val: number) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: val,
    }));
    setSaveSuccess(false);
  };

  const handleReset = () => {
    setPreferences({ ...INITIAL_WEIGHTS });
    setSaveSuccess(false);
  };

  // Helper helper to scale weights uniformly to exactly 100%
  const handleAutoBalance = () => {
    const rawSum = 
      preferences.affordability +
      preferences.distance +
      preferences.security +
      preferences.water +
      preferences.electricity +
      preferences.internet +
      preferences.roomOccupancy;

    if (rawSum === 0) {
      setPreferences({ ...INITIAL_WEIGHTS });
      return;
    }

    const factor = 100 / rawSum;

    // Distribute remaining fractional rounding points to Affordability as it is the primary focus
    const balanced: PreferenceWeights = {
      affordability: Math.round(preferences.affordability * factor),
      distance: Math.round(preferences.distance * factor),
      security: Math.round(preferences.security * factor),
      water: Math.round(preferences.water * factor),
      electricity: Math.round(preferences.electricity * factor),
      internet: Math.round(preferences.internet * factor),
      roomOccupancy: Math.round(preferences.roomOccupancy * factor),
    };

    const newSum = 
      balanced.affordability +
      balanced.distance +
      balanced.security +
      balanced.water +
      balanced.electricity +
      balanced.internet +
      balanced.roomOccupancy;

    const diff = 100 - newSum;
    balanced.affordability += diff; // Adjust rounding margin

    setPreferences(balanced);
    setSaveSuccess(false);
  };

  const handleSave = () => {
    if (totalWeight !== 100) {
      // Highlight weights need balancing, but allow saving by auto-balancing if selected
      alert("Notice: Your factor weights MUST total exactly 100% before saving. Clicking OK will automatically balance them for you.");
      handleAutoBalance();
      return;
    }
    
    onSavePreferences(preferences);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const factorConfig = [
    { key: 'affordability', label: 'Affordability', icon: Coins, color: 'text-emerald-500', bg: 'bg-emerald-50' },
    { key: 'distance', label: 'Distance from Campus', icon: MapPin, color: 'text-blue-500', bg: 'bg-blue-50' },
    { key: 'security', label: 'Security', icon: ShieldCheck, color: 'text-indigo-500', bg: 'bg-indigo-50' },
    { key: 'water', label: 'Water Availability', icon: Droplet, color: 'text-sky-500', bg: 'bg-sky-50' },
    { key: 'electricity', label: 'Electricity Reliability', icon: Zap, color: 'text-amber-500', bg: 'bg-amber-50' },
    { key: 'internet', label: 'Internet Connectivity', icon: Wifi, color: 'text-violet-500', bg: 'bg-violet-50' },
    { key: 'roomOccupancy', label: 'Room Occupancy', icon: Users, color: 'text-rose-500', bg: 'bg-rose-50' }
  ];

  const isValidSum = totalWeight === 100;

  return (
    <div className="flex-1 min-h-screen bg-gray-50/70 p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-3xl mx-auto bg-white p-6 sm:p-8 rounded-2xl border border-gray-100 shadow-xs space-y-6">
        
        {/* Header Block (Image 2 style) */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-50 pb-5 gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
              Rate the importance of each factor
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 font-medium">
              We use these weighting ratios to calculate your matched score across properties.
            </p>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <span className="text-sm font-semibold text-gray-600 block">Total Weight:</span>
            <span className={`text-base sm:text-lg font-black ${isValidSum ? 'text-green-600' : 'text-amber-600'} flex items-center space-x-1`}>
              <span>{totalWeight}%</span>
              {isValidSum ? (
                <CheckCircle className="w-4 h-4 text-green-600 fill-green-50" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-500 fill-amber-50 animate-bounce" />
              )}
            </span>
          </div>
        </div>

        {saveSuccess && (
          <div className="p-3 bg-green-50 text-green-700 text-xs sm:text-sm font-bold rounded-xl border border-green-150 text-center flex items-center justify-center space-x-2">
            <span>✓ Preference weights updated successfully! Match metrics have been recalculated.</span>
          </div>
        )}

        {!isValidSum && (
          <div className="p-4 bg-amber-50/80 rounded-xl border border-amber-100 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
            <div className="flex items-start space-x-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-amber-800 leading-tight">Weights MUST sum up to 100%</p>
                <p className="text-xs text-amber-600 font-semibold mt-0.5">
                  Your sliders currently add up to <span className="font-extrabold">{totalWeight}%</span>. Tap "Auto-Balance Weights" below to resolve automatically.
                </p>
              </div>
            </div>
            
            <button
              onClick={handleAutoBalance}
              type="button"
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg transition-all shadow-3xs cursor-pointer select-none shrink-0"
            >
              Auto-Balance
            </button>
          </div>
        )}

        {/* Factors Weight Grid (Image 2 Rows) */}
        <div className="border border-gray-100/90 rounded-2xl overflow-hidden divide-y divide-gray-50/80">
          <div className="grid grid-cols-12 bg-gray-50/50 px-5 py-3.5 text-xs font-bold text-gray-400 uppercase tracking-widest leading-none">
            <div className="col-span-4 sm:col-span-3">Criterion</div>
            <div className="col-span-5 sm:col-span-7 text-center">Weight (%)</div>
            <div className="col-span-3 sm:col-span-2 text-right">Importance</div>
          </div>

          {factorConfig.map((item) => {
            const Icon = item.icon;
            const currentVal = preferences[item.key as keyof PreferenceWeights];
            return (
              <div key={item.key} className="grid grid-cols-12 px-5 py-4.5 items-center hover:bg-gray-50/10 transition-colors">
                
                {/* Criterion label + custom colored round icon block */}
                <div className="col-span-4 sm:col-span-3 flex items-center space-x-2 sm:space-x-3 pr-2 select-none">
                  <div className={`w-8.5 h-8.5 rounded-xl ${item.bg} flex items-center justify-center border border-gray-100`}>
                    <Icon className={`w-4.5 h-4.5 ${item.color}`} />
                  </div>
                  <span className="text-xs sm:text-xs font-bold text-gray-900 leading-tight block truncate">
                    {item.label}
                  </span>
                </div>

                {/* Weights interactive Range slider */}
                <div className="col-span-5 sm:col-span-7 flex items-center px-4">
                  <input
                    aria-label={`Weight for ${item.label}`}
                    type="range"
                    min="0"
                    max="50"
                    step="1"
                    value={currentVal}
                    onChange={(e) => handleSliderChange(item.key as keyof PreferenceWeights, parseInt(e.target.value))}
                    className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-blue-600 focus:outline-none"
                  />
                </div>

                {/* Output numeric value block */}
                <div className="col-span-3 sm:col-span-2 text-right">
                  <span className="text-sm sm:text-base font-black text-gray-900 leading-tight">
                    {currentVal}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Command bar (Image 2 Reset + Save Preferences actions) */}
        <div className="flex justify-between gap-4 pt-4 border-t border-gray-50">
          <button
            onClick={handleReset}
            type="button"
            className="px-6 py-3.5 border border-gray-250 hover:bg-gray-50 text-gray-700 font-bold text-sm rounded-xl transition-all shadow-3xs cursor-pointer flex items-center space-x-2 active:scale-95"
          >
            <RotateCcw className="w-4 h-4 text-gray-500" />
            <span>Reset</span>
          </button>

          <button
            onClick={handleSave}
            type="button"
            id="btn-save-preferences-submit"
            className="flex-1 max-w-sm px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl transition-all shadow-xs hover:shadow-md cursor-pointer text-center select-none active:scale-95"
          >
            Save Preferences
          </button>
        </div>

      </div>
    </div>
  );
}
