import Link from "next/link";
import { Suspense } from "react";
import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";

export default function Home() {
  const clerkConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
  return (
    <main className="shell">
      <nav className="nav" aria-label="Main navigation">
        <Link className="brand" href="/"><span className="brand-mark">S</span> StudyFlow</Link>
        <div className="nav-actions">
          <Suspense fallback={<span className="subtle">Loading account…</span>}>{clerkConfigured ? <><Show when="signed-out"><SignInButton mode="modal"><button className="button button-ghost">Sign in</button></SignInButton></Show><Show when="signed-in"><UserButton /></Show></> : <span className="subtle">Auth setup pending</span>}</Suspense>
          <Link className="button button-primary" href="/study">Open workspace</Link>
        </div>
      </nav>
      <section className="hero">
        <div>
          <div className="eyebrow">A calmer way to study</div>
          <h1>Make your notes work harder.</h1>
          <p>Turn a dense page of notes into a clear summary or a focused quiz in seconds. Keep your learning in one simple workspace.</p>
          <div className="hero-actions">
            <Suspense fallback={<Link className="button button-primary" href="/study">Open workspace</Link>}>{clerkConfigured ? <><Show when="signed-out"><SignUpButton mode="modal"><button className="button button-primary">Start studying free</button></SignUpButton></Show><Show when="signed-in"><Link className="button button-primary" href="/study">Start studying</Link></Show></> : <Link className="button button-primary" href="/study">Preview workspace</Link>}</Suspense>
            <Link className="button button-soft" href="#how-it-works">See how it works</Link>
          </div>
          <div className="hero-note">Free plan includes 10 AI requests each month.</div>
        </div>
        <div className="preview" aria-label="StudyFlow preview">
          <div className="preview-top"><span>Study workspace</span><span>Today</span></div>
          <div className="preview-card"><div className="eyebrow">Summary ready</div><h3>Photosynthesis, in focus</h3><p>Plants convert light energy into chemical energy through a process that uses water and carbon dioxide to produce glucose and oxygen.</p><div className="preview-lines"><div className="preview-line"/><div className="preview-line"/><div className="preview-line"/></div></div>
        </div>
      </section>
      <section id="how-it-works" className="feature-grid">
        <div className="feature"><div className="eyebrow">01</div><h3>Paste your notes</h3><p>Bring the material you already have. No uploads or complicated setup.</p></div>
        <div className="feature"><div className="eyebrow">02</div><h3>Choose your mode</h3><p>Get a concise summary for review or a quiz to test what you remember.</p></div>
        <div className="feature"><div className="eyebrow">03</div><h3>Build your history</h3><p>Return to your saved study sessions whenever you need a refresher.</p></div>
      </section>
    </main>
  );
}
