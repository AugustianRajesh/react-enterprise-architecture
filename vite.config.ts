import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

/**
 * Vite Configuration
 *
 * Enterprise-grade Vite configuration with:
 * - Code splitting strategy
 * - Performance optimizations
 * - Asset handling
 * - Environment variables
 * - Path aliases
 */
export default defineConfig({
  plugins: [
    react({
      // Fast Refresh disabled in production
      fastRefresh: process.env.NODE_ENV !== 'production',
      // Babel configuration
      babel: {
        plugins: [
          ['@babel/plugin-proposal-decorators', { version: '2023-05' }],
        ],
      },
    }),
  ],

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@features': path.resolve(__dirname, './src/features'),
      '@hooks': path.resolve(__dirname, './src/hooks'),
      '@services': path.resolve(__dirname, './src/services'),
      '@utils': path.resolve(__dirname, './src/utils'),
      '@types': path.resolve(__dirname, './src/types'),
      '@constants': path.resolve(__dirname, './src/constants'),
      '@context': path.resolve(__dirname, './src/context'),
      '@styles': path.resolve(__dirname, './src/styles'),
      '@mocks': path.resolve(__dirname, './src/mocks'),
      '@assets': path.resolve(__dirname, './src/assets'),
    },
  },

  server: {
    port: 5173,
    strictPort: false,
    open: true,
    cors: true,
    // Proxy API calls to backend in development
    proxy: {
      '/api': {
        target: process.env.VITE_API_URL || 'http://localhost:3000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },

  build: {
    target: 'ES2020',
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: process.env.NODE_ENV !== 'production',
    minify: 'terser',

    // Terser options for production
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },

    // Rollup options for code splitting
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunks
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-query': ['@tanstack/react-query'],
          'vendor-mui': ['@mui/material', '@mui/icons-material', '@emotion/react', '@emotion/styled'],
          'vendor-utils': ['axios', 'zod'],
          // Feature chunks
          'feature-auth': ['./src/features/auth'],
          'feature-dashboard': ['./src/features/dashboard'],
          'feature-users': ['./src/features/users'],
        },

        // Optimize chunk names
        chunkFileNames: 'chunks/[name]-[hash].js',
        entryFileNames: '[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },

    // CSS Code Splitting
    cssCodeSplit: true,

    // Optimize dependencies
    commonjsOptions: {
      transformMixedEsModules: true,
    },

    // Report compressed size
    reportCompressedSize: true,
  },

  preview: {
    port: 4173,
    strictPort: false,
  },

  // Optimize dependencies
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      '@tanstack/react-query',
      '@mui/material',
      '@mui/icons-material',
      'axios',
    ],
    esbuildOptions: {
      target: 'ES2020',
    },
  },

  // Environment variables
  define: {
    __DEV__: process.env.NODE_ENV !== 'production',
    __VERSION__: JSON.stringify(process.env.npm_package_version),
  },
});
