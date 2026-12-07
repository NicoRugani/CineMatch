import {NextRequest, NextResponse} from "next/server";

const cookieName = "cinematch_session";

/** POST /api/session issues a browser token on first visit and reports whether the request carried one. */
export function POST(request: NextRequest) {
    const existingToken = request.cookies.get(cookieName)?.value;
    const response = NextResponse.json({cookieReceived: Boolean(existingToken)});


    // keep the same profile and renew for another year

    response.cookies.set(cookieName, existingToken || crypto.randomUUID(), {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 365, // one year
    });

    return response;
}

/** Forget this browser's profile so the next visit starts a fresh one. */
export function DELETE() {
  const response = NextResponse.json({ reset: true });

  response.cookies.set(cookieName, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  return response;
}