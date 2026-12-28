"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type HistoryItem = { id: string; action: string; createdAt: string; preview: string };
type Result = { kind: "summary"; content: string } | { kind: "quiz"; questions: Array<{ question: string; options: string[]; correctAnswer: string; explanation: string }> };

export default function StudyWorkspace({ configured }: { configured: boolean }) {
  const [notes, setNotes] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (configured) fetch("/api/history").then((r) => r.ok ? r.json() : { history: [] }).then((data) => setHistory(data.history)); }, [configured]);

  async function generate(action: "summary" | "quiz") {
    setStatus(""); setResult(null);
    if (!notes.trim()) { setStatus("Add some notes first."); return; }
    setLoading(true);
    try {
      const response = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ notes, action }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Something went wrong.");
      setResult(data.result); setStatus("Saved to your history.");
      const historyResponse = await fetch("/api/history");
      if (historyResponse.ok) setHistory((await historyResponse.json()).history);
    } catch (error) { setStatus(error instanceof Error ? error.message : "Something went wrong."); }
    finally { setLoading(false); }
  }

  return <main className="shell workspace">
    <nav className="nav"><Link className="brand" href="/"><span className="brand-mark">S</span> StudyFlow</Link><Link className="button button-soft" href="/">Back home</Link></nav>
    <div className="workspace-header"><div><div className="eyebrow">Your study desk</div><h1>What are you learning?</h1><p className="subtle">Paste your notes, then choose how you want to review them.</p></div><div className="usage"><span className="subtle">Free plan · monthly allowance</span><strong>10 requests</strong></div></div>
    <div className="workspace-grid">
      <section className="panel"><h2>Study notes</h2><p className="subtle">The clearer your notes, the more useful your result will be.</p><div className="panel-label"><label htmlFor="notes">Notes</label><span>{notes.length}/20,000</span></div><textarea id="notes" className="notes-input" maxLength={20000} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Paste a lecture, chapter notes, or a topic you want to practice…" /><div className="action-row"><button className="button button-primary" disabled={loading} onClick={() => generate("summary")}>{loading ? "Working…" : "Summarize"}</button><button className="button button-soft" disabled={loading} onClick={() => generate("quiz")}>{loading ? "Working…" : "Generate quiz"}</button></div>{status && <div className="status" role="status">{status}</div>}{result && <ResultView result={result} />}</section>
      <aside className="panel"><h2>Recent history</h2><p className="subtle">Your latest saved study sessions.</p>{history.length === 0 ? <div className="empty">No saved sessions yet. Your first result will appear here.</div> : <div className="history-list">{history.map((item) => <div className="history-item" key={item.id}><strong>{item.action === "summary" ? "Summary" : "Quiz"}</strong><span>{new Date(item.createdAt).toLocaleDateString()}</span><span>{item.preview.slice(0, 90)}</span></div>)}</div>}</aside>
    </div>
  </main>;
}

function ResultView({ result }: { result: Result }) {
  if (result.kind === "summary") return <div className="result"><strong>Summary</strong><br />{result.content}</div>;
  return <div className="result"><strong>Quiz</strong>{result.questions.map((question, index) => <div key={`${question.question}-${index}`} style={{ marginTop: 18 }}><strong>{index + 1}. {question.question}</strong><div style={{ marginTop: 8 }}>{question.options.map((option) => <div key={option}>○ {option}</div>)}</div><small style={{ display: "block", marginTop: 8 }}>Answer: {question.correctAnswer} — {question.explanation}</small></div>)}</div>;
}
