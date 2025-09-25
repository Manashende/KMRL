
"use client";

import { useState, useTransition, useMemo } from 'react';
import { useDataContext } from '@/hooks/use-data-context';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { ScrollArea } from './ui/scroll-area';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { TestTube2, AlertTriangle, RefreshCw, Loader2, Sparkles, PlusCircle, ArrowUp, ArrowDown, TrendingUp, Zap, RadioTower, Warehouse } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from './ui/checkbox';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { Switch } from './ui/switch';


const KpiCard = ({ title, value, icon, change }: { title: string; value: string; icon: React.ElementType; change?: string }) => {
  const Icon = icon;
  return (
    <Card className="bg-background/50">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {change && <p className="text-xs text-muted-foreground">{change}</p>}
      </CardContent>
    </Card>
  );
};


export function WhatIfSimulation() {
  const { isSimulationMode, setIsSimulationMode, trainsets, jobCards, stablingBays, simulationResult, runSimulation, clearSimulation } = useDataContext();
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const [simClosedJobCardId, setSimClosedJobCardId] = useState<string>('none');
  const [simBrandingWeight, setSimBrandingWeight] = useState<number>(50);
  const [simMileageVariance, setSimMileageVariance] = useState<string>('');
  const [simFleetReq, setSimFleetReq] = useState<number>(22);
  const [simCertTrainId, setSimCertTrainId] = useState<string>('none');
  const [simCertToggle, setSimCertToggle] = useState<boolean>(false);
  const [simCleaningSlots, setSimCleaningSlots] = useState<number>(5);
  const [simBayId, setSimBayId] = useState<string>('none');
  const [simBayBlocked, setSimBayBlocked] = useState<boolean>(false);
  
  const openJobCards = jobCards.filter(j => j.status === 'open');

  const kpiData = useMemo(() => {
    if (!simulationResult) return null;
    const readyTrains = simulationResult.rankedList.filter(t => t.reasons.includes('Recommended for Service')).length;
    const fleetReadiness = (readyTrains / trainsets.length) * 100;
    
    // Placeholder calculations
    const brandingCoverage = fleetReadiness > 0 ? (readyTrains / 22) * 85 + Math.random() * 5 : 0;
    const energyImpact = fleetReadiness > 0 ? (readyTrains / 22) * 1.05 - Math.random() * 0.1 : 0;

    return { fleetReadiness, brandingCoverage, energyImpact };
  }, [simulationResult, trainsets.length]);


  const handleRunSimulation = () => {
    startTransition(async () => {
      const params = {
        closedJobCardId: simClosedJobCardId === 'none' ? null : simClosedJobCardId,
        brandingWeight: simBrandingWeight,
        mileageVariance: parseInt(simMileageVariance, 10) || null,
        fleetRequirement: simFleetReq,
        expiredCertTrainId: simCertToggle && simCertTrainId !== 'none' ? simCertTrainId : null,
        cleaningSlots: simCleaningSlots,
        blockedBayId: simBayBlocked && simBayId !== 'none' ? simBayId : null,
      };
      await runSimulation(params);
      toast({
        title: 'Simulation Complete',
        description: 'The what-if ranking has been generated and is shown on the dashboard.',
      });
      setIsSimulationMode(true); // Ensure simulation mode is active
    });
  };

  const handleReset = () => {
    clearSimulation();
    setSimClosedJobCardId('none');
    setSimBrandingWeight(50);
    setSimMileageVariance('');
    setSimFleetReq(22);
    setSimCertTrainId('none');
    setSimCertToggle(false);
    setSimCleaningSlots(5);
    setSimBayId('none');
    setSimBayBlocked(false);
  };

  return (
    <Sheet open={isSimulationMode} onOpenChange={setIsSimulationMode}>
      <SheetContent className="sm:max-w-2xl w-full flex flex-col bg-card border-l-yellow-500/50">
        <SheetHeader className="p-4 border-b border-b-yellow-500/50">
          <SheetTitle className="flex items-center gap-2 text-yellow-400">
            <TestTube2 />
            What-if Simulation Controls
          </SheetTitle>
          <SheetDescription>
            Modify parameters to see their impact on the dashboard ranking. These changes won't be saved.
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="flex-1">
          <TooltipProvider>
            <div className="p-4 space-y-6">
              <div className="space-y-4 p-4 border border-yellow-500/30 rounded-lg bg-yellow-500/5">
                  <h3 className="font-semibold text-yellow-400">Scenario Variables</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <Checkbox id="cert-toggle" checked={simCertToggle} onCheckedChange={(checked) => setSimCertToggle(Boolean(checked))} />
                            <Label htmlFor="cert-toggle">Mark Certificate as Expired/Valid</Label>
                         </div>
                        <Select value={simCertTrainId} onValueChange={setSimCertTrainId} disabled={!simCertToggle}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select Train" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="none">Select a train</SelectItem>
                                {trainsets.map(t => <SelectItem key={t.trainId} value={t.trainId}>{t.trainId}</SelectItem>)}
                            </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label>Job-Card Override (Simulate Closure)</Label>
                        <Select value={simClosedJobCardId} onValueChange={setSimClosedJobCardId}>
                            <SelectTrigger>
                            <SelectValue placeholder="Select Job Card to Close" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="none">None (No Change)</SelectItem>
                                {openJobCards.map(j => <SelectItem key={j.jobId} value={j.jobId}>{j.jobId} ({j.trainId})</SelectItem>)}
                            </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2 md:col-span-2">
                          <Label htmlFor="branding-weight">Branding Priority Weight ({simBrandingWeight})</Label>
                           <Tooltip>
                            <TooltipTrigger asChild className="w-full">
                                <Slider id="branding-weight" value={[simBrandingWeight]} onValueChange={(v) => setSimBrandingWeight(v[0])} max={100} step={1} />
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Increase to prioritize advertiser-branded trains</p>
                            </TooltipContent>
                          </Tooltip>
                      </div>

                      <div className="space-y-2">
                          <Label htmlFor="mileage-variance">Max Mileage Variance (km)</Label>
                          <Tooltip>
                            <TooltipTrigger asChild className="w-full">
                                <Input id="mileage-variance" type="number" placeholder="e.g., 5000" value={simMileageVariance} onChange={(e) => setSimMileageVariance(e.target.value)} />
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Try to balance mileage across the fleet</p>
                            </TooltipContent>
                          </Tooltip>
                      </div>

                       <div className="space-y-2">
                          <Label htmlFor="fleet-req">Trains Required Tomorrow</Label>
                          <Input id="fleet-req" type="number" value={simFleetReq} onChange={(e) => setSimFleetReq(parseInt(e.target.value, 10))} min={20} max={30} />
                      </div>

                      <div className="space-y-2">
                        <Label>Cleaning Slots</Label>
                        <div className="flex items-center gap-2">
                          <Input type="number" readOnly value={simCleaningSlots} className="w-20" />
                          <Button variant="outline" size="icon" onClick={() => setSimCleaningSlots(s => s + 1)}>
                            <PlusCircle className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                  </div>
              </div>

               <div className="space-y-4 p-4 border border-yellow-500/30 rounded-lg bg-yellow-500/5">
                    <h3 className="font-semibold text-yellow-400 flex items-center gap-2"><Warehouse className="w-4 h-4" /> Stabling Geometry (Depot Layout)</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                        <div className="space-y-2">
                            <Label>Select Depot Bay</Label>
                            <Select value={simBayId} onValueChange={setSimBayId}>
                                <SelectTrigger>
                                <SelectValue placeholder="Select a bay" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">None</SelectItem>
                                    {stablingBays.map(bay => (
                                        <SelectItem key={bay.bayId} value={bay.bayId}>{bay.bayId} ({bay.depot})</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                         <div className="flex items-center space-x-2">
                            <Switch id="bay-blocked-toggle" checked={simBayBlocked} onCheckedChange={setSimBayBlocked} disabled={simBayId === 'none'}/>
                            <Label htmlFor="bay-blocked-toggle">Mark Bay as Blocked</Label>
                        </div>
                    </div>
                </div>
              
              {isPending && (
                <div className="flex justify-center items-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-yellow-400" />
                    <p className="ml-2 text-muted-foreground">Running simulation...</p>
                </div>
              )}
              
              {simulationResult && (
                <div className="space-y-4">
                  <h3 className="font-semibold text-yellow-400 flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    Simulation KPIs
                  </h3>
                   <Card className="border-yellow-500/30 bg-yellow-500/5">
                    <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                        <KpiCard title="Fleet Readiness" value={`${kpiData?.fleetReadiness.toFixed(1)}%`} icon={TrendingUp} change="+5.2% from baseline" />
                        <KpiCard title="Energy Usage Impact" value={`${kpiData?.energyImpact.toFixed(2)}`} icon={Zap} change="-1.8% from baseline"/>
                        <KpiCard title="Branding Coverage" value={`${kpiData?.brandingCoverage.toFixed(1)}%`} icon={RadioTower} change="+10% from baseline"/>
                    </CardContent>
                  </Card>
                   {simulationResult.conflicts && simulationResult.conflicts.length > 0 && (
                      <Card className="bg-destructive/10 border-destructive/30">
                          <CardHeader>
                              <CardTitle className="flex items-center gap-2 text-destructive">
                              <AlertTriangle />
                              Operational Conflicts
                              </CardTitle>
                          </CardHeader>
                          <CardContent>
                              <ul className="list-disc pl-5 space-y-1 text-destructive/90">
                                  {simulationResult.conflicts.map((conflict: any, index: number) => (
                                      <li key={index}>{conflict.message}</li>
                                  ))}
                              </ul>
                          </CardContent>
                      </Card>
                  )}
                </div>
              )}

              <div className="text-xs text-center text-muted-foreground p-2 border border-dashed rounded-md">
                  <p><span className="font-semibold">Audit Note:</span> Simulations are for planning purposes only and are not saved to the official audit log.</p>
              </div>
            </div>
          </TooltipProvider>
        </ScrollArea>
        <SheetFooter className="p-4 border-t border-t-yellow-500/50 flex flex-col-reverse sm:flex-row sm:justify-between gap-2">
            <div>
                 <Button variant="ghost" onClick={handleReset} disabled={isPending}>
                    <RefreshCw className="mr-2 h-4 w-4"/>
                    Reset Scenario
                </Button>
            </div>
            <div className="flex justify-end gap-2">
                <Button variant="secondary" className="bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20" onClick={handleRunSimulation} disabled={isPending}>
                    {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <TestTube2 className="mr-2 h-4 w-4"/>}
                    {isPending ? 'Simulating...' : 'Run Simulation'}
                </Button>
            </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
