import { NextRequest } from "next/server";
export const runtime = "edge";
type ChatMessage = { role: "user" | "model"; content: string };
const encoder = new TextEncoder();
export async function POST(req: NextRequest) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return Response.json({ error: "AI is not configured yet. Add GEMINI_API_KEY in Vercel Environment Variables." }, { status: 503 });
  let body: { messages?: ChatMessage[] };
  try { body = await req.json(); } catch { return Response.json({ error: "Invalid request." }, { status: 400 }); }
  const messages = body.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 30) return Response.json({ error: "Send between 1 and 30 messages." }, { status: 400 });
  if (messages.some(m => !m || !["user", "model"].includes(m.role) || typeof m.content !== "string" || m.content.length > 12000)) return Response.json({ error: "Message format or length is invalid." }, { status: 400 });
  const last = messages[messages.length - 1];
  if (last.role !== "user") return Response.json({ error: "The last message must be from the user." }, { status: 400 });
  const upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:streamGenerateContent?alt=sse", {
    method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({ contents: messages.map(m => ({ role: m.role, parts: [{ text: m.content }] })), generationConfig: { temperature: 0.7, maxOutputTokens: 2048 } })
  });
  if (!upstream.ok || !upstream.body) return Response.json({ error: "AI provider request failed. Check your API key and model access." }, { status: 502 });
  const stream = new ReadableStream<Uint8Array>({ async start(controller) {
    const reader = upstream.body!.getReader(); const decoder = new TextDecoder(); let buffer = "";
    try { while (true) { const { value, done } = await reader.read(); if (done) break; buffer += decoder.decode(value, { stream: true }); const lines = buffer.split("\n"); buffer = lines.pop() ?? ""; for (const line of lines) { if (!line.startsWith("data:")) continue; const raw = line.slice(5).trim(); if (!raw || raw === "[DONE]") continue; try { const json = JSON.parse(raw); const text = json.candidates?.[0]?.content?.parts?.map((p: {text?:string}) => p.text ?? "").join("") ?? ""; if (text) controller.enqueue(encoder.encode(text)); } catch {} } } } catch { /* client disconnected */ } finally { controller.close(); }
  }});
  return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-cache, no-transform", "X-Content-Type-Options": "nosniff" } });
}
