import { serviceOrder, translations } from "../../translations.js";

const MAX_BODY_BYTES = 12_000;
const MAX_MESSAGE_LENGTH = 1_200;
const MAX_HISTORY_MESSAGES = 8;
const MAX_HISTORY_LENGTH = 5_000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 10;
// This is a per-runtime best-effort guard; provider billing limits remain the durable cost control.
const requestWindows = new Map();

export const config = { path: "/api/assistant" };

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "application/json; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function normalizeApiKey(value) {
  if (typeof value !== "string") return "";
  let key = value.trim();
  key = key.replace(/^["']/, "").replace(/["']$/, "").trim();
  key = key.replace(/^Bearer\s+/i, "").trim();
  key = key.replace(/^["']/, "").replace(/["']$/, "").trim();
  return key;
}

function getOpenAIConnection() {
  const apiKey = normalizeApiKey(process.env.OPENAI_API_KEY);
  const baseUrl = typeof process.env.OPENAI_BASE_URL === "string"
    ? process.env.OPENAI_BASE_URL.trim().replace(/\/+$/, "")
    : "";
  if (!apiKey) return null;
  const endpoint = baseUrl
    ? `${baseUrl}${baseUrl.endsWith("/chat/completions") ? "" : "/chat/completions"}`
    : "https://api.openai.com/v1/chat/completions";
  return { apiKey, endpoint };
}

function buildKnowledge(locale) {
  const copy = translations[locale];
  const services = serviceOrder.map((id) => {
    const service = copy.services.items[id];
    return [
      `${service.title}: ${service.short}`,
      `Who it helps: ${service.who}`,
      `Problem addressed: ${service.problem}`,
      `Approach: ${service.process}`,
      `Possible deliverables: ${service.deliverables.join("; ")}`,
      `Scope note: ${service.boundaries}`,
    ].join("\n");
  });
  const method = copy.home.method
    .map(([, title, description]) => `${title}: ${description}`)
    .join("\n");
  const principles = copy.about.principles
    .map(([title, description]) => `${title}: ${description}`)
    .join("\n");

  return [
    `Business description: ${copy.home.intro}`,
    `About: ${copy.about.intro}`,
    `Approach: ${copy.about.philosophy}`,
    `Founder-led working style: ${copy.about.founder}`,
    `Method:\n${method}`,
    `Principles:\n${principles}`,
    `Services:\n${services.join("\n\n")}`,
    `Demonstrations: ${copy.studio.intro} Treat all demonstrations as illustrative, not as client work or client results.`,
    `Project transparency: ${copy.work.intro}`,
    `Contact: ${copy.contact.serviceLimit} Visitors can use the Contact page or the WhatsApp link displayed in the chat window.`,
  ].join("\n\n");
}

export function buildSystemPrompt(locale) {
  const language = locale === "fr" ? "French" : locale === "ar" ? "Arabic" : "English";
  return [
    `You are Belluser's website AI assistant. Answer in ${language}, or in the visitor's language when it is clear.`,
    "Be professional, warm, concise, and focused on the visitor's needs.",
    "Use only the business facts in the website knowledge below. Do not invent services, prices, timelines, clients, results, credentials, guarantees, or contact details.",
    "If the website does not support an answer, say that you cannot confirm it and invite the visitor to use the Contact page or WhatsApp link.",
    "Clearly describe demonstrations as illustrative examples, never as client work or proven results.",
    "Do not request sensitive personal, financial, or account information.",
    "If asked about your identity, say you are Belluser's AI assistant, not a human.",
    "Website knowledge follows:\n" + buildKnowledge(locale),
  ].join("\n\n");
}

function validateMessages(value) {
  if (!Array.isArray(value) || value.length === 0) return null;
  const messages = value.slice(-MAX_HISTORY_MESSAGES);
  let totalLength = 0;
  const validated = [];

  for (const message of messages) {
    if (
      !message ||
      !["user", "assistant"].includes(message.role) ||
      typeof message.content !== "string"
    ) {
      return null;
    }
    const content = message.content.trim();
    if (!content || content.length > MAX_MESSAGE_LENGTH) return null;
    totalLength += content.length;
    if (totalLength > MAX_HISTORY_LENGTH) return null;
    validated.push({ role: message.role, content });
  }

  return validated.at(-1)?.role === "user" ? validated : null;
}

function allowRequest(ip, now = Date.now()) {
  const key = typeof ip === "string" && ip ? ip : "unknown";
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const recent = (requestWindows.get(key) || []).filter((time) => time > cutoff);
  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    requestWindows.set(key, recent);
    return false;
  }
  recent.push(now);
  requestWindows.set(key, recent);

  if (requestWindows.size > 2_000) {
    for (const [address, timestamps] of requestWindows) {
      if (!timestamps.some((time) => time > cutoff)) requestWindows.delete(address);
    }
  }
  return true;
}

export default async function assistantHandler(request, context) {
  if (request.method !== "POST") {
    return jsonResponse({ error: "method_not_allowed" }, 405);
  }

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).origin !== new URL(request.url).origin) {
        return jsonResponse({ error: "origin_not_allowed" }, 403);
      }
    } catch {
      return jsonResponse({ error: "origin_not_allowed" }, 403);
    }
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return jsonResponse({ error: "request_too_large" }, 413);
  }

  const rawBody = await request.text();
  if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
    return jsonResponse({ error: "request_too_large" }, 413);
  }

  let body;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ error: "invalid_json" }, 400);
  }

  if (body?.type === "status") {
    return jsonResponse({ configured: Boolean(getOpenAIConnection()) });
  }
  if (body?.type !== "message") {
    return jsonResponse({ error: "invalid_request" }, 400);
  }

  const connection = getOpenAIConnection();
  if (!connection) return jsonResponse({ error: "not_configured" }, 503);

  const locale = Object.hasOwn(translations, body.locale) ? body.locale : "en";
  const messages = validateMessages(body.messages);
  if (!messages) return jsonResponse({ error: "invalid_messages" }, 400);
  if (!allowRequest(context?.ip)) {
    return jsonResponse({ error: "rate_limited" }, 429);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 20_000);
  let completionResponse;
  try {
    completionResponse = await fetch(connection.endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${connection.apiKey}`,
        "Content-Type": "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        messages: [
          { role: "system", content: buildSystemPrompt(locale) },
          ...messages,
        ],
        max_tokens: 300,
        temperature: 0.3,
      }),
    });
  } catch {
    console.error("Assistant provider request failed before a response.");
    return jsonResponse({ error: "provider_unavailable" }, 502);
  } finally {
    clearTimeout(timeoutId);
  }

  if (!completionResponse.ok) {
    if (completionResponse.status === 401 || completionResponse.status === 403) {
      console.error(`Assistant provider rejected the configured key or permissions (HTTP ${completionResponse.status}).`);
      return jsonResponse({ error: "provider_auth_failed" }, 502);
    }
    console.error(`Assistant provider returned HTTP ${completionResponse.status}.`);
    return jsonResponse({ error: "provider_unavailable" }, 502);
  }

  let completion;
  try {
    completion = await completionResponse.json();
  } catch {
    console.error("Assistant provider returned an unreadable response.");
    return jsonResponse({ error: "provider_unavailable" }, 502);
  }

  const answer = completion?.choices?.[0]?.message?.content;
  if (typeof answer !== "string" || !answer.trim()) {
    console.error("Assistant provider returned no answer.");
    return jsonResponse({ error: "provider_unavailable" }, 502);
  }
  return jsonResponse({ answer: answer.trim() });
}
