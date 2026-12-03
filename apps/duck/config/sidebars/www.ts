import { defineSidebar } from './types'

export const wwwSidebar = defineSidebar([
  {
    title: '',
    items: [
      { title: 'Introduction', href: '/www/introduction' },
      { title: 'Installation', href: '/www/installation' },
      { title: 'Packages', href: '/www/packages' },
      { title: 'FAQs', href: '/www/faqs' },
    ],
  },
  {
    title: 'News',
    items: [
      { title: 'Building Accessible UIs with Duck Primitives', href: '/www/news/building-accessible-uis' },
      { title: 'Duck Gen and Duck Query', href: '/www/news/duck-gen-and-query' },
      { title: 'February 2026 Updates', href: '/www/news/february-2026-updates' },
      { title: 'Introducing Duck Motion', href: '/www/news/introducing-duck-motion' },
      { title: 'The Duck UI Component Library', href: '/www/news/component-library' },
      { title: 'The gentleduck Ecosystem', href: '/www/news/ecosystem-overview' },
      { title: 'Type-Safe APIs with Duck Gen', href: '/www/news/type-safe-apis-with-duck-gen' },
    ],
  },
  {
    title: 'Misc',
    items: [
      { title: 'gentleduck/calendar vs react-day-picker', href: '/www/comparisons/vs-react-day-picker' },
      { title: 'gentleduck/primitives vs Radix UI', href: '/www/comparisons/vs-radix' },
      { title: 'gentleduck/ui vs shadcn/ui', href: '/www/comparisons/vs-shadcn' },
      { title: 'MDX', href: '/www/mdx' },
      { title: 'whoiam', href: '/www/whoiam' },
    ],
  },
  {
    title: 'Changelog',
    items: [{ title: 'Changelogs', href: '/www/changelog' }],
  },
  {
    title: 'Tooling',
    items: [
      { title: 'Agent Skills', href: '/www/skills' },
      { title: 'MCP Server', href: '/www/mcp' },
    ],
  },
])
