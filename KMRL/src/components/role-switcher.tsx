"use client";

import { useDataContext } from '@/hooks/use-data-context';
import type { Role } from '@/lib/types';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export function RoleSwitcher() {
  const { role, setRole } = useDataContext();

  return (
    <div className="grid gap-2 p-2 text-sm text-sidebar-foreground group-data-[collapsible=icon]:hidden">
      <Label htmlFor="role-switcher" className="px-2">Current Role</Label>
      <Select value={role} onValueChange={(value) => setRole(value as Role)}>
        <SelectTrigger id="role-switcher" className="bg-sidebar-primary text-sidebar-primary-foreground border-sidebar-border focus:ring-sidebar-ring">
          <SelectValue placeholder="Select role" />
        </SelectTrigger>
        <SelectContent className="bg-popover text-popover-foreground">
          <SelectItem value="operator">Operator</SelectItem>
          <SelectItem value="supervisor">Supervisor</SelectItem>
          <SelectItem value="admin">Admin</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
