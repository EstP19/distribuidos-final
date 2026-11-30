import fs from 'node:fs';
import path from 'node:path';

const config = JSON.parse(fs.readFileSync('app.json', 'utf8')).expo;
const platforms = new Set(config.platforms);
const violations = [];
if (platforms.size !== 3 || !['ios', 'android', 'web'].every((platform) => platforms.has(platform))) {
  violations.push('Expo debe declarar iOS, Android y web.');
}
if (config.web?.bundler !== 'metro' || config.web?.output !== 'single') {
  violations.push('La compilación web local debe usar Metro y una única entrada HTML.');
}

function visit(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      visit(filename);
    } else if (/\.(tsx?|jsx?)$/.test(entry.name) && !/\.web\.(tsx?|jsx?)$/.test(entry.name)) {
      const source = fs.readFileSync(filename, 'utf8');
      const webImport = /from\s+['"](?:react-dom|react-native-web)(?:\/[^'"]*)?['"]/.test(source);
      const domMarkup = /\bclassName\s*=|<\s*(?:div|span|button|input|textarea|form|main|section|article|header|footer|nav|img|a)(?:\s|\/?>)/.test(source);
      if (webImport || domMarkup) violations.push(`Usa un módulo .web para el acceso DOM en ${filename}.`);
    }
  }
}

visit('src');
if (violations.length) {
  console.error(violations.join('\n'));
  process.exitCode = 1;
} else {
  console.log('Configuración y código compartido verificados para iOS, Android y web.');
}
