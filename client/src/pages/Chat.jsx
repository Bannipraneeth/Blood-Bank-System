import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import chatService from '../services/chat';
import matchService from '../services/matches';

const Chat = () => {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [currentMatch, setCurrentMatch] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadChats();
    
    // Initialize socket connection
    const newSocket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000');
    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  useEffect(() => {
    if (matchId && socket) {
      loadMessages(matchId);
      socket.emit('join-room', matchId);
    }

    return () => {
      if (socket && matchId) {
        socket.emit('leave-room', matchId);
      }
    };
  }, [matchId, socket]);

  useEffect(() => {
    if (socket) {
      socket.on('new-message', (newMessage) => {
        setMessages((prev) => [...prev, newMessage]);
      });

      return () => {
        socket.off('new-message');
      };
    }
  }, [socket]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadChats = async () => {
    try {
      const result = await chatService.getMyChats();
      if (result.success) {
        setChats(result.chats || []);
        if (!matchId && result.chats.length > 0) {
          navigate(`/chat/${result.chats[0].match_id}`);
        }
      }
    } catch (error) {
      console.error('Failed to load chats:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (id) => {
    try {
      const result = await chatService.getMessages(id);
      if (result.success) {
        setMessages(result.messages || []);
        const chat = chats.find((c) => c.match_id === parseInt(id));
        if (chat) {
          setCurrentMatch(chat);
        }
      }
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || !matchId) return;

    try {
      const result = await chatService.sendMessage(matchId, message);
      if (result.success) {
        setMessages((prev) => [...prev, result.message]);
        setMessage('');
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      alert('Failed to send message');
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-700"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Chat</h1>

      <div className="grid md:grid-cols-4 gap-6">
        {/* Chat List */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Active Chats</h2>
          {chats.length === 0 ? (
            <p className="text-gray-500 text-sm">No active chats</p>
          ) : (
            <div className="space-y-2">
              {chats.map((chat) => (
                <div
                  key={chat.match_id}
                  onClick={() => navigate(`/chat/${chat.match_id}`)}
                  className={`p-3 rounded cursor-pointer hover:bg-gray-50 ${
                    matchId === chat.match_id.toString() ? 'bg-primary-50 border border-primary-200' : ''
                  }`}
                >
                  <p className="font-semibold text-sm">{chat.other_user_name || 'Anonymous'}</p>
                  <p className="text-xs text-gray-600">{chat.patient_name}</p>
                  {chat.last_message && (
                    <p className="text-xs text-gray-500 truncate mt-1">
                      {chat.last_message.length > 30
                        ? chat.last_message.substring(0, 30) + '...'
                        : chat.last_message}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Chat Window */}
        <div className="md:col-span-3">
          {matchId ? (
            <div className="card h-[600px] flex flex-col">
              {currentMatch && (
                <div className="border-b pb-3 mb-4">
                  <h3 className="font-semibold">{currentMatch.other_user_name || 'Anonymous'}</h3>
                  <p className="text-sm text-gray-600">{currentMatch.patient_name}</p>
                  <p className="text-xs text-gray-500">
                    Blood Group: {currentMatch.required_blood_group} • {currentMatch.required_units} units
                  </p>
                </div>
              )}

              <div className="flex-1 overflow-y-auto mb-4 space-y-3">
                {messages.length === 0 ? (
                  <p className="text-center text-gray-500 mt-8">No messages yet. Start the conversation!</p>
                ) : (
                  messages.map((msg) => {
                    const user = JSON.parse(localStorage.getItem('user') || '{}');
                    const isOwn = msg.sender_id === user.id;
                    return (
                      <div
                        key={msg.id}
                        className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                            isOwn
                              ? 'bg-primary-700 text-white'
                              : 'bg-gray-200 text-gray-800'
                          }`}
                        >
                          <p className="text-sm">{msg.message}</p>
                          <p className="text-xs mt-1 opacity-70">
                            {new Date(msg.created_at).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={handleSendMessage} className="flex gap-2">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="flex-1 input-field"
                  placeholder="Type your message..."
                />
                <button type="submit" className="btn-primary">
                  Send
                </button>
              </form>
            </div>
          ) : (
            <div className="card text-center py-12">
              <p className="text-gray-500">Select a chat from the list to start messaging</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Chat;

