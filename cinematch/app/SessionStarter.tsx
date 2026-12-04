"use client"; 

import {useEffect, useRef, useState} from "react";


/** Requests the session cookie when the app opens and shows a message if the request fails. */
export default function SessionStarter() {
    const started = useRef(false);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        if(started.current) return;
        started.current = true;

        async function startSession(){
            try {
                // The browser sends an existing cookie with this request.
                const response = await fetch("/api/session", { method: "POST" });
                if(!response.ok) setFailed(true);
            } catch{
                setFailed(true);
            }
        }
        void startSession();
    }, []);

    if(failed){
        return <p role="alert">Failed to start session. Please refresh the page.</p>
    }
    return null;
}