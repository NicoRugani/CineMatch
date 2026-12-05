"use client";

import GenreBrowser from "./GenreBrowser";

export const minimumLikes = 5;
export type WelcomeStep = "intro" | "picking" | "complete";

type WelcomeProps = {
  step: Exclude<WelcomeStep, "complete">;
  likedCount: number;
  saving: boolean;
  onStart: () => void;
  onFinish: () => void;
};

const buttonStyle = "rounded-full border px-4 py-2 disabled:opacity-40";

export default function Welcome({ step, likedCount, saving, onStart, onFinish }: WelcomeProps) {
  if (step === "intro") {
    return (
      <main className="mx-auto w-full max-w-6xl space-y-4 px-5 py-8">
        <h1 className="text-3xl font-semibold">Welcome to CineMatch</h1>
        <p>Pick at least five movies you like. We’ll use them to find your first recommendations.</p>
        <button type="button" onClick={onStart} className={buttonStyle}>Choose my movies</button>
      </main>
    );
  }

  const remaining = Math.max(0, minimumLikes - likedCount);
  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-5 py-8">
      <h1 className="text-3xl font-semibold">Pick your favorites</h1>
      <p>Select at least five movies. They can all be from the same genre. Select a movie again to remove it.</p>
      <div className="flex flex-wrap items-center gap-4">
        <span role="status" aria-atomic="true">
          {likedCount} selected{remaining > 0 && ` · Pick ${remaining} more`}{saving && " · Saving…"}
        </span>
        <button type="button" onClick={onFinish} disabled={remaining > 0 || saving}
          className={buttonStyle}>Continue to Discover</button>
      </div>
      <GenreBrowser starter />
    </main>
  );
}
