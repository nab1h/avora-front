'use client'

// React Imports
import { type ComponentType } from 'react'
import { useCallback, useMemo, useState } from 'react'

// Next Imports
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'

// Third-party Imports
import * as Icon from 'lucide-react'
import { ChevronLeftIcon } from 'lucide-react'

// Type Imports
import type {
  MenuGroupSubItem,
  MenuItem,
  MenuLeafSubItem,
  MenuSubItem,
  NavItem
} from '@/config/navConfig'

// Component Imports
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar
} from '@/components/ui/sidebar'

// Config Imports
import { getNavItems } from '@/config/navConfig'
import { useGetContentPagesQuery } from '@/lib/services/contents-api'

// Util Imports
import { cn } from '@/lib/utils'
import { useAppSelector } from '@/lib/hooks'
import { filterNavItems } from '@/lib/utils/permissions'

const isSubGroup = (item: MenuSubItem): item is MenuGroupSubItem => 'childItems' in item

const isExternalLink = (href: string) => href.startsWith('http://') || href.startsWith('https://')

const getLinkTarget = (href: string, target?: MenuLeafSubItem['target']) =>
  isExternalLink(href) ? target : undefined

// Key used to track the open state of a nested sub-group, namespaced by its parent
// so two sub-groups sharing a label in different parents never collide.
const subGroupKey = (itemLabel: string, subItemLabel: string) => `${itemLabel}::${subItemLabel}`

function isLinkActive(
  href: string,
  activePath: string | undefined,
  pathname: string,
  searchParams: Pick<URLSearchParams, 'get'>
): boolean {
  if (activePath) {
    return pathname.startsWith(activePath)
  }

  if (href.includes('?')) {
    const [hrefPath, hrefQuery] = href.split('?')

    if (pathname !== hrefPath) return false

    const hrefParams = new URLSearchParams(hrefQuery)

    for (const [key, value] of hrefParams.entries()) {
      if (searchParams.get(key) !== value) return false
    }

    return true
  }

  return pathname === href
}

// Keys of every branch (top-level item, plus nested sub-group) that contains the active
// route. Branches the user has never toggled fall back to this, so the tree opens itself
// on first render and follows the route on every navigation.
function getActiveBranchKeys(
  groups: NavItem[],
  pathname: string,
  searchParams: Pick<URLSearchParams, 'get'>
): Set<string> {
  const keys = new Set<string>()

  groups.forEach(group => {
    group.items.forEach(item => {
      item.childItems?.forEach(subItem => {
        if (isSubGroup(subItem)) {
          if (
            subItem.childItems.some(leaf =>
              isLinkActive(leaf.href, leaf.activePath, pathname, searchParams)
            )
          ) {
            keys.add(item.label)
            keys.add(subGroupKey(item.label, subItem.label))
          }
        } else if (isLinkActive(subItem.href, subItem.activePath, pathname, searchParams)) {
          keys.add(item.label)
        }
      })
    })
  })

  return keys
}

// A single navigable link inside the icon-mode flyout, at either nesting level.
const FlyoutMenuLink = ({
  item,
  isActive
}: {
  item: MenuLeafSubItem
  isActive: boolean
}) => (
  <DropdownMenuItem
    className={cn(
      'justify-between gap-2 text-start',
      isActive && 'bg-primary/10 text-accent-foreground font-medium'
    )}
    render={<Link href={item.href} target={getLinkTarget(item.href, item.target)} />}
  >
    <span className='truncate text-start'>{item.label}</span>

    <div className='flex items-center gap-2'>
      {item.badge && (
        <span
          className={cn(
            'bg-primary/10 ms-auto rounded-full px-1.5 text-xs font-normal',
            item.badgeClassName
          )}
        >
          {item.badge}
        </span>
      )}
    </div>
  </DropdownMenuItem>
)

// Icon-mode stand-in for a collapsible menu item.
const FlyoutMenuItem = ({
  item,
  childItems,
  isChildActive,
  pathname,
  searchParams
}: {
  item: MenuItem
  childItems: MenuSubItem[]
  isChildActive: boolean
  pathname: string
  searchParams: Pick<URLSearchParams, 'get'>
}) => {
  const Tag = item.icon ? (Icon[item.icon] as ComponentType) : null

  return (
    <SidebarMenuItem>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <SidebarMenuButton
              isActive={isChildActive}
              className='gap-2 text-start data-active:bg-primary/5!'
            />
          }
        >
          {Tag && <Tag />}
          <span className='text-foreground min-w-0 flex-1 truncate text-start text-sm'>
            {item.label}
          </span>
          <ChevronLeftIcon className='ms-auto' />
        </DropdownMenuTrigger>

        <DropdownMenuContent
          side='left'
          align='start'
          sideOffset={12}
          className='w-auto min-w-52'
        >
          {/* The label must live inside a Group — Base UI's GroupLabel throws without one. */}
          <DropdownMenuGroup>
            <DropdownMenuLabel className='text-foreground flex items-center gap-2 text-sm'>
              <span>{item.label}</span>

              {item.badge && (
                <span
                  className={cn(
                    'bg-primary/10 rounded-full px-1.5 text-xs font-normal',
                    item.badgeClassName
                  )}
                >
                  {item.badge}
                </span>
              )}
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            {childItems.map(subItem =>
              isSubGroup(subItem) ? (
                <DropdownMenuSub key={subItem.label}>
                  <DropdownMenuSubTrigger
                    className={cn(
                      'text-start',
                      subItem.childItems.some(leaf =>
                        isLinkActive(
                          leaf.href,
                          leaf.activePath,
                          pathname,
                          searchParams
                        )
                      ) &&
                        'bg-primary/10 text-accent-foreground font-medium'
                    )}
                  >
                    <span className='truncate text-start'>{subItem.label}</span>
                  </DropdownMenuSubTrigger>

                  <DropdownMenuSubContent
                    sideOffset={9}
                    className='w-auto min-w-48'
                  >
                    {subItem.childItems.map(leaf => (
                      <FlyoutMenuLink
                        key={leaf.label}
                        item={leaf}
                        isActive={isLinkActive(
                          leaf.href,
                          leaf.activePath,
                          pathname,
                          searchParams
                        )}
                      />
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
              ) : (
                <FlyoutMenuLink
                  key={subItem.label}
                  item={subItem}
                  isActive={isLinkActive(
                    subItem.href,
                    subItem.activePath,
                    pathname,
                    searchParams
                  )}
                />
              )
            )}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  )
}

const SidebarGroupedMenuItems = ({
  data,
  groupLabel,
  pathname,
  searchParams,
  isIconMode,
  isBranchOpen,
  setOpenItem
}: {
  data: MenuItem[]
  groupLabel?: string
  pathname: string
  searchParams: Pick<URLSearchParams, 'get'>
  isIconMode: boolean
  isBranchOpen: (key: string) => boolean
  setOpenItem: (key: string, open: boolean) => void
}) => {
  return (
    <SidebarGroup>
      {groupLabel && (
        <SidebarGroupLabel className='text-sidebar-foreground/50 text-start tracking-wider uppercase'>
          {groupLabel}
        </SidebarGroupLabel>
      )}

      <SidebarGroupContent>
        <SidebarMenu>
          {data.map(item => {
            const Tag = item.icon ? (Icon[item.icon] as ComponentType) : null

            const isChildActive =
              item.childItems?.some(subItem =>
                isSubGroup(subItem)
                  ? subItem.childItems.some(leaf =>
                      isLinkActive(
                        leaf.href,
                        leaf.activePath,
                        pathname,
                        searchParams
                      )
                    )
                  : isLinkActive(
                      subItem.href,
                      subItem.activePath,
                      pathname,
                      searchParams
                    )
              ) ?? false

            if (item.childItems && isIconMode) {
              return (
                <FlyoutMenuItem
                  key={item.label}
                  item={item}
                  childItems={item.childItems}
                  isChildActive={isChildActive}
                  pathname={pathname}
                  searchParams={searchParams}
                />
              )
            }

            return item.childItems ? (
              <Collapsible
                className='group/collapsible'
                key={item.label}
                open={isBranchOpen(item.label)}
                onOpenChange={open => setOpenItem(item.label, open)}
              >
                <SidebarMenuItem>
                  <CollapsibleTrigger
                    render={
                      <SidebarMenuButton
                        tooltip={item.label}
                        isActive={isChildActive}
                        className='gap-2 text-start data-active:bg-primary/5!'
                      />
                    }
                  >
                    {Tag && <Tag />}

                    <span
                      className={cn(
                        'min-w-0 flex-1 truncate text-start',
                        item.badge && 'pe-14'
                      )}
                    >
                      {item.label}
                    </span>

                    {item.badge && (
                      <SidebarMenuBadge
                        className={cn(
                          'bg-primary/10 max-w-24 truncate rounded-full px-1.5 font-normal',
                          item.badgeClassName
                        )}
                      >
                        {item.badge}
                      </SidebarMenuBadge>
                    )}

                    <ChevronLeftIcon className='ms-auto transition-transform duration-200 group-data-open/collapsible:-rotate-90' />
                  </CollapsibleTrigger>

                  <CollapsibleContent className='h-(--collapsible-panel-height) overflow-hidden transition-all duration-200 data-ending-style:h-0 data-starting-style:h-0'>
                    <SidebarMenuSub>
                      {item.childItems.map(subItem =>
                        isSubGroup(subItem) ? (
                          <Collapsible
                            className='group/subcollapsible'
                            key={subItem.label}
                            open={isBranchOpen(
                              subGroupKey(item.label, subItem.label)
                            )}
                            onOpenChange={open =>
                              setOpenItem(
                                subGroupKey(item.label, subItem.label),
                                open
                              )
                            }
                          >
                            <SidebarMenuSubItem>
                              <CollapsibleTrigger
                                nativeButton={false}
                                render={
                                  <SidebarMenuSubButton
                                    className='data-active:bg-primary/10! justify-between gap-2 text-start'
                                    isActive={subItem.childItems.some(leaf =>
                                      isLinkActive(
                                        leaf.href,
                                        leaf.activePath,
                                        pathname,
                                        searchParams
                                      )
                                    )}
                                  />
                                }
                              >
                                <span className='min-w-0 flex-1 truncate text-start'>
                                  {subItem.label}
                                </span>

                                <ChevronLeftIcon className='ms-auto shrink-0 transition-transform duration-200 group-data-open/subcollapsible:-rotate-90' />
                              </CollapsibleTrigger>

                              <CollapsibleContent className='h-(--collapsible-panel-height) overflow-hidden transition-all duration-200 data-ending-style:h-0 data-starting-style:h-0'>
                                <SidebarMenuSub className='mx-0'>
                                  {subItem.childItems.map(leaf => (
                                    <SidebarMenuSubItem key={leaf.label}>
                                      <SidebarMenuSubButton
                                        className='data-active:bg-primary/10! justify-between gap-2 text-start'
                                        render={
                                          <Link
                                            href={leaf.href}
                                            target={getLinkTarget(
                                              leaf.href,
                                              leaf.target
                                            )}
                                          />
                                        }
                                        isActive={isLinkActive(
                                          leaf.href,
                                          leaf.activePath,
                                          pathname,
                                          searchParams
                                        )}
                                      >
                                        <span
                                          className={cn(
                                            'min-w-0 flex-1 truncate text-start',
                                            leaf.badge &&
                                              isExternalLink(leaf.href) &&
                                              'pe-8',
                                            leaf.badge &&
                                              !isExternalLink(leaf.href) &&
                                              'pe-14',
                                            !leaf.badge &&
                                              isExternalLink(leaf.href) &&
                                              'pe-6'
                                          )}
                                        >
                                          {leaf.label}
                                        </span>

                                        {leaf.badge && (
                                          <SidebarMenuBadge
                                            className={cn(
                                              'bg-primary/10 max-w-24 truncate rounded-full px-1.5 font-normal',
                                              isExternalLink(leaf.href) &&
                                                'end-6',
                                              leaf.badgeClassName
                                            )}
                                          >
                                            {leaf.badge}
                                          </SidebarMenuBadge>
                                        )}
                                      </SidebarMenuSubButton>
                                    </SidebarMenuSubItem>
                                  ))}
                                </SidebarMenuSub>
                              </CollapsibleContent>
                            </SidebarMenuSubItem>
                          </Collapsible>
                        ) : (
                          <SidebarMenuSubItem key={subItem.label}>
                            <SidebarMenuSubButton
                              className='data-active:bg-primary/10! justify-between gap-2 text-start'
                              render={
                                <Link
                                  href={subItem.href}
                                  target={getLinkTarget(
                                    subItem.href,
                                    subItem.target
                                  )}
                                />
                              }
                              isActive={isLinkActive(
                                subItem.href,
                                subItem.activePath,
                                pathname,
                                searchParams
                              )}
                            >
                              <span
                                className={cn(
                                  'min-w-0 flex-1 truncate text-start',
                                  subItem.badge &&
                                    isExternalLink(subItem.href) &&
                                    'pe-8',
                                  subItem.badge &&
                                    !isExternalLink(subItem.href) &&
                                    'pe-14',
                                  !subItem.badge &&
                                    isExternalLink(subItem.href) &&
                                    'pe-6'
                                )}
                              >
                                {subItem.label}
                              </span>

                              {subItem.badge && (
                                <SidebarMenuBadge
                                  className={cn(
                                    'bg-primary/10 max-w-24 truncate rounded-full px-1.5 font-normal',
                                    isExternalLink(subItem.href) &&
                                      'end-6',
                                    subItem.badgeClassName
                                  )}
                                >
                                  {subItem.badge}
                                </SidebarMenuBadge>
                              )}
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        )
                      )}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>
            ) : (
              <SidebarMenuItem key={item.label}>
                <SidebarMenuButton
                  tooltip={item.label}
                  render={
                    <Link
                      href={item.href}
                      target={getLinkTarget(item.href, item.target)}
                    />
                  }
                  isActive={pathname === item.href}
                  className='gap-2 text-start data-active:bg-primary/10!'
                >
                  {Tag && <Tag />}

                  <span
                    className={cn(
                      'min-w-0 flex-1 truncate text-start',
                      item.badge &&
                        isExternalLink(item.href) &&
                        'pe-8',
                      item.badge &&
                        !isExternalLink(item.href) &&
                        'pe-14',
                      !item.badge &&
                        isExternalLink(item.href) &&
                        'pe-6'
                    )}
                  >
                    {item.label}
                  </span>

                  {item.badge && (
                    <SidebarMenuBadge
                      className={cn(
                        'bg-primary/10 max-w-24 truncate rounded-full px-1.5 font-normal',
                        isExternalLink(item.href) && 'end-6',
                        item.badgeClassName
                      )}
                    >
                      {item.badge}
                    </SidebarMenuBadge>
                  )}
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

const SidebarLayout = () => {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { state, isMobile } = useSidebar()

  // Current authenticated user from Redux.
  const user = useAppSelector(state => state.auth.user)
  const { data: contentPagesData } = useGetContentPagesQuery()

  const pages = contentPagesData?.data ?? []

  const navItems = useMemo(
    () => getNavItems(pages),
    [pages]
  )

  const [externalApps, setExternalApps] = useState<MenuItem[]>([])
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({})

  const navGroups = useMemo(() => {
    const groups =
      externalApps.length > 0
        ? navItems.map(item =>
            item.groupLabel === 'Apps'
              ? {
                  ...item,
                  items: item.items.concat(externalApps)
                }
              : item
          )
        : navItems

    return filterNavItems(user, groups)
  }, [user, externalApps, navItems])

  const activeBranchKeys = useMemo(
    () => getActiveBranchKeys(navGroups, pathname, searchParams),
    [navGroups, pathname, searchParams]
  )

  const isBranchOpen = useCallback(
    (key: string) => openItems[key] ?? activeBranchKeys.has(key),
    [openItems, activeBranchKeys]
  )

  const setOpenItem = useCallback((key: string, open: boolean) => {
    setOpenItems(prev => ({ ...prev, [key]: open }))
  }, [])

  const isIconMode = state === 'collapsed' && !isMobile

  return (
    <Sidebar side='right' dir='rtl' collapsible='icon' variant='sidebar'>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            {/* Logo */}
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className='group-data-[collapsible=icon]:overflow-y-auto'>
        {navGroups.map((navItem, index) => {
          return (
            <SidebarGroupedMenuItems
              key={navItem.groupLabel || index}
              data={navItem.items}
              groupLabel={navItem.groupLabel}
              pathname={pathname}
              searchParams={searchParams}
              isIconMode={isIconMode}
              isBranchOpen={isBranchOpen}
              setOpenItem={setOpenItem}
            />
          )
        })}
      </SidebarContent>
    </Sidebar>
  )
}

export default SidebarLayout