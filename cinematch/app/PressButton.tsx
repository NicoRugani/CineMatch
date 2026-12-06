"use client";

import { useState, type ComponentPropsWithoutRef } from "react";

export default function PressButton({ children, className = "", ...props }: ComponentPropsWithoutRef<"button">) {
    const [touchHeld, setTouchHeld] = useState(false);

    // Touch browsers can defer :active until the tap ends. Show contact
    // immediately and let a scroll or touch cancellation release the face.
    return (
        <button
            type="button"
            {...props}
            className={`press-button ${className}`}
            data-touch-held={touchHeld || undefined}
            onPointerDown={event => {
                if (event.pointerType === "touch" && event.isPrimary) setTouchHeld(true);
            }}
            onPointerUp={() => setTouchHeld(false)}
            onLostPointerCapture={() => setTouchHeld(false)}
            onPointerCancel={() => setTouchHeld(false)}
        >
            <span className="press-face">{children}</span>
        </button>
    );
}
