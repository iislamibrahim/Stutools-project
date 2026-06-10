import React from 'react';

const HelpTooltip = ({ text }) => {
  return (
    <div className="relative inline-flex items-center group ml-1.5 align-middle">
      <div className="w-4 h-4 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 flex items-center justify-center text-[10px] font-bold cursor-help hover:bg-[#6C63FF] hover:text-white transition-colors">
        ?
      </div>
      
      {/* Tooltip text */}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none shadow-xl z-50">
        {text}
        {/* Arrow */}
        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
      </div>
    </div>
  );
};

export default HelpTooltip;
