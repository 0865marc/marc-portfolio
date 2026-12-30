import { defineConfig } from '@playwright/test'
import { browserProjects } from './tests/e2e/projects'

const port = 4323
const baseURL = `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  workers: 4,
  reporter: process.env.CI ? 'github' : 'list',
  webServer: {
    command: `npm run preview -- --port ${port}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
  use: {
    baseURL,
    trace: 'retain-on-failure',
  },
  projects: browserProjects,
})
