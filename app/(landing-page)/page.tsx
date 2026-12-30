import { GitHubAuthCard } from "@/components/github-auth-card";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export const dynamic = "force-dynamic";

interface IndexPageProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export default async function IndexPage({ searchParams }: IndexPageProps) {
  const params = searchParams ? await searchParams : {};
  const errorParam = params.error;
  const oauthError = Array.isArray(errorParam)
    ? errorParam[0]
    : (errorParam ?? null);

  let initialSession: Awaited<ReturnType<typeof auth.api.getSession>> = null;
  let initialError: string | null = null;

  try {
    initialSession = await auth.api.getSession({
      headers: await headers(),
    });
  } catch (err) {
    initialError =
      err instanceof Error
        ? err.message
        : "Unable to read session from Better Auth.";
  }

  const baseUrl = (process.env.BETTER_AUTH_URL || "http://localhost:3000").replace(
    /\/+$/,
    ""
  );

  const envChecks = [
    {
      label: "GITHUB_CLIENT_ID",
      configured: Boolean(process.env.GITHUB_CLIENT_ID),
    },
    {
      label: "GITHUB_CLIENT_SECRET",
      configured: Boolean(process.env.GITHUB_CLIENT_SECRET),
    },
    {
      label: "BETTER_AUTH_SECRET",
      configured: Boolean(process.env.BETTER_AUTH_SECRET),
    },
    {
      label: "DATABASE_URL",
      configured: Boolean(process.env.DATABASE_URL),
    },
  ];

  return (
    <section className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 pb-12 pt-24">
      <GitHubAuthCard
        initialSession={initialSession}
        initialError={initialError}
        oauthError={oauthError}
        callbackUrl={`${baseUrl}/api/auth/callback/github`}
        envChecks={envChecks}
      />
    </section>
  );
}
