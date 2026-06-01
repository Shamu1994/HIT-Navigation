/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { Trophy, ArrowUpRight, Star, MapPin } from 'lucide-react';
import { Accommodation, PreferenceWeights, calculateMatchScore } from '../types';

interface RecommendationsViewProps {
  accommodations: Accommodation[];
  userPreferences: PreferenceWeights;
  onSelectProperty: (propertyId: string) => void;
}

export default function RecommendationsView({
  accommodations,
  userPreferences,
  onSelectProperty
}: RecommendationsViewProps) {
  
  // Rank properties based on calculated match scores from user preferences
  const rankedProperties = useMemo(() => {
    return accommodations.map(item => {
      const match = calculateMatchScore(item, userPreferences);
      return { ...item, matchScore: match };
    })
    .sort((a, b) => b.matchScore - a.matchScore);
  }, [userPreferences]);

  // Medals rendering helper
  const renderRankBadge = (rankIdx: number) => {
    if (rankIdx === 0) { // Gold medal
      return (
        <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center border border-amber-205 shadow-sm">
          <span className="text-sm font-black text-amber-700">🥇</span>
        </div>
      );
    }
    if (rankIdx === 1) { // Silver medal
      return (
        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center border border-slate-205 shadow-sm">
          <span className="text-sm font-black text-slate-700">🥈</span>
        </div>
      );
    }
    if (rankIdx === 2) { // Bronze medal
      return (
        <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center border border-amber-100 shadow-sm">
          <span className="text-sm font-black text-amber-850">🥉</span>
        </div>
      );
    }
    return (
      <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center border border-gray-150">
        <span className="text-xs font-bold text-gray-500">{rankIdx + 1}</span>
      </div>
    );
  };

  return (
    <div className="flex-1 min-h-screen bg-gray-50/70 p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Blue Trophy Top banner card (Image 4 Banner layout) */}
        <div className="bg-blue-50/90 border border-blue-100/50 p-5 sm:p-6 rounded-2xl flex items-center space-x-4 shadow-3xs">
          <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm">
            <Trophy className="w-6 h-6 fill-current text-white/90" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-gray-900 tracking-tight leading-none">
              Top Recommendations
            </h1>
            <p className="text-xs sm:text-xs text-blue-700 font-semibold mt-1">
              Based on your custom weights, these are the best matched student properties.
            </p>
          </div>
        </div>

        {/* Ranked Accommodation List Table (Image 4 format) */}
        <div className="bg-white rounded-2xl border border-gray-100/90 overflow-hidden shadow-xs">
          {/* Header row */}
          <div className="grid grid-cols-12 bg-gray-50/40 px-5 sm:px-6 py-4 border-b border-gray-50 text-xs font-bold text-gray-400 uppercase tracking-widest leading-none">
            <div className="col-span-1.5 sm:col-span-1 text-center">Rank</div>
            <div className="col-span-5 sm:col-span-5">Accommodation</div>
            <div className="col-span-3 sm:col-span-3 text-center">Match Score</div>
            <div className="col-span-2.5 sm:col-span-1.5 text-right">Price</div>
            <div className="col-span-0 hidden sm:block sm:col-span-1.5 text-right">Distance</div>
          </div>

          {/* Table rows listings */}
          <div className="divide-y divide-gray-100">
            {rankedProperties.map((place, index) => {
              // Custom matching color for percentage weights
              let barColor = 'bg-red-500';
              if (place.matchScore >= 80) barColor = 'bg-green-500';
              else if (place.matchScore >= 60) barColor = 'bg-amber-500';

              return (
                <div 
                  key={place.id}
                  onClick={() => onSelectProperty(place.id)}
                  className="grid grid-cols-12 px-5 sm:px-6 py-4.5 items-center hover:bg-gray-50/20 cursor-pointer transition-colors group"
                >
                  {/* Rank Column */}
                  <div className="col-span-1.5 sm:col-span-1 flex items-center justify-center shrink-0 select-none pr-1">
                    {renderRankBadge(index)}
                  </div>

                  {/* Accommodation Title, Thumbnail & Distance Subtitle Column */}
                  <div className="col-span-5 sm:col-span-5 flex items-center space-x-3 pr-2 min-w-0">
                    <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden shrink-0 border border-gray-100/60">
                      <img referrerPolicy="no-referrer" src={place.images[0]} alt={place.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0 leading-tight">
                      <span className="text-xs sm:text-sm font-extrabold text-gray-950 group-hover:text-blue-600 transition-colors truncate block">
                        {place.name}
                      </span>
                      <span className="text-[10px] text-gray-400 font-semibold block mt-0.5">
                        {place.roomType} room setup
                      </span>
                      <span className="text-[10px] text-gray-400 font-medium sm:hidden block mt-0.5">
                        ✦ {place.distance} km away
                      </span>
                    </div>
                  </div>

                  {/* Match Score Progress bar column */}
                  <div className="col-span-3 sm:col-span-3 flex flex-col justify-center px-2">
                    <div className="flex items-center space-x-2.5">
                      <div className="hidden sm:block flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${barColor} transition-all duration-500`}
                          style={{ width: `${place.matchScore}%` }}
                        />
                      </div>
                      <span className={`text-xs sm:text-sm font-black shrink-0 ${
                        place.matchScore >= 80 ? 'text-green-600' : place.matchScore >= 60 ? 'text-amber-600' : 'text-red-500'
                      }`}>
                        {place.matchScore}%
                      </span>
                    </div>
                  </div>

                  {/* Price column */}
                  <div className="col-span-2.5 sm:col-span-1.5 text-right font-black text-xs sm:text-sm text-gray-900 tracking-tight pr-1">
                    R{place.price.toLocaleString()}
                  </div>

                  {/* Distance (desktop visible only) */}
                  <div className="col-span-0 hidden sm:block sm:col-span-1.5 text-right font-bold text-xs text-gray-500">
                    {place.distance} km
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dynamic Tips Panel */}
        <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
          <p className="text-[11px] text-gray-400 font-bold uppercase tracking-widest block leading-none mb-1">Preferences Tip</p>
          <p className="text-xs text-gray-500 leading-normal">
            Want to see a specific property rise in rank? Update your <button type="button" onClick={() => onSelectProperty('')} className="text-blue-600 font-bold hover:underline">My Preferences</button> criteria! For example, maximize the <b>"Affordability"</b> weight to bump budget-friendly properties up, or raise <b>"Distance from Campus"</b> to favor accommodations located under 0.8 km.
          </p>
        </div>

      </div>
    </div>
  );
}
