// Helper to set auth cookies manually after login
export async function setAuthCookie(accessToken: string, refreshToken: string) {
  try {
    // Call server action to set the httpOnly cookies
    const response = await fetch("/api/auth/set-cookie", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        accessToken,
        refreshToken,
      }),
    });

    if (!response.ok) {
      console.error("[Auth] Failed to set cookies:", await response.text());
      return false;
    }

    console.log("[Auth] Cookies set successfully");
    return true;
  } catch (err) {
    console.error("[Auth] Error setting cookies:", err);
    return false;
  }
}
