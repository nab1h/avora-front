'use client'

import Link from 'next/link'
import { LogOutIcon, SettingsIcon, UserIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

import { useAppDispatch, useAppSelector } from '@/lib/hooks'
import { getInitials } from '@/lib/utils'
import { logout } from '@/lib/features/auth/auth-slice'
import { api } from '@/lib/services/api'
import { getPublicAssetUrl } from '@/lib/services/public-assets'

const ProfileDropdown = () => {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const t = useTranslations('profile')

  const user = useAppSelector((state) => state.auth.user)

  const fullName = user?.name ?? t('user')
  const email = user?.email ?? ''
  const initials = getInitials(fullName)

  const rawAvatar =
    (user as { avatar?: string | null; image?: string | null; avatar_url?: string | null } | null)
      ?.avatar ??
    (user as { image?: string | null } | null)?.image ??
    (user as { avatar_url?: string | null } | null)?.avatar_url

  const avatarUrl = getPublicAssetUrl(rawAvatar) ?? undefined

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')

    dispatch(logout())
    dispatch(api.util.resetApiState())

    router.replace('/auth/login')
  }

  if (!user) {
    return null
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className='rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring'>
        <Avatar>
          <AvatarImage
            src={avatarUrl}
            alt={fullName}
          />
          <AvatarFallback>
            {initials}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        className='w-56'
        align='end'
      >
        {/* بيانات المستخدم */}
        <div className='px-2 py-1.5'>
          <p className='truncate text-sm font-medium'>{fullName}</p>
          {email && (
            <p className='truncate text-xs text-muted-foreground'>{email}</p>
          )}
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link href='/dashboard/profile' />}>
            <UserIcon />
            <span>{t('myAccount')}</span>
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href='/dashboard/settings' />}>
            <SettingsIcon />
            <span>{t('settings')}</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        {/* تسجيل الخروج */}
        <DropdownMenuItem onClick={handleLogout}>
          <LogOutIcon />
          <span>{t('signOut')}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default ProfileDropdown