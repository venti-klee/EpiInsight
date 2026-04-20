import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  base: './',
  server: {
    port: 8080,
    open: false,
    proxy: {
      '/dataSource1': {
        target: 'https://c.m.163.com/ug/api/wuhan/app/data/list-total',
        ws: true,
        changeOrigin: true,
        pathRewrite: {
          '^/dataSource1': '',
        },
      },
      '/dataSource2': {
        target: 'https://view.inews.qq.com/g2/getOnsInfo',
        ws: true,
        changeOrigin: true,
        pathRewrite: {
          '^/dataSource2': '',
        },
      },
      '/getIpMsg': {
        target: 'https://apis.map.qq.com/ws/location/v1/ip',
        ws: true,
        changeOrigin: true,
        pathRewrite: {
          '^/getIpMsg': '',
        },
      },
    },
  },
})
