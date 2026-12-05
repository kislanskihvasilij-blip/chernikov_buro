// Step 2 of the GitHub login used by Decap CMS: GitHub sends the editor back here with a `code`.
// Checks `state` against the cookie set by api/auth.ts, swaps the code for a token and hands it
// to the CMS window that opened this popup (the `authorization:github:success:` message Decap expects).
// Needs GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in the Vercel project's environment variables.

type Outcome = { token: string } | { error: string }

const readCookie = (header: string | null, name: string): string | null =>
  header
    ?.split(";")
    .map((part) => part.trim().split("="))
    .find(([key]) => key === name)?.[1] ?? null

async function exchangeCode(code: string): Promise<Outcome> {
  const { GITHUB_CLIENT_ID: clientId, GITHUB_CLIENT_SECRET: clientSecret } = process.env
  if (!clientId || !clientSecret) return { error: "GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET are not set in the Vercel project" }
  const response = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code }),
  })
  const data = (await response.json()) as { access_token?: string; error_description?: string }
  return data.access_token ? { token: data.access_token } : { error: data.error_description ?? "GitHub did not return a token" }
}

/** The popup page: talks to the CMS window that opened it, then closes itself. */
function popupPage(outcome: Outcome): Response {
  const [status, payload] = "token" in outcome ? ["success", { token: outcome.token, provider: "github" }] : ["error", { message: outcome.error }]
  // "<" would let the data close the script tag
  const message = JSON.stringify(`authorization:github:${status}:${JSON.stringify(payload)}`).replace(/</g, "\u003c")
  const html = `<!doctype html><meta charset="utf-8"><title>Вход</title><p>Можно закрыть это окно.</p><script>
(function () {
  var message = ${message};
  window.addEventListener("message", function (e) {
    if (e.origin !== window.location.origin) return;
    window.opener.postMessage(message, e.origin);
  });
  window.opener.postMessage("authorizing:github", window.location.origin);
})();
</script>`
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Set-Cookie": "oauth_state=; HttpOnly; Secure; SameSite=Lax; Path=/api; Max-Age=0",
    },
  })
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url)
  const code = url.searchParams.get("code")
  const state = url.searchParams.get("state")
  const expected = readCookie(request.headers.get("cookie"), "oauth_state")

  if (!code || !state || !expected || state !== expected) {
    return popupPage({ error: "Вход не удался: проверка state не пройдена. Закройте окно и попробуйте ещё раз." })
  }
  try {
    return popupPage(await exchangeCode(code))
  } catch {
    return popupPage({ error: "Не удалось связаться с GitHub. Попробуйте ещё раз." })
  }
}
