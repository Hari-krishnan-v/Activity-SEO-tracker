import { defineConfig } from 'tsup';
export default defineConfig({
  entry: ['src/main.ts'],
  format: ['cjs'],
  sourcemap: true,
  clean: true,
  external: ['electron', 'active-win', 'node-global-key-listener', 'better-sqlite3'],
});
