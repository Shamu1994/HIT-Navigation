/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Building, 
  Plus, 
  Trash2, 
  Edit3, 
  Star, 
  MapPin, 
  Wifi, 
  Droplet, 
  Zap, 
  Shield, 
  X, 
  Save, 
  Sparkles,
  ArrowUpDown
} from 'lucide-react';
import { Accommodation, RoomType } from '../types';

interface ManageListingsViewProps {
  accommodations: Accommodation[];
  onCreateListing: (listing: Accommodation) => void;
  onUpdateListing: (listing: Accommodation) => void;
  onDeleteListing: (id: string) => void;
}

const DEFAULT_ROOM_IMAGES = [
  'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80'
];

export default function ManageListingsView({
  accommodations,
  onCreateListing,
  onUpdateListing,
  onDeleteListing
}: ManageListingsViewProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingListing, setEditingListing] = useState<Accommodation | null>(null);
  
  // Form State
  const [name, setName] = useState('');
  const [price, setPrice] = useState('2400');
  const [distance, setDistance] = useState('0.8');
  const [roomType, setRoomType] = useState<'Single' | 'Sharing' | 'Bachelor'>('Single');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [wifi, setWifi] = useState(true);
  const [water, setWater] = useState(true);
  const [electricity, setElectricity] = useState(true);
  const [security, setSecurity] = useState(true);
  const [landlordName, setLandlordName] = useState('StaySmart Management');

  // Delete State confirmation
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Key KPI Metrics calculations
  const metrics = useMemo(() => {
    if (accommodations.length === 0) {
      return { total: 0, avgPrice: 0, closest: 0, avgRating: 0 };
    }
    const total = accommodations.length;
    const avgPrice = Math.round(accommodations.reduce((sum, item) => sum + item.price, 0) / total);
    const closest = Math.min(...accommodations.map(item => item.distance));
    const avgRating = parseFloat((accommodations.reduce((sum, item) => sum + item.rating, 0) / total).toFixed(1));
    return { total, avgPrice, closest, avgRating };
  }, [accommodations]);

  const openAddModal = () => {
    setEditingListing(null);
    setName('');
    setPrice('2400');
    setDistance('0.8');
    setRoomType('Single');
    setDescription('');
    setImageUrl('');
    setWifi(true);
    setWater(true);
    setElectricity(true);
    setSecurity(true);
    setLandlordName('HIT Housing');
    setIsModalOpen(true);
  };

  const openEditModal = (listing: Accommodation) => {
    setEditingListing(listing);
    setName(listing.name);
    setPrice(listing.price.toString());
    setDistance(listing.distance.toString());
    setRoomType(listing.roomType);
    setDescription(listing.description);
    setImageUrl(listing.images.join(', '));
    setWifi(listing.amenities.wifi);
    setWater(listing.amenities.water);
    setElectricity(listing.amenities.electricity);
    setSecurity(listing.amenities.security);
    setLandlordName(listing.landlord.name);
    setIsModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price || !distance || !description) {
      alert('Please fill in all required fields.');
      return;
    }

    const priceNum = parseInt(price);
    const distanceNum = parseFloat(distance);

    // Process image inputs
    let imageArray = DEFAULT_ROOM_IMAGES;
    if (imageUrl.trim()) {
      imageArray = imageUrl
        .split(',')
        .map(url => url.trim())
        .filter(url => url.length > 0);
    }

    // Auto-calculate smart relative scores based on standards for premium match functionality
    const affordabilityScore = Math.max(10, Math.min(100, Math.round((4500 - priceNum) / 2700 * 100)));
    const distanceScore = Math.max(10, Math.min(100, Math.round((5 - distanceNum) / 5 * 100)));
    const securityScore = security ? 98 : 40;
    const waterScore = water ? 98 : 50;
    const electricityScore = electricity ? 98 : 50;
    const internetScore = wifi ? 98 : 45;
    const occupancyScore = roomType === 'Single' ? 90 : roomType === 'Bachelor' ? 85 : 75;

    const scores = {
      affordability: affordabilityScore,
      distance: distanceScore,
      security: securityScore,
      water: waterScore,
      electricity: electricityScore,
      internet: internetScore,
      roomOccupancy: occupancyScore
    };

    if (editingListing) {
      // Update Accommodation Object
      const updated: Accommodation = {
        ...editingListing,
        name,
        price: priceNum,
        distance: distanceNum,
        roomType,
        description,
        images: imageArray,
        amenities: { wifi, water, electricity, security },
        landlord: {
          ...editingListing.landlord,
          name: landlordName
        },
        scores
      };
      onUpdateListing(updated);
    } else {
      // Create new Accommodation Object
      const newId = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const newlyCreated: Accommodation = {
        id: newId,
        name,
        price: priceNum,
        distance: distanceNum,
        rating: 4.0,
        reviewsCount: 0,
        images: imageArray,
        description,
        roomType,
        amenities: { wifi, water, electricity, security },
        landlord: {
          name: landlordName,
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80',
          online: true
        },
        scores
      };
      onCreateListing(newlyCreated);
    }

    setIsModalOpen(false);
  };

  const handleDeleteClick = (id: string) => {
    setDeleteConfirmId(id);
  };

  const confirmDelete = () => {
    if (deleteConfirmId) {
      onDeleteListing(deleteConfirmId);
      setDeleteConfirmId(null);
    }
  };

  return (
    <div className="flex-1 min-h-screen bg-gray-50/70 p-4 sm:p-6 lg:p-8 font-sans">
      
      {/* Top Welcome Title */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 pb-4 border-b border-gray-100 gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight flex items-center space-x-2">
            <Building className="w-6 h-6 text-blue-600" />
            <span>Manage Housing Listings</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 font-medium mt-1">
            Landlord & Admin dashboard to Create, Read, Update, and Delete registered accommodation records.
          </p>
        </div>

        <button
          onClick={openAddModal}
          type="button"
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm hover:shadow flex items-center justify-center space-x-2 cursor-pointer self-start sm:self-center transition-all duration-150 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Listing</span>
        </button>
      </header>

      {/* KPI Metrics Dashboard Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Listings', value: metrics.total, color: 'text-blue-600', unit: 'active' },
          { label: 'Avg Rent Price', value: `R${metrics.avgPrice.toLocaleString()}`, color: 'text-emerald-600', unit: '/ month' },
          { label: 'Closest Campus', value: `${metrics.closest} km`, color: 'text-amber-600', unit: 'proximity' },
          { label: 'Average Rating', value: `${metrics.avgRating} ★`, color: 'text-fuchsia-600', unit: 'satisfaction' }
        ].map((card, idx) => (
          <div key={idx} className="bg-white p-5 rounded-2xl border border-gray-100/80 shadow-xs flex flex-col justify-between">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">
              {card.label}
            </span>
            <div className="flex items-baseline space-x-1.5 mt-2">
              <span className={`text-2xl sm:text-3xl font-black ${card.color}`}>
                {card.value}
              </span>
              <span className="text-[10px] text-gray-400 font-bold lowercase tracking-normal">
                {card.unit}
              </span>
            </div>
          </div>
        ))}
      </section>

      {/* Main Listings Grid / Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-gray-50 bg-gray-50/20 flex items-center justify-between">
          <span className="text-sm font-semibold text-gray-500">
            Current Properties: <span className="text-gray-950 font-extrabold text-base">{accommodations.length}</span> active listings
          </span>
        </div>

        {accommodations.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 bg-gray-50 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-3 border border-gray-100">
              <Building className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-gray-900 leading-none">No listings available</p>
            <p className="text-xs text-gray-400 leading-normal mt-1 max-w-xs mx-auto">
              Get started by adding your first accommodation listing. Tap the "Add New Listing" button above!
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="border-b border-gray-105 text-[10px] font-extrabold text-gray-400 uppercase tracking-wider bg-gray-50/10">
                  <th className="py-3 px-5">Accommodation Title</th>
                  <th className="py-3 px-3">Room Type</th>
                  <th className="py-3 px-3">Monthly Price</th>
                  <th className="py-3 px-3 text-center">Proximity</th>
                  <th className="py-3 px-3">Amenities Included</th>
                  <th className="py-3 px-3">Landlord</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {accommodations.map((listing) => (
                  <tr key={listing.id} className="text-xs hover:bg-gray-50/40 transition-colors">
                    {/* Title and image cover thumbnail */}
                    <td className="py-4 px-5">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden border border-gray-100 shrink-0">
                          <img 
                            referrerPolicy="no-referrer" 
                            src={listing.images[0]} 
                            alt={listing.name} 
                            className="w-full h-full object-cover" 
                          />
                        </div>
                        <div className="min-w-0">
                          <span className="font-extrabold text-gray-950 text-sm leading-snug truncate block">
                            {listing.name}
                          </span>
                          <span className="text-[10px] text-gray-400 font-semibold block truncate mt-0.5 max-w-[200px]">
                            {listing.description}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Room Type */}
                    <td className="py-4 px-3">
                      <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-[10px] font-extrabold rounded-md uppercase">
                        {listing.roomType}
                      </span>
                    </td>

                    {/* Price */}
                    <td className="py-4 px-3">
                      <span className="font-extrabold text-gray-900 text-sm tracking-tight">
                        R{listing.price.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-gray-400 font-semibold block mt-0.5">/ month</span>
                    </td>

                    {/* Distance Proximity */}
                    <td className="py-4 px-3 text-center font-bold text-gray-700">
                      {listing.distance} km
                      <span className="text-[10px] text-gray-400 font-semibold block mt-0.5">from campus</span>
                    </td>

                    {/* Amenities Checklist Icons */}
                    <td className="py-4 px-3">
                      <div className="flex items-center space-x-1.5">
                        {[
                          { key: 'wifi', icon: Wifi, tooltip: 'Wi-Fi' },
                          { key: 'water', icon: Droplet, tooltip: 'Water' },
                          { key: 'electricity', icon: Zap, tooltip: 'Power' },
                          { key: 'security', icon: Shield, tooltip: 'Security' }
                        ].map((amenity) => {
                          const hasAmenity = listing.amenities[amenity.key as keyof typeof listing.amenities];
                          return (
                            <div
                              key={amenity.key}
                              title={amenity.tooltip}
                              className={`p-1.5 rounded-lg border flex items-center justify-center shrink-0 ${
                                hasAmenity
                                  ? 'bg-blue-50/50 text-blue-600 border-blue-100/50'
                                  : 'bg-gray-50/50 text-gray-300 border-gray-100 line-through'
                              }`}
                            >
                              <amenity.icon className="w-3.5 h-3.5" />
                            </div>
                          );
                        })}
                      </div>
                    </td>

                    {/* Landlord Online Status */}
                    <td className="py-4 px-3 font-semibold text-gray-800">
                      {listing.landlord.name}
                      <span className="text-[10px] text-green-600 font-bold block mt-0.5">
                        ● Online Now
                      </span>
                    </td>

                    {/* Action buttons (Edit & Delete) */}
                    <td className="py-4 px-5 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(listing)}
                          title="Edit Accommodation Details"
                          className="p-2 border border-gray-200 hover:border-blue-200 text-gray-500 hover:text-blue-600 hover:bg-blue-50/40 rounded-xl transition-all cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteClick(listing.id)}
                          title="Delete Listing Record"
                          className="p-2 border border-gray-200 hover:border-red-200 text-gray-500 hover:text-red-600 hover:bg-red-50/40 rounded-xl transition-all cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CRUD Add / Edit Listing Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div 
            role="dialog"
            aria-modal="true"
            className="bg-white w-full max-w-xl rounded-2xl overflow-hidden shadow-2xl border border-gray-100 animate-in zoom-in-95 duration-200"
          >
            {/* Header */}
            <div className="bg-blue-600 text-white py-4.5 px-6 flex justify-between items-center shadow-sm">
              <div className="flex items-center space-x-2 font-extrabold text-sm tracking-wider uppercase">
                <Sparkles className="w-5 h-5 text-white/95" />
                <span>{editingListing ? 'Edit Accommodation' : 'Add New Student Accommodation'}</span>
              </div>
              <button 
                type="button"
                onClick={() => setIsModalOpen(false)} 
                className="text-white/80 hover:text-white p-1 hover:bg-white/10 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleFormSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              
              {/* Accommodation Title */}
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">
                  Accommodation Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sunrise Apartments, Oakwood Residency"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold bg-gray-50/20 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Price & Proximity Inline Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">
                    Monthly Rent (Rands) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1000"
                    max="10000"
                    placeholder="e.g. 2400"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold bg-gray-50/20 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">
                    Proximity from Campus (km) *
                  </label>
                  <input
                    type="number"
                    required
                    step="0.1"
                    min="0"
                    max="20"
                    placeholder="e.g. 0.8"
                    value={distance}
                    onChange={(e) => setDistance(e.target.value)}
                    className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold bg-gray-50/20 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Room Type & Landlord */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">
                    Room Type *
                  </label>
                  <select
                    value={roomType}
                    onChange={(e) => setRoomType(e.target.value as any)}
                    className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold bg-gray-50/20 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
                  >
                    <option value="Single">Single Room</option>
                    <option value="Sharing">Sharing Room</option>
                    <option value="Bachelor">Bachelor Room</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">
                    Landlord Contact Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mrs. Sarah Naidoo"
                    value={landlordName}
                    onChange={(e) => setLandlordName(e.target.value)}
                    className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold bg-gray-50/20 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">
                  Description / Features *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Comfortable student rooms, perimeter lockup, backup water supply and Wi-Fi access..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold bg-gray-50/20 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Image URL Inputs */}
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">
                  Main Image URLs (comma-separated, optional)
                </label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/photo-..., https://images.unsplash.com/photo-..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl text-xs font-mono bg-gray-50/20 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-[10px] text-gray-400 font-semibold block mt-1">
                  Leave empty to automatically assign premium default high-resolution student room photography.
                </span>
              </div>

              {/* Amenities checkboxes */}
              <div>
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">
                  Amenities Included (Check to activate)
                </span>
                <div className="grid grid-cols-2 gap-3 bg-gray-50 p-4.5 rounded-xl border border-gray-150/45">
                  <label className="flex items-center space-x-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={wifi}
                      onChange={() => setWifi(!wifi)}
                      className="w-4.5 h-4.5 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500"
                    />
                    <div className="flex items-center space-x-1.5 font-bold text-gray-700 text-xs">
                      <Wifi className="w-4 h-4 text-blue-500" />
                      <span>Wi-Fi Fibre</span>
                    </div>
                  </label>

                  <label className="flex items-center space-x-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={water}
                      onChange={() => setWater(!water)}
                      className="w-4.5 h-4.5 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500"
                    />
                    <div className="flex items-center space-x-1.5 font-bold text-gray-700 text-xs">
                      <Droplet className="w-4 h-4 text-blue-500" />
                      <span>Water Supply</span>
                    </div>
                  </label>

                  <label className="flex items-center space-x-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={electricity}
                      onChange={() => setElectricity(!electricity)}
                      className="w-4.5 h-4.5 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500"
                    />
                    <div className="flex items-center space-x-1.5 font-bold text-gray-700 text-xs">
                      <Zap className="w-4 h-4 text-blue-500" />
                      <span>Electricity / Solar</span>
                    </div>
                  </label>

                  <label className="flex items-center space-x-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={security}
                      onChange={() => setSecurity(!security)}
                      className="w-4.5 h-4.5 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500"
                    />
                    <div className="flex items-center space-x-1.5 font-bold text-gray-700 text-xs">
                      <Shield className="w-4 h-4 text-blue-500" />
                      <span>24/7 Guards & CCTV</span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Submit panel */}
              <div className="pt-4 border-t border-gray-50 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 border border-gray-250 text-gray-700 font-bold text-xs rounded-xl hover:bg-gray-50 transition-all cursor-pointer active:scale-95"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm hover:shadow flex items-center justify-center space-x-1.5 cursor-pointer transition-all active:scale-95"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingListing ? 'Save Updates' : 'Publish Listing'}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal dialog */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white max-w-sm w-full rounded-2xl p-6 space-y-4 border border-gray-100 shadow-2xl animate-in zoom-in-95 duration-150 text-center">
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto shadow-sm border border-red-100">
              <Trash2 className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-extrabold text-lg text-gray-900 tracking-tight">Confirm Deletion</h3>
              <p className="text-xs text-gray-400 font-semibold leading-relaxed">
                Are you sure you want to permanently delete this accommodation listing? This action is irreversible.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className="py-2.5 border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                No, Keep it
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="py-2.5 bg-red-650 hover:bg-red-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-1.5"
              >
                <span>Yes, Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
