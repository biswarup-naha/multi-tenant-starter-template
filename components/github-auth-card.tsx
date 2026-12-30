"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { authClient } from "@/lib/auth-client";
import { GitHubLogoIcon } from "@radix-ui/react-icons";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  LogOut,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";

type AuthSessionData = typeof authClient.$Infer.Session | null;

interface EnvCheck {
  label: string;
  configured: boolean;
}

interface GitHubAuthCardProps {
  initialSession: AuthSessionData;
  initialError?: string | null;
  oauthError?: string | null;
  callbackUrl: string;
  envChecks: EnvCheck[];
}

function getInitials(name?: string | null, email?: string | null) {
  const source = name?.trim() || email?.trim() || "U";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function GitHubAuthCard({
  initialSession,
  initialError = null,
  oauthError = null,
  callbackUrl,
  envChecks,
}: GitHubAuthCardProps) {
  const router = useRouter();
  const {
    data: clientSession,
    isPending,
    isRefetching,
    error: sessionError,
    refetch,
  } = authClient.useSession();

  const [hasLoadedClient, setHasLoadedClient] = React.useState(false);
  const [isSigningIn, setIsSigningIn] = React.useState(false);
  const [isSigningOut, setIsSigningOut] = React.useState(false);
  const [actionError, setActionError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!isPending) {
      setHasLoadedClient(true);
    }
  }, [isPending]);

  const activeSession = hasLoadedClient ? clientSession : initialSession;
  const user = activeSession?.user ?? null;
  const displayedError =
    actionError ||
    oauthError ||
    sessionError?.message ||
    initialError ||
    null;

  const missingEnv = envChecks.some((item) => !item.configured);

  const handleGitHubSignIn = async () => {
    setActionError(null);
    setIsSigningIn(true);
    try {
      const result = await authClient.signIn.social({
        provider: "github",
        callbackURL: "/",
        errorCallbackURL: "/",
      });

      if (result?.error) {
        setActionError(
          result.error.message || "Failed to start GitHub sign-in."
        );
        setIsSigningIn(false);
      }
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to start GitHub sign-in."
      );
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    setActionError(null);
    setIsSigningOut(true);
    try {
      const result = await authClient.signOut();
      if (result?.error) {
        setActionError(result.error.message || "Failed to sign out.");
      } else {
        await refetch();
        router.refresh();
      }
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to sign out."
      );
    } finally {
      setIsSigningOut(false);
    }
  };

  const handleRefresh = async () => {
    setActionError(null);
    try {
      await refetch();
      router.refresh();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to refresh session."
      );
    }
  };

  return (
    <div className="mx-auto w-full max-w-lg space-y-4">
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5" />
              Better Auth + GitHub
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                user
                  ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                  : "bg-secondary text-secondary-foreground"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  user ? "bg-emerald-500" : "bg-muted-foreground"
                }`}
              />
              {user ? "Signed in" : "Signed out"}
            </span>
          </div>

          <div className="space-y-1">
            <CardTitle className="text-2xl">
              {user ? "Session active" : "Sign in to continue"}
            </CardTitle>
            <CardDescription>
              {user
                ? "Your GitHub OAuth sign-in succeeded. Inspect the Better Auth session below."
                : "Test your Better Auth GitHub OAuth flow on this starter auth page."}
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {displayedError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="min-w-0 break-words">
                <p className="font-medium">Auth error</p>
                <p className="text-xs opacity-90">{displayedError}</p>
              </div>
            </div>
          )}

          {user ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-lg border bg-muted/40 p-3">
                <Avatar className="h-11 w-11 border">
                  <AvatarImage src={user.image ?? undefined} alt={user.name} />
                  <AvatarFallback>
                    {getInitials(user.name, user.email)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium leading-tight">
                    {user.name || "GitHub User"}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Session payload</span>
                  <button
                    type="button"
                    onClick={handleRefresh}
                    disabled={isRefetching}
                    className="inline-flex items-center gap-1 hover:text-foreground disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-3 w-3 ${isRefetching ? "animate-spin" : ""}`}
                    />
                    Refresh
                  </button>
                </div>
                <pre className="max-h-60 overflow-auto rounded-md border bg-muted/50 p-3 text-xs leading-relaxed">
                  {JSON.stringify(activeSession, null, 2)}
                </pre>
              </div>

              <Button
                variant="outline"
                className="w-full"
                onClick={handleSignOut}
                disabled={isSigningOut}
              >
                {isSigningOut ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <LogOut className="mr-2 h-4 w-4" />
                )}
                {isSigningOut ? "Signing out..." : "Sign out"}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <Button
                className="w-full"
                size="lg"
                onClick={handleGitHubSignIn}
                disabled={isSigningIn}
              >
                {isSigningIn ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <GitHubLogoIcon className="mr-2 h-4 w-4" />
                )}
                {isSigningIn
                  ? "Redirecting to GitHub..."
                  : "Continue with GitHub"}
              </Button>

              <div className="rounded-md border bg-muted/40 p-3 text-xs text-muted-foreground">
                <p className="font-medium text-foreground">
                  GitHub OAuth callback URL
                </p>
                <code className="mt-1 block break-all rounded bg-background px-2 py-1 font-mono text-[11px] text-foreground border">
                  {callbackUrl}
                </code>
              </div>
            </div>
          )}
        </CardContent>

        <CardFooter className="flex-col items-start gap-2 border-t pt-4">
          <p className="text-xs font-medium text-muted-foreground">
            Environment checks{missingEnv ? " (action needed)" : ""}
          </p>
          <div className="grid w-full grid-cols-1 gap-1.5 sm:grid-cols-2">
            {envChecks.map((check) => (
              <div
                key={check.label}
                className="flex items-center gap-1.5 text-xs"
              >
                {check.configured ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <XCircle className="h-3.5 w-3.5 shrink-0 text-destructive" />
                )}
                <code className="truncate font-mono text-[11px]">
                  {check.label}
                </code>
              </div>
            ))}
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
