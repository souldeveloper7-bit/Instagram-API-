import instagramApi from "@jerrycoder/instagram-api";
const { instagram } = instagramApi;
const homepage = "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<meta name=\"referrer\" content=\"no-referrer\">\n<title>Insta Video Downloader | YASH</title>\n<style>\n:root{color-scheme:dark;--bg:#0d1018;--card:#171c29;--text:#f7f8ff;--muted:#a7aec1;--accent:#b49bff;--line:#303749}*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at top,#33214c 0,transparent 50%),var(--bg);color:var(--text);font:15px/1.55 system-ui,sans-serif;min-height:100vh}main{max-width:660px;margin:auto;padding:48px 18px 32px}header{text-align:center;margin-bottom:32px}.brand{display:inline-flex;align-items:center;gap:8px;color:#e2d7ff;font-size:12px;font-weight:800;letter-spacing:2px;border:1px solid #605076;border-radius:40px;padding:7px 14px}h1{font-size:clamp(32px,7vw,48px);line-height:1.1;letter-spacing:-1.5px;margin:22px 0 12px}p{color:var(--muted);margin:0 0 16px}.card{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:22px;box-shadow:0 18px 60px #0004}label{font-weight:650;display:block;margin-bottom:8px}.inputrow{display:flex;gap:8px}input{width:100%;min-width:0;background:#101420;color:var(--text);border:1px solid #46506a;border-radius:12px;padding:15px;font:inherit}button,.download{border:0;border-radius:12px;font:inherit;font-weight:750;cursor:pointer;text-align:center;padding:13px 16px}button:focus-visible,a:focus-visible,input:focus-visible{outline:3px solid var(--accent);outline-offset:2px}.paste{background:#292e40;color:var(--text);flex-shrink:0}.primary,.download{display:block;width:100%;margin-top:14px;color:#171027;background:linear-gradient(110deg,#d3a9ff,#f4b4d0);text-decoration:none}button:disabled{opacity:.55;cursor:wait}#status{margin:14px 0 0;overflow-wrap:anywhere;font-size:14px}#status.error{color:#ffb3b3}#status.success{color:#a6edc4}#result{margin-top:18px;padding-top:18px;border-top:1px solid var(--line)}[hidden]{display:none!important}#thumb{width:100%;max-height:320px;object-fit:contain;border-radius:14px;background:#0b0e14}h2{font-size:19px;margin:12px 0 4px}.note{font-size:12px;margin-top:14px}footer{text-align:center;color:var(--muted);font-size:12px;margin-top:26px}.steps{display:flex;justify-content:center;flex-wrap:wrap;gap:8px 18px;margin:24px 0;color:var(--muted);font-size:13px}.steps b{color:var(--accent)}@media(max-width:380px){main{padding:30px 12px}.card{padding:15px}}\n</style>\n</head>\n<body><main>\n<header><span class=\"brand\">YASH • CLOUDFLARE</span><h1>Insta Video Downloader</h1><p>Paste a public Instagram Reel link to test the Cloudflare video API.</p></header>\n<section class=\"card\" aria-label=\"Reel downloader\">\n<form id=\"form\">\n<label for=\"url\">Instagram Reel URL</label>\n<div class=\"inputrow\"><input id=\"url\" type=\"url\" required placeholder=\"https://www.instagram.com/reel/...\" autocomplete=\"off\" inputmode=\"url\"><button class=\"paste\" id=\"paste\" type=\"button\">Paste</button></div>\n<button class=\"primary\" id=\"submit\" type=\"submit\">Get video</button>\n</form>\n<p id=\"status\" role=\"status\" aria-live=\"polite\"></p>\n<section id=\"result\" hidden><img id=\"thumb\" alt=\"Reel thumbnail\" referrerpolicy=\"no-referrer\" hidden><h2>Video link ready</h2><p>Open the download link in your browser.</p><a class=\"download\" id=\"download\" target=\"_blank\" rel=\"noopener noreferrer\">Download video</a><p class=\"note\">The media provider controls whether the file downloads or opens in the browser. Links may expire; request a fresh link if necessary.</p></section>\n</section>\n<div class=\"steps\"><span><b>01</b> Copy Reel link</span><span><b>02</b> Paste &amp; get video</span><span><b>03</b> Download</span></div>\n<footer>For public content you own or have permission to download. Respect creators' rights and Instagram's terms. Independent tool, not affiliated with Instagram.</footer>\n</main>\n<script>\n'use strict';\nconst form=document.getElementById('form'),input=document.getElementById('url'),submit=document.getElementById('submit'),status=document.getElementById('status'),result=document.getElementById('result'),thumb=document.getElementById('thumb'),download=document.getElementById('download');\nfunction show(message,kind=''){status.textContent=message;status.className=kind;}\nfunction reset(){result.hidden=true;thumb.hidden=true;thumb.removeAttribute('src');download.removeAttribute('href');}\nfunction safeMedia(value){try{const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.port||!['dl.snapcdn.app'].includes(u.hostname))return null;return u.href;}catch{return null;}}\ndocument.getElementById('paste').addEventListener('click',async()=>{try{input.value=(await navigator.clipboard.readText()).trim();input.focus();}catch{show('Long-press the input to paste your link.');input.focus();}});\nthumb.addEventListener('error',()=>{thumb.hidden=true;});\nform.addEventListener('submit',async e=>{\ne.preventDefault();reset();\nlet reel;try{reel=new URL(input.value.trim());if(reel.protocol!=='https:'||!['instagram.com','www.instagram.com'].includes(reel.hostname)||reel.username||reel.password||reel.port||!/^\\/reel\\/[A-Za-z0-9_-]+\\/?$/.test(reel.pathname))throw Error();}catch{show('Enter a valid public Instagram Reel link.','error');return;}\nsubmit.disabled=true;submit.textContent='Getting video…';show('Contacting the Cloudflare API…');\nconst controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),65000);\ntry{const response=await fetch('/api/instagram?url='+encodeURIComponent('https://www.instagram.com'+reel.pathname),{signal:controller.signal,cache:'no-store'});const body=await response.json();if(!response.ok||body.success!==true)throw Error(typeof body.error==='string'?body.error:'Unable to retrieve video.');\nconst data=body.data;const url=safeMedia(data?.url);if(data?.type!=='video'||!url)throw Error('The API did not return a supported video link.');\ndownload.href=url;const thumbnail=safeMedia(data.thumbnail);if(thumbnail){thumb.hidden=false;thumb.src=thumbnail;}\nresult.hidden=false;show('Video link retrieved.','success');\n}catch(err){show(err.name==='AbortError'?'Request timed out. Please try again.':(err.message||'Unable to retrieve video.'),'error');}\nfinally{clearTimeout(timeout);submit.disabled=false;submit.textContent='Get video';}\n});\n</script></body></html>";
const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

const WEBHOOK_PATH = "/telegram/webhook";
const SETUP_PATH = "/telegram/setup";
const ORIGIN = "https://yash-instagram-api.flashdrop-proworkersdev.workers.dev";
const secretValid = s => typeof s === "string" && /^[A-Za-z0-9_-]{32,256}$/.test(s);
const configured = env => typeof env.TELEGRAM_BOT_TOKEN === "string" && /^\d+:[A-Za-z0-9_-]+$/.test(env.TELEGRAM_BOT_TOKEN) && secretValid(env.TELEGRAM_WEBHOOK_SECRET);
async function sameSecret(a,b) {
  if (typeof a !== "string" || a.length > 256 || !secretValid(b)) return false;
  const enc = new TextEncoder();
  const [x,y] = await Promise.all([crypto.subtle.digest("SHA-256",enc.encode(a)),crypto.subtle.digest("SHA-256",enc.encode(b))]);
  const p=new Uint8Array(x), q=new Uint8Array(y);
  let n=0; for(let i=0;i<p.length;i++) n|=p[i]^q[i]; return n===0;
}
async function telegram(env,method,body,timeout=20000) {
  try {
    const response=await fetch("https://api.telegram.org/bot"+env.TELEGRAM_BOT_TOKEN+"/"+method,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),signal:AbortSignal.timeout(timeout),redirect:"error"});
    const result=await response.json();
    return response.ok && result.ok===true ? result.result : null;
  } catch { return null; }
}
const message=(env,chat_id,text,extra={})=>telegram(env,"sendMessage",{chat_id,text,link_preview_options:{is_disabled:true},...extra});
function reelURL(text) {
  const candidates=text.match(/https:\/\/[^\s<>"']+/g)||[];
  for (const candidate of candidates.slice(0,8)) {
    try {
      const u=new URL(candidate.replace(/[),.;!?]+$/,""));
      if (u.protocol==="https:" && ["instagram.com","www.instagram.com"].includes(u.hostname) && !u.username && !u.password && !u.port && /^\/reel\/[A-Za-z0-9_-]+\/?$/.test(u.pathname)) return "https://www.instagram.com"+u.pathname;
    } catch {}
  }
  return null;
}
function mediaURL(value) {
  try {
    const u=new URL(value);
    return u.protocol==="https:" && u.hostname==="dl.snapcdn.app" && !u.username && !u.password && !u.port && u.pathname==="/saveinsta" && u.searchParams.has("token") && u.href.length<=8192 ? u.href : null;
  } catch { return null; }
}
async function processUpdate(env,update) {
  const m=update?.message;
  if (!m || m.chat?.type!=="private" || m.from?.is_bot || !Number.isSafeInteger(m.chat.id)) return;
  const chat=m.chat.id;
  const text=typeof m.text==="string"?m.text:typeof m.caption==="string"?m.caption:"";
  if (/^\/(start|help)(?:@\w+)?(?:\s|$)/i.test(text)) {
    await message(env,chat,"Welcome to YASH Instagram Downloader!\n\nSend a public Instagram Reel link that you own or have permission to download. I will try to send the video directly here. If Telegram cannot import it, I will return a browser download link.\n\nCommands: /start, /help, /ping");
    return;
  }
  if (/^\/ping(?:@\w+)?(?:\s|$)/i.test(text)) { await message(env,chat,"Bot is online on Cloudflare Workers.");return; }
  const reel=reelURL(text);
  if (!reel) { await message(env,chat,"Please send a valid public Instagram Reel link. Other websites and private posts are not supported.");return; }
  await message(env,chat,"Fetching your Reel…");
  try {
    const data=await instagram(reel);
    const url=data?.type==="video"?mediaURL(data.url):null;
    if (!url) {await message(env,chat,"No supported video link returned. Please check the Reel and try again.");return;}
    const sent=await telegram(env,"sendVideo",{chat_id:chat,video:url,supports_streaming:true,caption:"Downloaded with YASH Instagram Downloader"},25000);
    if (!sent) await message(env,chat,"Video link ready. Telegram could not import the file directly. Open the button below to download in your browser. Links may expire.",{reply_markup:{inline_keyboard:[[{text:"Download Video",url}]]}});
  } catch { await message(env,chat,"The video provider is temporarily unavailable. Please try again later."); }
}
const setupHTML = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Telegram bot setup</title><body style="font:16px system-ui;max-width:480px;margin:48px auto;padding:20px;background:#111827;color:#eee"><h1>Telegram bot setup</h1><p>First add TELEGRAM_BOT_TOKEN and TELEGRAM_WEBHOOK_SECRET as Cloudflare Worker secrets. Enter your webhook secret below to activate the webhook. Never enter your bot token here.</p><form method="post" action="/telegram/setup"><label for="secret">Webhook secret</label><p><input id="secret" name="secret" type="password" required minlength="32" maxlength="256" autocomplete="off" style="width:100%;padding:12px;box-sizing:border-box"></p><button type="submit" style="padding:12px">Activate bot</button></form></body></html>';
async function botRoutes(request,env,ctx,u) {
  if (u.pathname===SETUP_PATH) {
    if (request.method==="GET") return new Response(setupHTML,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"same-origin","Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"}});
    if (request.method!=="POST") return json({ok:false},405);
    if (!configured(env)) return json({ok:false,error:"Configure both Worker secrets first"},503);
    const origin = request.headers.get("Origin");
    // Privacy settings can suppress Origin. The setup secret is still mandatory.
    if (origin && origin !== "null" && origin !== ORIGIN) return json({ok:false,error:"Forbidden origin"},403);
    if (!request.headers.get("Content-Type")?.startsWith("application/x-www-form-urlencoded") || Number(request.headers.get("Content-Length")||0)>2048) return json({ok:false},400);
    let secret; try{const raw=await request.text();if(raw.length>2048)return json({ok:false},413);secret=new URLSearchParams(raw).get("secret");}catch{return json({ok:false},400);}
    if (!await sameSecret(secret,env.TELEGRAM_WEBHOOK_SECRET)) return json({ok:false,error:"Invalid setup secret"},403);
    const bot=await telegram(env,"getMe",{});
    if (!bot) return json({ok:false,error:"Telegram token could not be verified"},502);
    const done=await telegram(env,"setWebhook",{url:ORIGIN+WEBHOOK_PATH,secret_token:env.TELEGRAM_WEBHOOK_SECRET,allowed_updates:["message"],max_connections:4});
    if (!done) return json({ok:false,error:"Webhook registration failed"},502);
    await telegram(env,"setMyCommands",{commands:[{command:"start",description:"Start bot"},{command:"help",description:"How to download a Reel"},{command:"ping",description:"Check bot status"}]});
    return json({ok:true,bot:bot.username,webhook:ORIGIN+WEBHOOK_PATH});
  }
  if (u.pathname===WEBHOOK_PATH) {
    if (request.method!=="POST") return json({ok:false},405);
    if (!configured(env)) return json({ok:false},503);
    if (!await sameSecret(request.headers.get("X-Telegram-Bot-Api-Secret-Token"),env.TELEGRAM_WEBHOOK_SECRET)) return json({ok:false},403);
    if (Number(request.headers.get("Content-Length")||0)>131072) return json({ok:false},413);
    let update;try{const raw=await request.text();if(raw.length>131072)return json({ok:false},413);update=JSON.parse(raw);}catch{return json({ok:false},400);}
    ctx.waitUntil(processUpdate(env,update).catch(()=>{}));
    return json({ok:true});
  }
  return null;
}

export default {
  async fetch(request, env, ctx) {
    const u = new URL(request.url);
    if (u.pathname === WEBHOOK_PATH || u.pathname === SETUP_PATH) return botRoutes(request,env,ctx,u);
    if (u.pathname === "/" && (request.method === "GET" || request.method === "HEAD")) return new Response(request.method === "HEAD" ? null : homepage, {headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src https://dl.snapcdn.app; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"}});
    if (request.method !== "GET") return json({success:false,error:"Method not allowed"},405);
    if (u.pathname === "/health") return json({success:true,service:"Instagram API",runtime:"Cloudflare Workers"});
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
