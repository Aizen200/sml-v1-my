import { createNavigation } from 'next-intl/navigation'

import { routing } from './routing'

/** next-intl's versions of Next's navigation, which handle the language prefix. */
export const { Link, getPathname, usePathname, useRouter } = createNavigation(routing)
