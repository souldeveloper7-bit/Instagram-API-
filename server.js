import http from "node:http";
import { readFileSync } from "node:fs";
const homepage = readFileSync(new URL("./public/index.html", import.meta.url));
import instagramApi from "@jerrycoder/instagram-api";
const { instagram } = instagramApi;
const port = Number(process.env.PORT || 10000);
const server = http.createServer(async (req, res) => {
  const send = (status, body) => {
    res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
    res.end(JSON.stringify(body));
  };
  const u = new URL(req.url, "http://localhost");
  if (u.pathname === "/" && (req.method === "GET" || req.method === "HEAD")) {
    res.writeHead(200, {"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-cache","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src https://dl.snapcdn.app; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"});
    return res.end(req.method === "HEAD" ? undefined : homepage);
  }
  if (req.method !== "GET") return send(405, { success: false, error: "Method not allowed" });
  if (u.pathname === "/health") return send(200, { success: true, service: "Instagram API", status: "online" });
  if (u.pathname !== "/api/instagram") return send(404, { success: false, error: "Not found" });
  const raw = u.searchParams.get("url");
  if (!raw) return send(400, { success: false, error: "URL required" });
  let target;
  try { target = new URL(raw); } catch { return send(400, { success: false, error: "Invalid Instagram URL" }); }
  if (target.protocol !== "https:" || !["instagram.com", "www.instagram.com"].includes(target.hostname) || target.username || target.password || target.port || !/^\/reel\/[A-Za-z0-9_-]+\/?$/.test(target.pathname)) return send(400, { success: false, error: "Public Instagram Reel URL required" });
  try {
    const data = await instagram(`https://www.instagram.com${target.pathname}`);
    return send(200, { success: true, data });
  } catch { return send(502, { success: false, error: "Upstream service unavailable" }); }
});
server.listen(port, "0.0.0.0", () => console.log(`Listening on ${port}`));
