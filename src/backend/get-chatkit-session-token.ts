// ============================================
// BACKEND: get-chatkit-session-token.ts
// ============================================
export default async function getChatKitSessionToken(
  deviceId: string
): Promise<string> {
  const response = await fetch("https://api.openai.com/v1/chatkit/sessions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "OpenAI-Beta": "chatkit beta=v1",
      Authorization: `Bearer ${process.env.VITE_OPENAI_API_SECRET}`,
    },
    body: JSON.stringify({
      workflow: {
        id: "wf_68e5846222188190a66e15fe67186459063e8efcf9738a73", // Synq Tech Workflow ID
      },
      user: deviceId,
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to get session token: ${response.statusText}`);
  }

  const { client_secret } = await response.json();
  return client_secret;
}