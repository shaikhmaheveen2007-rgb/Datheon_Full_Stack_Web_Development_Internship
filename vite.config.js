import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Using relative base './' ensures static assets work on Vercel, Netlify, and GitHub Pages subpaths alike.
export default defineConfig({
  plugins: [react()],
  base: './',
});
