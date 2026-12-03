declare module 'virtual:landing-install' {
  export const installs: Record<string, () => Promise<{ default: import('./landing-install').IInstallStep[] }>>
}
