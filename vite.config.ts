import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    open: false,
    proxy: {
      '/dataSource1': {
        target: process.env.VUE_APP_1 || '',
        ws: true,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/dataSource1/, ''),
      },
      '/dataSource2': {
        target: process.env.VUE_APP_2 || '',
        ws: true,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/dataSource2/, ''),
      },
      '/getIpMsg': {
        target: process.env.VUE_APP_3 || '',
        ws: true,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/getIpMsg/, ''),
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
