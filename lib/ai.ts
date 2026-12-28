export type SummaryResult = { kind: "summary"; content: string };
export type QuizQuestion = { question: string; options: string[]; correctAnswer: string; explanation: string };
export type QuizResult = { kind: "quiz"; questions: QuizQuestion[] };
export type GenerationResult = SummaryResult | QuizResult;

function promptFor(action: "summary" | "quiz", notes: string) {
  if (action === "summary") return `Create a concise, structured study summary from the notes below. Use only the notes as factual evidence. If something is unclear, say so. Return plain text with a title and 3-6 bullet points.\n\nNOTES:\n${notes}`;
  return `Create 5 multiple-choice study questions from the notes below. Use only the notes as factual evidence and do not invent facts. Return valid JSON only in this shape: {"questions":[{"question":"...","options":["...","...","...","..."],"correctAnswer":"...","explanation":"..."}]}.\n\nNOTES:\n${notes}`;
}

export async function generateStudyResult(action: "summary" | "quiz", notes: string): Promise<GenerationResult> {
  const key = process.env.AI_API_KEY;
  if (!key) throw new Error("AI provider is not configured");
  const base = process.env.AI_BASE_URL ?? "https://api.openai.com/v1/chat/completions";
  const response = await fetch(base, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model: process.env.AI_MODEL ?? "gpt-4o-mini", temperature: 0.2, messages: [{ role: "user", content: promptFor(action, notes) }] }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error("AI provider request failed");
  const data = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) throw new Error("AI provider returned an empty result");
  if (action === "summary") return { kind: "summary", content };
  let parsed: unknown;
  try { parsed = JSON.parse(content.replace(/^```json\s*/i, "").replace(/\s*```$/, "")); } catch { throw new Error("AI provider returned malformed quiz data"); }
  const questions = (parsed as { questions?: unknown }).questions;
  if (!Array.isArray(questions) || questions.length === 0 || questions.some((q) => {
    const item = q as Record<string, unknown>;
    return typeof item.question !== "string" || !Array.isArray(item.options) || item.options.length < 2 || typeof item.correctAnswer !== "string" || typeof item.explanation !== "string";
  })) throw new Error("AI provider returned an invalid quiz");
  return { kind: "quiz", questions: questions as QuizQuestion[] };
}
