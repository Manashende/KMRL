"use client";

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useDataContext } from '@/hooks/use-data-context';
import { useToast } from '@/hooks/use-toast';

const overrideSchema = z.object({
  trainId: z.string().min(1, 'Please select a train.'),
  field: z.string().min(1, 'Please enter the field to override.'),
  newValue: z.string().min(1, 'Please enter the new value.'),
  reason: z.string().min(10, 'Please provide a reason (min. 10 characters).'),
});

type OverrideFormValues = z.infer<typeof overrideSchema>;

interface OverrideFormProps {
    setDialogOpen: (open: boolean) => void;
}

export function OverrideForm({ setDialogOpen }: OverrideFormProps) {
  const { trainsets, addOverride, role } = useDataContext();
  const { toast } = useToast();

  const form = useForm<OverrideFormValues>({
    resolver: zodResolver(overrideSchema),
    defaultValues: {
      trainId: '',
      field: '',
      newValue: '',
      reason: '',
    },
  });

  const onSubmit = (data: OverrideFormValues) => {
    addOverride({
      ...data,
      createdBy: role,
      oldValue: 'N/A', // In a real app, this would be fetched
    });
    toast({
      title: 'Override Request Submitted',
      description: `Your request for ${data.trainId} has been submitted for approval.`,
    });
    setDialogOpen(false);
    form.reset();
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="trainId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Train ID</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a train" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {trainsets.map((train) => (
                    <SelectItem key={train.trainId} value={train.trainId}>
                      {train.trainId}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="field"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Field to Override</FormLabel>
              <FormControl>
                <Input placeholder="e.g., status" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="newValue"
          render={({ field }) => (
            <FormItem>
              <FormLabel>New Value</FormLabel>
              <FormControl>
                <Input placeholder="e.g., available" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="reason"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Reason for Override</FormLabel>
              <FormControl>
                <Textarea placeholder="Provide a detailed justification..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end">
          <Button type="submit">Submit Request</Button>
        </div>
      </form>
    </Form>
  );
}
