export type Trainset = {
  trainId: string;
  depot: string;
  status: 'available' | 'standby' | 'IBL' | 'maintenance';
  lastMileage: number;
  nextServiceDueKm: number;
  bogieWearEstimate: Record<string, any>;
  hvacStatus: string;
  currentBranding: string;
  meta: Record<string, any>;
  updatedAt: string;
};

export type JobCard = {
  jobId: string;
  trainId: string;
  type: string;
  status: 'open' | 'closed';
  priority: 'high' | 'normal' | 'low';
  reportedAt: string;
  closedAt?: string;
  source: 'Maximo' | 'manual';
};

export type FitnessCert = {
  certId: string;
  trainId: string;
  department: 'rolling_stock' | 'signalling' | 'telecom';
  validFrom: string;
  validTo: string;
  status: 'valid' | 'expired' | 'expiring_soon';
};

export type BrandingContract = {
  brandingId: string;
  trainId: string;
  contractor: string;
  exposureHoursRequired: number;
  exposureHoursAchieved: number;
  startDate: string;
  endDate: string;
  priorityLevel: number;
};

export type MileageLog = {
  logId: string;
  trainId: string;
  date: string;
  kmRun: number;
  shift: string;
  operator: string;
};

export type CleaningSlot = {
  slotId: string;
  bayId: string;
  date: string;
  startTime: string;
  endTime: string;
  assignedStaff: string;
  occupied: boolean;
};

export type StablingBay = {
  bayId: string;
  positionIndex: number;
  depot: string;
  maxLengthCars: number;
  adjacentBays: string[];
  occupiedBy: string | null;
};

export type RankedListItem = {
  trainId: string;
  score: number;
  reasons: string[];
};

export type InductionRun = {
  runId: string;
  date: string;
  generationTime: string;
  algorithmVersion: string;
  rankedList: RankedListItem[];
  conflicts: any[];
  simParams?: any;
  createdBy: string;
  inputsSnapshot?: any;
};

export type Override = {
  overrideId: string;
  createdBy: string;
  trainId: string;
  field: string;
  oldValue: any;
  newValue: any;
  reason: string;
  approvedBy?: string;
  status: 'pending' | 'approved' | 'denied';
  createdAt: string;
};

export type AuditLog = {
  logId: string;
  entity: string;
  action: string;
  by: string;
  ts: string;
  details: Record<string, any>;
};

export type Role = 'admin' | 'supervisor' | 'operator';
