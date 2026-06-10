const fs = require('fs');
const path = require('path');

const dirs = ['src/components', 'src/pages'];

dirs.forEach(dir => {
  if (!fs.existsSync(dir)) return;
  fs.readdirSync(dir).forEach(file => {
    if(file.endsWith('.jsx')) {
      const fp = path.join(dir, file);
      let code = fs.readFileSync(fp, 'utf8');
      
      // Remove inline backdropFilter
      let newCode = code.replace(/backdropFilter:\s*['"]blur\([^)]+\)['"]\s*,?/g, '');
      
      // Remove tailwind backdrop-blur classes
      newCode = newCode.replace(/backdrop-blur-\w+/g, '');
      newCode = newCode.replace(/backdrop-blur/g, '');

      if(code !== newCode) {
        fs.writeFileSync(fp, newCode);
        console.log('Cleaned ' + file);
      }
    }
  });
});
