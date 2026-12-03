import { Button } from '@gentleduck/registry-ui/button'
import { createFileRoute } from '@tanstack/react-router'
import { Blocks, Calendar, Keyboard, LayoutTemplate, Terminal } from 'lucide-react'
import { type IToolCard, ToolPage } from '~/components/layouts/tool-page'
import { Link } from '~/components/link'
import { pageHead } from '~/config/metadata'
import { SKILLS_INSTALL_CODE } from '~/config/snippets'
import snippets from '~/generated/snippets.json' with { type: 'json' }

const title = 'Agent Skills'
const description =
  'Pre-built skills for AI coding assistants — drop gentleduck skills into your Claude, Cursor, or Copilot setup.'

export const Route = createFileRoute('/_app/skills')({
  component: SkillsPage,
  head: () => pageHead({ description, path: '/skills', title }),
})

const skills: IToolCard[] = [
  {
    icon: LayoutTemplate,
    title: 'duck-ui',
    pkg: '@gentleduck/registry-ui',
    description: 'Styled Tailwind components, variant system, compound patterns, and coding style conventions.',
    bg: 'bg-cyan-500/10',
    color: 'text-cyan-500',
    soon: false,
  },
  {
    icon: Blocks,
    title: 'duck-primitives',
    pkg: '@gentleduck/primitives',
    description: 'Headless a11y-first primitives, scoped context, Slot/asChild pattern, and Presence.',
    bg: 'bg-violet-500/10',
    color: 'text-violet-500',
    soon: false,
  },
  {
    icon: Blocks,
    title: 'duck-variants',
    pkg: '@gentleduck/variants',
    description: 'cva() variant function, Variants.VariantProps, Variants namespace, and full type inference.',
    bg: 'bg-pink-500/10',
    color: 'text-pink-500',
    soon: false,
  },
  {
    icon: Terminal,
    title: 'duck-cli',
    pkg: '@gentleduck/cli',
    description: 'CLI commands, template scaffolding, and the command authoring pattern.',
    bg: 'bg-emerald-500/10',
    color: 'text-emerald-500',
    soon: false,
  },
  {
    icon: Keyboard,
    title: 'duck-vim',
    pkg: '@gentleduck/vim',
    description: 'Keyboard engine, hotkey parsing, chord sequences, and React hooks.',
    bg: 'bg-orange-500/10',
    color: 'text-orange-500',
    soon: false,
  },
  {
    icon: Calendar,
    title: 'duck-calendar',
    pkg: '@gentleduck/calendar',
    description: 'Headless calendar engine, date adapters, selection modes, and locale support.',
    bg: 'bg-blue-500/10',
    color: 'text-blue-500',
    soon: true,
  },
]

function SkillsPage() {
  return (
    <ToolPage
      actions={
        <>
          <Button asChild>
            <Link href="https://github.com/gentleeduck/gentleduck/tree/master/skills" target="_blank" rel="noreferrer">
              Browse on GitHub
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/www/skills">Get Started</Link>
          </Button>
        </>
      }
      badge={`${skills.length} skills`}
      cards={skills}
      description={description}
      heading="Teach your AI every package in duck&#8209;ui"
      intro={
        <>
          Each skill is scoped to a single package — the agent only loads the context it needs. Skills follow the open{' '}
          <a
            href="https://agentskills.io/specification"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4 hover:text-foreground">
            Agent Skills specification
          </a>{' '}
          and work with Claude Code, Cursor, Cline, and 30+ other agents.
        </>
      }
      setup={{
        code: SKILLS_INSTALL_CODE,
        description: 'One command. Works with Claude Code, Cursor, and Copilot.',
        html: snippets.skillsInstall,
        title: 'Install',
      }}
      title={title}
    />
  )
}
