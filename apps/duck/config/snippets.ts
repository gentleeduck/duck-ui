export const SKILLS_INSTALL_CODE = `# Install all skills
npx skills add gentelduck/ui

# Install a single skill
npx skills add gentelduck/ui --skill duck-primitives`

export const MCP_SETUP_CODE = `# Claude Code (CLI)
claude mcp add duck-ui --transport http https://gentleduck.org/api/mcp

# Claude Desktop / Cursor / Windsurf (mcp.json)
{
  "mcpServers": {
    "duck-ui": {
      "url": "https://gentleduck.org/api/mcp"
    }
  }
}`
