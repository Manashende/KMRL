"use client";

import { Sidebar, SidebarInset } from '@/components/ui/sidebar';
import { SidebarNav } from '@/components/sidebar-nav';
import { Header } from '@/components/header';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useDataContext } from '@/hooks/use-data-context';
import { Badge } from '@/components/ui/badge';
import { useState, useEffect } from 'react';

type FormattedFitnessCert = {
  certId: string;
  trainId: string;
  department: string;
  status: string;
  formattedValidTo: string;
};

export default function DataPage() {
  const { trainsets, jobCards, fitnessCerts } = useDataContext();
  const [formattedCerts, setFormattedCerts] = useState<FormattedFitnessCert[]>([]);

  const formatText = (text: string) => {
    return text.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase());
  };

  useEffect(() => {
    setFormattedCerts(
      fitnessCerts.map(cert => ({
        ...cert,
        department: formatText(cert.department),
        status: formatText(cert.status),
        formattedValidTo: new Date(cert.validTo).toLocaleDateString(),
      }))
    );
  }, [fitnessCerts]);

  return (
    <div className="flex min-h-screen">
      <Sidebar collapsible="icon">
        <SidebarNav />
      </Sidebar>
      <SidebarInset className="flex flex-col">
        <Header title="System Data" />
        <main className="flex-1 p-4 md:p-6">
          <Tabs defaultValue="trainsets">
            <TabsList>
              <TabsTrigger value="trainsets">Trainsets</TabsTrigger>
              <TabsTrigger value="jobCards">Job Cards</TabsTrigger>
              <TabsTrigger value="fitnessCerts">Fitness Certs</TabsTrigger>
            </TabsList>
            <TabsContent value="trainsets" className="mt-4">
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Train ID</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Depot</TableHead>
                      <TableHead>Last Mileage</TableHead>
                      <TableHead>Next Service (km)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {trainsets.map((train) => (
                      <TableRow key={train.trainId}>
                        <TableCell className="font-medium">{train.trainId}</TableCell>
                        <TableCell><Badge variant={train.status === 'maintenance' ? 'destructive' : 'secondary'} className="capitalize">{train.status}</Badge></TableCell>
                        <TableCell>{train.depot}</TableCell>
                        <TableCell>{train.lastMileage.toLocaleString()}</TableCell>
                        <TableCell>{train.nextServiceDueKm.toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
            <TabsContent value="jobCards" className="mt-4">
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Job ID</TableHead>
                      <TableHead>Train ID</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Priority</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {jobCards.map((job) => (
                      <TableRow key={job.jobId}>
                        <TableCell className="font-medium">{job.jobId}</TableCell>
                        <TableCell>{job.trainId}</TableCell>
                        <TableCell>{job.type}</TableCell>
                        <TableCell><Badge variant={job.status === 'open' ? 'default' : 'secondary'} className="capitalize">{job.status}</Badge></TableCell>
                        <TableCell className="capitalize">{job.priority}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
            <TabsContent value="fitnessCerts" className="mt-4">
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Cert ID</TableHead>
                      <TableHead>Train ID</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Valid Until</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {formattedCerts.map((cert) => (
                      <TableRow key={cert.certId}>
                        <TableCell className="font-medium">{cert.certId}</TableCell>
                        <TableCell>{cert.trainId}</TableCell>
                        <TableCell>{cert.department}</TableCell>
                        <TableCell><Badge variant={cert.status === 'Expired' ? 'destructive' : 'secondary'}>{cert.status}</Badge></TableCell>
                        <TableCell>{cert.formattedValidTo}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </SidebarInset>
    </div>
  );
}
