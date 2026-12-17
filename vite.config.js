import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
// npm run build → dist/ (배포용), npm run build -- --mode artifact → 한 파일 미리보기
import { fileURLToPath } from 'node:url'
// @sample: artifact 미리보기만 실제 예시 리포트(report.local.js), 공개 배포는 빈 stub
export default defineConfig(({ mode }) => ({
  base: './',
  resolve: { alias: { '@sample': fileURLToPath(new URL(mode === 'artifact' ? './src/sample/report.local.js' : './src/sample/report.stub.js', import.meta.url)) } },
  plugins: [react(), ...(mode === 'artifact' ? [viteSingleFile()] : [])],
  build: mode === 'artifact' ? { outDir: 'dist-artifact' } : {},
}))
