import { defineConfig } from 'vitepress';
import matter from 'gray-matter';

export default defineConfig({
  title: 'Icon dictionary',
  description: 'What every icon in our apps means, where it’s used, and which look-alikes mean something else.',
  lang: 'en-US',
  // For a site served from a sub-path (for example GitHub Pages), build with BASE=/repo-name/
  base: process.env.BASE || '/',
  cleanUrls: true,
  // icon files are data for the dictionary, not pages of their own
  srcExclude: ['icons/**'],
  lastUpdated: false,
  head: [['meta', { name: 'theme-color', content: '#1D3557' }]],
  themeConfig: {
    // Where "Report a mismatch" goes. Point it at your issue tracker or form.
    reportUrl: 'https://github.com/adamstavely/icon-dictionary/issues/new?title=Icon%20mismatch%3A%20',
  },
});
