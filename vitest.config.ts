import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

/**
 * Vitest Configuration
 *
 * Unit and component testing with:
 * - React Testing Library
 * - MSW for API mocking
 * - Coverage reporting
 * - Watch mode
 * - UI mode
 */
export default defineConfig({
  plugins: [react()],

  test: {
    // Test environment
    environment: 'jsdom',
    globals: true,

    // Setup files
    setupFiles: ['./src/test/setup.ts'],

    // Coverage configuration
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      exclude: [
        'node_modules/',
        'src/test/',
        '**/*.d.ts',
        '**/index.ts',
        '**/*.config.*',
        '**/mocks/**',
      ],

      // Coverage thresholds
      lines: 90,
      functions: 90,
      branches: 90,
      statements: 90,

      // Fail if coverage is below threshold
      all: true,
    },

    // Include patterns
    include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    exclude: ['node_modules', 'dist', '.idea', '.git', '.cache'],

    // Globals
    globals: true,

    // Reporters
    reporters: ['default'],

    // Transformers
    transformMode: {
      web: [/\.[jt]sx?$/],
    },
  },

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
});
