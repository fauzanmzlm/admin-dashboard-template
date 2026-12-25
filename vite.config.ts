import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `npm run build:preview` makes one HTML file that runs anywhere, even without a server.
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), ...(mode === 'preview' ? [viteSingleFile()] : [])],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: {
    outDir: mode === 'preview' ? 'dist-preview' : 'dist',
    // The menu and its icons travel as one file, because a hundred tiny files take longer than one. The base is what pages without a menu use too.
    rolldownOptions: mode === 'preview' ? {} : { output: { codeSplitting: { groups: [
      // Has to stay on its own: it loads the language before anything that uses words.
      { name: 'words', test: /src\/(lib\/i18n|countries)\.ts$|vite\/preload-helper/, priority: 4, includeDependenciesRecursively: false },
      { name: 'react', test: /node_modules\/(react|react-dom|react-router|scheduler)\//, priority: 3 },
      { name: 'base', test: /src\/(app|lib\/page-name|shell\/(brand|official|outside)|ui\/(avatar|field|select|checkbox|code-field|password-field|progress))\.tsx$|csr\/(Check|Copy|EnvelopeSimple|LockSimple)\.es/, priority: 2 },
      { name: 'shell', test: /src\/shell\/shell\.tsx$/, priority: 1 },
    ] } } },
  },
}))
