const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, 'src', 'components', 'AdminDashboardViews.jsx');
let content = fs.readFileSync(targetFile, 'utf8');

// Badges
content = content.replace(/bg-amber-[0-9]{3}\/[0-9]+ text-amber-[0-9]{3}/g, 'bg-[#FEF3C7] text-[#D97706]'); // Pending / Warning
content = content.replace(/bg-emerald-[0-9]{3}\/[0-9]+ text-emerald-[0-9]{3}/g, 'bg-[#D1FAE5] text-[#065F46]'); // Approved / Success
content = content.replace(/bg-rose-[0-9]{3}\/[0-9]+ text-rose-[0-9]{3}/g, 'bg-[#FEE2E2] text-[#991B1B]'); // Rejected / Danger
content = content.replace(/bg-red-[0-9]{3}\/[0-9]+ text-red-[0-9]{3}/g, 'bg-[#FEE2E2] text-[#991B1B]'); // Rejected / Danger
content = content.replace(/bg-blue-[0-9]{3}\/[0-9]+ text-blue-[0-9]{3}/g, 'bg-[#DBEAFE] text-[#1E40AF]'); // Verified / Info
content = content.replace(/bg-purple-[0-9]{3}\/[0-9]+ text-purple-[0-9]{3}/g, 'bg-[#EDE9FE] text-[#5B21B6]'); // Premium
content = content.replace(/bg-gray-[0-9]{3}\/[0-9]+ text-gray-[0-9]{3}/g, 'bg-[#F3F4F6] text-[#6B7280]'); // Suspended / Inactive

// Fix button icon hover states for light mode
content = content.replace(/hover:bg-amber-500\/20/g, 'hover:brightness-95');
content = content.replace(/hover:bg-emerald-500\/20/g, 'hover:brightness-95');
content = content.replace(/hover:bg-rose-500\/20/g, 'hover:brightness-95');
content = content.replace(/hover:bg-blue-500\/20/g, 'hover:brightness-95');
content = content.replace(/hover:bg-purple-500\/20/g, 'hover:brightness-95');

fs.writeFileSync(targetFile, content, 'utf8');
console.log('Badge refactoring complete.');
