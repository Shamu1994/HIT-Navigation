/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ArrowLeft, 
  MapPin, 
  Star, 
  Wifi, 
  Droplet, 
  Zap, 
  Shield, 
  User, 
  ChevronLeft, 
  ChevronRight, 
  Bookmark, 
  MessageSquare, 
  CreditCard 
} from 'lucide-react';
import { Accommodation, PreferenceWeights, calculateMatchScore } from '../types';

interface DetailViewProps {
  property: Accommodation;
  userPreferences: PreferenceWeights;
  onBack: () => void;
  isBookmarked: boolean;
  onToggleBookmark: (propertyId: string) => void;
  onMessageLandlord: (propertyId: string) => void;
  onOpenStripeCheckout: (property: Accommodation) => void;
}

export default function DetailView({
  property,
  userPreferences,
  onBack,
  isBookmarked,
  onToggleBookmark,
  onMessageLandlord,
  onOpenStripeCheckout
}: DetailViewProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const matchScore = calculateMatchScore(property, userPreferences);

  const handlePrevImage = () => {
    setActiveImageIndex((prev) => (prev === 0 ? property.images.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setActiveImageIndex((prev) => (prev === property.images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="flex-1 min-h-screen bg-gray-50/70 p-4 sm:p-6 lg:p-8 font-sans">
      {/* Back CTA bar */}
      <button
        onClick={onBack}
        type="button"
        className="mb-6 flex items-center space-x-2 text-sm font-semibold text-gray-600 hover:text-blue-600 cursor-pointer self-start transition-colors active:translate-x-[-2px]"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to lists</span>
      </button>

      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-xs space-y-8">
        
        {/* Main Columns Grid of Detail (Image 1 top portion) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* Left Column: Big Property picture and carousel */}
          <div className="space-y-4">
            <div className="relative h-64 sm:h-96 rounded-2xl overflow-hidden bg-gray-100 border border-gray-100">
              <img
                referrerPolicy="no-referrer"
                src={property.images[activeImageIndex]}
                alt={`${property.name} internal layout`}
                className="w-full h-full object-cover transition-all duration-300"
              />
              
              {/* Previous / Next Arrow handles on main photo */}
              <button
                type="button"
                onClick={handlePrevImage}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2 bg-white/90 backdrop-blur-xs rounded-full shadow-sm text-gray-800 hover:bg-white hover:text-blue-600 hover:scale-105 transition-all cursor-pointer"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNextImage}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-white/90 backdrop-blur-xs rounded-full shadow-sm text-gray-800 hover:bg-white hover:text-blue-600 hover:scale-105 transition-all cursor-pointer"
                aria-label="Next image"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Thumbnail Gallery beneath the main photo with chevron indicators (Image 1 layout) */}
            <div className="flex items-center justify-between gap-2.5 px-2">
              <button
                type="button"
                onClick={handlePrevImage}
                className="text-blue-600 p-1 bg-blue-50/50 hover:bg-blue-50 border border-blue-100/30 rounded-lg cursor-pointer transition-all shrink-0"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex-1 flex gap-2 overflow-x-auto justify-center scrollbar-none py-1">
                {property.images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveImageIndex(i)}
                    className={`relative w-24 h-16 rounded-xl overflow-hidden border-2 bg-gray-50 flex-shrink-0 transition-all ${
                      i === activeImageIndex ? 'border-blue-600 scale-[1.02]' : 'border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    <img referrerPolicy="no-referrer" src={img} alt="Interior option" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleNextImage}
                className="text-blue-600 p-1 bg-blue-50/50 hover:bg-blue-50 border border-blue-100/30 rounded-lg cursor-pointer transition-all shrink-0"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Column: Title Info tags and preference Match scores */}
          <div className="space-y-6">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl sm:text-3.5xl font-extrabold text-gray-900 tracking-tight">
                  {property.name}
                </h1>
                
                <div className="flex items-center space-x-1 hover:underline cursor-pointer text-amber-500 shrink-0">
                  <Star className="w-4.5 h-4.5 fill-current" />
                  <span className="text-sm font-bold text-gray-900 leading-none">{property.rating}</span>
                  <span className="text-xs text-blue-600 font-semibold" style={{ textDecorationColor: '#3b82f6' }}>({property.reviewsCount} reviews)</span>
                </div>
              </div>

              {/* Proximity coordinate descriptor */}
              <div className="flex items-center text-gray-500 space-x-1.5 text-sm font-semibold">
                <MapPin className="w-4 h-4 text-blue-500" />
                <span>{property.distance} km from campus</span>
              </div>

              <div className="pt-2">
                <p className="text-3xl font-black text-gray-900 tracking-tight">
                  R{property.price.toLocaleString()} <span className="text-sm font-medium text-gray-400">/ month</span>
                </p>
              </div>
            </div>

            {/* Structured badge list of amenities and occupancies */}
            <div className="flex flex-wrap gap-2.5">
              {[
                { label: 'Wi-Fi', icon: Wifi, available: property.amenities.wifi },
                { label: 'Water', icon: Droplet, available: property.amenities.water },
                { label: 'Electricity', icon: Zap, available: property.amenities.electricity },
                { label: 'Security', icon: Shield, available: property.amenities.security },
                { label: `${property.roomType} Room`, icon: User, available: true }
              ].map((badge, idx) => (
                <div
                  key={idx}
                  className={`flex items-center space-x-2 px-4 py-2.5 border rounded-xl text-xs font-bold shadow-3xs ${
                    badge.available
                      ? 'bg-blue-50/40 text-blue-600 border-blue-100/40'
                      : 'bg-gray-50/50 text-gray-300 border-gray-100 line-through'
                  }`}
                >
                  <badge.icon className="w-4.5 h-4.5" />
                  <span>{badge.label}</span>
                </div>
              ))}
            </div>

            {/* Custom Preference matching score Card (Image 1 Right Portion) */}
            <div className="p-5 bg-blue-50/40 rounded-2xl border border-blue-100/20 shadow-3xs space-y-3">
              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
                <span className="text-gray-900">Your Match <span className="text-gray-400 font-medium">(based on preferences)</span></span>
              </div>
              
              <div className="space-y-2">
                <span className="text-xl sm:text-2xl font-extrabold text-blue-600 tracking-tight block">
                  {matchScore}% Match
                </span>
                
                {/* Dynamically scaled match horizontal gauge */}
                <div className="w-full bg-gray-250/50 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-green-500 h-full rounded-full transition-all duration-700"
                    style={{ width: `${matchScore}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Primary Action bar (Image 1 actions + payment integration) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <button
                onClick={() => onToggleBookmark(property.id)}
                type="button"
                className={`py-3.5 px-6 font-bold rounded-xl text-sm transition-all shadow-3xs active:scale-95 cursor-pointer flex items-center justify-center space-x-2 border ${
                  isBookmarked
                    ? 'bg-blue-500 hover:bg-blue-600 text-white border-blue-500'
                    : 'bg-blue-600 hover:bg-blue-700 text-white border-blue-600'
                }`}
              >
                <Bookmark className={`w-4.5 h-4.5 ${isBookmarked ? 'fill-current' : ''}`} />
                <span>{isBookmarked ? 'Saved' : 'Save'}</span>
              </button>

              <button
                onClick={() => onMessageLandlord(property.id)}
                type="button"
                className="py-3.5 px-6 font-bold text-gray-700 hover:text-blue-600 bg-white border border-gray-250 hover:border-blue-200 rounded-xl text-sm transition-all shadow-3xs active:scale-95 cursor-pointer flex items-center justify-center space-x-2"
              >
                <MessageSquare className="w-4.5 h-4.5 text-gray-500" />
                <span>Contact Landlord</span>
              </button>

              {/* Secure payment element styled after custom checkout standard */}
              <button
                onClick={() => onOpenStripeCheckout(property)}
                type="button"
                id="btn-stripe-pay-direct"
                className="sm:col-span-2 py-4 px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm shadow-sm transition-all active:scale-95 cursor-pointer flex items-center justify-center space-x-2 border border-emerald-600"
              >
                <CreditCard className="w-4.5 h-4.5 text-white" />
                <span>Secure Deposit Payment with Stripe</span>
              </button>
            </div>

          </div>

        </div>

        {/* Bottom portion of details: Description (Image 1 and specs) */}
        <div className="grid grid-cols-1 gap-6 pt-6 border-t border-gray-50">
          <div className="bg-gray-50/50 p-5 rounded-2xl border border-gray-100 space-y-3">
            <h2 className="text-lg font-bold text-gray-950 tracking-tight">Description</h2>
            <p className="text-sm text-gray-600 leading-relaxed font-medium">
              {property.description}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-4 bg-white rounded-xl border border-gray-100 flex items-center space-x-3 shadow-3xs">
              <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 shrink-0 font-bold">
                L
              </div>
              <div className="min-w-0">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block leading-none">Your Landlord</span>
                <span className="text-sm font-bold text-gray-900 truncate block mt-0.5">{property.landlord.name}</span>
                <span className={`text-[10px] font-bold ${property.landlord.online ? 'text-green-500' : 'text-gray-400'} block mt-0.5`}>
                  ● {property.landlord.online ? 'Online now' : 'Offline'}
                </span>
              </div>
            </div>

            <div className="p-4 bg-white rounded-xl border border-gray-100 flex items-center space-x-3 shadow-3xs">
              <div className="w-10 h-10 rounded-full bg-fuchsia-50 flex items-center justify-center text-fuchsia-600 shrink-0 font-bold">
                R
              </div>
              <div className="min-w-0">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block leading-none">Room Layout</span>
                <span className="text-sm font-bold text-gray-900 block mt-0.5">{property.roomType} room setup</span>
                <span className="text-[10px] text-gray-400 block mt-0.5">Fully furnished options</span>
              </div>
            </div>

            <div className="p-4 bg-white rounded-xl border border-gray-100 flex items-center space-x-3 shadow-3xs">
              <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0 font-bold">
                S
              </div>
              <div className="min-w-0">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block leading-none">Safety Status</span>
                <span className="text-sm font-bold text-gray-900 block mt-0.5">Highly Secured Zone</span>
                <span className="text-[10px] text-emerald-600 block mt-0.5">✓ Biometric entry systems</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
