import { Button } from '@gentleduck/registry-ui/button'
import { createFileRoute } from '@tanstack/react-router'
import { BookOpen, Braces, Code2, Cpu, Download, History, Lightbulb, List, Search } from 'lucide-react'
import { type IToolCard, ToolPage } from '~/components/layouts/tool-page'
import { Link } from '~/components/link'
import { pageHead } from '~/config/metadata'
import { MCP_SETUP_CODE } from '~/config/snippets'
import snippets from '~/generated/snippets.json' with { type: 'json' }

const title = 'MCP Server'
const description =
  'Model Context Protocol server for gentleduck/ui — use your component library directly from AI coding assistants.'

export const Route = createFileRoute('/_app/mcp')({
  component: McpPage,
  head: () => pageHead({ description, path: '/mcp', title }),
})

const tools: IToolCard[] = [
  {
    icon: List,
    title: 'list_docs',
    description:
      'Browse the documentation catalog with pagination. Filter by category — components, installation, packages, changelog, and more.',
    bg: 'bg-blue-500/10',
    color: 'text-blue-500',
  },
  {
    icon: Search,
    title: 'search_docs',
    description:
      'Full-text search with typo tolerance across all 100+ pages. Results ranked by relevance — title matches score highest.',
    bg: 'bg-violet-500/10',
    color: 'text-violet-500',
  },
  {
    icon: BookOpen,
    title: 'read_doc',
    description:
      'Read any doc page with JSX/MDX stripped. Supports full, summary, and section modes to minimize token usage.',
    bg: 'bg-emerald-500/10',
    color: 'text-emerald-500',
  },
  {
    icon: Code2,
    title: 'get_component_api',
    description:
      'Extracts only the props table from a component page. The most token-efficient way to look up component APIs.',
    bg: 'bg-orange-500/10',
    color: 'text-orange-500',
  },
  {
    icon: Braces,
    title: 'get_examples',
    description:
      'Returns all code blocks from a doc page without the surrounding prose — just imports, JSX, and configuration.',
    bg: 'bg-pink-500/10',
    color: 'text-pink-500',
  },
  {
    icon: History,
    title: 'get_changelog',
    description:
      'Get changelog entries filtered by version or component. Useful for checking what changed in a specific release.',
    bg: 'bg-yellow-500/10',
    color: 'text-yellow-500',
  },
  {
    icon: Download,
    title: 'get_installation',
    description:
      'Get the setup guide for a framework by name — Next.js, Vite, Remix, Astro. Fuzzy-matched so "nextjs" works too.',
    bg: 'bg-sky-500/10',
    color: 'text-sky-500',
  },
  {
    icon: Lightbulb,
    title: 'suggest_components',
    description:
      'Describe what you need and get ranked component suggestions. Uses fuzzy matching across titles, descriptions, and content.',
    bg: 'bg-teal-500/10',
    color: 'text-teal-500',
  },
  {
    icon: Cpu,
    title: 'semantic_search',
    description:
      'Natural language search using TF-IDF + cosine similarity. "popup overlay" finds dialog even without exact keyword matches.',
    bg: 'bg-indigo-500/10',
    color: 'text-indigo-500',
  },
]

function McpPage() {
  return (
    <ToolPage
      actions={
        <>
          <Button asChild>
            <Link href="/www/mcp">Get Started</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="https://gentleduck.org/api/mcp" target="_blank" rel="noreferrer">
              View Server
            </Link>
          </Button>
        </>
      }
      badge="9 tools"
      cards={tools}
      description={description}
      heading="Everything your AI needs to build with duck&#8209;ui"
      intro={
        <>
          Each tool is purpose-built to minimize token usage while maximizing accuracy. Browse, search, read, and
          introspect the entire duck&#8209;ui ecosystem — without leaving your AI assistant.
        </>
      }
      setup={{
        code: MCP_SETUP_CODE,
        description: 'One URL. Works with Claude, Cursor, and Windsurf.',
        html: snippets.mcpSetup,
        title: 'Quick setup',
      }}
      title={title}
    />
  )
}
