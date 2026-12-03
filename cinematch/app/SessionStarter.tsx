"use client"; 

import {useEffect, useRef, useState} from "react";


// This component is used to start a session with the server when the app is first loaded. it will display an error message if the session could not be started.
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