import path from 'node:path'
import fg from 'fast-glob'
import fs from 'fs-extra'
import type { Ora } from 'ora'
import prompts from 'prompts'
import { z } from 'zod'
import type { InitOptions } from '~/commands/init'
import { getRegistryBaseColor } from '~/utils/get-registry'
import { IGNORED_DIRECTORIES } from '../../get-project-info'
import { highlighter } from '../../text-styling'
import {
  detectMonorepoKind,
  findWorkspaceProjects,
  formatMonorepoKind,
  pickDefaultWorkspace,
  validateWorkspaceTarget,
  type Workspace,
} from '../../workspace'
import { duckuiPrompts, duckuiRestPrompts, makeDuckuiMonorepoPrompt } from './preflight-duckui.constants'
import { type DuckUI, duckuiPromptsSchema, preflightDuckuiOptionsSchema } from './preflight-duckui.dto'
import { generateThemeCSS, initDuckuiConfig } from './preflight-duckui.libs'

/** Prompt answer for the workspace pickers. `prompts` returns `unknown`; validate before use. */
const workspaceAnswerSchema = z.object({ workspaceProject: z.string().optional() })
const cssWorkspaceAnswerSchema = z.object({ cssWorkspace: z.string().optional() })

// When the config lives inside the workspace, both root and project are '.' relative
// to the config location.
const WORKSPACE_LOCAL_TARGET: Workspace.Target = { project: '.', root: '.' }

const SAME_AS_COMPONENTS = '__same__'

export async function preflightDuckuiResolveWorkspace(options: InitOptions, spinner: Ora): Promise<DuckUI.Resolution> {
  const cwd = path.resolve(options.cwd)

  const flagMonorepo = typeof options.monorepo === 'boolean' ? options.monorepo : null
  const flagWorkspace = options.workspace ?? null
  const flagCssWorkspace = options.cssWorkspace ?? null
  if (flagWorkspace && flagMonorepo === false) {
    spinner.warn(`${highlighter.warn('--workspace')} ignored because ${highlighter.warn('--no-monorepo')} was set.`)
  }
  if (flagCssWorkspace && flagMonorepo === false) {
    spinner.warn(`${highlighter.warn('--css-workspace')} ignored because ${highlighter.warn('--no-monorepo')} was set.`)
  }

  const detectedKind = detectMonorepoKind(cwd)

  let monorepo: boolean
  if (flagMonorepo === false) {
    monorepo = false
  } else if (flagMonorepo === true || flagWorkspace || flagCssWorkspace) {
    monorepo = true
  } else if (options.yes) {
    // Non-interactive runs default to whatever auto-detection found, so a -y in a
    // turbo/pnpm/etc. repo doesn't silently fall back to single-project mode.
    monorepo = detectedKind !== null
  } else {
    spinner.stop()
    const answer = await prompts(makeDuckuiMonorepoPrompt(detectedKind ? formatMonorepoKind(detectedKind) : null))
    spinner.start()
    if (typeof answer.monorepo !== 'boolean') {
      spinner.text = `${highlighter.info('init')} aborted...`
      process.exit(0)
    }
    monorepo = answer.monorepo
  }

  if (!monorepo) {
    return { cssWorkspaceCwd: cwd, monorepo: false, workspaceCwd: cwd }
  }

  // Workspace projects are needed both for the component pick and the CSS pick.
  // Cache the lookup so we don't glob twice.
  let workspaceProjectsCache: string[] | null = null
  const getWorkspaceProjects = async () => {
    if (workspaceProjectsCache === null) {
      workspaceProjectsCache = await findWorkspaceProjects(cwd)
    }
    return workspaceProjectsCache
  }

  let selected: string
  if (flagWorkspace) {
    selected = flagWorkspace
  } else {
    const workspaceProjects = await getWorkspaceProjects()
    if (workspaceProjects.length === 0) {
      spinner.warn(
        `Monorepo mode is on but no workspaces were detected. Falling back to ${highlighter.info('current directory')}.`,
      )
      selected = '.'
    } else if (workspaceProjects.length === 1) {
      selected = workspaceProjects[0] ?? '.'
      spinner.info(`Using only detected workspace: ${highlighter.info(selected)}`)
    } else if (options.yes) {
      selected = pickDefaultWorkspace(cwd, workspaceProjects) ?? workspaceProjects[0] ?? '.'
    } else {
      const defaultPick = pickDefaultWorkspace(cwd, workspaceProjects) ?? workspaceProjects[0] ?? null
      spinner.stop()
      const answer = await prompts({
        choices: workspaceProjects.map((project) => ({ title: project, value: project })),
        initial: defaultPick ? Math.max(0, workspaceProjects.indexOf(defaultPick)) : 0,
        message: `Select the ${highlighter.info('workspace')} where components should be installed`,
        name: 'workspaceProject',
        type: 'select',
      })
      spinner.start()
      const parsed = workspaceAnswerSchema.safeParse(answer)
      selected = (parsed.success ? parsed.data.workspaceProject : undefined) ?? defaultPick ?? '.'
    }
  }

  const workspaceCwd = path.resolve(cwd, selected)
  const workspaceError = validateWorkspaceTarget(workspaceCwd, false)
  if (workspaceError) {
    spinner.fail(`Invalid workspace ${highlighter.warn(selected)}: ${workspaceError}`)
    process.exit(1)
  }

  let cssSelected: string = selected
  if (flagCssWorkspace) {
    cssSelected = flagCssWorkspace
  } else if (!options.yes) {
    const workspaceProjects = await getWorkspaceProjects()
    const otherWorkspaces = workspaceProjects.filter((project) => path.resolve(cwd, project) !== workspaceCwd)
    if (otherWorkspaces.length > 0) {
      spinner.stop()
      const pick = await prompts({
        choices: [
          { title: `Same as components workspace (${selected})`, value: SAME_AS_COMPONENTS },
          ...otherWorkspaces.map((project) => ({ title: project, value: project })),
        ],
        initial: 0,
        message: `Where should the ${highlighter.info('CSS file')} live?`,
        name: 'cssWorkspace',
        type: 'select',
      })
      spinner.start()
      const parsed = cssWorkspaceAnswerSchema.safeParse(pick)
      const picked = parsed.success ? parsed.data.cssWorkspace : undefined
      if (picked && picked !== SAME_AS_COMPONENTS) {
        cssSelected = picked
      }
    }
  }

  const cssWorkspaceCwd = path.resolve(cwd, cssSelected)
  if (cssWorkspaceCwd !== workspaceCwd) {
    const cssError = validateWorkspaceTarget(cssWorkspaceCwd, false)
    if (cssError) {
      spinner.fail(`Invalid CSS workspace ${highlighter.warn(cssSelected)}: ${cssError}`)
      process.exit(1)
    }
  }

  return { cssWorkspaceCwd, monorepo: true, workspaceCwd }
}

/** Errors propagate to `preflightConfigs` → `initCommandAction` which renders the final fail. */
export async function preflightDuckui(
  options: InitOptions,
  resolution: DuckUI.Resolution,
  spinner: Ora,
): Promise<void> {
  spinner.text = `Checking for ${highlighter.info('duck-ui')} config...`
  const configCwd = resolution.workspaceCwd

  const files = fg.sync(['duck-ui.config.json'], {
    cwd: configCwd,
    deep: 1,
    ignore: IGNORED_DIRECTORIES,
  })

  if (files.length) {
    spinner.text = `The ${highlighter.info('duck-ui')} config found...`
    return
  }

  if (!options.yes) {
    spinner.stop()
    const options = await prompts(duckuiPrompts)
    const { duckui } = preflightDuckuiOptionsSchema.parse(options)
    spinner.start()

    if (!duckui) {
      spinner.text = `The required ${highlighter.info('duck-ui')} config not found...`
      process.exit(0)
    }
  }

  let parseConfigOptions: ReturnType<typeof duckuiPromptsSchema.parse>

  if (options.yes) {
    parseConfigOptions = duckuiPromptsSchema.parse({
      alias: options.alias || '~',
      baseColor: options.baseColor || 'geist',
      css: options.css || './src/styles.css',
      cssVariables: options.cssVariables ?? true,
      monorepo: resolution.monorepo,
      prefix: options.prefix || '',
      projectType: options.projectType || 'VITE',
    })
  } else {
    spinner.text = `Initializing ${highlighter.info('duck-ui')} config...`
    spinner.stop()
    const configOptions = await prompts(duckuiRestPrompts)
    spinner.start()

    if (Object.keys(configOptions).length < duckuiRestPrompts.length) {
      spinner.text = `The required ${highlighter.info('duck-ui')} config not found...`
      process.exit(0)
    }
    parseConfigOptions = duckuiPromptsSchema.parse({
      ...configOptions,
      monorepo: resolution.monorepo,
    })
  }

  const themeResponse = await getRegistryBaseColor(parseConfigOptions.baseColor)
  if (!themeResponse?.light || !themeResponse?.dark) {
    throw new Error('Failed to fetch theme from registry.')
  }
  const css = generateThemeCSS(parseConfigOptions.baseColor, themeResponse)

  const cssFilePath = path.join(resolution.cssWorkspaceCwd, parseConfigOptions.css)
  const exists = fs.existsSync(cssFilePath)

  if (exists) {
    const oldContent = await fs.readFile(cssFilePath, 'utf-8')
    if (oldContent.length > 50) {
      let overwrite = options.yes
      if (!options.yes) {
        spinner.stop()
        ;({ overwrite } = await prompts({
          message: `The ${highlighter.info('tailwindCss')} settings already exists, do you want to overwrite it?`,
          name: 'overwrite',
          type: 'confirm',
        }))
        spinner.start()
      }

      if (overwrite) {
        // Keep only the top-of-file `@import` and `@custom-variant` preamble; drop the rest before appending theme.
        const lines = oldContent.split('\n')
        const preamble: string[] = []
        for (const line of lines) {
          const trimmed = line.trim()
          if (trimmed === '') {
            continue
          }
          if (trimmed.startsWith('@import ') || trimmed.startsWith('@custom-variant ')) {
            preamble.push(trimmed)
          } else {
            break
          }
        }
        const tailwindImports = preamble.join('\n')
        await fs.writeFile(cssFilePath, tailwindImports ? `${tailwindImports}\n\n${css}` : css)
      }
    } else {
      // Treat small existing files as scaffolding and append rather than overwrite.
      const oldContentTrimmed = oldContent.trim()
      await fs.writeFile(cssFilePath, oldContentTrimmed ? `${oldContentTrimmed}\n\n${css}` : css)
    }
  } else {
    await fs.mkdir(path.dirname(cssFilePath), { recursive: true })
    await fs.writeFile(cssFilePath, css)
  }

  const cssWorkspaceRelative =
    resolution.cssWorkspaceCwd === configCwd ? undefined : path.relative(configCwd, resolution.cssWorkspaceCwd)
  await initDuckuiConfig(configCwd, spinner, parseConfigOptions, WORKSPACE_LOCAL_TARGET, cssWorkspaceRelative)
}
