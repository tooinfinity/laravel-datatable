import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'Laravel DataTable',
  description: 'Server-side data tables for Laravel and Inertia',
  lang: 'en',
  base: '/laravel-datatable/',
  cleanUrls: false,
  lastUpdated: true,

  appearance: false,

  markdown: {},

  themeConfig: {
    search: {
      provider: 'local',
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/tooinfinity/laravel-datatable' },
    ],
    editLink: {
      text: 'Edit this page on GitHub',
      pattern: 'https://github.com/tooinfinity/laravel-datatable/edit/main/docs/:path',
    },
    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2026 TooInfinity',
    },

    nav: [
      { text: 'Guide', link: '/getting-started.html' },
      { text: 'Backend', link: '/backend.html' },
      { text: 'Frontend', link: '/frontend.html' },
      { text: 'Reference', link: '/configuration.html' },
    ],

    sidebar: [
      {
        text: 'Guide',
        items: [
          { text: 'Getting started', link: '/getting-started.html' },
        ],
      },
      {
        text: 'Backend',
        items: [
          { text: 'Laravel backend', link: '/backend.html' },
        ],
      },
      {
        text: 'Frontend',
        items: [
          { text: 'React frontend', link: '/frontend.html' },
        ],
      },
      {
        text: 'Reference',
        items: [
          { text: 'Configuration and security', link: '/configuration.html' },
          { text: 'Request and response contract', link: '/contract.html' },
          { text: 'Compatibility', link: '/compatibility.html' },
        ],
      },
    ],
  },
})
