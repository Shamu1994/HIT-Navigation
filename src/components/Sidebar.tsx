/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  LayoutDashboard, 
  Search, 
  Sliders, 
  Star, 
  Bookmark, 
  MessageSquare, 
  User, 
  LogOut,
  X,
  CreditCard,
  Building
} from 'lucide-react';

interface SidebarProps {
  currentScreen: string;
  onScreenChange: (screen: string) => void;
  savedCount: number;
  unreadCount: number;
  userName: string;
  onLogout: () => void;
  isOpenMobile: boolean;
  onToggleMobile: () => void;
}

export default function Sidebar({
  currentScreen,
  onScreenChange,
  savedCount,
  unreadCount,
  userName,
  onLogout,
  isOpenMobile,
  onToggleMobile
}: SidebarProps) {
  
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'search', label: 'Search Accommodation', icon: Search },
    { id: 'preferences', label: 'My Preferences', icon: Sliders },
    { id: 'recommendations', label: 'Recommendations', icon: Star },
    { id: 'saved', label: 'Saved Places', icon: Bookmark, badge: savedCount },
    { id: 'messages', label: 'Messages', icon: MessageSquare, badge: unreadCount },
    { id: 'stripe-payment', label: 'Rent Payments', icon: CreditCard },
    { id: 'manage-listings', label: 'Manage Listings', icon: Building },
    { id: 'profile', label: 'Profile', icon: User }
  ];

  const handleNavClick = (id: string) => {
    onScreenChange(id);
    if (isOpenMobile) {
      onToggleMobile();
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-gray-100 font-sans">
      {/* Brand Header */}
      <div className="flex items-center space-x-3 px-6 py-6 bg-blue-600 text-white shadow-sm">
        <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center border border-white/30 backdrop-blur-sm shadow-inner">
          <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        </div>
        <div>
          <span className="font-bold text-xl tracking-tight block">HIT Navigator</span>
          <span className="text-white/60 text-[10px] uppercase tracking-widest font-semibold block -mt-1">Student Living</span>
        </div>
        {isOpenMobile && (
          <button 
            type="button"
            onClick={onToggleMobile} 
            className="ml-auto text-white p-1 hover:bg-white/10 rounded-lg lg:hidden"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Nav List */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentScreen === item.id || (item.id === 'search' && currentScreen === 'detail');
          return (
            <button
              key={item.id}
              type="button"
              id={`nav-item-${item.id}`}
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-medium transition-all group duration-200 cursor-pointer ${
                isActive
                  ? 'bg-blue-50 text-blue-600 shadow-[0_2px_8px_rgba(59,130,246,0.08)]'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon className={`w-5 h-5 transition-transform duration-200 group-hover:scale-105 ${
                  isActive ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-600'
                }`} />
                <span className="text-[14px]">{item.label}</span>
              </div>
              {item.badge !== undefined && item.badge > 0 && (
                <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                  isActive ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-600'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Logged in User Bar & Logout */}
      <div className="p-4 border-t border-gray-50 space-y-3">
        <div className="flex items-center space-x-3 px-3 py-2 rounded-xl bg-gray-50/50">
          <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm shadow-sm">
            {userName ? userName.charAt(0).toUpperCase() : 'S'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-800 truncate" id="user-display-name">{userName || 'Student'}</p>
            <p className="text-[10px] text-gray-400 truncate">Verified Student</p>
          </div>
        </div>

        <button
          onClick={onLogout}
          type="button"
          id="btn-logout"
          className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer group"
        >
          <LogOut className="w-5 h-5 text-red-400 group-hover:text-red-600 group-hover:translate-x-0.5 transition-all" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <div className="hidden lg:block w-72 h-screen flex-shrink-0 sticky top-0">
        {sidebarContent}
      </div>

      {/* Mobile Drawer wrapper */}
      {isOpenMobile && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop overlay */}
          <button 
            type="button"
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity" 
            onClick={onToggleMobile}
            aria-label="Close sidebar overlay"
          />
          
          <div className="relative w-72 max-w-sm flex-1 flex flex-col bg-white shadow-2xl animate-in slide-in-from-left duration-300">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
