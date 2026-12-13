import instagramApi from "@jerrycoder/instagram-api";
const { instagram } = instagramApi;
const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
export default {
  async fetch(request) {
    const u = new URL(request.url);
    if (request.method !== "GET") return json({success:false,error:"Method not allowed"},405);
    if (u.pathname === "/" || u.pathname === "/health") return json({success:true,service:"Instagram API",runtime:"Cloudflare Workers"});
    if (u.pathname !== "/api/instagram") return json({success:false,error:"Not found"},404);
    const raw = u.searchParams.get("url");
    if (!raw) return json({success:false,error:"URL required"},400);
    let target;
    try { target = new URL(raw); } catch { return json({success:false,error:"Invalid URL"},400); }
    if (target.protocol !== "https:" || !["instagram.com","www.instagram.com"].includes(target.hostname) || target.username || target.password || target.port || !/^\/reel\/[A-Za-z0-9_-]+\/?$/.test(target.pathname)) return json({success:false,error:"Public Instagram Reel URL required"},400);
    try {
      const data = await instagram("https://www.instagram.com" + target.pathname);
      return json({success:true,data});
    } catch {
      return json({success:false,error:"Upstream service unavailable"},502);
    }
  }
};
