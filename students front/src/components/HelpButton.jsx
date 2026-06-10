import React from 'react';

const HelpButton = ({ onClick }) => {
  return (
    <div className="fixed bottom-6 right-6 z-[60] group">
      <button
        onClick={onClick}
        className="w-14 h-14 bg-[#6C63FF] hover:bg-[#5b54d6] text-white rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-300"
        aria-label="Get Help"
      >
        <span className="text-2xl font-bold">?</span>
      </button>
      
      {/* Tooltip */}
      <div className="absolute right-full top-1/2 -translate-y-1/2 mr-4 px-3 py-1.5 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap pointer-events-none shadow-xl">
        Get Help
        {/* Arrow */}
        <div className="absolute top-1/2 -translate-y-1/2 -right-1 border-4 border-transparent border-l-gray-900"></div>
      </div>
    </div>
  );
};

export default HelpButton;
