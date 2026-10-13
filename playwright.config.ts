import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'tests',
  workers: 1,
  use: { baseURL: 'http://127.0.0.1:4399' },
  webServer: { command: 'pnpm preview --port 4399', port: 4399, reuseExistingServer: false },
});
