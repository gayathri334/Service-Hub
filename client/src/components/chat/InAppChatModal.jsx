import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import { MessageSquare, Send, X, Phone, MessageCircle, AlertCircle } from 'lucide-react';

export default function InAppChatModal({ isOpen, onClose, partnerUser, providerProfile, bookingRef }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen && partnerUser?.id) {
      loadConversation();
      const interval = setInterval(loadConversation, 4000); // 4-second polling for active chat
      return () => clearInterval(interval);
    }
  }, [isOpen, partnerUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadConversation = async () => {
    if (!partnerUser?.id) return;
    try {
      const res = await axios.get(`/api/chat/conversation/${partnerUser.id}`);
      if (res.data.success) {
        setMessages(res.data.messages);
      }
    } catch (err) {
      console.error('Failed to load chat:', err);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !partnerUser?.id) return;

    const textToSend = inputText;
    setInputText('');
    setLoading(true);

    try {
      const res = await axios.post('/api/chat/send', {
        receiverId: partnerUser.id,
        content: textToSend,
        bookingRef
      });
      if (res.data.success) {
        setMessages(prev => [...prev, res.data.message]);
      }
    } catch (err) {
      setError('Could not deliver message. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white w-full sm:max-w-md h-[550px] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-100">
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={partnerUser?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(partnerUser?.name || 'User')}`}
              alt={partnerUser?.name}
              className="w-10 h-10 rounded-full object-cover border-2 border-brand-500"
            />
            <div>
              <h4 className="font-bold text-sm text-white flex items-center gap-2">
                {providerProfile?.businessName || partnerUser?.name}
              </h4>
              <p className="text-[11px] text-slate-300">
                {partnerUser?.role === 'PROVIDER' ? 'Verified Professional' : 'Customer'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Direct WhatsApp Action */}
            {providerProfile?.whatsappNumber && (
              <a
                href={`https://wa.me/${providerProfile.whatsappNumber}?text=Hi%20${encodeURIComponent(providerProfile.businessName)},%20I%20found%20you%20on%20Service%20Hub.`}
                target="_blank"
                rel="noreferrer"
                className="p-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full transition-colors"
                title="Open WhatsApp"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            )}

            {/* Direct Call Action */}
            {providerProfile?.callNumber && (
              <a
                href={`tel:${providerProfile.callNumber}`}
                className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full transition-colors"
                title="Call Directly"
              >
                <Phone className="w-4 h-4" />
              </a>
            )}

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Booking Banner Reference */}
        {bookingRef && (
          <div className="bg-brand-50 px-4 py-2 border-b border-brand-100 flex items-center justify-between text-xs text-brand-800">
            <span>Regarding Booking #{bookingRef}</span>
            <span className="font-semibold text-brand-600">Active</span>
          </div>
        )}

        {/* Message Thread */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/50">
          {messages.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p>Say hello! Start direct messaging with {providerProfile?.businessName || partnerUser?.name}.</p>
            </div>
          ) : (
            messages.map(msg => {
              const isMe = msg.senderId === user?.id;
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-xs leading-relaxed shadow-xs ${
                      isMe
                        ? 'bg-brand-600 text-white rounded-br-xs'
                        : 'bg-white text-slate-800 border border-slate-200 rounded-bl-xs'
                    }`}
                  >
                    {msg.content}
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 px-1">
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {error && (
          <div className="px-4 py-1.5 bg-red-50 text-red-600 text-[11px] flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Input Bar */}
        <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-100 flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 bg-slate-100 border border-transparent focus:border-brand-500 focus:bg-white rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-hidden transition-all"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || loading}
            className="p-2.5 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white rounded-xl shadow-xs transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>
    </div>
  );
}
