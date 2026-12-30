import { devices } from '@playwright/test'

const projects = [
  { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  { name: 'chromium-mobile-320', use: { ...devices['Desktop Chrome'], viewport: { width: 320, height: 800 } } },
  { name: 'chromium-mobile-375', use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 812 } } },
  { name: 'chromium-768', use: { ...devices['Desktop Chrome'], viewport: { width: 768, height: 900 } } },
  { name: 'chromium-1024', use: { ...devices['Desktop Chrome'], viewport: { width: 1024, height: 900 } } },
  { name: 'chromium-1440', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1000 } } },
  { name: 'chromium-js-off', use: { ...devices['Desktop Chrome'], javaScriptEnabled: false } },
  { name: 'chromium-reduced-motion', use: { ...devices['Desktop Chrome'] } },
] as const

type ProjectName = typeof projects[number]['name']

// Filter at collection time, before Playwright assigns workers and creates pages.
// Untagged tests still run in every project.
export const browserProjects = projects.map(project => ({
  ...project,
  grep: [/^(?!.*@project:)/, new RegExp(`@project:${project.name}(?:\\s|$)`)],
}))

export const onProjects = (...names: ProjectName[]) => ({
  tag: names.map(name => `@project:${name}`),
})
