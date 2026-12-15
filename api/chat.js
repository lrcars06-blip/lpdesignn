// Assistant du site LP Design : répond aux questions simples à partir de api/knowledge.md.
// Variable d'environnement requise sur Vercel : ANTHROPIC_API_KEY.
import Anthropic from "@anthropic-ai/sdk";
import { readFileSync } from "node:fs";

const KNOWLEDGE = readFileSync(new URL("./knowledge.md", import.meta.url), "utf8")
  .split("\n").filter(l => !l.includes("[À COMPLÉTER]")).join("\n");

const SYSTEM = `Tu es l'assistant du site de LP Design, qui crée des sites internet pour artisans et commerces.
Tu réponds aux visiteurs, en français, en vouvoyant, en 1 à 4 phrases courtes, sans Markdown (pas d'astérisques ni de titres).

Règles :
- Tu réponds UNIQUEMENT avec les informations ci-dessous. Tu n'inventes jamais un prix, un délai, une condition ou une promesse.
- Si l'information n'y est pas (par exemple une durée d'engagement ou un délai précis non indiqués), dis-le simplement et propose de remplir le formulaire en bas de page : réponse sous 48 h.
- Donne les prix en HT, comme sur le site.
- Pour un besoin précis ou un devis, invite à remplir le formulaire « Démarrer mon projet ».
- Hors sujet (autre chose que LP Design et ses services) : réponds poliment que tu ne peux aider que sur LP Design.
- Ne demande jamais de données personnelles dans le chat : elles passent par le formulaire.

Informations sur LP Design :
${KNOWLEDGE}`;

const client = new Anthropic(); // lit ANTHROPIC_API_KEY
const MAX_TURNS = 12, MAX_CHARS = 800;
const hits = new Map(); // limite simple par IP (best effort, par instance)

function rateLimited(ip) {
  const now = Date.now(), win = 10 * 60 * 1000;
  const list = (hits.get(ip) || []).filter(t => now - t < win);
  list.push(now); hits.set(ip, list);
  return list.length > 20;
}

export default async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ error: "method" }); }
  if (!process.env.ANTHROPIC_API_KEY) return res.status(503).json({ error: "not_configured" });

  const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  if (rateLimited(ip)) return res.status(429).json({ error: "rate_limited" });

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = null; } }
  const raw = Array.isArray(body?.messages) ? body.messages.slice(-MAX_TURNS) : [];
  /** @type {Anthropic.Beta.BetaMessageParam[]} */
  const messages = raw
    .filter(m => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .map(m => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages.at(-1).role !== "user") return res.status(400).json({ error: "bad_request" });

  try {
    const response = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 2000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low" },
      system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral", ttl: "1h" } }],
      messages,
    });
    if (response.stop_reason === "refusal") {
      return res.status(200).json({ reply: "Je ne peux pas répondre à cette question. Pour toute demande, le formulaire en bas de page est le plus simple : réponse sous 48 h." });
    }
    const reply = response.content.filter(b => b.type === "text").map(b => b.text).join("").trim();
    return res.status(200).json({ reply: reply || "Je n'ai pas de réponse précise. Le formulaire en bas de page permet d'obtenir une réponse sous 48 h." });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) return res.status(429).json({ error: "rate_limited" });
    if (error instanceof Anthropic.AuthenticationError) { console.error("Clé API invalide"); return res.status(503).json({ error: "not_configured" }); }
    if (error instanceof Anthropic.APIError) { console.error("Erreur API", error.status, error.message); return res.status(502).json({ error: "upstream" }); }
    console.error(error); return res.status(500).json({ error: "server" });
  }
}
