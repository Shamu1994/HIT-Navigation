/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  PreferenceWeights,
  UserProfile,
  Chat,
  ChatMessage,
  Accommodation,
  ACCOMMODATIONS,
  INITIAL_WEIGHTS
} from './types';
import AuthView from './components/AuthView';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import SearchAccommodationView from './components/SearchAccommodationView';
import DetailView from './components/DetailView';
import MyPreferencesView from './components/MyPreferencesView';
import RecommendationsView from './components/RecommendationsView';
import SavedPlacesView from './components/SavedPlacesView';
import ProfileView from './components/ProfileView';
import MessagesView from './components/MessagesView';
import StripePaymentModal from './components/StripePaymentModal';
import ManageListingsView from './components/ManageListingsView';

// Storage Key Constants
const STORAGE_USER_KEY = 'hitnavigator_user_profile';
const STORAGE_CHATS_KEY = 'hitnavigator_landlord_chats';
const STORAGE_PAYMENTS_KEY = 'hitnavigator_stripe_payments';
const STORAGE_ACCOMMODATIONS_KEY = 'hitnavigator_accommodations';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [currentScreen, setCurrentScreen] = useState<string>('dashboard'); // dashboard, search, preferences, recommendations, saved, messages, profile, stripe-payment, manage-listings
  const [activePropertyId, setActivePropertyId] = useState<string>('');
  const [chats, setChats] = useState<Chat[]>([]);
  const [paymentHistory, setPaymentHistory] = useState<any[]>([]);
  
  const [accommodations, setAccommodations] = useState<Accommodation[]>(() => {
    const cached = localStorage.getItem(STORAGE_ACCOMMODATIONS_KEY);
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (err) {
        console.error('Failed to parse cached accommodations', err);
      }
    }
    return ACCOMMODATIONS;
  });
  
  // Checkout modal controls
  const [selectedPropertyForCheckout, setSelectedPropertyForCheckout] = useState<Accommodation | null>(null);
  const [isStripeOpen, setIsStripeOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // 1. Initial Data Setup
  useEffect(() => {
    // Load signed-in user or preset
    const cachedUser = localStorage.getItem(STORAGE_USER_KEY);
    if (cachedUser) {
      try {
        setUser(JSON.parse(cachedUser));
      } catch (err) {
        console.error('Failed to parse cached user', err);
      }
    }

    // Load or initialize landlord messaging logs
    const cachedChats = localStorage.getItem(STORAGE_CHATS_KEY);
    if (cachedChats) {
      try {
        setChats(JSON.parse(cachedChats));
      } catch (err) {
        console.error('Failed to parse chats', err);
      }
    } else {
      // Default pre-loaded chat items (realistic conversations to start exploration)
      const defaultChats: Chat[] = [
        {
          accommodationId: 'sunrise-apartments',
          landlordName: 'Mr. David Khumalo',
          messages: [
            { id: '1', sender: 'student', text: 'Hi Mr. Khumalo, is the sharing room currently available for the second semester?', timestamp: '10:14 AM' },
            { id: '2', sender: 'landlord', text: 'Hi John! Yes, it is. The room comes fully furnished with a bed, desk, and study chair. Electricity and water are standard backups so load-shedding is handled by solar. Would you like to check out the place this weekend?', timestamp: '10:30 AM font-semibold' }
          ]
        },
        {
          accommodationId: 'campus-view-lodge',
          landlordName: 'Dr. Joseph Baloyi',
          messages: [
            { id: '1', sender: 'student', text: 'Hello Dr. Baloyi, does the rental include uncapped Wi-Fi?', timestamp: 'Yesterday' },
            { id: '2', sender: 'landlord', text: 'Yes, we have 100Mbps fibre uncapped across all residences. Study lounges also have physical LAN ports if you require standard stability.', timestamp: 'Yesterday' }
          ]
        },
        {
          accommodationId: 'green-valley-rooms',
          landlordName: 'Mrs. Sarah Naidoo',
          messages: [
            { id: '1', sender: 'student', text: 'Hello, what are the security parameters of the rooms?', timestamp: '2 days ago' },
            { id: '2', sender: 'landlord', text: 'Hello, we have a fully perimeter-fenced lockup, biometric fingerprint gates, and 24/7 camera observation. Very secure for student living.', timestamp: '2 days ago' }
          ]
        }
      ];
      setChats(defaultChats);
      localStorage.setItem(STORAGE_CHATS_KEY, JSON.stringify(defaultChats));
    }

    // Load transaction payments ledger
    const cachedPayments = localStorage.getItem(STORAGE_PAYMENTS_KEY);
    if (cachedPayments) {
      try {
        setPaymentHistory(JSON.parse(cachedPayments));
      } catch (err) {
        console.error('Failed to parse receipts history', err);
      }
    }
  }, []);

  // Sync accommodations state to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_ACCOMMODATIONS_KEY, JSON.stringify(accommodations));
  }, [accommodations]);

  // 2. LocalStorage syncing side effects
  const saveUserToStorage = (updatedUser: UserProfile | null) => {
    setUser(updatedUser);
    if (updatedUser) {
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(updatedUser));
    } else {
      localStorage.removeItem(STORAGE_USER_KEY);
    }
  };

  const handleLogin = (newUser: UserProfile) => {
    saveUserToStorage(newUser);
    setCurrentScreen('dashboard');
  };

  const handleLogout = () => {
    saveUserToStorage(null);
    setCurrentScreen('dashboard');
  };

  // 3. User Actions (Bookmarks, preference changes)
  const handleToggleBookmark = (propertyId: string) => {
    if (!user) return;
    const isSaved = user.savedIds.includes(propertyId);
    const updatedIds = isSaved 
      ? user.savedIds.filter(id => id !== propertyId)
      : [...user.savedIds, propertyId];

    const updatedUser = { 
      ...user, 
      savedIds: updatedIds,
      // Increase compared counter optionally as well
      comparedIds: Array.from(new Set([...user.comparedIds, propertyId]))
    };
    saveUserToStorage(updatedUser);
  };

  const handleUpdatePreferences = (newWeights: PreferenceWeights) => {
    if (!user) return;
    const updatedUser = { ...user, preferences: newWeights };
    saveUserToStorage(updatedUser);
  };

  // 4. Landlord chat functions with simulated delayed chatbot replies
  const handleSendMessage = (propertyId: string, textMessage: string) => {
    const updatedChats = chats.map((chatItem) => {
      if (chatItem.accommodationId === propertyId) {
        const timestampVal = new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        });

        const newMsg: ChatMessage = {
          id: Math.random().toString(),
          sender: 'student',
          text: textMessage,
          timestamp: timestampVal
        };

        return {
          ...chatItem,
          messages: [...chatItem.messages, newMsg]
        };
      }
      return chatItem;
    });

    setChats(updatedChats);
    localStorage.setItem(STORAGE_CHATS_KEY, JSON.stringify(updatedChats));

    // Simulated organic delayed chatbot landlord responses
    setTimeout(() => {
      const landlordReplyText = getSimulatedReply(propertyId);
      const timestampVal = new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });

      const replyMsg: ChatMessage = {
        id: Math.random().toString(),
        sender: 'landlord',
        text: landlordReplyText,
        timestamp: timestampVal
      };

      setChats(prevChats => {
        const final = prevChats.map((c) => {
          if (c.accommodationId === propertyId) {
            return {
              ...c,
              messages: [...c.messages, replyMsg]
            };
          }
          return c;
        });
        localStorage.setItem(STORAGE_CHATS_KEY, JSON.stringify(final));
        return final;
      });
    }, 1500);
  };

  const getSimulatedReply = (id: string): string => {
    if (id === 'sunrise-apartments') {
      return "Thank you for the message! I can confirm the sharing rooms are in high demand but we currently have 2 placements open. If you'd like, you can make a secure deposit of $2,500 using our integrated Stripe payment system to lock the reservation right away!";
    }
    if (id === 'campus-view-lodge') {
      return "Hello, I received your message. Inquiries are processed quickly. For immediate security booking options, we prioritize students who pay their holding deposit securely using credit cards.";
    }
    if (id === 'green-valley-rooms') {
      return "Hello, thank you for writing back! Sunrise and Green Valley rooms are very accessible. Tap on the 'Rent Payments' sidebar or Details tab to complete the credit card reserving payment via Stripe.";
    }
    return "Hi! Thank you for writing to us. We will inspect your student matching statistics and revert with scheduling options shortly.";
  };

  const handleCreateListing = (newListing: Accommodation) => {
    setAccommodations(prev => [newListing, ...prev]);
  };

  const handleUpdateListing = (updatedListing: Accommodation) => {
    setAccommodations(prev => prev.map(item => item.id === updatedListing.id ? updatedListing : item));
  };

  const handleDeleteListing = (id: string) => {
    setAccommodations(prev => prev.filter(item => item.id !== id));
    if (activePropertyId === id) {
      setActivePropertyId('');
      setCurrentScreen('search');
    }
  };

  const handleContactLandlordClick = (propertyId: string) => {
    // 1. Ensure a chat thread exists for this landlord, if not, construct one
    const exists = chats.some(c => c.accommodationId === propertyId);
    if (!exists) {
      const prop = accommodations.find(item => item.id === propertyId);
      if (prop) {
        const newThread: Chat = {
          accommodationId: propertyId,
          landlordName: prop.landlord.name,
          messages: [
            { 
              id: 'init', 
              sender: 'landlord', 
              text: `Hello! I am ${prop.landlord.name}, landlord of ${prop.name}. How can I assist you in securing your placement today?`,
              timestamp: 'Now' 
            }
          ]
        };
        const updated = [...chats, newThread];
        setChats(updated);
        localStorage.setItem(STORAGE_CHATS_KEY, JSON.stringify(updated));
      }
    }

    setActivePropertyId(propertyId);
    setCurrentScreen('messages');
  };

  // 5. Stripe Rent checkout callback
  const handleOpenStripeCheckout = (property: Accommodation) => {
    setSelectedPropertyForCheckout(property);
    setIsStripeOpen(true);
  };

  const handlePaymentSuccess = (receipt: any) => {
    const updatedHistory = [receipt, ...paymentHistory];
    setPaymentHistory(updatedHistory);
    localStorage.setItem(STORAGE_PAYMENTS_KEY, JSON.stringify(updatedHistory));

    // Increase reviewsSubmittedCount or comparedIds optionally as positive user status booster
    if (user) {
      const updatedUser = { 
        ...user, 
        reviewsSubmittedCount: user.reviewsSubmittedCount + 1 
      };
      saveUserToStorage(updatedUser);
    }
  };

  // Calculate generic notifications status badge counters
  const unreadMessagesCount = 1; // Simulated active backlog

  const handleScreenChange = (screenId: string) => {
    setCurrentScreen(screenId);
    setMobileMenuOpen(false);
  };

  const handleSelectPropertyDetail = (id: string) => {
    if (id === '') {
      setCurrentScreen('search');
    } else {
      setActivePropertyId(id);
      setCurrentScreen('detail');
    }
  };

  // Redirection when property selected from quick search / metric clicks
  const currentAccommodation = accommodations.find(a => a.id === activePropertyId) || accommodations[0];

  // Primary Router switch
  const renderActiveScreen = () => {
    if (!user) {
      return <AuthView onLoginSuccess={handleLogin} />;
    }

    switch (currentScreen) {
      case 'dashboard':
        return (
          <DashboardView
            accommodations={accommodations}
            onNavigateScreen={(screen, activeId) => {
              if (activeId) setActivePropertyId(activeId);
              setCurrentScreen(screen);
            }}
            savedCount={user.savedIds.length}
            comparedCount={user.comparedIds.length}
            reviewsCount={user.reviewsSubmittedCount}
            onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)}
            userName={user.name}
          />
        );
      case 'search':
        return (
          <SearchAccommodationView
            accommodations={accommodations}
            onSelectProperty={handleSelectPropertyDetail}
            userPreferences={user.preferences}
          />
        );
      case 'detail':
        return (
          <DetailView
            property={currentAccommodation}
            userPreferences={user.preferences}
            onBack={() => setCurrentScreen('search')}
            isBookmarked={user.savedIds.includes(activePropertyId)}
            onToggleBookmark={handleToggleBookmark}
            onMessageLandlord={handleContactLandlordClick}
            onOpenStripeCheckout={handleOpenStripeCheckout}
          />
        );
      case 'preferences':
        return (
          <MyPreferencesView
            initialPreferences={user.preferences}
            onSavePreferences={handleUpdatePreferences}
          />
        );
      case 'recommendations':
        return (
          <RecommendationsView
            accommodations={accommodations}
            userPreferences={user.preferences}
            onSelectProperty={handleSelectPropertyDetail}
          />
        );
      case 'saved':
        return (
          <SavedPlacesView
            accommodations={accommodations}
            savedIds={user.savedIds}
            onSelectProperty={handleSelectPropertyDetail}
            onRemoveBookmark={handleToggleBookmark}
          />
        );
      case 'messages':
        return (
          <MessagesView
            onSendMessage={handleSendMessage}
            chats={chats}
            activeChatPropertyId={activePropertyId || chats[0]?.accommodationId || 'sunrise-apartments'}
            onSelectChat={(id) => setActivePropertyId(id)}
          />
        );
      case 'manage-listings':
        return (
          <ManageListingsView
            accommodations={accommodations}
            onCreateListing={handleCreateListing}
            onUpdateListing={handleUpdateListing}
            onDeleteListing={handleDeleteListing}
          />
        );
      case 'profile':
        return (
          <ProfileView
            user={user}
            paymentHistory={paymentHistory}
          />
        );
      case 'stripe-payment':
        return (
          <div className="flex-1 min-h-screen bg-gray-50/70 p-4 sm:p-6 lg:p-8 flex flex-col items-center justify-center">
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-150 max-w-md w-full text-center space-y-4 shadow-xs">
              <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mx-auto mb-2 font-bold text-lg">
                💳
              </div>
              <h2 className="text-xl font-black text-gray-900 leading-none">Quick Stripe Payment Portal</h2>
              <p className="text-xs text-gray-400 font-semibold leading-relaxed">
                Choose one of our premium registered accommodations below to open the secure deposit payment popup.
              </p>
              
              <div className="space-y-2.5 pt-4">
                {accommodations.map((acc) => (
                  <button
                    key={acc.id}
                    onClick={() => handleOpenStripeCheckout(acc)}
                    type="button"
                    className="w-full text-left px-4 py-3 border border-gray-100 hover:border-blue-300 hover:bg-blue-50/20 text-xs font-semibold rounded-xl flex items-center justify-between cursor-pointer transition-all active:scale-[0.99]"
                  >
                    <div>
                      <span className="text-gray-900 block font-bold leading-none">{acc.name}</span>
                      <span className="text-[10px] text-gray-400 font-medium block mt-1">Rent: R{acc.price.toLocaleString()}/month</span>
                    </div>
                    <span className="text-sm tracking-tight font-black text-blue-600">R{acc.price.toLocaleString()}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      default:
        return (
          <div className="p-8 text-center">Screen not found</div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-white text-gray-800 flex flex-col lg:flex-row font-sans selection:bg-blue-600 selection:text-white">
      {/* 1. App Shell Sidebar Navigation (only when logged in) */}
      {user && (
        <Sidebar
          currentScreen={currentScreen}
          onScreenChange={handleScreenChange}
          savedCount={user.savedIds.length}
          unreadCount={unreadMessagesCount}
          userName={user.name}
          onLogout={handleLogout}
          isOpenMobile={mobileMenuOpen}
          onToggleMobile={() => setMobileMenuOpen(!mobileMenuOpen)}
        />
      )}

      {/* 2. Primary Route Screen Layout Canvas */}
      <main className="flex-1 flex flex-col overflow-x-hidden">
        {renderActiveScreen()}
      </main>

      {/* 3. Global Secure Stripe Payment Overlay */}
      <StripePaymentModal
        property={selectedPropertyForCheckout}
        isOpen={isStripeOpen}
        onClose={() => setIsStripeOpen(false)}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </div>
  );
}
