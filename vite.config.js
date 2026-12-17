import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
// npm run build → dist/ (배포용), npm run build -- --mode artifact → 한 파일 미리보기
import { fileURLToPath } from 'node:url'
export default defineConfig(({ mode }) => ({
  base: './',
  resolve: { alias: { '@sample': fileURLToPath(new URL('./src/sample/report.sample.js', import.meta.url)) } },
  plugins: [react(), ...(mode === 'artifact' ? [viteSingleFile()] : [])],
  build: mode === 'artifact' ? { outDir: 'dist-artifact' } : {},
}))
