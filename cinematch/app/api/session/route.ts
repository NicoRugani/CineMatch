import {NextRequest, NextResponse} from "next/server";

const cookieName = "cinematch_session";

/** POST /api/session issues a browser token on first visit and reports whether the request carried one. */
export function POST(request: NextRequest) {
    if (request.cookies.has(cookieName)) {
        return NextResponse.json({cookieReceived: true});
    }
    const response = NextResponse.json({cookieReceived: false});

    // On the first visit, give the browser a random token to send on later requests.
    response.cookies.set(cookieName, crypto.randomUUID(), {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
    })
    return response;
}