import React, { useState, useEffect } from 'react';
import { api } from '../api/api';

const HelpPage = () => {
  const [articles, setArticles] = useState([]);
  const [expandedCategory, setExpandedCategory] = useState(null);

  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    try {
      const res = await api.get('/help/articles');
      if (res && res.data) setArticles(res.data);
    } catch (error) {
      console.error("Failed to fetch help articles", error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#6C63FF] to-[#8f88ff] rounded-3xl p-8 sm:p-12 text-center text-white mb-12 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-16 -mr-16 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -mb-16 -ml-16 w-48 h-48 bg-white opacity-10 rounded-full blur-2xl"></div>
        
        <h1 className="text-3xl sm:text-5xl font-extrabold mb-4 relative z-10">Help Center</h1>
        <p className="text-lg sm:text-xl opacity-90 max-w-2xl mx-auto relative z-10">
          Everything you need to know about using the platform, from swapping tools to managing your wallet.
        </p>
      </div>

      {/* Categories Grid */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Browse by Topic</h2>
        
        <div className="grid gap-6 md:grid-cols-2">
          {articles.map(category => (
            <div key={category.category} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
              <button 
                onClick={() => setExpandedCategory(expandedCategory === category.category ? null : category.category)}
                className="w-full flex items-center justify-between p-6 bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors text-left"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-[#6C63FF]/10 flex items-center justify-center text-[#6C63FF]">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                  </div>
                  <span className="text-lg font-bold text-gray-900 dark:text-white">{category.category}</span>
                </div>
                <svg className={`w-6 h-6 text-gray-400 transition-transform ${expandedCategory === category.category ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </button>
              
              {expandedCategory === category.category && (
                <div className="p-6 pt-2 space-y-6 bg-white dark:bg-gray-800">
                  {category.articles.map(article => (
                    <div key={article.id} className="group cursor-pointer">
                      <h4 className="font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-[#6C63FF] transition-colors">{article.title}</h4>
                      <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{article.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Still Need Help? Banner */}
      <div className="mt-16 bg-gray-50 dark:bg-gray-800/50 rounded-3xl p-8 text-center border border-gray-100 dark:border-gray-700">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Still need help?</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-lg mx-auto">
          Our support team is always ready to help you with any issues you might face.
        </p>
        <button 
          onClick={() => document.querySelector('[aria-label="Get Help"]')?.click()}
          className="px-8 py-3 bg-[#6C63FF] hover:bg-[#5b54d6] text-white rounded-xl font-bold transition-all hover:shadow-lg transform hover:-translate-y-0.5"
        >
          Contact Support
        </button>
      </div>
    </div>
  );
};

export default HelpPage;
