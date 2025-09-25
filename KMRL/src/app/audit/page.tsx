"use client";

import { Sidebar, SidebarInset } from '@/components/ui/sidebar';
import { SidebarNav } from '@/components/sidebar-nav';
import { Header } from '@/components/header';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useDataContext } from '@/hooks/use-data-context';
import { useState, useEffect } from 'react';

type FormattedAuditLog = {
  logId: string;
  entity: string;
  action: string;
  by: string;
  details: any;
  formattedTs: string;
};

export default function AuditPage() {
  const { auditLogs } = useDataContext();
  const [formattedLogs, setFormattedLogs] = useState<FormattedAuditLog[]>([]);

  useEffect(() => {
    setFormattedLogs(
      auditLogs.map(log => ({
        ...log,
        formattedTs: new Date(log.ts).toLocaleString(),
      }))
    );
  }, [auditLogs]);

  return (
    <div className="flex min-h-screen">
      <Sidebar collapsible="icon">
        <SidebarNav />
      </Sidebar>
      <SidebarInset className="flex flex-col">
        <Header title="Audit Log" />
        <main className="flex-1 p-4 md:p-6">
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Entity</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Performed By</TableHead>
                  <TableHead>Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {formattedLogs.map((log) => (
                  <TableRow key={log.logId}>
                    <TableCell>{log.formattedTs}</TableCell>
                    <TableCell className="font-medium">{log.entity}</TableCell>
                    <TableCell className="capitalize">{log.action}</TableCell>
                    <TableCell>{log.by}</TableCell>
                    <TableCell className="font-mono text-xs">{JSON.stringify(log.details)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </main>
      </SidebarInset>
    </div>
  );
}
