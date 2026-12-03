/// <reference types="vite/client" />

declare global {
  interface ImportMetaEnv {
    readonly VITE_AI_CHAT_ENABLED?: 'true' | 'false'
    readonly VITE_APP_URL?: string
    readonly VITE_DISCORD_URL?: string
    readonly VITE_SPONSOR_URL?: string
  }

  namespace NodeJS {
    interface ProcessEnv {
      readonly CHAT_MODEL?: string
      readonly GOOGLE_GENERATIVE_AI_API_KEY?: string
      readonly OPENROUTER_API_KEY?: string
    }
  }
}

export {}
