import { codeToHtml } from 'shiki'
import type { Plugin } from 'vite'

export interface IInstallStep {
  title?: string
  code: string
  html: string
}

const ID = 'virtual:landing-install'

/** Splits a snippet into steps. A `#` or `//` comment that opens a block becomes the step title. */
function installSteps(code: string) {
  const steps: { title?: string; code: string }[] = []
  const lines = code.split('\n')
  lines.forEach((line, index) => {
    const heading = line.match(/^(?:#|\/\/)\s+(.+)$/)
    if (heading && (index === 0 || lines[index - 1]?.trim() === '')) {
      steps.push({ code: '', title: heading[1] })
      return
    }
    if (!steps.length) steps.push({ code: '' })
    const step = steps[steps.length - 1]
    if (step) step.code = step.code ? `${step.code}\n${line}` : line
  })
  return steps.map((step) => ({ ...step, code: step.code.trim() })).filter((step) => step.code)
}

function stepLanguage(code: string) {
  if (/^(?:bun|bunx|npm|npx|pnpm|yarn|cargo|duck-template)\b/.test(code)) return 'bash'
  if (code.startsWith('[')) return 'toml'
  if (/^use \w+::/.test(code)) return 'rust'
  return 'tsx'
}

const highlight = (code: string) =>
  codeToHtml(code, {
    defaultColor: 'light',
    lang: stepLanguage(code),
    themes: { dark: 'catppuccin-mocha', light: 'github-light' },
    transformers: [
      {
        pre(node) {
          node.properties.class =
            'no-scrollbar min-w-0 overflow-x-auto rounded-md py-3 pr-12 pl-4 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset !bg-transparent text-sm font-mono'
        },
      },
    ],
  })

/**
 * Highlights each landing's install snippet at build, so shiki never reaches the browser. `virtual:landing-install`
 * maps a package to its loader, and `virtual:landing-install/<package>` is that package's steps.
 */
export function landingInstall(code: Record<string, string>): Plugin {
  return {
    async load(id) {
      if (id === `\0${ID}`) {
        const entries = Object.keys(code).map(
          (name) => `${JSON.stringify(name)}: () => import(${JSON.stringify(`${ID}/${name}`)})`,
        )
        return `export const installs = {${entries.join(',')}}`
      }
      if (!id.startsWith(`\0${ID}/`)) return
      const steps: IInstallStep[] = await Promise.all(
        installSteps(code[id.slice(`\0${ID}/`.length)] ?? '').map(async (step) => ({
          ...step,
          html: await highlight(step.code),
        })),
      )
      return `export default ${JSON.stringify(steps)}`
    },
    name: 'landing-install',
    resolveId(id) {
      if (id === ID || id.startsWith(`${ID}/`)) return `\0${id}`
    },
  }
}
