import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET() {
  const cookieStore = cookies();
  
  const accessToken = cookieStore.get("sb-access-token")?.value;
  const refreshToken = cookieStore.get("sb-refresh-token")?.value;

  console.log("[Test Auth] Access token:", accessToken ? "EXISTS" : "MISSING");
  console.log("[Test Auth] Refresh token:", refreshToken ? "EXISTS" : "MISSING");

  return NextResponse.json({
    hasAccessToken: !!accessToken,
    hasRefreshToken: !!refreshToken,
    status: accessToken && refreshToken ? "AUTHENTICATED" : "NOT_AUTHENTICATED",
  });
}
