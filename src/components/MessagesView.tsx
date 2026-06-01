/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Send, User, ChevronRight, MessageSquare, ArrowLeft } from 'lucide-react';
import { Chat, ChatMessage, ACCOMMODATIONS } from '../types';

interface MessagesViewProps {
  onSendMessage: (propertyId: string, text: string) => void;
  chats: Chat[];
  activeChatPropertyId: string;
  onSelectChat: (propertyId: string) => void;
}

export default function MessagesView({
  onSendMessage,
  chats,
  activeChatPropertyId,
  onSelectChat
}: MessagesViewProps) {
  const [typedMessage, setTypedMessage] = useState('');
  const [showMobileListOnly, setShowMobileListOnly] = useState(true);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Retrieve current active conversation details
  const activeChat = chats.find(c => c.accommodationId === activeChatPropertyId) || chats[0];

  const correspondingProperty = ACCOMMODATIONS.find(item => item.id === activeChat.accommodationId);

  // Scroll messages thread bottom
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [activeChat.messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedMessage.trim()) return;

    onSendMessage(activeChat.accommodationId, typedMessage);
    setTypedMessage('');
  };

  const handleChannelSelect = (id: string) => {
    onSelectChat(id);
    setShowMobileListOnly(false);
  };

  return (
    <div className="flex-1 min-h-[calc(100vh-4rem)] bg-white border border-gray-100/60 rounded-2xl overflow-hidden flex font-sans shadow-3xs m-4 sm:m-6 lg:m-8">
      
      {/* Left Column: Chat channels List */}
      <div className={`w-full md:w-80 flex-shrink-0 border-r border-gray-100 flex flex-col bg-gray-50/20 ${
        !showMobileListOnly ? 'hidden md:flex' : 'flex'
      }`}>
        <div className="p-4 border-b border-gray-50 bg-white">
          <h2 className="text-base font-bold text-gray-950 tracking-tight flex items-center space-x-2">
            <MessageSquare className="w-5 h-5 text-blue-600" />
            <span>Landlord Chats</span>
          </h2>
          <p className="text-[11px] text-gray-400 font-semibold mt-0.5">Inbox replies and booking inquiries</p>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-gray-100/60 bg-white">
          {chats.map((channel) => {
            const prop = ACCOMMODATIONS.find(a => a.id === channel.accommodationId);
            const lastMsg = channel.messages[channel.messages.length - 1];
            const isActive = channel.accommodationId === activeChatPropertyId;

            return (
              <button
                key={channel.accommodationId}
                onClick={() => handleChannelSelect(channel.accommodationId)}
                type="button"
                className={`w-full px-4 py-4.5 text-left border-l-3 transition-all flex space-x-3 cursor-pointer ${
                  isActive
                    ? 'bg-blue-50/50 border-blue-600'
                    : 'border-transparent hover:bg-gray-50/70'
                }`}
              >
                <div className="relative flex-shrink-0">
                  <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm">
                    {channel.landlordName.charAt(0).toUpperCase()}
                  </div>
                  {prop?.landlord.online && (
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-gray-950 truncate block leading-none">{channel.landlordName}</span>
                    <span className="text-[9px] text-gray-400 font-bold shrink-0">{lastMsg?.timestamp || ''}</span>
                  </div>
                  
                  <span className="text-[10px] text-blue-600 font-bold truncate block mt-1">
                    {prop?.name || 'Inquiry'}
                  </span>
                  
                  <p className="text-[11px] text-gray-400 font-medium truncate mt-1">
                    {lastMsg ? (lastMsg.sender === 'student' ? 'You: ' : '') + lastMsg.text : 'Start inquiry...'}
                  </p>
                </div>

                <ChevronRight className="w-4 h-4 text-gray-300 self-center hidden" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Column: Chat workspace log thread */}
      <div className={`flex-1 flex flex-col bg-gray-50/20 ${
        showMobileListOnly ? 'hidden md:flex' : 'flex'
      }`}>
        
        {/* Active conversation details bar */}
        <div className="px-5 py-4.5 bg-white border-b border-gray-100 flex items-center space-x-3">
          <button
            onClick={() => setShowMobileListOnly(true)}
            type="button"
            className="p-1 text-gray-600 hover:text-blue-650 md:hidden bg-gray-50 hover:bg-gray-100 rounded-lg cursor-pointer"
            aria-label="Back to threads list"
          >
            <ArrowLeft className="w-4.5 h-4.5" />
          </button>

          <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-sm ring-2 ring-blue-50">
            {activeChat.landlordName.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-black text-gray-950 leading-none truncate">{activeChat.landlordName}</h3>
            <span className="text-[10px] text-gray-400 font-bold leading-none block mt-1 hover:underline cursor-pointer" onClick={() => {}}>
              Property: {correspondingProperty?.name || 'Inquiry'}
            </span>
          </div>

          <div className="text-right shrink-0">
            <span className={`text-[10px] font-bold ${correspondingProperty?.landlord.online ? 'text-green-500 bg-green-50' : 'text-gray-400 bg-gray-100'} py-1 px-2.5 rounded-full capitalize`}>
              ● {correspondingProperty?.landlord.online ? 'Online' : 'Offline'}
            </span>
          </div>
        </div>

        {/* Message Bubble Feed */}
        <div 
          ref={scrollContainerRef}
          className="flex-1 p-5 overflow-y-auto space-y-4 bg-gray-50/20"
        >
          {activeChat.messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <MessageSquare className="w-11 h-11 text-gray-200" />
              <p className="text-xs font-bold text-gray-405 mt-2">No messages in enquiry</p>
              <p className="text-[11px] text-gray-400">Type a message below to inquire on listings.</p>
            </div>
          ) : (
            activeChat.messages.map((message) => {
              const isSentMe = message.sender === 'student';
              return (
                <div
                  key={message.id}
                  className={`flex ${isSentMe ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-150`}
                >
                  <div className={`max-w-md p-4 rounded-2xl shadow-3xs border text-xs leading-relaxed ${
                    isSentMe
                      ? 'bg-blue-600 border-blue-600 text-white rounded-tr-none'
                      : 'bg-white border-gray-100/95 text-gray-900 rounded-tl-none'
                  }`}>
                    <p className="font-semibold">{message.text}</p>
                    <span className={`text-[9px] font-bold block mt-1.5 text-right ${
                      isSentMe ? 'text-white/60' : 'text-gray-400'
                    }`}>
                      {message.timestamp}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Messaging typing Dock */}
        <form onSubmit={handleSend} className="p-4 bg-white border-t border-gray-100 flex gap-2">
          <input
            type="text"
            required
            placeholder="Type your question or booking request..."
            value={typedMessage}
            onChange={(e) => setTypedMessage(e.target.value)}
            className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50/20 font-medium"
          />
          <button
            type="submit"
            aria-label="Send message"
            className="p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all shadow-3xs active:scale-95 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>

    </div>
  );
}
