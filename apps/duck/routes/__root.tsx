import { ThemeProvider } from '@gentleduck/docs/client'
import { DirectionProvider } from '@gentleduck/registry-ui/direction'
import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router'
import type * as React from 'react'
import { AppClientProviders } from '~/components/app-client-providers'
import { DocsAppProvider } from '~/components/docs-provider'
import { TailwindIndicator } from '~/components/layouts/tailwind-indicator'
import { ThemeWrapper } from '~/components/themes/theme-wrapper'
import { docsConfig } from '~/config/docs'
import { pageHead, siteHead } from '~/config/metadata'
import { siteConfig } from '~/config/site'
import appCss from '~/styles/globals.css?url'

const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@id': 'https://gentleduck.org/#organization',
      '@type': 'Organization',
      alternateName: ['gentleduck/ui', 'gentleduck.org'],
      founder: { '@type': 'Person', name: 'Ahmed Ayob', url: 'https://github.com/wildduck2' },
      logo: {
        '@type': 'ImageObject',
        height: 512,
        url: 'https://gentleduck.org/web-app-manifest-512x512.png',
        width: 512,
      },
      name: 'gentleduck',
      sameAs: [
        'https://github.com/gentleeduck/gentleduck',
        'https://x.com/wild_ducka',
        'https://opencollective.com/gentelduck',
      ],
      url: 'https://gentleduck.org',
    },
    {
      '@id': 'https://gentleduck.org/#website',
      '@type': 'WebSite',
      description: siteConfig.description,
      inLanguage: 'en',
      name: 'gentleduck',
      publisher: { '@id': 'https://gentleduck.org/#organization' },
      url: 'https://gentleduck.org',
    },
    {
      '@id': 'https://gentleduck.org/#app',
      '@type': 'SoftwareApplication',
      applicationCategory: 'DeveloperApplication',
      author: { '@id': 'https://gentleduck.org/#organization' },
      description: 'Headless primitives, styled components, a CLI, and pre-built blocks for React.',
      license: 'https://opensource.org/licenses/MIT',
      name: 'gentleduck/ui',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      operatingSystem: 'Any',
      programmingLanguage: ['TypeScript', 'React'],
      url: 'https://gentleduck.org',
    },
    {
      '@id': 'https://gentleduck.org/#nav',
      '@type': 'SiteNavigationElement',
      name: [
        'Introduction',
        'Installation',
        'Packages',
        'Duck UI',
        'Duck Primitives',
        'Duck CLI',
        'Duck Calendar',
        'Duck Vim',
        'Skills',
        'MCP',
        'Changelog',
        'FAQs',
      ],
      url: [
        'https://gentleduck.org/www/introduction',
        'https://gentleduck.org/www/installation',
        'https://gentleduck.org/www/packages',
        'https://gentleduck.org/duck-ui',
        'https://gentleduck.org/duck-primitives',
        'https://gentleduck.org/duck-cli',
        'https://gentleduck.org/duck-calendar',
        'https://gentleduck.org/duck-vim',
        'https://gentleduck.org/skills',
        'https://gentleduck.org/mcp',
        'https://gentleduck.org/www/changelog',
        'https://gentleduck.org/www/faqs',
      ],
    },
  ],
}

// Before first paint, or italic text renders upright and then flips.
const FONT_STYLE_SCRIPT = `(function(){try{var raw=localStorage.getItem('fontItalic');var italic=raw?JSON.parse(raw)!==false:true;document.documentElement.setAttribute('data-font-italic',italic?'true':'false');document.documentElement.style.setProperty('--duck-font-style',italic?'italic':'normal');}catch(e){}})();`

export const Route = createRootRoute({
  component: () => <Outlet />,
  head: () => {
    const site = siteHead()
    const page = pageHead({ path: '/' })
    return {
      links: [
        // The registry's theme palettes come first, as they did on Next, so the site's own rules win a tie.
        { href: '/r/themes.css', rel: 'stylesheet' },
        { href: appCss, rel: 'stylesheet' },
        {
          as: 'font',
          crossOrigin: 'anonymous',
          href: '/fonts/jetbrains-mono/jetbrains-mono-400-italic.woff2',
          rel: 'preload',
          type: 'font/woff2',
        },
        ...site.links,
      ],
      // The page's own tags replace these, but links are not merged, so a canonical here would sit beside each page's own.
      meta: [...site.meta, ...page.meta],
      scripts: [
        { children: JSON.stringify(STRUCTURED_DATA), type: 'application/ld+json' },
        { children: FONT_STYLE_SCRIPT },
      ],
    }
  },
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html dir="ltr" lang="en" suppressHydrationWarning>
      <head>
        {/* Written here, as the router keeps one tag per name and would drop the light one. */}
        <meta content={siteConfig.metaThemeColors.light} media="(prefers-color-scheme: light)" name="theme-color" />
        <meta content={siteConfig.metaThemeColors.dark} media="(prefers-color-scheme: dark)" name="theme-color" />
        <HeadContent />
      </head>
      <body className="duck min-h-svh bg-background antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableColorScheme enableSystem>
          <AppClientProviders>
            <DirectionProvider dir="ltr">
              <DocsAppProvider docsConfig={docsConfig} siteConfig={siteConfig}>
                <ThemeWrapper>
                  <div className="relative flex min-h-svh flex-col bg-background">{children}</div>
                  {import.meta.env.DEV && <TailwindIndicator />}
                </ThemeWrapper>
              </DocsAppProvider>
            </DirectionProvider>
          </AppClientProviders>
        </ThemeProvider>
        <Scripts />
      </body>
    </html>
  )
}
