import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const youtubeThumbProxy = {
  '/api/yt-thumb': {
    target: 'https://i.ytimg.com',
    changeOrigin: true,
    rewrite: (path: string) => {
      const match = path.match(
        /^\/api\/yt-thumb\/([a-zA-Z0-9_-]{11})(?:$|\?)/
      );
      return match ? `/vi/${match[1]}/hqdefault.jpg` : '/invalid';
    },
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: youtubeThumbProxy,
  },
  preview: {
    proxy: youtubeThumbProxy,
  },
});
