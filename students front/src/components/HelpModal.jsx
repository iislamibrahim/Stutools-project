import React, { useState, useEffect, useRef } from 'react';
import { api } from '../api/api';

const HelpModal = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState('browse'); // browse, contact, chat
  const [searchQuery, setSearchQuery] = useState('');
  const [articles, setArticles] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [expandedCategory, setExpandedCategory] = useState(null);

  // Contact Us state
  const [contactForm, setContactForm] = useState({ subject: '', message: '' });
  const [contactStatus, setContactStatus] = useState('');

  // Chat state
  const [messages, setMessages] = useState([
    { text: "Hello! I'm the automated support assistant. How can I help you today?", isBot: true }
  ]);
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef(null);

  useEffect(() => {
    fetchArticles();
  }, []);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const fetchArticles = async () => {
    try {
      const res = await api.getHelpArticles();
      if (res && res.ok) {
        const data = await res.json();
        setArticles(data || []);
      }
    } catch (error) {
      console.error("Failed to fetch help articles", error);
    }
  };

  const handleSearch = async (e) => {
    const q = e.target.value;
    setSearchQuery(q);
    if (!q) {
      setSearchResults([]);
      return;
    }
    try {
      const res = await api.searchHelpArticles(q);
      if (res && res.ok) {
        const data = await res.json();
        setSearchResults(data || []);
      }
    } catch (error) {
      console.error("Failed to search articles", error);
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setContactStatus('submitting');
    try {
      const res = await api.createSupportTicket({
        subject: contactForm.subject,
        message: contactForm.message,
        email: "" // Backend will grab it from token if authenticated
      });
      if (res.ok) {
        setContactStatus('success');
        setContactForm({ subject: '', message: '' });
        setTimeout(() => setContactStatus(''), 3000);
      } else {
        setContactStatus('error');
      }
    } catch (err) {
      setContactStatus('error');
    }
  };

  const handleChatSubmit = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput.trim();
    setMessages(prev => [...prev, { text: userMsg, isBot: false }]);
    setChatInput('');

    // Auto-responder logic
    setTimeout(() => {
      let botResponse = "I'm sorry, I don't understand that yet. Please check the Browse Topics tab or submit a ticket.";
      const lowerQ = userMsg.toLowerCase();

      if (lowerQ.includes('swap')) botResponse = "To swap a tool, go to its page and click 'Swap Tool'. Both parties must confirm physically.";
      else if (lowerQ.includes('point')) botResponse = "Points can be earned by lending tools, and you can convert them to cash in your Wallet.";
      else if (lowerQ.includes('premium')) botResponse = "Premium gives you highlighted listings and zero fees. Go to the Premium page to upgrade.";
      else if (lowerQ.includes('withdraw')) botResponse = "You can withdraw from your Wallet page. The minimum is 50 EGP.";

      setMessages(prev => [...prev, { text: botResponse, isBot: true }]);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <div 
        className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      <div className="relative w-full max-w-2xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-6 py-6 border-b border-gray-100 dark:border-gray-700 bg-gradient-to-r from-[#6C63FF]/10 to-[#6C63FF]/5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">How can we help you?</h2>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
          
          <div className="relative">
            <input
              type="text"
              placeholder="Search for answers..."
              value={searchQuery}
              onChange={handleSearch}
              className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-[#6C63FF] focus:border-transparent outline-none transition-all dark:text-white"
            />
            <svg className="w-5 h-5 text-gray-400 absolute left-3 top-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>
        </div>

        {/* Tabs Navigation */}
        <div className="flex border-b border-gray-100 dark:border-gray-700 px-6">
          {['browse', 'contact', 'chat'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab 
                  ? 'border-[#6C63FF] text-[#6C63FF]' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              {tab === 'browse' ? 'Browse Topics' : tab === 'contact' ? 'Contact Us' : 'Live Chat'}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          
          {searchQuery ? (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Search Results</h3>
              {searchResults.length > 0 ? (
                searchResults.map(article => (
                  <div key={article.id} className="p-4 rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                    <div className="text-xs text-[#6C63FF] font-medium mb-1">{article.category}</div>
                    <h4 className="text-gray-900 dark:text-white font-medium mb-2">{article.title}</h4>
                    <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">{article.content}</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">No results found for "{searchQuery}"</div>
              )}
            </div>
          ) : (
            <>
              {/* Browse Tab */}
              {activeTab === 'browse' && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {articles.map(category => (
                    <div key={category.category} className="border border-gray-100 dark:border-gray-700 rounded-xl overflow-hidden bg-white dark:bg-gray-800 transition-all hover:shadow-md">
                      <button 
                        onClick={() => setExpandedCategory(expandedCategory === category.category ? null : category.category)}
                        className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
                      >
                        <span className="font-semibold text-gray-900 dark:text-white">{category.category}</span>
                        <svg className={`w-5 h-5 text-gray-500 transition-transform ${expandedCategory === category.category ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                      </button>
                      
                      {expandedCategory === category.category && (
                        <div className="p-4 space-y-4 bg-white dark:bg-gray-800">
                          {category.articles.map(article => (
                            <div key={article.id} className="group">
                              <h5 className="font-medium text-gray-900 dark:text-white mb-1 group-hover:text-[#6C63FF] transition-colors">{article.title}</h5>
                              <p className="text-sm text-gray-600 dark:text-gray-400">{article.content}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Contact Tab */}
              {activeTab === 'contact' && (
                <div className="max-w-md mx-auto">
                  <div className="text-center mb-6">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Submit a Ticket</h3>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">We typically reply within 24 hours.</p>
                  </div>
                  
                  {contactStatus === 'success' ? (
                    <div className="p-4 bg-green-50 text-green-700 rounded-xl text-center">
                      Your ticket has been submitted successfully!
                    </div>
                  ) : (
                    <form onSubmit={handleContactSubmit} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subject</label>
                        <input
                          required
                          value={contactForm.subject}
                          onChange={e => setContactForm({...contactForm, subject: e.target.value})}
                          className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-[#6C63FF] dark:bg-gray-900 dark:text-white"
                          placeholder="What is this regarding?"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Message</label>
                        <textarea
                          required
                          rows={4}
                          value={contactForm.message}
                          onChange={e => setContactForm({...contactForm, message: e.target.value})}
                          className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-[#6C63FF] dark:bg-gray-900 dark:text-white resize-none"
                          placeholder="Describe your issue in detail..."
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={contactStatus === 'submitting'}
                        className="w-full py-2.5 bg-[#6C63FF] hover:bg-[#5b54d6] text-white rounded-lg font-medium transition-colors disabled:opacity-70"
                      >
                        {contactStatus === 'submitting' ? 'Submitting...' : 'Send Message'}
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* Chat Tab */}
              {activeTab === 'chat' && (
                <div className="flex flex-col h-[400px]">
                  <div className="flex-1 overflow-y-auto p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl mb-4 space-y-4">
                    {messages.map((msg, idx) => (
                      <div key={idx} className={`flex ${msg.isBot ? 'justify-start' : 'justify-end'}`}>
                        <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                          msg.isBot 
                            ? 'bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-gray-800 dark:text-gray-200 rounded-tl-none' 
                            : 'bg-[#6C63FF] text-white rounded-tr-none'
                        }`}>
                          {msg.text}
                        </div>
                      </div>
                    ))}
                    <div ref={chatEndRef} />
                  </div>
                  
                  <form onSubmit={handleChatSubmit} className="flex gap-2">
                    <input
                      value={chatInput}
                      onChange={e => setChatInput(e.target.value)}
                      placeholder="Type your message..."
                      className="flex-1 px-4 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-[#6C63FF] dark:text-white outline-none"
                    />
                    <button type="submit" className="px-4 py-2 bg-[#6C63FF] hover:bg-[#5b54d6] text-white rounded-xl transition-colors">
                      <svg className="w-5 h-5 transform rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                    </button>
                  </form>
                </div>
              )}
            </>
          )}

        </div>
      </div>
    </div>
  );
};

export default HelpModal;
