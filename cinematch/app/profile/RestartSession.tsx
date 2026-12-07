"use client";

import { useRef, useState } from "react";
import PressButton from "../PressButton";

export default function RestartSession() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [restarting, setRestarting] = useState(false);
  const [error, setError] = useState("");

  async function restart() {
    if (restarting) return;
    setRestarting(true);
    setError("");
    try {
      const response = await fetch("/api/session", { method: "DELETE" });
      if (!response.ok) throw new Error("Session reset failed");
      window.location.reload();
    } catch {
      setError("Couldn’t restart your session. Please try again.");
      setRestarting(false);
    }
  }

  return (
    <section aria-labelledby="restart-session-heading" className="space-y-3 border-t pt-6">
      <h2 id="restart-session-heading" className="text-2xl font-semibold">Restart Session</h2>
      <p>Start over with a new profile on this browser.</p>
      <PressButton className="restart-danger" onClick={() => {
        setError("");
        dialogRef.current?.showModal();
      }}>Restart session</PressButton>
      <dialog ref={dialogRef} className="restart-dialog"
        aria-labelledby="confirm-restart-title" aria-describedby="confirm-restart-description"
        onCancel={event => { if (restarting) event.preventDefault(); }}>
        <h2 id="confirm-restart-title" className="text-2xl font-semibold">Restart your session?</h2>
        <p id="confirm-restart-description" className="my-4">
          You’ll lose access to this profile’s Likes, Watched movies, and Watchlist on this browser.
          You’ll choose five movies again to build new recommendations.
        </p>
        {error && <p role="alert" className="mb-4">{error}</p>}
        <div className="flex flex-wrap gap-3">
          <PressButton className="control-button" disabled={restarting}
            onClick={() => dialogRef.current?.close()}>Keep my profile</PressButton>
          <PressButton className="restart-danger" disabled={restarting} onClick={restart}>
            {restarting ? "Restarting…" : "Restart session"}
          </PressButton>
        </div>
      </dialog>
    </section>
  );
}
