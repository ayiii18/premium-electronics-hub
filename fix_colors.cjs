const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else if (file.endsWith('.jsx')) {
      results.push(file);
    }
  });
  return results;
}

const files = walk(path.join(__dirname, 'src'));
files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let original = content;

  // Replace bg-white with bg-premium-card
  content = content.replace(/bg-white(?=[\s'"`/])/g, 'bg-premium-card');
  
  // Replace dark:bg-slate-800 with nothing (since premium-card handles it)
  content = content.replace(/dark:bg-slate-800\s*/g, '');
  
  // Replace bg-slate-50/50 with bg-premium-bg
  content = content.replace(/bg-slate-50\/50/g, 'bg-premium-bg');
  
  // Replace mix-blend-multiply with nothing (or dark:mix-blend-normal)
  content = content.replace(/mix-blend-multiply/g, 'dark:invert-0');

  // Any other problematic hardcoded colors
  content = content.replace(/bg-slate-50/g, 'bg-premium-bg');
  content = content.replace(/bg-zinc-50(?=[\s'"`/])/g, 'bg-premium-bg');

  if (content !== original) {
    fs.writeFileSync(file, content, 'utf8');
    console.log('Updated', file);
  }
});
console.log('Done');
