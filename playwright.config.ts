import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests',
  use: {
    baseURL: 'http://127.0.0.1:4174/portfolio/',
    channel: process.env.PLAYWRIGHT_CHANNEL || (process.platform === 'darwin' ? 'chrome' : undefined),
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
    viewport: { width: 1366, height: 850 },
  },
  workers: 1,
  webServer: [
    {
      command: 'npm run preview -- --base=/portfolio/ --port=4174 --strictPort --host=127.0.0.1',
      url: 'http://127.0.0.1:4174/portfolio/',
    },
    {
      // Only the test server gets these synthetic browser settings.
      command: 'npm run dev -- --host 127.0.0.1 --port=4175 --strictPort --mode test',
      url: 'http://127.0.0.1:4175/',
      env: {
        VITE_EMAILJS_SERVICE_ID: 'service_test',
        VITE_EMAILJS_TEMPLATE_ID: 'template_test',
        VITE_EMAILJS_PUBLIC_KEY: 'public_test',
      },
    },
  ],
})
