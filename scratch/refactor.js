const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '../students front/src/components/AdminDashboardViews.jsx');
let content = fs.readFileSync(filePath, 'utf8');

// 1. Refactor "bg-white/[0.02]" wrappers to "#1E2130"
content = content.replace(/className="bg-white\/\[0\.02\] backdrop-blur-xl rounded-2xl shadow-2xl border border-white\/10/g, 'className="bg-[#1E2130] rounded-2xl shadow-lg border border-white/[0.06]');

// 2. Refactor Table headers
content = content.replace(/<thead className="bg-white\/5">/g, '<thead className="bg-[#0F1117]/80">');
content = content.replace(/<thead className="bg-white\/10">/g, '<thead className="bg-[#0F1117]/80">');

// 3. Refactor Table columns
content = content.replace(/<th className="px-6 py-4 text-left text-xs font-bold text-gray-400/g, '<th className="px-6 py-4 text-left text-[11px] font-bold text-[#64748B]');

// 4. Refactor Table rows for alternating colors
content = content.replace(/className="hover:bg-white\/\[0\.02\] transition-colors"/g, 'className="hover:bg-[#6C63FF]/10 transition-colors odd:bg-[#1E2130] even:bg-[#181C2A] border-b border-white/[0.06] last:border-0"');

// 5. Some other wrappers that use bg-white/[0.03] or border-white/5 for cards
content = content.replace(/bg-white\/\[0\.03\]/g, 'bg-white/[0.02]');
content = content.replace(/border-white\/5/g, 'border-white/[0.06]');

fs.writeFileSync(filePath, content, 'utf8');
console.log('Refactor completed.');
