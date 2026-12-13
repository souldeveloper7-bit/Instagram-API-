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
function telegramErrorKind(e) {
  const m=String(e?.message||"").toLowerCase();
  if (/dns|resolve|enotfound/.test(m)) return "dns_error";
  if (/certificate|tls|ssl/.test(m)) return "tls_error";
  if (/redirect/.test(m)) return "redirect_error";
  if (/abort|timeout|timed out/.test(m)) return "timeout";
  if (/unsupported|not implemented/.test(m)) return "runtime_unsupported";
  if (/network|connection|socket|reset|fetch failed/.test(m)) return "network_error";
  return "request_exception";
}
async function telegramRequest(env,method,body={},timeout=20000) {
  const isGet=method==="getMe"||method==="getWebhookInfo";
  const idempotent=isGet||method==="setWebhook"||method==="setMyCommands";
  const url="https://api.telegram.org/bot"+env.TELEGRAM_BOT_TOKEN.trim()+"/"+method;
  const form=new URLSearchParams();
  for(const [key,value] of Object.entries(body)) if(value!==undefined) form.set(key,typeof value==="object"?JSON.stringify(value):String(value));
  const opts=isGet?{method:"GET",redirect:"manual"}:{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},body:form.toString(),redirect:"manual"};
  const tries=idempotent?2:1;
  let failure;
  for(let i=0;i<tries;i++){
    try {
      const response=await globalThis.fetch(url,opts);
      let result;
      try{result=await response.json();}catch{return {ok:false,reason:"non_json_response",http_status:response.status};}
      if(response.ok&&result.ok===true)return {ok:true,result:result.result};
      const code=Number.isInteger(result.error_code)?result.error_code:response.status;
      const desc=String(result.description||"").toLowerCase();
      const detail=/failed to resolve|dns/.test(desc)?"webhook_dns":/ssl|certificate/.test(desc)?"webhook_tls":/secret token/.test(desc)?"webhook_secret_invalid":/bad webhook|webhook url/.test(desc)?"webhook_url_rejected":/port/.test(desc)?"webhook_port":undefined;
      failure={ok:false,reason:code===401?"unauthorized":code===404?"not_found":code===429?"rate_limited":code===403?"telegram_forbidden":code===400?"bad_request":"telegram_http_error",http_status:response.status,telegram_code:code,detail};
      if(code<500)return failure;
    }catch(e){failure={ok:false,reason:telegramErrorKind(e),attempts:i+1};}
  }
  return failure;
}
async function telegram(env,method,body,timeout=20000) {
  const response=await telegramRequest(env,method,body,timeout);
  return response.ok?response.result:null;
}
async function telegramNetworkProbe(){
  try{
    const r=await globalThis.fetch("https://api.telegram.org/",{method:"GET",redirect:"manual"});
    return {reachable:true,http_status:r.status};
  }catch(e){return {reachable:false,reason:telegramErrorKind(e)};}
}
var message = (env, chat_id, text, extra = {}) => telegram(env, "sendMessage", {
	chat_id,
	text,
	link_preview_options: { is_disabled: true },
	...extra
});
function reelURL(text) {
	const candidates = text.match(/https:\/\/[^\s<>"']+/g) || [];
	for (const candidate of candidates.slice(0, 8)) try {
		const u = new URL(candidate.replace(/[),.;!?]+$/, ""));
		if (u.protocol === "https:" && ["instagram.com", "www.instagram.com"].includes(u.hostname) && !u.username && !u.password && !u.port && /^\/reel\/[A-Za-z0-9_-]+\/?$/.test(u.pathname)) return "https://www.instagram.com" + u.pathname;
	} catch {}
	return null;
}
function mediaURL(value) {
	try {
		const u = new URL(value);
		return u.protocol === "https:" && u.hostname === "dl.snapcdn.app" && !u.username && !u.password && !u.port && u.pathname === "/saveinsta" && u.searchParams.has("token") && u.href.length <= 8192 ? u.href : null;
	} catch {
		return null;
	}
}
const TG_VIDEO_LIMIT=49*1000*1000;
const UNKNOWN_VIDEO_LIMIT=16*1000*1000;
function mediaRedirectAllowed(value) {
  try {
    const u=new URL(value),h=u.hostname.toLowerCase();
    return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&(h==="dl.snapcdn.app"||h.endsWith(".snapcdn.app")||h.endsWith(".cdninstagram.com")||h.endsWith(".fbcdn.net"));
  }catch{return false;}
}
async function uploadReelFile(env,chat,url) {
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),24000);
  let source, reader, writer, pump;
  try{
    let target=url;
    for(let i=0;i<=3;i++){
      if(!mediaRedirectAllowed(target))return {ok:false,reason:"unsupported_media_host"};
      source=await globalThis.fetch(target,{method:"GET",redirect:"manual",signal:controller.signal,headers:{"Accept":"video/mp4,application/octet-stream,*/*","Accept-Encoding":"identity"}});
      if(source.status>=300&&source.status<400){
        const next=source.headers.get("Location");await source.body?.cancel();
        if(!next||i===3)return {ok:false,reason:"media_redirect"};
        target=new URL(next,target).href;continue;
      }
      break;
    }
    if(!source?.ok||!source.body)return {ok:false,reason:"media_download_failed"};
    const type=(source.headers.get("Content-Type")||"").toLowerCase();
    if(type.includes("text/")||type.includes("json")||type.includes("xml")||type.includes("image/")){await source.body.cancel();return {ok:false,reason:"not_video"};}
    const len=source.headers.get("Content-Length");
    const total=len&&/^\d+$/.test(len)&&!source.headers.get("Content-Encoding")?Number(len):null;
    if(total!==null&&(total<=0||total>TG_VIDEO_LIMIT)){await source.body.cancel();return {ok:false,reason:"file_size_limit"};}
    const endpoint="https://api.telegram.org/bot"+env.TELEGRAM_BOT_TOKEN.trim()+"/sendVideo";
    let response;
    if(total!==null&&typeof FixedLengthStream==="function"){
      const boundary="yash-"+crypto.randomUUID();
      const encoder=new TextEncoder();
      const prefix=encoder.encode("--"+boundary+"\r\nContent-Disposition: form-data; name=\"chat_id\"\r\n\r\n"+chat+"\r\n--"+boundary+"\r\nContent-Disposition: form-data; name=\"supports_streaming\"\r\n\r\ntrue\r\n--"+boundary+"\r\nContent-Disposition: form-data; name=\"video\"; filename=\"instagram-reel.mp4\"\r\nContent-Type: video/mp4\r\n\r\n");
      const suffix=encoder.encode("\r\n--"+boundary+"--\r\n");
      const stream=new FixedLengthStream(prefix.byteLength+total+suffix.byteLength);
      reader=source.body.getReader();writer=stream.writable.getWriter();
      pump=(async()=>{try{await writer.write(prefix);let count=0;while(true){const item=await reader.read();if(item.done)break;count+=item.value.byteLength;if(count>total||count>TG_VIDEO_LIMIT)throw new Error("size_limit");await writer.write(item.value);}if(count!==total)throw new Error("incomplete_media");await writer.write(suffix);await writer.close();}catch(e){try{await writer.abort(e);}catch{}try{await reader.cancel();}catch{}throw e;}})();
      const request=globalThis.fetch(endpoint,{method:"POST",headers:{"Content-Type":"multipart/form-data; boundary="+boundary},body:stream.readable,redirect:"manual",signal:controller.signal});
      [response]=await Promise.all([request,pump]);
    }else{
      if(total!==null&&total>UNKNOWN_VIDEO_LIMIT){await source.body.cancel();return {ok:false,reason:"stream_unavailable"};}
      reader=source.body.getReader();
      const chunks=[];let count=0;
      while(true){const item=await reader.read();if(item.done)break;count+=item.value.byteLength;if(count>UNKNOWN_VIDEO_LIMIT){await reader.cancel();return {ok:false,reason:"unknown_size_limit"};}chunks.push(item.value);}
      if(count===0||(total!==null&&count!==total))return {ok:false,reason:"incomplete_media"};
      const form=new FormData();form.append("chat_id",String(chat));form.append("supports_streaming","true");form.append("video",new Blob(chunks,{type:"video/mp4"}),"instagram-reel.mp4");
      response=await globalThis.fetch(endpoint,{method:"POST",body:form,redirect:"manual",signal:controller.signal});
    }
    let result;try{result=await response.json();}catch{return {ok:false,reason:"telegram_response",status:response.status};}
    return response.ok&&result.ok===true?{ok:true}:{ok:false,reason:"telegram_upload_rejected",status:response.status};
  }catch(e){return {ok:false,reason:controller.signal.aborted?"transfer_timeout":"transfer_failed"};}
  finally{clearTimeout(timeout);try{if(reader)await reader.cancel();else if(source?.body&&!source.bodyUsed)await source.body.cancel();}catch{}}
}


const BOT_RELEASE="2.0";
const BOT_COMMANDS=[{"command":"start","description":"Open main menu"},{"command":"menu","description":"Show main menu"},{"command":"help","description":"Download instructions"},{"command":"limits","description":"Transfer limits"},{"command":"ping","description":"Bot status"},{"command":"about","description":"About the bot"},{"command":"retry","description":"Reply to a Reel link to retry"}];
const BOT_MENU={keyboard:[[{text:"📥 Download"},{text:"📖 Help"}],[{text:"⚡ Status"},{text:"📦 Limits"}],[{text:"ℹ️ About"},{text:"🏠 Menu"}]],resize_keyboard:true,input_field_placeholder:"Paste an Instagram Reel link"};
const activeChats=new Set(), recentUpdates=new Map(), recentChats=new Map();
let commandsRegistered=false;
const htmlEscape=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const rich=(env,chat,text,extra={})=>message(env,chat,text,{parse_mode:"HTML",...extra});
const replyTo=id=>Number.isSafeInteger(id)?{reply_parameters:{message_id:id,allow_sending_without_reply:true}}:{};
function remember(map,key,now){map.set(key,now);if(map.size>512)map.delete(map.keys().next().value);}
async function progress(env,chat,status,text){
  if(status?.message_id&&await telegram(env,"editMessageText",{chat_id:chat,message_id:status.message_id,text,parse_mode:"HTML",link_preview_options:{is_disabled:true}}))return;
  await rich(env,chat,text);
}
async function processUpdate(env,update){
  const m=update?.message;
  if(!m||m.chat?.type!=="private"||m.from?.is_bot||!Number.isSafeInteger(m.chat.id))return;
  const now=Date.now(),chat=m.chat.id,id=m.message_id;
  if(Number.isSafeInteger(update.update_id)){
    if(now-(recentUpdates.get(update.update_id)||0)<120000)return;
    remember(recentUpdates,update.update_id,now);
  }
  const text=String(m.text??m.caption??"").trim();
  const cmd=(text.match(/^\/([a-z]+)(?:@\w+)?(?:\s|$)/i)?.[1]||"").toLowerCase();
  if(cmd==="start"||cmd==="menu"||text==="🏠 Menu"){
    const name=htmlEscape(String(m.from?.first_name||"there").slice(0,64));
    await rich(env,chat,"🎬 <b>YASH REEL DOWNLOADER</b>\n<i>Version 2.0 • Cloudflare Edition</i>\n\nWelcome, <b>"+name+"</b>!\n\nSend a public Instagram Reel you own or have permission to download.\n\n✦ <b>Direct MP4 delivery</b>\n✦ Live stage updates\n✦ No external download buttons\n\nChoose an option below or paste a Reel link.",{reply_markup:BOT_MENU});
    if(!commandsRegistered)commandsRegistered=Boolean(await telegram(env,"setMyCommands",{commands:BOT_COMMANDS}));
    return;
  }
  if(cmd==="help"||text==="📖 Help"){
    await rich(env,chat,"📖 <b>HOW TO DOWNLOAD</b>\n\n<b>1.</b> Copy your authorized public Reel link.\n<b>2.</b> Paste it in this chat.\n<b>3.</b> Receive the MP4 directly.\n\nIf a transfer fails, reply to the original Reel message with /retry.\n\n/menu — Main menu\n/limits — Transfer limits\n/ping — Bot status",{reply_markup:BOT_MENU});return;
  }
  if(cmd==="limits"||text==="📦 Limits"){
    await rich(env,chat,"📦 <b>TRANSFER LIMITS</b>\n\n• Known file size: <b>49 MB</b>\n• Unknown size: <b>16 MB</b>\n• Public Instagram Reels only\n\n<i>Slow transfers and provider limitations may cause failures.</i>",{reply_markup:BOT_MENU});return;
  }
  if(cmd==="ping"||text==="⚡ Status"){
    await rich(env,chat,"⚡ <b>SYSTEM STATUS</b>\n\n🟢 Bot: <b>Online</b>\n☁️ Runtime: <code>Cloudflare Workers</code>\n🎬 Version: <code>2.0</code>\n📤 Delivery: <b>Direct MP4</b>\n\n<i>Bot response check, not a media provider health test.</i>",{reply_markup:BOT_MENU});return;
  }
  if(cmd==="about"||text==="ℹ️ About"){
    await rich(env,chat,"ℹ️ <b>ABOUT YASH REEL DOWNLOADER</b>\n\nVersion: <code>2.0</code>\nRuntime: Cloudflare Workers\nOutput: MP4 in Telegram\n\nIndependent tool for authorized public content.",{reply_markup:{inline_keyboard:[[{text:"🌐 Official Website",url:ORIGIN}]]}});return;
  }
  if(text==="📥 Download"){
    await rich(env,chat,"📥 <b>SEND YOUR REEL LINK</b>\n\nPaste your authorized public Instagram Reel URL here.\n<code>https://www.instagram.com/reel/…</code>");return;
  }
  const reel=reelURL(text)||(cmd==="retry"?reelURL(String(m.reply_to_message?.text??m.reply_to_message?.caption??"")):null);
  if(!reel){await rich(env,chat,cmd==="retry"?"🔁 <b>RETRY DOWNLOAD</b>\nReply to the original Reel message with /retry.":"🔗 <b>REEL LINK REQUIRED</b>\nSend a valid public Instagram Reel link. Use /help for instructions.",replyTo(id));return;}
  if(activeChats.has(chat)){await rich(env,chat,"⏳ <b>TRANSFER IN PROGRESS</b>\nSend the next Reel after the current transfer finishes.",replyTo(id));return;}
  if(now-(recentChats.get(chat)||0)<3500){await rich(env,chat,"⏱ <b>PLEASE TRY AGAIN SHORTLY</b>\nAvoid sending the same link repeatedly.",replyTo(id));return;}
  remember(recentChats,chat,now);activeChats.add(chat);
  let status;
  try{
    status=await rich(env,chat,"🎬 <b>YASH REEL DOWNLOADER</b>\n\n<code>● ○ ○</code> <b>Step 1/3</b>\n🔎 Fetching Reel media…",replyTo(id));
    const data=await instagram(reel);
    const url=data?.type==="video"?mediaURL(data.url):null;
    if(!url){await progress(env,chat,status,"❌ <b>VIDEO UNAVAILABLE</b>\nNo supported video was returned. Check your Reel or use /retry.");return;}
    await progress(env,chat,status,"🎬 <b>YASH REEL DOWNLOADER</b>\n\n<code>● ● ○</code> <b>Step 2/3</b>\n📤 Transferring MP4 directly to Telegram…");
    const sent=await uploadReelFile(env,chat,url);
    if(sent.ok){await progress(env,chat,status,"✅ <b>DOWNLOAD COMPLETE</b>\n\n<code>● ● ●</code> <b>Step 3/3</b>\n🎬 MP4 delivered in this chat.\n⏱ Total: <b>"+((Date.now()-now)/1000).toFixed(1)+" s</b>\n\n<i>Send another Reel whenever you're ready.</i>");}
    else{
      const reason=sent.reason==="file_size_limit"?"The video exceeds the configured size limit.":sent.reason==="unknown_size_limit"||sent.reason==="stream_unavailable"?"The file exceeds the current transfer buffer limit.":sent.reason==="transfer_timeout"?"The transfer timed out. Try a shorter Reel.":sent.reason==="not_video"?"The provider did not return a video file.":sent.reason==="telegram_upload_rejected"?"Telegram rejected the upload.":"The direct media transfer could not complete.";
      await progress(env,chat,status,"❌ <b>DOWNLOAD FAILED</b>\n\n"+reason+"\n<code>"+htmlEscape(sent.reason)+"</code>\n\nReply to the original link with /retry to try again.");
    }
  }catch{await progress(env,chat,status,"❌ <b>DOWNLOAD FAILED</b>\nThe media provider is temporarily unavailable. Try again later.");}
  finally{activeChats.delete(chat);}
}


const setupHTML = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Telegram bot setup</title><body style="font:16px system-ui;max-width:480px;margin:48px auto;padding:20px;background:#111827;color:#eee"><h1>Telegram bot setup</h1><p>First add TELEGRAM_BOT_TOKEN and TELEGRAM_WEBHOOK_SECRET as Cloudflare Worker secrets. Enter your webhook secret below to activate the webhook. Never enter your bot token here.</p><form method="post" action="/telegram/setup"><label for="secret">Webhook secret</label><p><input id="secret" name="secret" type="password" required minlength="32" maxlength="256" autocomplete="off" style="width:100%;padding:12px;box-sizing:border-box"></p><button type="submit" style="padding:12px">Activate bot</button></form></body></html>';
async function botRoutes(request, env, ctx, u) {
	if (u.pathname === SETUP_PATH) {
		if (request.method === "GET") return new Response(setupHTML, { headers: {
			"Content-Type": "text/html; charset=utf-8",
			"Cache-Control": "no-store",
			"X-Content-Type-Options": "nosniff",
			"Referrer-Policy": "same-origin",
			"Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"
		} });
		if (request.method !== "POST") return json({ ok: false }, 405);
		if (!configured(env)) return json({
			ok: false,
			error: "Configure both Worker secrets first"
		}, 503);
		const origin = request.headers.get("Origin");
		if (origin && origin !== "null" && origin !== ORIGIN) return json({
			ok: false,
			error: "Forbidden origin"
		}, 403);
		if (!request.headers.get("Content-Type")?.startsWith("application/x-www-form-urlencoded") || Number(request.headers.get("Content-Length") || 0) > 2048) return json({ ok: false }, 400);
		let secret;
		try {
			const raw = await request.text();
			if (raw.length > 2048) return json({ ok: false }, 413);
			secret = new URLSearchParams(raw).get("secret");
		} catch {
			return json({ ok: false }, 400);
		}
		if (!await sameSecret(secret, env.TELEGRAM_WEBHOOK_SECRET)) return json({
			ok: false,
			error: "Invalid setup secret"
		}, 403);
		const auth = await telegramRequest(env,"getMe",{});
    if (!auth.ok) return json({ok:false,error:"Telegram getMe failed",diagnostic:auth,network:await telegramNetworkProbe()},502);
    const bot = auth.result;
		const registration=await telegramRequest(env,"setWebhook",{url:ORIGIN+WEBHOOK_PATH,secret_token:env.TELEGRAM_WEBHOOK_SECRET,allowed_updates:["message"],max_connections:4});
    const info=await telegramRequest(env,"getWebhookInfo",{});
    const webhookMatches=info.ok&&info.result?.url===ORIGIN+WEBHOOK_PATH;
    if(!registration.ok)return json({ok:false,error:"Webhook registration failed",diagnostic:registration,webhook_check:{reachable:info.ok,url_matches:webhookMatches}},502);
    if(!webhookMatches)return json({ok:false,error:"Webhook verification failed",diagnostic:info.ok?{reason:"webhook_url_mismatch"}:info},502);
    await telegram(env,"setMyCommands",{commands:BOT_COMMANDS});
    return json({
			ok: true,
			bot: bot.username,
			webhook: ORIGIN + WEBHOOK_PATH
		});
	}
	if (u.pathname === WEBHOOK_PATH) {
		if (request.method !== "POST") return json({ ok: false }, 405);
		if (!configured(env)) return json({ ok: false }, 503);
		if (!await sameSecret(request.headers.get("X-Telegram-Bot-Api-Secret-Token"), env.TELEGRAM_WEBHOOK_SECRET)) return json({ ok: false }, 403);
		if (Number(request.headers.get("Content-Length") || 0) > 131072) return json({ ok: false }, 413);
		let update;
		try {
			const raw = await request.text();
			if (raw.length > 131072) return json({ ok: false }, 413);
			update = JSON.parse(raw);
		} catch {
			return json({ ok: false }, 400);
		}
		ctx.waitUntil(processUpdate(env, update).catch(() => {}));
		return json({ ok: true });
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
