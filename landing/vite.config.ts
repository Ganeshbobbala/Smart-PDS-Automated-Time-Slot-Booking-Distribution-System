import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import fs from 'fs'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [
    react(),
    {
      name: 'serve-frontend-sibling',
      configureServer(server) {
        server.middlewares.use('/Frontend', (req, res, next) => {
          const urlPath = req.url ? req.url.split('?')[0].split('#')[0] : '';
          const filePath = path.join(import.meta.dirname, '../Frontend', urlPath);
          if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
            let contentType = 'text/html';
            if (filePath.endsWith('.js')) contentType = 'application/javascript';
            else if (filePath.endsWith('.css')) contentType = 'text/css';
            else if (filePath.endsWith('.png')) contentType = 'image/png';
            else if (filePath.endsWith('.jpg') || filePath.endsWith('.jpeg')) contentType = 'image/jpeg';
            else if (filePath.endsWith('.svg')) contentType = 'image/svg+xml';
            else if (filePath.endsWith('.json')) contentType = 'application/json';
            
            res.writeHead(200, { 'Content-Type': contentType });
            fs.createReadStream(filePath).pipe(res);
          } else {
            next();
          }
        });
      }
    }
  ],
})
