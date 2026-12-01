'use client'

import { Button } from '@gentleduck/registry-ui/button'
import { Save } from 'lucide-react'
import * as React from 'react'

export default function Button16() {
  const [loading, setLoading] = React.useState(false)

  React.useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => setLoading(false), 2000)
    return () => clearTimeout(timer)
  }, [loading])

  return (
    <Button icon={<Save aria-hidden="true" />} loading={loading} onClick={() => setLoading(true)}>
      Save
    </Button>
  )
}
