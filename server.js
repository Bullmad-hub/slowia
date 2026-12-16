import http from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 3000);
const apiKey = process.env.OPENAI_API_KEY;
const model = process.env.OPENAI_MODEL || "gpt-4.1-mini";
const server = http.createServer(async (req, res) => {
  if (req.method === "GET" && (req.url === "/" || req.url === "/flux.html")) {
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
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  if (!apiKey) {
    res.writeHead(503, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: "Clé OPENAI_API_KEY absente. Configurez-la dans l'environnement du serveur." }));
    return;
  }

  let raw = "";
  try {
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 20000) {
        res.writeHead(413, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ error: "Requête trop volumineuse." }));
        return;
      }
    }
  } catch {
    res.writeHead(400);
    res.end("Requête interrompue");
    return;
  }

  let prompt = "";
  try {
    prompt = JSON.parse(raw).prompt?.trim() || "";
  } catch {
    res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: "Corps JSON invalide." }));
    return;
  }

  if (!prompt || prompt.length > 12000) {
    res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: "Question absente ou trop longue (12 000 caractères maximum)." }));
    return;
  }

  const upstreamController = new AbortController();
  res.on("close", () => {
    if (!res.writableEnded) upstreamController.abort();
  });

  let upstream;
  try {
    upstream = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        stream: true,
        messages: [{ role: "user", content: prompt }]
      }),
      signal: upstreamController.signal
    });
  } catch (error) {
    if (upstreamController.signal.aborted) return;
    res.writeHead(502, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: "Impossible de joindre le fournisseur IA." }));
    return;
  }

  if (!upstream.ok) {
    const detail = await upstream.text().catch(() => "");
    if (!res.headersSent) {
      res.writeHead(upstream.status, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ error: detail.slice(0, 800) || "Erreur du fournisseur IA." }));
    }
    return;
  }

  res.writeHead(200, {
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    "X-Accel-Buffering": "no"
  });

  const reader = upstream.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split(/\r?\n\r?\n/);
      buffer = events.pop() || "";
      for (const event of events) {
        for (const line of event.split(/\r?\n/)) {
          if (!line.startsWith("data:")) continue;
          const data = line.slice(5).trim();
          if (data === "[DONE]") continue;
          try {
            const content = JSON.parse(data).choices?.[0]?.delta?.content;
            if (typeof content === "string" && content && !res.destroyed) res.write(content);
          } catch {
            // Ignore non-JSON SSE lines and keep processing the stream.
          }
        }
      }
    }
  } catch {
    if (!upstreamController.signal.aborted && !res.destroyed) {
      res.end();
    }
  } finally {
    if (!res.destroyed && !res.writableEnded) res.end();
    reader.releaseLock();
  }
});

server.listen(port, () => console.log(`SLOW IA prêt sur http://localhost:${port}`));
