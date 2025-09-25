"use client";

import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useDataContext } from '@/hooks/use-data-context';
import { Train, User } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { setRole } = useDataContext();

  const handleLogin = () => {
    setRole('operator');
    router.push('/dashboard');
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-primary text-primary-foreground p-3 rounded-full">
              <Train className="h-8 w-8" />
            </div>
          </div>
          <CardTitle className="text-2xl">Kochi Metro DS³</CardTitle>
          <CardDescription>Decision Support & Simulation System</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="flex flex-col items-center justify-center rounded-md border-2 border-primary bg-popover p-4">
                <User className="h-8 w-8 mb-2" />
                <p className="font-medium">Operator</p>
            </div>
        </CardContent>
        <CardFooter>
          <Button className="w-full" onClick={handleLogin}>
            Sign In as Operator
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
