'use client'

// Next Imports
import { Fragment } from 'react'

import { usePathname } from 'next/navigation'

// Third-party Imports
import { ChevronLeft, LanguagesIcon } from 'lucide-react'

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
import { useGetAdminArticleQuery } from '@/lib/services/articles-api'


const Header = () => {
  const pathname = usePathname()
  const segments = pathname.split('/').filter(Boolean)
  const articlesIndex = segments.lastIndexOf('articles')
  const articleId =
    articlesIndex >= 0 &&
    segments[articlesIndex + 1] &&
    segments[articlesIndex + 2] === 'edit' &&
    /^\d+$/.test(segments[articlesIndex + 1])
      ? segments[articlesIndex + 1]
      : undefined
  const { data: articleResponse } = useGetAdminArticleQuery(articleId ?? '', {
    skip: !articleId,
  })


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
                  articles: 'المقالات',
                  edit: 'تعديل المقال',
                  create: 'إنشاء مقال',
                  trash: 'سلة المحذوفات',
                }
                const label =
                  segment === articleId
                    ? articleResponse?.data.title ?? segment
                    : breadcrumbLabels[segment] ?? segment
                const href = '/' + segments.slice(0, index + 1).join('/')

                return (
                  <Fragment key={href}>
                    <BreadcrumbItem>
                      {isLast ? <BreadcrumbPage>{label}</BreadcrumbPage> : <BreadcrumbLink>{label}</BreadcrumbLink>}
                    </BreadcrumbItem>
                    {!isLast && (
                      <BreadcrumbSeparator>
                        <ChevronLeft />
                      </BreadcrumbSeparator>
                    )}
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