import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";

export const metadata: Metadata = {
  title: "StudyFlow — Learn with clarity",
  description: "Turn your study notes into clear summaries and useful quizzes.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const content = <body className="min-h-full flex flex-col">{children}</body>;
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? <ClerkProvider>{content}</ClerkProvider> : content}
    </html>
  );
}
