'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

import { portalsFor, useMe } from '@/components/portal/Shell'
import { Alert } from '@/components/portal/ui'

/** Goes on to the first portal this person can use. */
export default function PortalHome() {
  const router = useRouter()
  const home = portalsFor(useMe().roles)[0]?.home
  useEffect(() => {
    if (home) router.replace(home)
  }, [home, router])
  return home ? null : <Alert>Your account has no role yet. Ask an admin to give you one.</Alert>
}
