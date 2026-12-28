import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.js',
  workers: 3,
  timeout: 45000,
  use: { baseURL: process.env.COURT_URL || 'http://127.0.0.1:4176/', reducedMotion: 'reduce', viewport:{width:1340,height:820} },
  webServer: process.env.COURT_URL ? undefined : {
    command: 'node scripts/serve.js', url: 'http://127.0.0.1:4176/', reuseExistingServer: !process.env.CI
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium', channel: process.env.COURT_CHROME || undefined } },
    { name: 'webkit', use: { browserName: 'webkit', viewport:{width:390,height:844},isMobile:true,hasTouch:true } }
  ],
  reporter: 'list'
})
