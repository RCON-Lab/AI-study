import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import StudyWorkspace from "@/components/study-workspace";

async function ProtectedWorkspace() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    return <StudyWorkspace configured={false} />;
  }
  const { userId } = await auth();
  if (!userId) redirect("/");
  return <StudyWorkspace configured />;
}

export default function StudyPage() {
  return <Suspense fallback={<main className="shell workspace"><p className="subtle">Loading your workspace…</p></main>}><ProtectedWorkspace /></Suspense>;
}
