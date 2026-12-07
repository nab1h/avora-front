// Third-party Imports
import type * as Icon from 'lucide-react'
type IconName = keyof typeof Icon



export type MenuLeafSubItem = {
  label: string
  href: string
  activePath?: string
  badge?: string
  badgeClassName?: string
  target?: '_blank' | '_self' | '_parent' | '_top'
  permission?: string
}

export type MenuGroupSubItem = {
  label: string
  childItems: MenuLeafSubItem[]
  permission?: string
}

export type MenuSubItem = MenuLeafSubItem | MenuGroupSubItem

export type MenuItem = {
  icon: IconName
  label: string
  permission?: string
} & (
    | {
      href: string
      badge?: string
      badgeClassName?: string
      childItems?: never
      target?: '_blank' | '_self' | '_parent' | '_top'
    }
    | {
      href?: never
      badge?: string
      badgeClassName?: string
      childItems: MenuSubItem[]
    }
  )

export type NavItem = {
  groupLabel?: string
  items: MenuItem[]
}

export const getNavItems = (pages: string[]): NavItem[] => [
  {
    groupLabel: 'Dashboard & Layouts',
    items: [
      {
        icon: 'Package',
        label: 'Orders',
        href: '/dashboard/profile',
        permission: 'manage-roles',
      },
      {
        icon: 'LayoutTemplate',
        label: 'Services',
        // badge: 'Pro',
        badgeClassName: 'right-8',
        childItems: [
          {
            label: 'Services',
            href: '/dashboard/services',
            target: '_blank',
            permission: 'manage-roles',
          },
          {
            label: 'Gallery',
            href: '/dashboard/gallery',
            target: '_blank',
            permission: 'manage-roles',
          },
          {
            label: 'Social Link',
            href: '/dashboard/social-link',
            target: '_blank',
            permission: 'manage-roles',
          },
          {
            label: 'Articles',
            href: '/dashboard/articles',
            target: '_blank',
            permission: 'manage-roles',
          },
        ]
      }
    ]
  },
  {
    groupLabel: 'Apps',
    items: [
      {
        icon: 'UsersIcon',
        label: 'Users',
        childItems: [
          { label: 'List', href: '/dashboard/users', permission: 'manage-roles' },
          { label: 'View', href: '/apps/users/view', permission: 'manage-roles' }
        ],
        permission: 'manage-roles',
      },
      {
        icon: 'ShieldCheckIcon',
        label: 'Roles & Permissions',
        // badge: 'Pro',
        badgeClassName: 'right-8',
        permission: 'manage-roles',
        childItems: [
          {
            label: 'Roles',
            href: '/dashboard/roles',
            permission: 'manage-roles',


          },
          {
            label: 'Permissions',
            href: '/dashboard/permissions',
            permission: 'manage-roles',

          },

        ],
      }
    ]
  },
  {
    groupLabel: 'settings',
    items: [
      {
        icon: 'Settings',
        label: 'Settings',
        childItems: [
          { label: 'General', href: '/dashboard/website-settings/general', permission: 'manage-roles' },
          { label: 'Branding', href: '/dashboard/website-settings/branding', permission: 'manage-roles' },
          { label: 'Contact Information', href: '/dashboard/website-settings/contact', permission: 'manage-roles' },
          { label: 'Maps', href: '/dashboard/website-settings/maps', permission: 'manage-roles' },
          { label: 'Site Scripts', href: '/dashboard/site-scripts', permission: 'manage-settings' },
        ],
        permission: 'manage-roles',
      },
    ]
  },
  {
    groupLabel: 'Pages & Seo',
    items: [
      {
        icon: "StickyNote",
        label: "Pages",
        permission: "manage-settings",
        childItems: pages.map((page) => ({
          label: page,
          href: `/dashboard/contents?page=${page}`,
          permission: "manage-settings",
        })),
      },

      {
        icon: "SearchCheck",
        label: "SEO Settings",
        permission: "manage-settings",
        childItems: pages.map((page) => ({
          label: page,
          href: `/dashboard/seo?page=${page}`,
          permission: "manage-settings",
        })),
      },
    ],
  },
]