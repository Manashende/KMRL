"use client";

import { useState, useEffect, useTransition } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Skeleton } from './ui/skeleton';
import { Button } from './ui/button';
import { Sparkles, X } from 'lucide-react';
import type { RankedListItem, InductionRun } from '@/lib/types';
import { getExplanation } from '@/lib/actions';
import { useDataContext } from '@/hooks/use-data-context';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface ExplanationDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  train: RankedListItem;
  runContext: InductionRun;
}

export function ExplanationDialog({ isOpen, setIsOpen, train, runContext }: ExplanationDialogProps) {
  const [explanation, setExplanation] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { trainsets, jobCards, fitnessCerts, brandingContracts, mileageLogs, cleaningSlots, stablingBays } = useDataContext();

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setExplanation(null);
      startTransition(async () => {
        const input = {
          trainId: train.trainId,
          rankedList: runContext.rankedList,
          trainsets,
          jobCards,
          fitnessCerts,
          brandingContracts,
          mileageLogs,
          cleaningSlots,
          stablingBays,
        };
        const result = await getExplanation(input);
        if ('error' in result) {
          setError(result.error);
        } else {
          setExplanation(result.explanation);
        }
      });
    }
  }, [isOpen, train, runContext, trainsets, jobCards, fitnessCerts, brandingContracts, mileageLogs, cleaningSlots, stablingBays]);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="text-primary" />
            AI Explanation for {train.trainId}
          </DialogTitle>
          <DialogDescription>
            This is an AI-generated analysis of why {train.trainId} received a score of {train.score}.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          {isPending && (
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-[90%]" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-[80%]" />
            </div>
          )}
          {error && (
            <Alert variant="destructive">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {explanation && (
            <div className="prose prose-sm max-w-none text-foreground whitespace-pre-wrap font-body">
              {explanation}
            </div>
          )}
        </div>
        <div className="flex justify-end">
            <Button variant="outline" onClick={() => setIsOpen(false)}>
                <X className="mr-2 h-4 w-4" />
                Close
            </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
