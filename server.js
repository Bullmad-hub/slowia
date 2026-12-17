import http from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 3000);
const apiKey = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

const server = http.createServer(async (req, res) => {
  const pathname = new URL(req.url, "http://localhost").pathname;
  if (req.method === "GET" && (pathname === "/" || pathname === "/flux.html")) {
    try {
      const html = await readFile(path.join(root, "flux.html"));
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
      res.end(html);
    } catch {
      res.writeHead(404);
      res.end("flux.html introuvable");
    }
    return;
  }
  if (req.method !== "POST" || req.url !== "/api/chat") {
    res.writeHead(404); res.end("Not found"); return;
  }
  if (!apiKey) {
    console.error("[Gemini] GEMINI_API_KEY absente dans les variables Render");
    res.writeHead(503, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: "Clé GEMINI_API_KEY absente. Configurez-la dans les variables d'environnement." }));
    return;
  }
  let raw = "";
  try {
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 100000) {
        res.writeHead(413, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ error: "Conversation trop volumineuse." })); return;
      }
    }
  } catch { res.writeHead(400); res.end("Requête interrompue"); return; }

  let messages;
  try { messages = JSON.parse(raw).messages; }
  catch {
    res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: "Corps JSON invalide." })); return;
  }
  if (!Array.isArray(messages) || !messages.length) {
    res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: "Historique de conversation absent." })); return;
  }
  const contents = messages
    .filter(m => m && ["user", "assistant"].includes(m.role) && typeof m.content === "string" && m.content.trim())
    .slice(-30)
    .map(m => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content.slice(0, 12000) }] }));
  if (!contents.length || contents[contents.length - 1].role !== "user") {
    res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: "La dernière entrée doit être une question." })); return;
  }

  const controller = new AbortController();
  res.on("close", () => { if (!res.writableEnded) controller.abort(); });
  let upstream;
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`;
    upstream = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents }), signal: controller.signal });
  } catch {
    if (controller.signal.aborted) return;
    res.writeHead(502, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: "Impossible de joindre Gemini." })); return;
  }
  if (!upstream.ok) {
    const detail = await upstream.text().catch(() => "");
    console.error(`[Gemini] Réponse HTTP ${upstream.status}: ${detail.slice(0, 1500)}`);
    res.writeHead(upstream.status, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: detail.slice(0, 1000) || "Erreur Gemini." })); return;
  }
  console.log("[Gemini] Connexion établie; flux de réponse démarré");
  res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-cache, no-transform", "X-Accel-Buffering": "no" });
  const reader = upstream.body.getReader(), decoder = new TextDecoder();
  let buffer = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split(/\r?\n\r?\n/); buffer = events.pop() || "";
      for (const event of events) for (const line of event.split(/\r?\n/)) {
        if (!line.startsWith("data:")) continue;
        try {
          const data = JSON.parse(line.slice(5).trim());
          const parts = data.candidates?.[0]?.content?.parts || [];
          const text = parts.map(p => p.text || "").join("");
          if (text && !res.destroyed) res.write(text);
        } catch {}
      }
    }
  } catch {
    if (!controller.signal.aborted && !res.destroyed) res.end();
  } finally {
    if (!res.destroyed && !res.writableEnded) res.end();
    reader.releaseLock();
  }
});
server.listen(port, () => console.log(`SLOW IA prêt sur le port ${port}`));
