'use client'

// Next Imports
import { Fragment } from 'react'

import { usePathname } from 'next/navigation'

// Third-party Imports
import { LanguagesIcon } from 'lucide-react'

// Component Imports



import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'
import LanguageDropdown from '../shared/LanguageDropdown'
import { ModeToggle } from '../mode-toggle'
import ProfileDropdown from '../shared/ProfileDropdown'
<<<<<<< HEAD
=======
import { LanguageSwitcher } from '../language-switcher'
import { useGetAdminArticleQuery } from '@/lib/services/articles-api'
>>>>>>> 143dcf9 (articles ar & en)

const Header = () => {
  const pathname = usePathname()

<<<<<<< HEAD
  const segments = pathname.split('/').filter(Boolean)
=======
  const segments = pathname.split('/').filter(Boolean).filter(segment => segment !== locale)
  const articleId =
    segments.length === 4 &&
    segments[0] === 'dashboard' &&
    segments[1] === 'articles' &&
    segments[3] === 'edit'
      ? segments[2]
      : null
  const { data: articleResponse } = useGetAdminArticleQuery(articleId ?? '', {
    skip: !articleId,
  })
>>>>>>> 143dcf9 (articles ar & en)

  return (
    <header className='bg-card sticky top-0 z-50 border-b'>
      <div className='flex w-full items-center justify-between gap-6 px-4 py-2 sm:px-6'>
        <div className='flex items-center gap-4'>
          <SidebarTrigger className='[&_svg]:size-5!' />
          <Separator orientation='vertical' className='hidden h-4! data-vertical:self-center sm:block' />
          <Breadcrumb className='hidden sm:block'>
            <BreadcrumbList>
              {segments.map((segment, index) => {
                const isLast = index === segments.length - 1
<<<<<<< HEAD
                const breadcrumbLabels: Record<string, string> = {
                  dashboard: 'لوحة التحكم',
                  profile: 'الملف الشخصي',
                  users: 'المستخدمون',
                  roles: 'الأدوار',
                  permissions: 'الصلاحيات',
                  services: 'الخدمات',
                  gallery: 'المعرض',
                  'social-link': 'روابط التواصل',
                  'website-settings': 'إعدادات الموقع',
                  general: 'عام',
                  branding: 'الهوية البصرية',
                  contact: 'التواصل',
                  maps: 'الخرائط',
                  'site-scripts': 'سكريبتات الموقع',
                  contents: 'الصفحات',
                  seo: 'تحسين محركات البحث',
                }
                const label = breadcrumbLabels[segment] ?? segment
=======
                const fallbackLabel = segment.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
                const label =
                  segment === articleId && articleResponse?.data.title
                    ? articleResponse.data.title
                    : t.has(segment)
                      ? t(segment)
                      : fallbackLabel
>>>>>>> 143dcf9 (articles ar & en)
                const href = '/' + segments.slice(0, index + 1).join('/')

                return (
                  <Fragment key={href}>
                    <BreadcrumbItem>
                      {isLast ? <BreadcrumbPage>{label}</BreadcrumbPage> : <BreadcrumbLink>{label}</BreadcrumbLink>}
                    </BreadcrumbItem>
                    {!isLast && <BreadcrumbSeparator />}
                  </Fragment>
                )
              })}
            </BreadcrumbList>
          </Breadcrumb>
        </div>
        <div className='flex items-center gap-1.5'>
          <ModeToggle />
          <LanguageDropdown
            trigger={
              <Button variant='ghost' size='icon-lg'>
                <LanguagesIcon />
              </Button>
            }
          />
          <ProfileDropdown />
        </div>
      </div>
    </header>
  )
}

export default Header