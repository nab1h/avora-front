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

const Header = () => {
  const pathname = usePathname()

  const segments = pathname.split('/').filter(Boolean)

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
                const labels: Record<string, string> = {
                  dashboard: 'لوحة التحكم',
                  profile: 'الملف الشخصي',
                  users: 'المستخدمون',
                  roles: 'الأدوار',
                  permissions: 'الصلاحيات',
                  invitations: 'الدعوات',
                  services: 'الخدمات',
                  gallery: 'المعرض',
                  'social-link': 'روابط التواصل',
                  'website-settings': 'إعدادات الموقع',
                  general: 'عام',
                  branding: 'الهوية البصرية',
                  contact: 'التواصل',
                  maps: 'الخرائط',
                  contents: 'الصفحات',
                  seo: 'تحسين محركات البحث',
                  'site-scripts': 'سكريبتات الموقع',
                }
                const label = labels[segment] ?? segment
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