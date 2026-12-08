import React, { useState, useEffect, useRef } from 'react';
import { X, Send, ShieldAlert, CheckCircle2, Truck, MapPin, Repeat, Clock, AlertTriangle } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function NegotiationChatModal({ swapId, onClose, onOpenDispute, onSwapUpdated }) {
  const { user } = useAuth();
  const [swap, setSwap] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [trackingInput, setTrackingInput] = useState('');
  const [showTrackingBox, setShowTrackingBox] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  // Poll messages every 3 seconds for responsive chat even without socket connection
  useEffect(() => {
    let isMounted = true;

    async function fetchChatData() {
      try {
        const [swapRes, msgsRes] = await Promise.all([
          api.getSwapDetails(swapId),
          api.getMessages(swapId)
        ]);
        if (isMounted) {
          if (swapRes.success) setSwap(swapRes.swap);
          if (msgsRes.success) setMessages(msgsRes.messages);
        }
      } catch (err) {
        console.error('Error fetching chat:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchChatData();
    const interval = setInterval(fetchChatData, 3000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [swapId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (customContent = null, messageType = 'text') => {
    const textToSend = customContent || newMessage;
    if (!textToSend.trim()) return;

    setSending(true);
    try {
      const res = await api.sendMessage(swapId, {
        content: textToSend.trim(),
        messageType
      });
      if (res.success) {
        setMessages(prev => [...prev, res.message]);
        if (!customContent) setNewMessage('');
      }
    } catch (err) {
      console.error('Failed to send message:', err);
    } finally {
      setSending(false);
    }
  };

  const handleConfirmAgreement = async () => {
    try {
      const res = await api.confirmAgreement(swapId);
      if (res.success) {
        setSwap(res.swap);
        if (onSwapUpdated) onSwapUpdated();
      }
    } catch (err) {
      alert(err.message || 'Failed to confirm agreement.');
    }
  };

  const handleSaveTracking = async () => {
    if (!trackingInput.trim()) return;
    try {
      const res = await api.updateCourierTracking(swapId, {
        carrier: 'Standard Courier',
        trackingCode: trackingInput.trim()
      });
      if (res.success) {
        setSwap(res.swap);
        setShowTrackingBox(false);
        setTrackingInput('');
        if (onSwapUpdated) onSwapUpdated();
      }
    } catch (err) {
      alert(err.message || 'Failed to save tracking.');
    }
  };

  if (!swap && loading) {
    return (
      <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full text-center">
          <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-sm font-semibold text-stone-600">Connecting to negotiation thread...</p>
        </div>
      </div>
    );
  }

  const isRequester = String(swap?.requester?._id || swap?.requester) === String(user?._id);
  const otherUser = isRequester ? swap?.owner : swap?.requester;
  const agreement = swap?.agreementConfirmed || {};
  const myConfirmed = isRequester ? agreement.requesterConfirmed : agreement.ownerConfirmed;
  const otherConfirmed = isRequester ? agreement.ownerConfirmed : agreement.requesterConfirmed;
  const bothConfirmed = agreement.requesterConfirmed && agreement.ownerConfirmed;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-3xl w-full h-[85vh] overflow-hidden shadow-2xl border border-stone-200 flex flex-col animate-in fade-in zoom-in-95">
        {/* Top Header */}
        <div className="px-6 py-3.5 border-b border-stone-200 bg-stone-50 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <img
              src={otherUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
              alt={otherUser?.name}
              className="w-10 h-10 rounded-full object-cover ring-2 ring-emerald-500"
            />
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-extrabold text-sm text-stone-900">{otherUser?.name}</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 capitalize">
                  {swap?.status.replace('_', ' ')}
                </span>
              </div>
              <p className="text-xs text-stone-500 flex items-center space-x-1">
                <MapPin className="w-3 h-3 text-stone-400" />
                <span>{otherUser?.location?.city || 'Local Area'}</span>
                <span>• Method: {swap?.exchangeMethod === 'courier_shipping' ? 'Courier Shipping' : 'Local Meet-up'}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => onOpenDispute(swap)}
              className="flex items-center space-x-1 px-2.5 py-1.5 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold transition"
              title="Report an issue or dispute"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Report Issue</span>
            </button>

            <button onClick={onClose} className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 transition">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Swap Barter Items Mini-Header */}
        <div className="bg-emerald-950 text-white px-6 py-2.5 flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2 truncate">
            <span className="font-semibold text-emerald-300">Offered:</span>
            <span className="truncate max-w-[150px] font-medium">{swap?.offeredListing?.title}</span>
            <span className="text-stone-400 font-bold">(${swap?.offeredListing?.estimatedValue})</span>
          </div>
          <Repeat className="w-4 h-4 text-emerald-400 flex-shrink-0 mx-2" />
          <div className="flex items-center space-x-2 truncate">
            <span className="font-semibold text-emerald-300">Requested:</span>
            <span className="truncate max-w-[150px] font-medium">{swap?.targetListing?.title}</span>
            <span className="text-stone-400 font-bold">(${swap?.targetListing?.estimatedValue})</span>
          </div>
        </div>

        {/* Agreement Banner */}
        <div className="px-6 py-2 bg-stone-100 border-b border-stone-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center space-x-2">
            {bothConfirmed ? (
              <span className="flex items-center space-x-1.5 text-emerald-800 font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Agreement finalized by both swappers! Proceed with trade.</span>
              </span>
            ) : myConfirmed ? (
              <span className="flex items-center space-x-1.5 text-stone-600">
                <Clock className="w-4 h-4 text-amber-600" />
                <span>You confirmed. Waiting for {otherUser?.name} to confirm agreement terms.</span>
              </span>
            ) : otherConfirmed ? (
              <span className="flex items-center space-x-1.5 text-amber-800 font-bold">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>{otherUser?.name} confirmed terms! Click below to confirm and finalize swap.</span>
              </span>
            ) : (
              <span className="text-stone-600">
                Discuss meetup spot or courier details. Both swappers must confirm before exchange.
              </span>
            )}
          </div>

          <div className="flex items-center space-x-2">
            {!myConfirmed && swap?.status !== 'completed' && swap?.status !== 'rejected' && (
              <button
                onClick={handleConfirmAgreement}
                className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition"
              >
                Confirm Agreement
              </button>
            )}

            {swap?.exchangeMethod === 'courier_shipping' && (
              <button
                onClick={() => setShowTrackingBox(!showTrackingBox)}
                className="px-3 py-1 rounded-lg bg-stone-200 hover:bg-stone-300 text-stone-800 font-semibold text-xs transition flex items-center space-x-1"
              >
                <Truck className="w-3.5 h-3.5" />
                <span>Courier Tracking</span>
              </button>
            )}
          </div>
        </div>

        {/* Courier tracking entry box if toggled */}
        {showTrackingBox && (
          <div className="px-6 py-3 bg-amber-50 border-b border-amber-200 flex items-center space-x-2 text-xs">
            <span className="font-bold text-stone-700">Enter Tracking #:</span>
            <input
              type="text"
              value={trackingInput}
              onChange={e => setTrackingInput(e.target.value)}
              placeholder="e.g. USPS 9400 1000 0000 0000"
              className="px-3 py-1.5 rounded-lg border border-stone-300 text-xs flex-1 bg-white"
            />
            <button
              onClick={handleSaveTracking}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-xs"
            >
              Update
            </button>
          </div>
        )}

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#fafaf9]">
          {messages.length === 0 ? (
            <div className="text-center py-12 text-stone-400 text-xs">
              <p>No messages yet. Say hi and agree on a trade location or date!</p>
            </div>
          ) : (
            messages.map((msg, idx) => {
              const isMe = String(msg.sender?._id || msg.sender) === String(user?._id);
              const isAlert = msg.messageType === 'system_alert' || msg.messageType === 'agreement_proposal';

              if (isAlert) {
                return (
                  <div key={idx} className="flex justify-center my-2">
                    <div className="px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold max-w-md text-center shadow-sm">
                      {msg.content}
                    </div>
                  </div>
                );
              }

              return (
                <div key={idx} className={`flex items-end space-x-2 ${isMe ? 'justify-end' : 'justify-start'}`}>
                  {!isMe && (
                    <img
                      src={msg.sender?.avatar || otherUser?.avatar}
                      alt={msg.sender?.name}
                      className="w-7 h-7 rounded-full object-cover flex-shrink-0"
                    />
                  )}
                  <div
                    className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-xs leading-relaxed shadow-sm ${
                      isMe
                        ? 'bg-emerald-600 text-white rounded-br-none'
                        : 'bg-white text-stone-800 border border-stone-200 rounded-bl-none'
                    }`}
                  >
                    {!isMe && <p className="font-bold text-[10px] text-stone-400 mb-0.5">{msg.sender?.name}</p>}
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    <span className={`text-[9px] block text-right mt-1 ${isMe ? 'text-emerald-200' : 'text-stone-400'}`}>
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-6 py-2 bg-white border-t border-stone-100 flex gap-2 overflow-x-auto text-[11px]">
          <button
            onClick={() => handleSendMessage('Can we meet up this weekend at a central safe swap spot?')}
            className="px-2.5 py-1 rounded-full bg-stone-100 hover:bg-emerald-50 text-stone-600 hover:text-emerald-800 whitespace-nowrap transition"
          >
            📍 Propose Weekend Meetup
          </button>
          <button
            onClick={() => handleSendMessage('Could you share more details about the fit/measurements?')}
            className="px-2.5 py-1 rounded-full bg-stone-100 hover:bg-emerald-50 text-stone-600 hover:text-emerald-800 whitespace-nowrap transition"
          >
            📏 Ask for Measurements
          </button>
          <button
            onClick={() => handleSendMessage('Looks wonderful! I am ready to finalize the agreement.')}
            className="px-2.5 py-1 rounded-full bg-stone-100 hover:bg-emerald-50 text-stone-600 hover:text-emerald-800 whitespace-nowrap transition"
          >
            🤝 Ready to finalize
          </button>
        </div>

        {/* Message Input Form */}
        <div className="p-4 bg-white border-t border-stone-200 flex items-center space-x-2">
          <input
            type="text"
            value={newMessage}
            onChange={e => setNewMessage(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSendMessage())}
            placeholder={`Message ${otherUser?.name || 'swapper'}...`}
            className="flex-1 px-4 py-2.5 rounded-xl border border-stone-300 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={sending || !newMessage.trim()}
            className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-40 transition shadow-sm"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
