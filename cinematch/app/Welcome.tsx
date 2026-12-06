"use client";

import PressButton from "./PressButton";
import GenreBrowser from "./GenreBrowser";

export const minimumLikes = 5;

type WelcomeProps = {
  likedCount: number;
  saving: boolean;
  hasFiveSaved: boolean;
  onFinish: () => void;
};

function PickProgress({ count, complete }: { count: number; complete: boolean }) {
  const fraction = Math.min(count / minimumLikes, 1);
  return (
    <span className="relative grid size-14 shrink-0 place-items-center"
      style={{ color: complete ? "var(--progress-complete)" : "var(--interaction-accent)" }} aria-hidden="true">
      <svg viewBox="0 0 48 48" className="absolute inset-0 size-full -rotate-90" fill="none" strokeWidth="3">
        <circle cx="24" cy="24" r="21" stroke="var(--progress-track)" />
        <circle cx="24" cy="24" r="21" pathLength="1" strokeDasharray="1"
          strokeDashoffset={1 - fraction} stroke="currentColor"
          className="motion-safe:transition-[stroke,stroke-dashoffset] motion-safe:duration-150" />
      </svg>
      <span className="text-sm font-semibold tabular-nums">{count}/{minimumLikes}</span>
    </span>
  );
}

export default function Welcome({ likedCount, saving, hasFiveSaved, onFinish }: WelcomeProps) {
  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-5 py-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold">Welcome to CineMatch</h1>
        <PickProgress count={likedCount} complete={hasFiveSaved} />
      </div>
      <p>Scroll down to choose at least five movies you like. We’ll use them to build your recommendations.</p>
      <p role="status" aria-atomic="true" className="sr-only">
        {likedCount} movies selected. {saving ? "Saving changes." : likedCount >= minimumLikes
          ? "You can continue to Discover." : `Choose ${minimumLikes - likedCount} more.`}
      </p>
      <GenreBrowser starter />
      <div className="flex items-center gap-4">
        <PickProgress count={likedCount} complete={hasFiveSaved} />
        <PressButton onClick={onFinish} disabled={likedCount < minimumLikes || saving}
          className="control-button">Continue to Discover</PressButton>
      </div>
    </main>
  );
}
