import { redirect } from "next/navigation";
import { Navbar } from "@/components/landing/navbar";
import { LoginForm } from "@/components/auth/login-form";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseConfigStatus } from "@/lib/supabase/config";
import { getSafeRedirectPath } from "@/lib/auth/redirect";

export const dynamic = "force-dynamic";

interface LoginPageProps {
  searchParams: Promise<{
    redirectTo?: string;
    error?: string;
  }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const { configured, issues } = getSupabaseConfigStatus();
  const redirectTo = getSafeRedirectPath(params.redirectTo, "/my-progress");

  if (configured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      redirect(redirectTo);
    }
  }

  return (
    <div className="min-h-screen bg-[#F1E8C7] text-[#4B5320]">
      <Navbar />
      <main className="flex min-h-screen items-center justify-center px-4 pb-16 pt-28 sm:px-6">
        <LoginForm
          configured={configured}
          configIssues={issues}
          redirectTo={redirectTo}
          initialErrorCode={params.error}
        />
      </main>
    </div>
  );
}
