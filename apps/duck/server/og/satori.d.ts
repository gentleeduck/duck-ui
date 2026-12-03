import 'react'

// satori reads Tailwind classes from `tw`.
declare module 'react' {
  interface HTMLAttributes<T> {
    tw?: string
  }
}
