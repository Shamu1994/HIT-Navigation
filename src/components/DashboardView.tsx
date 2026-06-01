/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, MapPin, Star, Bell, Menu, ArrowRight } from 'lucide-react';
import { Accommodation } from '../types';

interface DashboardViewProps {
  accommodations: Accommodation[];
  onNavigateScreen: (screen: string, activeId?: string) => void;
  savedCount: number;
  comparedCount: number;
  reviewsCount: number;
  onToggleMobileMenu: () => void;
  userName: string;
}

export default function DashboardView({
  accommodations,
  onNavigateScreen,
  savedCount,
  comparedCount,
  reviewsCount,
  onToggleMobileMenu,
  userName
}: DashboardViewProps) {
  const [quickSearchLocation, setQuickSearchLocation] = useState('');
  const [quickPriceFilter, setQuickPriceFilter] = useState('Any Price');

  const popularAccommodations = accommodations.slice(0, 3); // Sunrise, Green Valley, Campus View

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigateScreen('search');
  };

  return (
    <div className="flex-1 min-h-screen bg-gray-50/70 p-4 sm:p-6 lg:p-8 font-sans">
      {/* Top Welcome Bar (Image 6 Header) */}
      <header className="flex items-center justify-between mb-8 pb-4 border-b border-gray-100">
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            className="p-2 -ml-2 text-gray-600 hover:text-gray-900 lg:hidden cursor-pointer hover:bg-gray-100 rounded-lg"
            aria-label="Open mobile menu"
          >
            <Menu className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight" id="header-welcome-greeting">
              Welcome, {userName || 'John Doe'}
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 font-medium">Find your home away from home</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => alert("Notification center: No new announcements at this moment.")}
          className="p-2.5 bg-white border border-gray-100 text-gray-600 hover:text-blue-600 rounded-xl hover:shadow-xs transition-all relative cursor-pointer"
          aria-label="Notifications"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white animate-pulse" />
        </button>
      </header>

      {/* 4 Metric KPI Cards (Image 6 Visual Blueprint) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { 
            value: savedCount, 
            label: 'Saved Accommodations', 
            color: 'text-blue-600', 
            bg: 'bg-blue-50/40', 
            border: 'border-blue-100/30',
            screenToNav: 'saved' 
          },
          { 
            value: comparedCount, 
            label: 'Compared Alternatives', 
            color: 'text-fuchsia-600', 
            bg: 'bg-fuchsia-50/40',
            border: 'border-fuchsia-100/30',
            screenToNav: 'search' 
          },
          { 
            value: 5, 
            label: 'Recommendations Offered', 
            color: 'text-emerald-600', 
            bg: 'bg-emerald-50/40',
            border: 'border-emerald-100/30',
            screenToNav: 'recommendations' 
          },
          { 
            value: reviewsCount, 
            label: 'Reviews Submitted', 
            color: 'text-amber-600', 
            bg: 'bg-amber-50/40',
            border: 'border-amber-100/30',
            screenToNav: 'profile' 
          }
        ].map((card, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onNavigateScreen(card.screenToNav)}
            className={`flex flex-col text-left p-5 sm:p-6 bg-white border border-gray-100/80 rounded-2xl shadow-xs hover:shadow-md transition-all group hover:border-gray-200 duration-200 cursor-pointer`}
          >
            <span className={`text-4xl font-extrabold tracking-tight ${card.color} block mb-2`}>
              {card.value}
            </span>
            <span className="text-xs sm:text-xs font-semibold text-gray-500 uppercase tracking-wider group-hover:text-gray-700">
              {card.label}
            </span>
          </button>
        ))}
      </section>

      {/* Quick Search Action Bar (Image 6 Design Layout) */}
      <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs mb-8">
        <h2 className="text-lg font-bold text-gray-950 tracking-tight mb-4">Quick Search</h2>
        <form onSubmit={handleQuickSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
              <MapPin className="h-5 w-5 text-gray-400" />
            </span>
            <input
              type="text"
              placeholder="Enter location (e.g., Main Campus)"
              value={quickSearchLocation}
              onChange={(e) => setQuickSearchLocation(e.target.value)}
              className="block w-full pl-11 pr-3 py-3.5 border border-gray-100 rounded-xl text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50/40 font-medium"
            />
          </div>

          <div className="w-full sm:w-48">
            <label className="sr-only">Price select</label>
            <select
              value={quickPriceFilter}
              onChange={(e) => setQuickPriceFilter(e.target.value)}
              className="block w-full px-4 py-3.5 border border-gray-100 rounded-xl text-sm text-gray-600 bg-gray-50/40 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium"
            >
              <option>Any Price</option>
              <option>Under $2,200</option>
              <option>Under $2,500</option>
              <option>Under $3,000</option>
            </select>
          </div>

          <button
            type="submit"
            id="btn-quick-search-submit"
            className="py-3.5 px-8 font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl text-sm shadow-sm hover:shadow transition-colors duration-150 cursor-pointer flex items-center justify-center space-x-2"
          >
            <Search className="w-4 h-4" />
            <span>Search</span>
          </button>
        </form>
      </section>

      {/* Popular Near You Slider/Grid Section (Image 6 Bottom Layout) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-950 tracking-tight">Popular Near You</h2>
          <button
            onClick={() => onNavigateScreen('search')}
            type="button"
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center space-x-1 hover:underline cursor-pointer"
          >
            <span>View all</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {popularAccommodations.map((place) => (
            <div
              key={place.id}
              onClick={() => onNavigateScreen('detail', place.id)}
              className="group bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
            >
              {/* Image slot */}
              <div className="relative h-48 w-full bg-gray-100 overflow-hidden">
                <img
                  referrerPolicy="no-referrer"
                  src={place.images[0]}
                  alt={place.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-xs py-1 px-2.5 rounded-lg text-xs font-bold text-gray-900 shadow-sm">
                  {`$${place.price.toLocaleString()} / mo`}
                </div>
              </div>

              {/* Info content */}
              <div className="p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors truncate">
                    {place.name}
                  </h3>
                  <div className="flex items-center text-amber-500 space-x-0.5 flex-shrink-0">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <span className="text-xs font-bold text-gray-900">{place.rating}</span>
                  </div>
                </div>

                <div className="flex items-center text-gray-500 space-x-1 text-xs">
                  <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="truncate">{place.distance} km from campus</span>
                </div>

                <div className="flex gap-1.5 pt-2">
                  {Object.entries(place.amenities)
                    .filter(([_, value]) => value === true)
                    .slice(0, 3)
                    .map(([key]) => (
                      <span
                        key={key}
                        className="px-2 py-0.5 bg-gray-50 text-[10px] font-semibold text-gray-500 border border-gray-100 rounded-md capitalize"
                      >
                        {key === 'wifi' ? 'Wi-Fi' : key}
                      </span>
                    ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
