
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type {
  Trainset,
  JobCard,
  FitnessCert,
  BrandingContract,
  MileageLog,
  CleaningSlot,
  StablingBay,
  InductionRun,
  AuditLog,
  Override,
  Role,
} from '@/lib/types';
import * as mockData from '@/lib/data';
import { runOptimization } from '@/lib/actions';
import { useToast } from './use-toast';

interface DataContextState {
  trainsets: Trainset[];
  jobCards: JobCard[];
  fitnessCerts: FitnessCert[];
  brandingContracts: BrandingContract[];
  mileageLogs: MileageLog[];
  cleaningSlots: CleaningSlot[];
  stablingBays: StablingBay[];
  inductionRuns: InductionRun[];
  auditLogs: AuditLog[];
  overrides: Override[];
  role: Role;
  setRole: (role: Role) => void;
  addInductionRun: (run: InductionRun) => void;
  addAuditLog: (log: Omit<AuditLog, 'logId'>) => void;
  addOverride: (override: Omit<Override, 'overrideId' | 'createdAt' | 'status'>) => void;
  updateOverrideStatus: (overrideId: string, status: 'approved' | 'denied', approvedBy: string) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  isSimulationMode: boolean;
  setIsSimulationMode: (mode: boolean) => void;
  simulationResult: InductionRun | null;
  runSimulation: (params: any) => Promise<void>;
  clearSimulation: () => void;
}

const DataContext = createContext<DataContextState | undefined>(undefined);

export const DataProvider = ({ children }: { children: ReactNode }) => {
  const [trainsets, setTrainsets] = useState<Trainset[]>(mockData.trainsets);
  const [jobCards, setJobCards] = useState<JobCard[]>(mockData.jobCards);
  const [fitnessCerts, setFitnessCerts] = useState<FitnessCert[]>(mockData.fitnessCerts);
  const [brandingContracts, setBrandingContracts] = useState<BrandingContract[]>(mockData.brandingContracts);
  const [mileageLogs, setMileageLogs] = useState<MileageLog[]>(mockData.mileageLogs);
  const [cleaningSlots, setCleaningSlots] = useState<CleaningSlot[]>(mockData.cleaningSlots);
  const [stablingBays, setStablingBays] = useState<StablingBay[]>(mockData.stablingBays);
  const [inductionRuns, setInductionRuns] = useState<InductionRun[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(mockData.auditLogs);
  const [overrides, setOverrides] = useState<Override[]>(mockData.overrides);
  const [role, setRole] = useState<Role>('operator');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  
  // What-if simulation state
  const [isSimulationMode, setIsSimulationMode] = useState(false);
  const [simulationResult, setSimulationResult] = useState<InductionRun | null>(null);

  useEffect(() => {
    setInductionRuns([mockData.initialInductionRun]);
  }, []);

  const addInductionRun = (run: InductionRun) => {
    setInductionRuns(prevRuns => [run, ...prevRuns]);
  };

  const addAuditLog = (log: Omit<AuditLog, 'logId'>) => {
    const newLog: AuditLog = {
      ...log,
      logId: `AL-${auditLogs.length + 1}`,
    };
    setAuditLogs(prevLogs => [newLog, ...prevLogs]);
  };

  const addOverride = (override: Omit<Override, 'overrideId' | 'createdAt' | 'status'>) => {
    const newOverride: Override = {
      ...override,
      overrideId: `OR-${overrides.length + 1}`,
      createdAt: new Date().toISOString(),
      status: 'pending',
    };
    setOverrides(prevOverrides => [newOverride, ...prevOverrides]);
    addAuditLog({
      entity: 'overrides',
      action: 'created',
      by: override.createdBy,
      ts: new Date().toISOString(),
      details: { trainId: override.trainId, field: override.field },
    });
  };

  const updateOverrideStatus = (overrideId: string, status: 'approved' | 'denied', approvedBy: string) => {
    setOverrides(prevOverrides =>
      prevOverrides.map(ov =>
        ov.overrideId === overrideId ? { ...ov, status, approvedBy } : ov
      )
    );
    addAuditLog({
      entity: 'overrides',
      action: status,
      by: approvedBy,
      ts: new Date().toISOString(),
      details: { overrideId },
    });
  };

  const runSimulation = async (params: any) => {
    // 1. Create temporary copies of data
    let tempJobCards = JSON.parse(JSON.stringify(jobCards));
    let tempFitnessCerts = JSON.parse(JSON.stringify(fitnessCerts));
    let tempStablingBays = JSON.parse(JSON.stringify(stablingBays));

    // 2. Apply simulation parameters to the data copies
    if (params.closedJobCardId) {
      tempJobCards = tempJobCards.map((job: JobCard) => 
        job.jobId === params.closedJobCardId ? { ...job, status: 'closed' } : job
      );
    }
    // Note: The AI will handle the logic for expiredCertTrainId based on the prompt parameter
    // instead of us modifying the data here.
    
    const openJobCards = tempJobCards.filter((j: JobCard) => j.status === 'open');

    // 3. Prepare input for the AI flow, including new simulation params
    const input = {
      trainsets,
      openJobCards,
      fitnessCerts, // Pass original certs, AI will simulate expiry
      brandingContracts,
      mileageLogs,
      cleaningSlots,
      stablingBays, // Pass original bays, AI will simulate blockage
      // Pass simulation parameters directly to the AI flow
      fleetRequirement: params.fleetRequirement,
      mileageVariance: params.mileageVariance,
      expiredCertTrainId: params.expiredCertTrainId,
      blockedBayId: params.blockedBayId,
      brandingWeight: params.brandingWeight,
    };

    // 4. Call the server action
    const result = await runOptimization(input, `${role} (simulation)`);

    // 5. Update the simulation result state
    if ('error' in result) {
      toast({
        variant: 'destructive',
        title: 'Simulation Failed',
        description: result.error,
      });
      setSimulationResult(null);
    } else {
      setSimulationResult(result);
    }
  };

  const clearSimulation = () => {
    setSimulationResult(null);
    setIsSimulationMode(false);
  };

  const value = {
    trainsets,
    jobCards,
    fitnessCerts,
    brandingContracts,
    mileageLogs,
    cleaningSlots,
    stablingBays,
    inductionRuns,
    auditLogs,
    overrides,
    role,
    setRole,
    addInductionRun,
    addAuditLog,
    addOverride,
    updateOverrideStatus,
    isLoading,
    setIsLoading,
    isSimulationMode,
    setIsSimulationMode,
    simulationResult,
    runSimulation,
    clearSimulation,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export const useDataContext = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useDataContext must be used within a DataProvider');
  }
  return context;
};
