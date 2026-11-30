const fs = require('fs');
const path = require('path');

const DEFAULT_BACKEND_URL = 'https://smart-pds-automated-time-slot-booking.onrender.com';

function normalizeBackendUrl(rawUrl) {
  const trimmed = String(rawUrl || DEFAULT_BACKEND_URL).trim();
  const parsed = new URL(trimmed);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`Invalid backend URL protocol: ${parsed.protocol}`);
  }
  return trimmed.replace(/\/+$/, '');
}

function main() {
  const rootDir = path.resolve(__dirname, '..');
  const frontendDir = path.join(rootDir, 'Frontend');
  const landingDistDir = path.join(rootDir, 'landing', 'dist');
  const outDir = path.join(rootDir, 'vercel-dist');

  if (!fs.existsSync(path.join(frontendDir, 'index.html'))) {
    throw new Error('Frontend/index.html is missing.');
  }
  if (!fs.existsSync(path.join(landingDistDir, 'index.html'))) {
    throw new Error('landing/dist/index.html is missing. Run "npm run build:landing" first.');
  }

  const backendUrl = normalizeBackendUrl(
    process.env.SMART_PDS_BACKEND_URL || process.env.VITE_BACKEND_URL || DEFAULT_BACKEND_URL
  );

  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  fs.cpSync(frontendDir, outDir, { recursive: true });
  fs.cpSync(landingDistDir, path.join(outDir, 'landing'), { recursive: true });

  const configPath = path.join(outDir, 'config.js');
  const configSource = fs.readFileSync(configPath, 'utf8');
  const updatedConfig = configSource.replace(
    /const BUILD_TIME_BACKEND_URL = '[^']*';/,
    `const BUILD_TIME_BACKEND_URL = ${JSON.stringify(backendUrl)};`
  );
  if (updatedConfig === configSource) {
    throw new Error('Failed to inject BUILD_TIME_BACKEND_URL into vercel-dist/config.js');
  }
  fs.writeFileSync(configPath, updatedConfig, 'utf8');

  console.log(`Built Vercel static output in vercel-dist/ (backend: ${backendUrl})`);
}

main();
