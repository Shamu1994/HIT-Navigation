/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Search, 
  SlidersHorizontal, 
  MapPin, 
  Star, 
  Wifi, 
  Droplet, 
  Zap, 
  Shield, 
  ChevronsUpDown 
} from 'lucide-react';
import { Accommodation, PreferenceWeights, calculateMatchScore } from '../types';

interface SearchAccommodationViewProps {
  accommodations: Accommodation[];
  onSelectProperty: (propertyId: string) => void;
  userPreferences: PreferenceWeights;
}

export default function SearchAccommodationView({
  accommodations,
  onSelectProperty,
  userPreferences
}: SearchAccommodationViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState(3000);
  const [distanceRange, setDistanceRange] = useState('any'); // any, under-1, under-2, under-5
  const [selectedRoomTypes, setSelectedRoomTypes] = useState<string[]>([]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('relevance'); // relevance, price-asc, price-desc, rating
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Toggle checkboxes
  const handleRoomTypeChange = (type: string) => {
    setSelectedRoomTypes(prev => 
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const handleAmenityChange = (amenity: string) => {
    setSelectedAmenities(prev => 
      prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
    );
  };

  const resetFilters = () => {
    setSearchQuery('');
    setMaxPrice(3000);
    setDistanceRange('any');
    setSelectedRoomTypes([]);
    setSelectedAmenities([]);
    setSortBy('relevance');
  };

  // Dynamically filter and sort property lists
  const filteredAccommodations = useMemo(() => {
    return accommodations.map(item => {
      // pre-calculate current match percentage based on active preference sliders
      const currentMatch = calculateMatchScore(item, userPreferences);
      return { ...item, calculatedMatch: currentMatch };
    })
    .filter(item => {
      // 1. Text Search matching name or description
      const searchLower = searchQuery.toLowerCase();
      const matchText = 
        item.name.toLowerCase().includes(searchLower) || 
        item.description.toLowerCase().includes(searchLower);
      if (!matchText) return false;

      // 2. Pricing filter
      if (item.price > maxPrice) return false;

      // 3. Proximity distance from campus
      if (distanceRange === 'under-1' && item.distance > 1.0) return false;
      if (distanceRange === 'under-2' && item.distance > 2.0) return false;
      if (distanceRange === 'under-5' && item.distance > 5.0) return false;

      // 4. Room Type filters
      if (selectedRoomTypes.length > 0 && !selectedRoomTypes.includes(item.roomType)) return false;

      // 5. Hard Amenities checklist filters
      if (selectedAmenities.includes('wifi') && !item.amenities.wifi) return false;
      if (selectedAmenities.includes('water') && !item.amenities.water) return false;
      if (selectedAmenities.includes('electricity') && !item.amenities.electricity) return false;
      if (selectedAmenities.includes('security') && !item.amenities.security) return false;

      return true;
    })
    .sort((a, b) => {
      // Sorting criteria
      if (sortBy === 'relevance') {
        return b.calculatedMatch - a.calculatedMatch;
      }
      if (sortBy === 'price-asc') {
        return a.price - b.price;
      }
      if (sortBy === 'price-desc') {
        return b.price - a.price;
      }
      if (sortBy === 'rating') {
        return b.rating - a.rating;
      }
      return 0;
    });
  }, [searchQuery, maxPrice, distanceRange, selectedRoomTypes, selectedAmenities, sortBy, userPreferences]);

  const sidebarFilters = (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-gray-50">
        <h3 className="text-lg font-bold text-gray-900 tracking-tight">Filters</h3>
        <button 
          onClick={resetFilters}
          className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
        >
          Reset All
        </button>
      </div>

      {/* Price Range */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs font-semibold text-gray-500 uppercase tracking-wider">
          <span>Price Range</span>
          <span className="text-gray-900 font-bold lowercase">{`$0 - $${maxPrice.toLocaleString()}`}</span>
        </div>
        <input
          type="range"
          min="1800"
          max="5000"
          step="100"
          value={maxPrice}
          onChange={(e) => setMaxPrice(parseInt(e.target.value))}
          className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-blue-600 focus:outline-none"
        />
        <div className="flex justify-between text-[11px] text-gray-500 font-medium">
          <span>$1,800</span>
          <span>$5,000</span>
        </div>
      </div>

      {/* Distance from Campus */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">
          Distance from Campus
        </label>
        <select
          value={distanceRange}
          onChange={(e) => setDistanceRange(e.target.value)}
          className="block w-full px-3.5 py-2.5 bg-gray-50/50 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="any">Any distance</option>
          <option value="under-1">Under 1 km</option>
          <option value="under-2">Under 2 km</option>
          <option value="under-5">Under 5 km</option>
        </select>
      </div>

      {/* Room Type Checkbox List */}
      <div className="space-y-3">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">
          Room Type
        </span>
        <div className="space-y-2.5">
          {['Single', 'Sharing', 'Bachelor'].map((type) => (
            <label key={type} className="flex items-center space-x-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={selectedRoomTypes.includes(type)}
                onChange={() => handleRoomTypeChange(type)}
                className="w-4.5 h-4.5 bg-gray-50 border border-gray-300 rounded-md text-blue-600 focus:ring-blue-500/20 focus:ring-2"
              />
              <span className="text-sm font-medium text-gray-700">{type} Rooms</span>
            </label>
          ))}
        </div>
      </div>

      {/* Utilities/Amenities Checkbox List */}
      <div className="space-y-3">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">
          Amenities Required
        </span>
        <div className="space-y-2.5">
          {[
            { id: 'wifi', label: 'Wi-Fi Included', icon: Wifi },
            { id: 'water', label: 'Water Included', icon: Droplet },
            { id: 'electricity', label: 'Electricity Included', icon: Zap },
            { id: 'security', label: '24/7 Security guarding', icon: Shield }
          ].map((item) => (
            <label key={item.id} className="flex items-center space-x-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={selectedAmenities.includes(item.id)}
                onChange={() => handleAmenityChange(item.id)}
                className="w-4.5 h-4.5 bg-gray-50 border border-gray-300 rounded-md text-blue-600 focus:ring-blue-500/20 focus:ring-2"
              />
              <div className="flex items-center space-x-2">
                <item.icon className="w-4 h-4 text-gray-400" />
                <span className="text-sm font-medium text-gray-700">{item.label}</span>
              </div>
            </label>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() => setShowMobileFilters(false)}
        className="w-full py-3 bg-blue-600 text-white font-semibold text-sm rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
      >
        Apply Filters
      </button>
    </div>
  );

  return (
    <div className="flex-1 min-h-screen bg-gray-50/70 p-4 sm:p-6 lg:p-8 font-sans">
      {/* Search Header Container (Image 5 Top Search Field) */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs mb-8">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
              <Search className="h-5 w-5" />
            </span>
            <input
              type="text"
              placeholder="Search by location or accommodation name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-11 pr-3 py-3 border border-gray-150 rounded-xl text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50/20 font-medium"
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="px-4 py-3 bg-white border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 text-sm font-semibold flex items-center space-x-2 cursor-pointer transition-all active:scale-95"
            >
              <SlidersHorizontal className="w-4.5 h-4.5 text-gray-500" />
              <span>Filters</span>
            </button>

            <button
              onClick={() => {}}
              className="py-3 px-8 font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl text-sm shadow-xs hover:shadow-md transition-all active:scale-95 cursor-pointer"
            >
              Search
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Sidebar filter and listings list */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Left Filters card - Desktop view */}
        <aside className="hidden lg:block lg:col-span-1">
          {sidebarFilters}
        </aside>

        {/* Mobile slide-down Filters card */}
        {showMobileFilters && (
          <div className="block lg:hidden col-span-1 border border-gray-100 mb-4 animate-in slide-in-from-top duration-200">
            {sidebarFilters}
          </div>
        )}

        {/* Listings List - Right desktop columns */}
        <div className="lg:col-span-3 space-y-5">
          {/* List Metadata bar */}
          <div className="flex items-center justify-between bg-white px-5 py-3.5 rounded-2xl border border-gray-50">
            <span className="text-sm font-semibold text-gray-500">
              <span className="text-gray-950 font-extrabold text-base">{filteredAccommodations.length}</span> results found
            </span>

            <div className="flex items-center space-x-2">
              <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Sort by:</span>
              <div className="relative">
                <select
                  aria-label="Sort listings"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="appearance-none py-1.5 pl-3.5 pr-8 bg-gray-50 hover:bg-gray-100 border border-gray-100 text-xs font-semibold rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                  <option value="relevance">Relevance</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Rating</option>
                </select>
                <ChevronsUpDown className="w-3 h-3 absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* List Container */}
          {filteredAccommodations.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
              <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <SlidersHorizontal className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 tracking-tight">No properties matched</h3>
              <p className="text-sm text-gray-500 mt-1 max-w-sm mx-auto">
                Try widening your price limits, reducing amenity requirements, or modifying your accommodation preference weights.
              </p>
              <button
                onClick={resetFilters}
                className="mt-4 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl transition-all shadow-sm"
              >
                Clear all active filters
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAccommodations.map((place) => (
                <div
                  key={place.id}
                  className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col md:flex-row gap-5 items-stretch"
                >
                  {/* Left Column: Landscape visual photo */}
                  <div className="w-full md:w-56 h-40 rounded-xl bg-gray-100 overflow-hidden relative flex-shrink-0">
                    <img
                      referrerPolicy="no-referrer"
                      src={place.images[0]}
                      alt={place.name}
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                    <div className="absolute top-2.5 left-2.5 bg-blue-600 text-[10px] font-extrabold text-white px-2 py-1 rounded-md shadow-sm">
                      {place.calculatedMatch}% Match
                    </div>
                  </div>

                  {/* Middle Column: Details content */}
                  <div className="flex-1 flex flex-col justify-between py-1">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-lg font-bold text-gray-900 leading-tight">
                          {place.name}
                        </h4>
                        <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-[10px] font-extrabold rounded-md">
                          {place.roomType}
                        </span>
                      </div>

                      <div className="flex items-center text-gray-500 space-x-1 text-xs">
                        <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                        <span>{place.distance} km from campus</span>
                      </div>
                    </div>

                    {/* Amenities visual icon row (Image 5 style) */}
                    <div className="flex items-center gap-3 pt-3 md:pt-0">
                      {[
                        { key: 'wifi', icon: Wifi, label: 'Wi-Fi' },
                        { key: 'water', icon: Droplet, label: 'Water' },
                        { key: 'electricity', icon: Zap, label: 'Power' },
                        { key: 'security', icon: Shield, label: 'Armed Guard' }
                      ].map((badge) => {
                        const isAvailable = place.amenities[badge.key as keyof typeof place.amenities];
                        return (
                          <div
                            key={badge.key}
                            className={`flex items-center space-x-1 px-2.5 py-1 rounded-lg border text-xs font-semibold ${
                              isAvailable
                                ? 'bg-blue-50/50 text-blue-600 border-blue-100'
                                : 'bg-gray-50/55 text-gray-300 border-gray-100/60 line-through'
                            }`}
                          >
                            <badge.icon className="w-3.5 h-3.5" />
                            <span>{badge.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right Column: Pricing details and detail CTA */}
                  <div className="w-full md:w-44 flex md:flex-col justify-between md:justify-center items-center md:items-end border-t md:border-t-0 md:border-l border-gray-50 pt-4 md:pt-0 md:pl-5 flex-shrink-0">
                    <div className="text-left md:text-right md:mb-4 space-y-0.5">
                      <p className="text-xl font-black text-gray-900 tracking-tight">
                        R{place.price.toLocaleString()} <span className="text-xs font-medium text-gray-400 tracking-normal block md:inline">/ month</span>
                      </p>
                      <div className="flex items-center md:justify-end text-amber-500 space-x-0.5 text-sm">
                        <Star className="w-4 h-4 fill-current text-amber-500" />
                        <span className="font-bold text-gray-900">{place.rating}</span>
                        <span className="text-gray-400 text-xs">({place.reviewsCount} reviews)</span>
                      </div>
                    </div>

                    <button
                      onClick={() => onSelectProperty(place.id)}
                      className="px-5 py-2.5 border border-gray-250 text-gray-700 hover:text-blue-600 hover:bg-blue-50/40 hover:border-blue-200 rounded-xl text-xs font-bold transition-all shadow-3xs cursor-pointer active:scale-95"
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
    </div>
  );
}
