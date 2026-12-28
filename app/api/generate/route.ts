import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { generateStudyResult } from "@/lib/ai";
import { releaseRequest, reserveRequest, saveResult } from "@/lib/data";
import { generateInputSchema } from "@/lib/validation";

export async function POST(request: Request) {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) return NextResponse.json({ error: "Authentication is not configured" }, { status: 503 });
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  let input: z.infer<typeof generateInputSchema>;
  try { input = generateInputSchema.parse(await request.json()); } catch (error) { return NextResponse.json({ error: error instanceof z.ZodError ? error.issues[0]?.message : "Invalid request" }, { status: 400 }); }
  let reserved = false;
  try {
    const usage = await reserveRequest(userId);
    if (!usage.configured) return NextResponse.json({ error: "Supabase is not configured yet" }, { status: 503 });
    if (!usage.allowed) return NextResponse.json({ error: `Monthly limit reached. Your allowance resets next month.` }, { status: 429 });
    reserved = true;
    const result = await generateStudyResult(input.action, input.notes);
    await saveResult(userId, input.notes, input.action, result);
    return NextResponse.json({ result });
  } catch { if (reserved) await releaseRequest(userId).catch(() => undefined); return NextResponse.json({ error: "We could not create that study result. Please try again." }, { status: 500 }); }
}
