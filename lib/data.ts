import type { GenerationResult } from "./ai";
import { currentPeriodStart, PLANS } from "./plans";
import { getSupabaseAdmin } from "./supabase";

export type HistoryItem = { id: string; action: string; createdAt: string; preview: string };

export async function reserveRequest(userId: string) {
  const supabase = getSupabaseAdmin();
  if (!supabase) return { allowed: false, used: 0, limit: PLANS.free.monthlyRequests, configured: false };
  const { data, error } = await supabase.rpc("reserve_usage", { p_user_id: userId, p_period_start: currentPeriodStart(), p_limit: PLANS.free.monthlyRequests });
  if (error) throw new Error("Usage check failed");
  const row = Array.isArray(data) ? data[0] : data;
  return { allowed: Boolean(row?.allowed), used: Number(row?.request_count ?? 0), limit: PLANS.free.monthlyRequests, configured: true };
}

export async function releaseRequest(userId: string) {
  const supabase = getSupabaseAdmin();
  if (!supabase) return;
  const { error } = await supabase.rpc("release_usage", { p_user_id: userId, p_period_start: currentPeriodStart() });
  if (error) throw new Error("Usage rollback failed");
}

export async function saveResult(userId: string, notes: string, action: "summary" | "quiz", result: GenerationResult) {
  const supabase = getSupabaseAdmin();
  if (!supabase) throw new Error("Supabase is not configured");
  const { data: session, error: sessionError } = await supabase.from("study_sessions").insert({ user_id: userId, notes, action_type: action }).select("id").single();
  if (sessionError || !session) throw new Error("Could not save study session");
  const { error } = await supabase.from("study_results").insert({ session_id: session.id, user_id: userId, result_type: result.kind, content: result });
  if (error) throw new Error("Could not save study result");
  return session.id as string;
}

export async function listHistory(userId: string): Promise<HistoryItem[]> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return [];
  const { data, error } = await supabase.from("study_sessions").select("id, action_type, created_at, study_results(content)").eq("user_id", userId).order("created_at", { ascending: false }).limit(20);
  if (error) throw new Error("Could not load history");
  return (data ?? []).map((item) => ({ id: item.id as string, action: item.action_type as string, createdAt: item.created_at as string, preview: item.action_type === "summary" ? String((item.study_results as Array<{ content?: { content?: string } }> | null)?.[0]?.content?.content ?? "Summary") : "Quiz" }));
}
