// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: process.env.ASTRO_SITE,
  base: process.env.ASTRO_BASE ?? '/',
  // Old pages people may still have links to
  redirects: {
    // "Summer 6's update" page, replaced when registrations opened
    '/play-football/summer-eoi': '/play-football/summer',
    // 2026 pages the club has finished with
    '/committee-draft': '/committee',
    '/club/location': '/contact-us',
    '/sponsorship/thankyou': '/sponsorship',
    '/play-football/summer-dual-registration': '/play-football/summer',
    '/gala-day': '/news',
    '/gala-day/register': '/news',
    '/gala-day/dashboard': '/news'
  },
  vite: {
    plugins: [tailwindcss()]
  }
});