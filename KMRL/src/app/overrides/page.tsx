"use client";

import { useState } from 'react';
import { Sidebar, SidebarInset } from '@/components/ui/sidebar';
import { SidebarNav } from '@/components/sidebar-nav';
import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { PlusCircle, Check, X } from 'lucide-react';
import { useDataContext } from '@/hooks/use-data-context';
import { OverrideForm } from '@/components/override-form';

export default function OverridesPage() {
  const { overrides, role, updateOverrideStatus } = useDataContext();
  const [isFormOpen, setIsFormOpen] = useState(false);

  const canCreate = role === 'operator' || role === 'supervisor' || role === 'admin';
  const canApprove = role === 'supervisor' || role === 'admin';

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'approved':
        return 'default';
      case 'denied':
        return 'destructive';
      case 'pending':
      default:
        return 'secondary';
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar collapsible="icon">
        <SidebarNav />
      </Sidebar>
      <SidebarInset className="flex flex-col">
        <Header title="Manual Overrides" />
        <main className="flex-1 p-4 md:p-6 space-y-4">
          <div className="flex justify-end">
            {canCreate && (
               <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Request Override
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Request Manual Override</DialogTitle>
                  </DialogHeader>
                  <OverrideForm setDialogOpen={setIsFormOpen}/>
                </DialogContent>
              </Dialog>
            )}
          </div>
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Train ID</TableHead>
                  <TableHead>Field</TableHead>
                  <TableHead>New Value</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Requested By</TableHead>
                  <TableHead>Status</TableHead>
                  {canApprove && <TableHead className="text-right">Actions</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {overrides.length > 0 ? overrides.map((override) => (
                  <TableRow key={override.overrideId}>
                    <TableCell className="font-medium">{override.trainId}</TableCell>
                    <TableCell>{override.field}</TableCell>
                    <TableCell>{String(override.newValue)}</TableCell>
                    <TableCell>{override.reason}</TableCell>
                    <TableCell>{override.createdBy}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(override.status)} className="capitalize">
                        {override.status}
                      </Badge>
                    </TableCell>
                    {canApprove && (
                      <TableCell className="text-right">
                        {override.status === 'pending' && (
                          <div className="space-x-2">
                            <Button size="icon" variant="outline" onClick={() => updateOverrideStatus(override.overrideId, 'approved', role)}>
                              <Check className="h-4 w-4" />
                            </Button>
                            <Button size="icon" variant="outline" onClick={() => updateOverrideStatus(override.overrideId, 'denied', role)}>
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                )) : (
                    <TableRow>
                        <TableCell colSpan={canApprove ? 7 : 6} className="h-24 text-center">
                            No overrides requested.
                        </TableCell>
                    </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </main>
      </SidebarInset>
    </div>
  );
}
