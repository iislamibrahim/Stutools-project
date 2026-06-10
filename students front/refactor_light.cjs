const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, 'src', 'components', 'AdminDashboardViews.jsx');
let content = fs.readFileSync(targetFile, 'utf8');

// Global Replacements for Cards and Layouts
content = content.replace(/bg-\[#1E2130\]/g, 'bg-[#FFFFFF]');
content = content.replace(/border-white\/\[0\.06\]/g, 'border-[#F3F4F6]');
content = content.replace(/border-white\/\[0\.04\]/g, 'border-[#F3F4F6]');
content = content.replace(/bg-white\/\[0\.02\]/g, 'bg-[#F9FAFB]');
content = content.replace(/hover:bg-white\/\[0\.04\]/g, 'hover:bg-[#FAFAFA]');
content = content.replace(/bg-black\/50/g, 'bg-gray-100');
content = content.replace(/shadow-lg/g, 'shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-shadow');

// Text Colors
content = content.replace(/text-white/g, 'text-[#111827]');
content = content.replace(/text-\[#F1F5F9\]/g, 'text-[#374151]');
content = content.replace(/text-\[#94A3B8\]/g, 'text-[#6B7280]');
content = content.replace(/text-\[#64748B\]/g, 'text-[#9CA3AF]');
content = content.replace(/text-gray-400/g, 'text-[#6B7280]');
content = content.replace(/text-gray-300/g, 'text-[#374151]');

// Table Headers and Borders
content = content.replace(/border-b border-[#F3F4F6]/g, 'border-b border-[#F9FAFB]'); // fix double border issue if any
content = content.replace(/bg-[#F9FAFB] border-b border-[#F3F4F6]/g, 'bg-[#F9FAFB]');
content = content.replace(/text-xs font-bold text-[#9CA3AF] uppercase tracking-wider/g, 'text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-wider');

// Button Styles (Primary, Secondary, Success, Danger)
// Primary (Purple)
content = content.replace(/bg-[#6C63FF] hover:bg-purple-600/g, 'bg-[#6C63FF] hover:brightness-95 active:scale-[0.98] transition-all');
content = content.replace(/bg-gradient-to-r from-\[#6C63FF\] to-purple-600/g, 'bg-[#6C63FF]');
// Secondary
content = content.replace(/bg-white\/\[0\.04\] hover:bg-white\/\[0\.08\]/g, 'bg-[#F9FAFB] hover:bg-[#F3F4F6] border border-[#E5E7EB] active:scale-[0.98] transition-all');
// Modals
content = content.replace(/bg-[#0A0C10]\/60/g, 'bg-[#111827]/40');
content = content.replace(/bg-[#151822]/g, 'bg-[#FFFFFF]');

// Input Fields
content = content.replace(/bg-[#0A0C10] border-white\/\[0\.1\]/g, 'bg-[#F9FAFB] border-[#E5E7EB]');
content = content.replace(/focus:border-\[#6C63FF\]\/50/g, 'focus:border-[#6C63FF]');

fs.writeFileSync(targetFile, content, 'utf8');
console.log('Refactoring complete.');
