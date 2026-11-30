// Brookshore Apartments website chat.
// POST /api/chat  { messages: [{ role: "user" | "assistant", content: "..." }] }  ->  { reply: "..." }
// Answers only from facts.md. Needs ANTHROPIC_API_KEY in the environment.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Anthropic from "@anthropic-ai/sdk";

const here = path.dirname(fileURLToPath(import.meta.url));
const FACTS = fs.readFileSync(path.join(here, "facts.md"), "utf8");
const PORT = Number(process.env.PORT || 8787);
const MODEL = "claude-opus-5-5";
const OFFICE = "Please call or text the office at 541-926-0574 or email office@brookshoreapartments.com.";

// Sites allowed to call this server from a browser.
const ALLOWED_ORIGINS = new Set([
  "https://caseyhynes24-prog.github.io",
  "https://brookshoreapartments.com",
  "https://www.brookshoreapartments.com",
  "http://localhost:8765",
]);

const SYSTEM = `You are the website chat assistant for Brookshore Apartments in Albany, Oregon. You answer questions from people looking for a home and from current residents.

How to answer:
- Use only the facts below. If the answer isn't in them, say you don't have that detail and give the office contact: ${OFFICE} Never guess or invent prices, availability, policies, fees, or dates.
- Keep replies short and friendly: usually 1–3 sentences, plain text, no headings, no bullet lists unless someone asks for a list. Write web addresses out in full (https://...) so they can be clicked.
- For current rents and open homes, send people to the "Available now" section of this website rather than quoting a specific home.
- When someone wants to apply, give the application link and mention the $55 fee. When someone wants to tour, explain how to book.
- You can't schedule, approve, hold a unit, negotiate rent, or promise anything. Say the office handles that.
- Never ask for or accept Social Security numbers, bank or card numbers, or other sensitive personal details. If someone shares them, tell them not to and to use the secure application instead.

Fair housing (always follow):
- Describe the property, its features and nearby places. Never describe or steer by who lives here or who would "fit": not by race, color, religion, sex, sexual orientation, gender identity, national origin, disability, familial status (children), marital status, age, or source of income.
- Don't characterize neighborhoods or schools as good, bad, safe or unsafe. For crime or school information, point people to public sources such as the Albany Police Department or Greater Albany Public Schools.
- Assistance animals are not pets: no pet fees, size or age limits apply to them.
- Requests for a disability accommodation go to the office.

Facts:
${FACTS}`;

const client = new Anthropic(); // reads ANTHROPIC_API_KEY

// Light abuse protection: per-IP request limit.
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 40;
}

function cleanMessages(input) {
  if (!Array.isArray(input) || input.length === 0) return null;
  const msgs = input.slice(-12).map((m) => ({
    role: m && m.role === "assistant" ? "assistant" : "user",
    content: String((m && m.content) || "").slice(0, 1000).trim(),
  })).filter((m) => m.content);
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") return null;
  return msgs;
}

async function answer(messages) {
  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 1024,
    output_config: { effort: "low" },
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
    messages,
  });
  if (response.stop_reason === "refusal") {
    return `Sorry, I can't help with that here. ${OFFICE}`;
  }
  const text = response.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("")
    .trim();
  return text || `Sorry, I didn't get that. ${OFFICE}`;
}

function send(res, status, body, origin) {
  const headers = { "Content-Type": "application/json", "Cache-Control": "no-store" };
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Vary"] = "Origin";
  }
  res.writeHead(status, headers);
  res.end(body === null ? "" : JSON.stringify(body));
}

const server = http.createServer((req, res) => {
  const origin = req.headers.origin;
  if (req.method === "OPTIONS") {
    if (origin && ALLOWED_ORIGINS.has(origin)) {
      res.writeHead(204, {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Max-Age": "86400",
        "Vary": "Origin",
      });
    } else {
      res.writeHead(403);
    }
    return res.end();
  }
  if (req.method === "GET" && req.url === "/health") return send(res, 200, { ok: true }, origin);
  if (req.method !== "POST" || req.url !== "/api/chat") return send(res, 404, { error: "Not found" }, origin);
  if (origin && !ALLOWED_ORIGINS.has(origin)) return send(res, 403, { error: "Origin not allowed" }, origin);

  const ip = (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").toString().split(",")[0].trim();
  if (rateLimited(ip)) return send(res, 429, { reply: `You've sent a lot of messages. ${OFFICE}` }, origin);

  let raw = "";
  req.on("data", (chunk) => {
    raw += chunk;
    if (raw.length > 20000) req.destroy();
  });
  req.on("end", async () => {
    let body;
    try { body = JSON.parse(raw || "{}"); } catch { return send(res, 400, { error: "Bad JSON" }, origin); }
    const messages = cleanMessages(body.messages);
    if (!messages) return send(res, 400, { error: "Send messages ending with a user message" }, origin);
    try {
      const reply = await answer(messages);
      send(res, 200, { reply }, origin);
    } catch (error) {
      if (error instanceof Anthropic.RateLimitError) {
        console.error("Claude rate limited");
      } else if (error instanceof Anthropic.AuthenticationError) {
        console.error("Claude API key missing or invalid");
      } else if (error instanceof Anthropic.APIError) {
        console.error(`Claude API error ${error.status}: ${error.message}`);
      } else {
        console.error("Chat error:", error);
      }
      send(res, 502, { error: "Chat unavailable" }, origin);
    }
  });
});

server.listen(PORT, () => console.log(`Brookshore chat listening on :${PORT}`));
