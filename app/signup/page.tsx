import { redirect } from "next/navigation";
import { Navbar } from "@/components/landing/navbar";
import { SignupForm } from "@/components/auth/signup-form";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseConfigStatus } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export default async function SignupPage() {
  const { configured, issues } = getSupabaseConfigStatus();

  if (configured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      redirect("/my-progress");
    }
  }

  return (
    <div className="min-h-screen bg-[#F1E8C7] text-[#4B5320]">
      <Navbar />
      <main className="flex min-h-screen items-center justify-center px-4 pb-16 pt-28 sm:px-6">
        <SignupForm configured={configured} configIssues={issues} />
      </main>
    </div>
  );
}
