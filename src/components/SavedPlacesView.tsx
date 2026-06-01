/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Bookmark, MapPin, Star, Sparkles, MessageSquare } from 'lucide-react';
import { Accommodation } from '../types';

interface SavedPlacesViewProps {
  accommodations: Accommodation[];
  savedIds: string[];
  onSelectProperty: (propertyId: string) => void;
  onRemoveBookmark: (propertyId: string) => void;
}

export default function SavedPlacesView({
  accommodations,
  savedIds,
  onSelectProperty,
  onRemoveBookmark
}: SavedPlacesViewProps) {
  
  const savedAccommodations = accommodations.filter(item => savedIds.includes(item.id));

  return (
    <div className="flex-1 min-h-screen bg-gray-50/70 p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight flex items-center space-x-2">
            <Bookmark className="w-6 h-6 text-blue-600 fill-blue-50/40" />
            <span>Saved Places</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 font-medium mt-1">
            Bookmark your top student accommodation options for quick comparisons later.
          </p>
        </div>

        {savedAccommodations.length === 0 ? (
          <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center shadow-xs">
            <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Bookmark className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 tracking-tight">Your bookmarks library is empty</h3>
            <p className="text-sm text-gray-500 mt-1 max-w-sm mx-auto">
              Browse student housing, open property details, and hit the <b>"Save"</b> ribbon button to queue them up here!
            </p>
            <button
              onClick={() => onSelectProperty('')} // Navigate to list
              type="button"
              className="mt-4 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-all shadow-sm cursor-pointer select-none"
            >
              Start Browsing Now
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {savedAccommodations.map((place) => (
              <div
                key={place.id}
                className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Photo cover */}
                  <div className="relative h-48 w-full bg-gray-100 overflow-hidden">
                    <img
                      referrerPolicy="no-referrer"
                      src={place.images[0]}
                      alt={place.name}
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() => onRemoveBookmark(place.id)}
                      type="button"
                      aria-label="Remove bookmark"
                      className="absolute top-3 right-3 p-2 bg-white/95 hover:bg-white text-blue-600 hover:text-blue-700 rounded-xl shadow-sm transition-all cursor-pointer active:scale-90"
                    >
                      <Bookmark className="w-4 h-4 fill-current" />
                    </button>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-gray-950 text-lg leading-snug hover:text-blue-600 transition-colors cursor-pointer" onClick={() => onSelectProperty(place.id)}>
                          {place.name}
                        </h3>
                        <div className="flex items-center text-gray-400 space-x-1 text-xs mt-1 font-semibold">
                          <MapPin className="w-3.5 h-3.5 text-gray-400" />
                          <span>{place.distance} km from campus</span>
                        </div>
                      </div>

                      <div className="flex items-center text-amber-500 space-x-0.5 text-sm font-bold shrink-0">
                        <Star className="w-4 h-4 fill-current" />
                        <span className="text-gray-900">{place.rating}</span>
                      </div>
                    </div>

                    <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed font-medium">
                      {place.description}
                    </p>
                  </div>
                </div>

                {/* Footer Commands */}
                <div className="border-t border-gray-50 px-5 py-4 bg-gray-50/20 flex items-center justify-between">
                  <span className="text-base font-black text-gray-900 tracking-tight">
                    R{place.price.toLocaleString()} <span className="text-[10px] font-medium text-gray-400">/ mo</span>
                  </span>

                  <button
                    onClick={() => onSelectProperty(place.id)}
                    type="button"
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-3xs transition-all active:scale-95 cursor-pointer"
                  >
                    View Details
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
