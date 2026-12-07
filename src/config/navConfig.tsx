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
    groupLabel: 'لوحة التحكم',
    items: [
      {
        icon: 'Package',
        label: 'الملف الشخصي',
        href: '/dashboard/profile',
        permission: 'manage-roles',
      },
      {
        icon: 'LayoutTemplate',
        label: 'الخدمات',
        // badge: 'Pro',
        badgeClassName: 'right-8',
        childItems: [
          {
            label: 'الخدمات',
            href: '/dashboard/services',
            target: '_blank',
            permission: 'manage-roles',
          },
          {
            label: 'المعرض',
            href: '/dashboard/gallery',
            target: '_blank',
            permission: 'manage-roles',
          },
          {
            label: 'روابط التواصل',
            href: '/dashboard/social-link',
            target: '_blank',
            permission: 'manage-roles',
          },
          {
            label: 'المقالات',
            href: '/dashboard/articles',
            target: '_blank',
            permission: 'manage-roles',
          },
          
        ]
      }
    ]
  },
  {
    groupLabel: 'التطبيقات',
    items: [
      {
        icon: 'UsersIcon',
        label: 'المستخدمون',
        childItems: [
          { label: 'القائمة', href: '/dashboard/users', permission: 'manage-roles' },
          { label: 'عرض', href: '/apps/users/view', permission: 'manage-roles' }
        ],
        permission: 'manage-roles',
      },
      {
        icon: 'ShieldCheckIcon',
        label: 'الأدوار والصلاحيات',
        // badge: 'Pro',
        badgeClassName: 'right-8',
        permission: 'manage-roles',
        childItems: [
          {
            label: 'الأدوار',
            href: '/dashboard/roles',
            permission: 'manage-roles',


          },
          {
            label: 'الصلاحيات',
            href: '/dashboard/permissions',
            permission: 'manage-roles',

          },

        ],
      }
    ]
  },
  {
    groupLabel: 'الإعدادات',
    items: [
      {
        icon: 'Settings',
        label: 'الإعدادات',
        childItems: [
          { label: 'عام', href: '/dashboard/website-settings/general', permission: 'manage-roles' },
          { label: 'الهوية البصرية', href: '/dashboard/website-settings/branding', permission: 'manage-roles' },
          { label: 'معلومات التواصل', href: '/dashboard/website-settings/contact', permission: 'manage-roles' },
          { label: 'الخرائط', href: '/dashboard/website-settings/maps', permission: 'manage-roles' },
          { label: 'الدعوات', href: '/dashboard/invitations', permission: 'manage-roles' },
          { label: 'سكريبتات الموقع', href: '/dashboard/site-scripts', permission: 'manage-settings' },
        ],
        permission: 'manage-roles',
      },
    ]
  },
  {
    groupLabel: 'الصفحات وتحسين محركات البحث',
    items: [
      {
        icon: "StickyNote",
        label: "الصفحات",
        permission: "manage-settings",
        childItems: pages.map((page) => ({
          label: page,
          href: `/dashboard/contents?page=${page}`,
          permission: "manage-settings",
        })),
      },

      {
        icon: "SearchCheck",
        label: "إعدادات تحسين البحث",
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