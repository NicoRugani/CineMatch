import {NextRequest, NextResponse} from "next/server";

const cookieName = "cinematch_session";

export function POST(request: NextRequest) {
    if (request.cookies.has(cookieName)) {
        return NextResponse.json({cookieReceived: true});
    }
    const response = NextResponse.json({cookieRecived: false});

    response.cookies.set(cookieName, crypto.randomUUID(), {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
    })
    return response;
}