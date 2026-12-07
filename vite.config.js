import { defineConfig } from 'vite';
import { clientBuildWarning,clientVendorChunk } from './tooling/clientBuild.js';
const proxy={'/api':'http://127.0.0.1:5000','/media':'http://127.0.0.1:5000'};
export default defineConfig({
  esbuild:{jsx:'automatic'},
  server:{proxy},preview:{proxy},
  build:{reportCompressedSize:false,rollupOptions:{onwarn:clientBuildWarning,output:{manualChunks:clientVendorChunk}}},
});
