
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import { isAdmin as checkIsAdmin } from '@/lib/actions';
import { useLocalStorage } from '@/hooks/use-local-storage';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Loader2, ShieldCheck, LockKeyhole } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

enum AuthState {
  LOADING,
  NOT_ADMIN,
  NEEDS_PASSWORD_SET,
  NEEDS_PASSWORD_VERIFY,
  AUTHENTICATED
}

// A simple session-based auth state
let isAuthenticatedInSession = false;

export default function AdminAuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, isLoaded } = useUser();
  const [authState, setAuthState] = useState<AuthState>(AuthState.LOADING);
  
  const [adminPassword, setAdminPassword] = useLocalStorage<string | null>('aniex-admin-pass', null);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // This effect runs on every load to re-check authentication, but not on password change.
    // The key is to NOT include `adminPassword` in the dependency array.
    const verifyAdmin = async () => {
      if (!isLoaded) return;
      
      if (!user) {
        setAuthState(AuthState.NOT_ADMIN);
        return;
      }
      
      const isUserAdmin = await checkIsAdmin();

      if (!isUserAdmin) {
        setAuthState(AuthState.NOT_ADMIN);
        return;
      }

      // REMOVED: isAuthenticatedInSession check. We re-verify every time.
      if (isAuthenticatedInSession) {
          setAuthState(AuthState.AUTHENTICATED);
          return;
      }

      if (adminPassword === null) {
        setAuthState(AuthState.NEEDS_PASSWORD_SET);
      } else {
        setAuthState(AuthState.NEEDS_PASSWORD_VERIFY);
      }
    };
    verifyAdmin();
  }, [user, isLoaded, router]); // NOTE: adminPassword is NOT in the dependency array

  useEffect(() => {
      // Reset auth state if user logs out
      if (isLoaded && !user) {
          isAuthenticatedInSession = false;
          setAuthState(AuthState.LOADING);
      }

      // Reset on route change
      const handleRouteChange = () => {
        isAuthenticatedInSession = false;
        setAuthState(AuthState.LOADING);
      };
      
      // In a real Next.js app, you'd listen to router events.
      // For this simplified example, this effect re-triggers verification on user change.

  }, [isLoaded, user, router]);


  const handleSetPassword = () => {
    if (passwordInput.length < 6) {
        toast({ variant: 'destructive', title: 'Password too short', description: 'Password must be at least 6 characters.'})
        return;
    }
    if (passwordInput !== confirmPasswordInput) {
        toast({ variant: 'destructive', title: 'Passwords do not match', description: 'Please re-enter your password.'})
        return;
    }
    setAdminPassword(passwordInput);
    isAuthenticatedInSession = true; // Grant for this session
    setAuthState(AuthState.AUTHENTICATED);
    toast({ title: 'Password Set!', description: 'You now have access to the admin panel.'})
  }

  const handleVerifyPassword = () => {
    if (passwordInput === adminPassword) {
      isAuthenticatedInSession = true; // Grant for this session
      setAuthState(AuthState.AUTHENTICATED);
      toast({ title: 'Access Granted' });
    } else {
      toast({ variant: 'destructive', title: 'Incorrect Password' });
    }
  }


  if (authState === AuthState.LOADING) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[60vh]">
            <Loader2 className="h-16 w-16 animate-spin text-primary"/>
        </div>
      </div>
    );
  }
  
  if (authState === AuthState.NOT_ADMIN) {
      return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
                <ShieldCheck className="h-16 w-16 text-destructive mb-4" />
                <h1 className="text-2xl font-bold">Access Denied</h1>
                <p className="text-muted-foreground mt-2">You do not have permission to view this page.</p>
                <Button asChild variant="link" onClick={() => router.push('/')}>
                    Go to Homepage
                </Button>
            </div>
      </div>
      );
  }
  
  if (authState === AuthState.NEEDS_PASSWORD_SET) {
     return (
        <div className="container mx-auto px-4 py-8 flex items-center justify-center min-h-[80vh]">
            <Card className="w-full max-w-md animate-fade-in">
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl flex items-center justify-center gap-2"><LockKeyhole /> Setup Admin Password</CardTitle>
                    <CardDescription>Create a password to secure the admin panel. This is a one-time setup.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Input 
                        type="password"
                        placeholder="Enter a new password"
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                    />
                     <Input 
                        type="password"
                        placeholder="Confirm new password"
                        value={confirmPasswordInput}
                        onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    />
                    <Button onClick={handleSetPassword} className="w-full">Set Password</Button>
                </CardContent>
            </Card>
        </div>
     )
  }
  
  if (authState === AuthState.NEEDS_PASSWORD_VERIFY) {
     return (
        <div className="container mx-auto px-4 py-8 flex items-center justify-center min-h-[80vh]">
            <Card className="w-full max-w-md animate-fade-in">
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl flex items-center justify-center gap-2"><ShieldCheck /> Admin Verification</CardTitle>
                    <CardDescription>Enter your admin password to continue.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Input 
                        type="password"
                        placeholder="Enter your admin password"
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleVerifyPassword()}
                    />
                    <Button onClick={handleVerifyPassword} className="w-full">Unlock</Button>
                </CardContent>
            </Card>
        </div>
     )
  }

  if (authState === AuthState.AUTHENTICATED) {
    return <>{children}</>;
  }

  return null; // Should not be reached
}
