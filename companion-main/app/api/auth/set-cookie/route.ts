  import { NextResponse } from "next/server";
  import { cookies } from "next/headers";

  export async function POST(req: Request) {
    try {
      const { accessToken, refreshToken } = await req.json();

      if (!accessToken || !refreshToken) {
        return NextResponse.json(
          { error: "Missing tokens" },
          { status: 400 }
        );
      }

      const cookieStore = cookies();

      // Set httpOnly secure cookies (these will be automatically sent with future requests)
      cookieStore.set("sb-access-token", accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 365, // 1 year
        path: "/",
      });

      cookieStore.set("sb-refresh-token", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 365, // 1 year
        path: "/",
      });

      console.log("[Auth Set-Cookie] Tokens stored in httpOnly cookies");

      return NextResponse.json({ success: true });
    } catch (err: any) {
      console.error("[Auth Set-Cookie] Error:", err);
      return NextResponse.json(
        { error: err.message || "Failed to set cookies" },
        { status: 500 }
      );
    }
  }
