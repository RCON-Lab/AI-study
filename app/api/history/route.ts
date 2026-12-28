import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { listHistory } from "@/lib/data";

export async function GET() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) return NextResponse.json({ history: [] });
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  try { return NextResponse.json({ history: await listHistory(userId) }); }
  catch { return NextResponse.json({ error: "Could not load history" }, { status: 500 }); }
}
