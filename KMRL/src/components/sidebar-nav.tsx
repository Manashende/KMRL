"use client";

import {
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, SlidersHorizontal, ShieldAlert, History, Train, LogOut, User, TestTube2 } from 'lucide-react';
import { Button } from './ui/button';
import { RoleSwitcher } from './role-switcher';
import { useDataContext } from '@/hooks/use-data-context';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/overrides', label: 'Overrides', icon: SlidersHorizontal },
  { href: '/data', label: 'System Data', icon: ShieldAlert },
  { href: '/audit', label: 'Audit Log', icon: History },
];

export function SidebarNav() {
  const pathname = usePathname();
  const { role, isSimulationMode } = useDataContext();

  return (
    <>
      <SidebarHeader>
        <div className="flex items-center justify-between p-2">
            <div className="flex items-center gap-2">
              <div className="bg-primary text-primary-foreground p-2 rounded-lg">
                  <Train className="h-6 w-6" />
              </div>
              <h1 className="text-xl font-bold text-sidebar-foreground group-data-[collapsible=icon]:hidden">Kochi Metro</h1>
            </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <Link href={item.href} passHref>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === item.href}
                  tooltip={item.label}
                  className="justify-start"
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-2">
                      <item.icon />
                      <span className="group-data-[collapsible=icon]:hidden">{item.label}</span>
                    </div>
                    {item.href === '/dashboard' && isSimulationMode && (
                        <div className="group-data-[collapsible=icon]:hidden">
                            <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
                                <TestTube2 className="w-3 h-3 mr-1"/>
                                Sim
                            </Badge>
                        </div>
                    )}
                  </div>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-2 space-y-2 group-data-[collapsible=icon]:p-0">
          <Separator className="my-2 group-data-[collapsible=icon]:hidden"/>
           <div className="px-2 group-data-[collapsible=icon]:hidden">
                <p className="font-semibold text-sm">User Role</p>
                <p className="text-xs text-muted-foreground capitalize flex items-center gap-2"><User className="w-4 h-4" /> {role}</p>
           </div>
          <Link href="/login" passHref>
            <SidebarMenuButton
              asChild
              tooltip="Logout"
              className="justify-start"
            >
              <div>
                <LogOut />
                <span className="group-data-[collapsible=icon]:hidden">Logout</span>
              </div>
            </SidebarMenuButton>
          </Link>
      </SidebarFooter>
    </>
  );
}
