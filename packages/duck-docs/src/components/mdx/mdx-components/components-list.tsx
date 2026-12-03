'use client'

import { type IDocsEntry, useDocsLink } from '@duck-docs/context'

export function ComponentsList({ components }: { components?: IDocsEntry[] }) {
  const Link = useDocsLink()
  const resolved = components ?? []
  const list = resolved.filter((doc) => doc.component)

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 md:gap-x-8 lg:gap-x-16 lg:gap-y-6 xl:gap-x-20">
      {list.map((component) => (
        <Link
          className="font-medium text-lg underline-offset-4 hover:underline md:text-base"
          href={component.permalink ? `/${component.permalink}` : component.slug}
          key={component.title}>
          {component.title}
        </Link>
      ))}
    </div>
  )
}
