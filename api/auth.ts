import { randomBytes } from "node:crypto"

// Step 1 of the GitHub login used by Decap CMS (/admin/): send the editor to GitHub with a one-time
// `state`, remembered in a short-lived cookie that api/callback.ts checks on the way back.
// Needs GITHUB_CLIENT_ID in the Vercel project's environment variables.
export function GET(): Response {
  const clientId = process.env.GITHUB_CLIENT_ID
  if (!clientId) return new Response("GITHUB_CLIENT_ID is not set in the Vercel project", { status: 500 })

  const state = randomBytes(16).toString("hex")
  // no redirect_uri: GitHub uses the callback URL registered in the OAuth App
  const authorize = new URL("https://github.com/login/oauth/authorize")
  authorize.searchParams.set("client_id", clientId)
  // Decap only needs repository access; the extra "user" scope would allow editing the owner's GitHub profile
  authorize.searchParams.set("scope", "repo")
  authorize.searchParams.set("state", state)

  return new Response(null, {
    status: 302,
    headers: {
      Location: authorize.toString(),
      "Set-Cookie": `oauth_state=${state}; HttpOnly; Secure; SameSite=Lax; Path=/api; Max-Age=600`,
      "Cache-Control": "no-store",
    },
  })
}
