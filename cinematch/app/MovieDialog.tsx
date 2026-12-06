"use client";

import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { MovieActions, MoviePoster, type Movie } from "./MovieCardContent";
import PressButton from "./PressButton";

type OpenDetails = (movie: Movie, trigger: HTMLButtonElement) => void;
type Selection = {
  movie: Movie;
  trigger: HTMLButtonElement;
  card: HTMLElement;
  section: HTMLElement | null;
};

const DialogContext = createContext<OpenDetails | null>(null);

export function useMovieDialog() {
  const open = useContext(DialogContext);
  if (!open) throw new Error("MovieCard requires MovieDialogProvider");
  return open;
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Capture the shelf card before React opens the modal; the browser moves its
// surface, poster and title to their matching elements in the expanded view.
async function moveCard(card: HTMLElement, direction: "open" | "close", update: () => void) {
  if (reducedMotion()) {
    flushSync(update);
    return;
  }

  // Lift the actual article first. Hold that pose for the outgoing snapshot
  // so its poster never jumps back to the shelf between the two motions.
  const liftPose = { transform: "translateY(-12px) scale(1.045)" };
  const restingPose = { transform: "none" };
  let lift: Animation | undefined;
  if (direction === "open") {
    lift = card.animate([restingPose, liftPose], { duration: 110, easing: "ease-out", fill: "forwards" });
    await lift.finished.catch(() => {});
  }
  function swap() {
    lift?.cancel();
    flushSync(update);
  }
  if (typeof document.startViewTransition !== "function") {
    swap();
    if (direction === "close") {
      await card.animate([liftPose, restingPose], { duration: 110, easing: "ease-out" }).finished.catch(() => {});
    }
    return;
  }

  const root = document.documentElement;
  root.dataset.movieMotion = direction;
  const transition = document.startViewTransition(swap);
  try {
    await transition.finished;
  } finally {
    if (root.dataset.movieMotion === direction) delete root.dataset.movieMotion;
  }
}

export function MovieDialogProvider({ children }: { children: ReactNode }) {
  const [selection, setSelection] = useState<Selection | null>(null);
  const activeCard = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => () => {
    activeCard.current?.removeAttribute("data-detail-origin");
    activeCard.current = null;
  }, []);

  function open(movie: Movie, trigger: HTMLButtonElement) {
    if (activeCard.current) return;
    const section = trigger.closest("section");
    const card = trigger.closest("article") ?? trigger;
    if (section && !section.hasAttribute("tabindex")) section.tabIndex = -1;
    activeCard.current = card;
    card.dataset.detailOrigin = "moving";
    void moveCard(card, "open", () => {
      if (activeCard.current !== card) return;
      card.dataset.detailOrigin = "away";
      setSelection({ movie, trigger, card, section });
    });
  }

  function close({ card, trigger, section }: Selection) {
    function restore() {
      card.removeAttribute("data-detail-origin");
      setSelection(null);
    }

    async function returnToShelf() {
      // During the reverse capture the shelf must have its original pixels.
      await moveCard(card, "close", () => {
        card.dataset.detailOrigin = "moving";
        setSelection(null);
      });
      card.removeAttribute("data-detail-origin");
      activeCard.current = null;
      if (trigger.isConnected) trigger.focus({ preventScroll: true });
      else section?.focus({ preventScroll: true });
    }

    if (trigger.isConnected) {
      void returnToShelf();
    } else {
      flushSync(restore);
      activeCard.current = null;
      section?.focus({ preventScroll: true });
    }
  }

  return (
    <DialogContext.Provider value={open}>
      {children}
      {selection && <MovieDialog selection={selection} onClosed={() => close(selection)} />}
    </DialogContext.Provider>
  );
}

function MovieDialog({ selection, onClosed }: { selection: Selection; onClosed: () => void }) {
  const { movie, trigger } = selection;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closing = useRef(false);

  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function dismiss() {
    const dialog = dialogRef.current;
    if (!dialog || closing.current) return;
    closing.current = true;
    if (!trigger.isConnected && !reducedMotion()) {
      const fade = dialog.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: "forwards" });
      fade.onfinish = () => { dialog.close(); onClosed(); };
      return;
    }
    onClosed();
  }

  return (
    <dialog ref={dialogRef} data-movie-details aria-labelledby="movie-details-title"
      className="m-auto max-h-[85dvh] w-[min(92vw,40rem)] origin-top-left overflow-hidden rounded-xl border-0 bg-[var(--movie-panel)] p-0 text-white backdrop:bg-transparent"
      onCancel={event => { event.preventDefault(); dismiss(); }}
      onClick={event => { if (event.target === event.currentTarget) dismiss(); }}>
      <div className="flex max-h-[85dvh] flex-col">
        <div className="min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 data-movie-title id="movie-details-title" className="text-3xl leading-tight font-semibold wrap-anywhere sm:text-5xl">{movie.title}</h2>
              <p>{movie.release_date?.slice(0, 4)}</p>
            </div>
            <PressButton onClick={dismiss} className="control-button shrink-0">Close</PressButton>
          </div>
          <div className="flow-root">
            <div className="float-left mr-4 mb-2 w-2/5 max-w-44"><MoviePoster movie={movie} /></div>
            <p className="leading-relaxed wrap-anywhere">{movie.overview || "Synopsis unavailable."}</p>
          </div>
        </div>
        <div className="shrink-0 px-4 pb-4 pt-1 sm:px-6 sm:pb-6"><MovieActions movie={movie} inDialog /></div>
      </div>
    </dialog>
  );
}
