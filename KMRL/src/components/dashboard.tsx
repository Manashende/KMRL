
"use client";

import { useState, useEffect, useTransition } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useDataContext } from '@/hooks/use-data-context';
import { Sparkles, AlertTriangle, ChevronLeft, ChevronRight, TestTube2, X } from 'lucide-react';
import type { RankedListItem } from '@/lib/types';
import { ExplanationDialog } from './explanation-dialog';
import { WhatIfSimulation } from './what-if-simulation';
import { cn } from '@/lib/utils';

const getRecommendation = (reasons: string[]): { text: string; variant: 'default' | 'secondary' | 'destructive' } => {
    if (reasons.includes('Requires Maintenance')) {
        return { text: 'Maintenance', variant: 'destructive' };
    }
    if (reasons.includes('Send to Standby')) {
        return { text: 'Standby', variant: 'secondary' };
    }
    if (reasons.includes('Recommended for Service')) {
        return { text: 'Service Ready', variant: 'default' };
    }
    return { text: 'Standby', variant: 'secondary' };
};


export function Dashboard() {
  const { trainsets, inductionRuns, role, isSimulationMode, setIsSimulationMode, simulationResult, clearSimulation } = useDataContext();
  const latestRun = inductionRuns.length > 0 ? inductionRuns[0] : null;
  const displayRun = isSimulationMode && simulationResult ? simulationResult : latestRun;

  const [selectedTrain, setSelectedTrain] = useState<RankedListItem | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [displayRunDate, setDisplayRunDate] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const trainsPerPage = 5;

  useEffect(() => {
    if (displayRun?.generationTime) {
      setDisplayRunDate(new Date(displayRun.generationTime).toLocaleString());
    }
  }, [displayRun]);

  const handleExplainClick = (train: RankedListItem) => {
    setSelectedTrain(train);
    setIsDialogOpen(true);
  };
  
  const handleExitSimulation = () => {
    clearSimulation();
  };

  const totalPages = Math.ceil(trainsets.length / trainsPerPage);
  const paginatedTrainsets = trainsets.slice(
    (currentPage - 1) * trainsPerPage,
    currentPage * trainsPerPage
  );

  const handlePrevPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  };


  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className={cn(
            "bg-card border-border transition-all",
            isSimulationMode && "border-yellow-500/50 bg-yellow-500/5"
            )}>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className={cn("flex items-center gap-2", isSimulationMode && "text-yellow-400")}>
                     {isSimulationMode && <TestTube2 className="h-5 w-5"/>}
                    {isSimulationMode ? 'Simulation Results' : 'Service Induction Ranking'}
                  </CardTitle>
                  <CardDescription>
                    {isSimulationMode ? 'This is a temporary ranking based on your inputs.' : displayRun ? `Generated on ${displayRunDate} by ${displayRun.createdBy}` : 'No runs available'}
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setIsSimulationMode(true)}>
                        <TestTube2 className="mr-2 h-4 w-4 text-blue-400" />
                        What-if Controls
                    </Button>
                    {isSimulationMode && (
                        <Button variant="destructive" onClick={handleExitSimulation}>
                           <X className="mr-2 h-4 w-4" />
                            Exit Simulation
                        </Button>
                    )}
                </div>
              </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Rank</TableHead>
                    <TableHead>Train ID</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Recommendation</TableHead>
                    <TableHead>Key Reasons</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {displayRun && displayRun.rankedList.map((item, index) => {
                    const recommendation = getRecommendation(item.reasons);
                    return (
                        <TableRow key={item.trainId}>
                        <TableCell className="font-medium text-lg">{index + 1}</TableCell>
                        <TableCell>{item.trainId}</TableCell>
                        <TableCell className="font-mono text-base">{item.score}</TableCell>
                        <TableCell>
                            <Badge variant={recommendation.variant}>{recommendation.text}</Badge>
                        </TableCell>
                        <TableCell>
                            <div className="flex flex-wrap gap-1 max-w-xs">
                            {item.reasons.filter(r => !r.includes('Recommended for Service') && !r.includes('Send to Standby') && !r.includes('Requires Maintenance')).map((reason, i) => (
                                <Badge key={i} variant="secondary" className="font-normal">
                                {reason}
                                </Badge>
                            ))}
                            </div>
                        </TableCell>
                         <TableCell className="text-right">
                            <Button variant="outline" size="sm" onClick={() => handleExplainClick(item)}>
                                <Sparkles className="mr-2 h-4 w-4" />
                                Explain
                            </Button>
                        </TableCell>
                        </TableRow>
                    );
                  })}
                  {!displayRun && (
                     <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center">
                            No induction run data available.
                        </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          {displayRun && displayRun.conflicts && displayRun.conflicts.length > 0 && (
             <Card className="bg-destructive/10 border-destructive/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-destructive">
                  <AlertTriangle />
                  Operational Conflicts Detected
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc pl-5 space-y-1 text-destructive/90">
                    {displayRun.conflicts.map((conflict, index) => (
                        <li key={index}>{conflict.message}</li>
                    ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
        
        <div className="space-y-6">
           <Card>
            <CardHeader>
              <CardTitle>Fleet Status</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="border rounded-lg">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Train ID</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Location</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {paginatedTrainsets.map(train => (
                                <TableRow key={train.trainId}>
                                    <TableCell className="font-medium">{train.trainId}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <span className={`h-2 w-2 rounded-full ${train.status === 'available' ? 'bg-green-500' : train.status === 'maintenance' ? 'bg-red-500' : 'bg-yellow-500'}`} />
                                            <span className="capitalize">{train.status}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>{train.depot}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
                <div className="flex items-center justify-end space-x-2 pt-4">
                    <span className="text-sm text-muted-foreground">
                        Page {currentPage} of {totalPages}
                    </span>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handlePrevPage}
                        disabled={currentPage === 1}
                    >
                        <ChevronLeft />
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleNextPage}
                        disabled={currentPage === totalPages}
                    >
                        <ChevronRight />
                    </Button>
                </div>
            </CardContent>
          </Card>
        </div>
      </div>
      <WhatIfSimulation />
       {selectedTrain && displayRun && (
        <ExplanationDialog
          isOpen={isDialogOpen}
          setIsOpen={setIsDialogOpen}
          train={selectedTrain}
          runContext={displayRun}
        />
      )}
    </div>
  );
}
