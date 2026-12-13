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
  const opts=isGet?{method:"GET",redirect:"manual"}:body.rich_message?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),redirect:"manual"}:{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},body:form.toString(),redirect:"manual"};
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
async function uploadReelFile(env,chat,url,mode="video",replyId) {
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
    const field=mode==="file"?"document":"video";
    const endpoint="https://api.telegram.org/bot"+env.TELEGRAM_BOT_TOKEN.trim()+"/"+(mode==="file"?"sendDocument":"sendVideo");
    const fields={chat_id:String(chat),caption:"✅ <b>YASH REEL DOWNLOADER V4</b>\n🎬 Instagram • MP4",parse_mode:"HTML"};
    if(mode!=="file")fields.supports_streaming="true";
    if(Number.isSafeInteger(replyId))fields.reply_parameters=JSON.stringify({message_id:replyId,allow_sending_without_reply:true});
    let response,uploadedBytes=0;
    if(total!==null&&typeof FixedLengthStream==="function"){
      const boundary="yash-"+crypto.randomUUID();
      const encoder=new TextEncoder();
      const prefix=encoder.encode(Object.entries(fields).map(([k,v])=>"--"+boundary+"\r\nContent-Disposition: form-data; name=\""+k+"\"\r\n\r\n"+v+"\r\n").join("")+"--"+boundary+"\r\nContent-Disposition: form-data; name=\""+field+"\"; filename=\"instagram-reel.mp4\"\r\nContent-Type: video/mp4\r\n\r\n");
      const suffix=encoder.encode("\r\n--"+boundary+"--\r\n");
      const stream=new FixedLengthStream(prefix.byteLength+total+suffix.byteLength);
      reader=source.body.getReader();writer=stream.writable.getWriter();
      pump=(async()=>{try{await writer.write(prefix);let count=0;while(true){const item=await reader.read();if(item.done)break;count+=item.value.byteLength;if(count>total||count>TG_VIDEO_LIMIT)throw new Error("size_limit");await writer.write(item.value);}if(count!==total)throw new Error("incomplete_media");await writer.write(suffix);await writer.close();}catch(e){try{await writer.abort(e);}catch{}try{await reader.cancel();}catch{}throw e;}})();
      uploadedBytes=total;
      const request=globalThis.fetch(endpoint,{method:"POST",headers:{"Content-Type":"multipart/form-data; boundary="+boundary},body:stream.readable,redirect:"manual",signal:controller.signal});
      [response]=await Promise.all([request,pump]);
    }else{
      if(total!==null&&total>UNKNOWN_VIDEO_LIMIT){await source.body.cancel();return {ok:false,reason:"stream_unavailable"};}
      reader=source.body.getReader();
      const chunks=[];let count=0;
      while(true){const item=await reader.read();if(item.done)break;count+=item.value.byteLength;if(count>UNKNOWN_VIDEO_LIMIT){await reader.cancel();return {ok:false,reason:"unknown_size_limit"};}chunks.push(item.value);}
      if(count===0||(total!==null&&count!==total))return {ok:false,reason:"incomplete_media"};
      uploadedBytes=count;
      const form=new FormData();for(const [k,v] of Object.entries(fields))form.append(k,v);form.append(field,new Blob(chunks,{type:"video/mp4"}),"instagram-reel.mp4");
      response=await globalThis.fetch(endpoint,{method:"POST",body:form,redirect:"manual",signal:controller.signal});
    }
    let result;try{result=await response.json();}catch{return {ok:false,reason:"telegram_response",status:response.status};}
    return response.ok&&result.ok===true?{ok:true,bytes:uploadedBytes,fileId:result.result?.[field]?.file_id}:{ok:false,reason:"telegram_upload_rejected",status:response.status};
  }catch(e){return {ok:false,reason:controller.signal.aborted?"transfer_timeout":"transfer_failed"};}
  finally{clearTimeout(timeout);try{if(reader)await reader.cancel();else if(source?.body&&!source.bodyUsed)await source.body.cancel();}catch{}}
}



const BOT_RELEASE="4.2";
const BOT_COMMANDS=[{command:"start",description:"Open dashboard"},{command:"menu",description:"Main dashboard"},{command:"help",description:"Download guide"},{command:"limits",description:"Transfer limits"},{command:"ping",description:"Bot status"},{command:"about",description:"About the bot"},{command:"retry",description:"Reply to a Reel link to retry"},{command:"privacy",description:"Privacy information"},{command:"file",description:"Send Reel as an MP4 document"},{command:"video",description:"Send Reel as a playable video"},{command:"stats",description:"Temporary session statistics"}];
const clearedKeyboards=new Map();
const activeChats=new Set(),recentUpdates=new Map(),recentChats=new Map();
const deliveredFiles=new Map(),sessionStats=new Map();
const statFor=chat=>sessionStats.get(chat)||{success:0,failed:0,bytes:0};
function recordStat(chat,ok,bytes=0){const stat=statFor(chat);const next={success:stat.success+(ok?1:0),failed:stat.failed+(ok?0:1),bytes:stat.bytes+(ok?bytes:0)};remember(sessionStats,chat,next);}
function getCachedFile(key){const hit=deliveredFiles.get(key);if(!hit||Date.now()-hit.at>600000){deliveredFiles.delete(key);return null;}return hit;}
const reelCode=reel=>new URL(reel).pathname.split("/")[2];
function retryMarkup(reel,mode){const code=reelCode(reel);if(!/^[A-Za-z0-9_-]{1,40}$/.test(code)||!callbackReady)return undefined;return {inline_keyboard:[[{text:"🔁 Retry transfer",callback_data:"v4:retry:"+mode+":"+code,style:"primary"}]]};}

let commandsRegistered=false,callbackReady=false,menuRegistration,profileRegistered=false;
const htmlEscape=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const replyTo=id=>Number.isSafeInteger(id)?{reply_parameters:{message_id:id,allow_sending_without_reply:true}}:{};
function remember(map,key,now){map.set(key,now);if(map.size>512)map.delete(map.keys().next().value);}
const button=(text,page,style="primary")=>({text,callback_data:"v4:"+page,style});
function inlineMenu(page){
  if(page==="menu")return {inline_keyboard:[
    [button("⬇ DOWNLOAD REEL","download","success")],
    [button("📖 HELP & COMMANDS","help"),button("✨ FEATURES","features")],
    [button("▶ VIDEO","video","primary"),button("📎 MP4 FILE","file","primary")],
    [button("⚡ STATUS","ping"),button("📊 SESSION","stats")],
    [{text:"✨ OPEN MINI APP",web_app:{url:ORIGIN+"/mini"},style:"primary"},button("ℹ ABOUT","about")]
  ]};
  if(page==="features")return {inline_keyboard:[[button("📦 LIMITS","limits"),button("🔐 PRIVACY","privacy")],[button("⌂ MAIN MENU","menu")]]};
  return {inline_keyboard:[[button("⬇ DOWNLOAD REEL","download","success")],[button("⌂ MAIN MENU","menu"),button("✕ CLOSE","close","danger")]]};
}
async function removeOldKeyboard(env,chat){
  if(Date.now()-(clearedKeyboards.get(chat)||0)<600000)return;
  const result=await telegramRequest(env,"sendMessage",{chat_id:chat,text:"✦ New inline dashboard",reply_markup:{remove_keyboard:true},disable_notification:true});
  if(result.ok)remember(clearedKeyboards,chat,Date.now());
}
function richHTML(text){
  const lines=text.split("\n");const title=lines.shift()||"";
  return "<h2>"+title+"</h2>"+lines.join("\n").split(/\n+/).filter(Boolean).map(s=>"<p>"+s+"</p>").join("")+"<hr/><footer>YASH • Cloudflare Edition</footer>";
}
function explicitFailure(r){return !r.ok&&[400,404,405,501].includes(r.telegram_code||r.http_status);}
async function rich(env,chat,text,extra={},nativeHtml){
  const input=typeof nativeHtml==="object"&&nativeHtml?.blocks?{blocks:nativeHtml.blocks}:{html:nativeHtml||richHTML(text)};
  let r=await telegramRequest(env,"sendRichMessage",{chat_id:chat,rich_message:input,...extra});
  if(r.ok)return {...r.result,__native:true};
  if(!explicitFailure(r))return null;
  if(input.blocks&&typeof nativeHtml.fallbackHtml==="string"){
    r=await telegramRequest(env,"sendRichMessage",{chat_id:chat,rich_message:{html:nativeHtml.fallbackHtml},...extra});
    if(r.ok)return {...r.result,__native:true};
    if(!explicitFailure(r))return null;
  }
  console.warn("native_rich_fallback",r.telegram_code||r.http_status||0);
  return message(env,chat,text,{...extra,parse_mode:"HTML"});
}
async function progress(env,chat,status,text,markup){
  if(status?.message_id){
    const payload=status.__native?{rich_message:{html:richHTML(text)}}:{text,parse_mode:"HTML",link_preview_options:{is_disabled:true}};
    const result=await telegramRequest(env,"editMessageText",{chat_id:chat,message_id:status.message_id,...payload,...(markup?{reply_markup:markup}:{})});
    if(result.ok||!explicitFailure(result))return;
  }
  await rich(env,chat,text,markup?{reply_markup:markup}:{});
}
async function registerMenu(env){
  if(callbackReady&&commandsRegistered&&profileRegistered)return;
  if(menuRegistration)return menuRegistration;
  menuRegistration=(async()=>{
    const info=await telegramRequest(env,"getWebhookInfo",{});
    if(info.ok&&info.result?.url===ORIGIN+WEBHOOK_PATH){
      const updates=info.result.allowed_updates;
      if(Array.isArray(updates)&&updates.includes("callback_query"))callbackReady=true;
      else{
        const reg=await telegramRequest(env,"setWebhook",{url:ORIGIN+WEBHOOK_PATH,secret_token:env.TELEGRAM_WEBHOOK_SECRET,allowed_updates:["message","callback_query"],max_connections:4});
        callbackReady=reg.ok;
      }
    }
    if(!commandsRegistered)commandsRegistered=Boolean(await telegram(env,"setMyCommands",{commands:BOT_COMMANDS}));
    if(!profileRegistered){
      const menu=await telegram(env,"setChatMenuButton",{menu_button:{type:"web_app",text:"Downloader",web_app:{url:ORIGIN+"/mini"}}});
      const desc=await telegram(env,"setMyShortDescription",{short_description:"YASH Reel Downloader • Authorized public Reels • Direct MP4 video or file"});
      profileRegistered=Boolean(menu&&desc);
    }
  })();
  try{await menuRegistration;}finally{menuRegistration=null;}
}
const dashboardRows=[
  ["📥 DOWNLOAD","Public Reels straight to chat"],
  ["🎬 VIDEO","Playable MP4 with streaming"],
  ["📎 FILE","MP4 as a document"],
  ["⚡ ENGINE","Direct transfer and repeat-file reuse"],
  ["🔄 RETRY","One-tap retry on failed transfers"]
];
const ptext=text=>({type:"paragraph",text});
const boldText=text=>({type:"bold",text});
function dashboard(name){
  const blocks=[
    {type:"heading",size:3,text:"🎬 YASH DOWNLOADER ✨"},
    ptext(["👋 Hey ",boldText(name),"! Your Instagram Reels, right here in Telegram."]),
    {type:"table",is_bordered:true,cells:dashboardRows.map(([label,desc])=>[{text:boldText(label),valign:"middle"},{text:desc,valign:"middle"}])},
    {type:"details",summary:boldText("🚀 HOW TO START"),blocks:[ptext("1. Copy a public Reel link you own or have permission to download."),ptext("2. Paste it in this chat."),ptext("3. Receive your video or MP4 file directly.")]},
    {type:"details",summary:boldText("📖 QUICK COMMANDS"),blocks:[ptext("/video — playable MP4"),ptext("/file — MP4 document"),ptext("/retry — reply to the original Reel"),ptext("/stats — session statistics"),ptext("/menu — main dashboard")]},
    {type:"footer",text:"DIRECT · SMOOTH · YASH V4.2"}
  ];
  const h="<h3>🎬 YASH DOWNLOADER ✨</h3><p>👋 Hey <b>"+htmlEscape(name)+"</b>! Your Instagram Reels, right here in Telegram.</p><table bordered>"+dashboardRows.map(([l,d])=>"<tr><td><b>"+htmlEscape(l)+"</b></td><td>"+htmlEscape(d)+"</td></tr>").join("")+"</table><details><summary>🚀 HOW TO START</summary><p>Copy an authorized public Reel link, paste it here and receive your MP4 directly.</p></details><details><summary>📖 QUICK COMMANDS</summary><p>/video — playable MP4</p><p>/file — MP4 document</p><p>/retry — retry a Reel</p><p>/stats — session statistics</p><p>/menu — main dashboard</p></details><footer>DIRECT · SMOOTH · YASH V4.2</footer>";
  return {text:"🎬 <b>YASH DOWNLOADER ✨</b>\n\n👋 Hey <b>"+htmlEscape(name)+"</b>! Your Instagram Reels, right here in Telegram.\n\n"+dashboardRows.map(([l,d])=>"<b>"+htmlEscape(l)+"</b> — "+htmlEscape(d)).join("\n")+"\n\n<blockquote expandable>🚀 HOW TO START\nCopy an authorized public Reel link, paste it here and receive your MP4 directly.</blockquote>\n<blockquote expandable>📖 QUICK COMMANDS\n/video — playable MP4\n/file — MP4 document\n/retry — retry a Reel\n/stats — session statistics\n/menu — main dashboard</blockquote>\nDIRECT · SMOOTH · YASH V4.2",html:{blocks,fallbackHtml:h}};
}
function screen(page,name,chat){
  if(page==="menu")return dashboard(name);
  if(page==="features")return {text:"✨ <b>FEATURES</b>\n\n"+dashboardRows.map(([l,d])=>"<b>"+htmlEscape(l)+"</b> — "+htmlEscape(d)).join("\n")+"\n\nKnown-size transfers up to 49 MB; unknown-size up to 16 MB.",html:"<h3>✨ FEATURES</h3><table bordered>"+dashboardRows.map(([l,d])=>"<tr><td><b>"+htmlEscape(l)+"</b></td><td>"+htmlEscape(d)+"</td></tr>").join("")+"</table><footer>Provider and runtime limits apply.</footer>"};
  if(page==="video")return {text:"▶ <b>VIDEO MODE</b>\nSend /video followed by your authorized public Reel URL. The normal pasted link also uses playable video mode."};
  if(page==="file")return {text:"📎 <b>FILE MODE</b>\nSend /file followed by your authorized public Reel URL to receive the MP4 as a document."};
  if(page==="download")return {text:"📥 <b>READY TO DOWNLOAD</b>\nPaste a public Instagram Reel link you own or have permission to save.\n<code>https://www.instagram.com/reel/…</code>"};
  if(page==="help")return {text:"📖 <b>DOWNLOAD GUIDE</b>\n1. Copy your authorized public Reel URL.\n2. Paste it here.\n3. Receive the MP4.\n\nReply to the original Reel with /retry if it fails.",html:"<h2>📖 Download guide</h2><ol><li>Copy an authorized public Reel link.</li><li>Paste it in this chat.</li><li>Receive the MP4 directly.</li></ol><details><summary>Troubleshooting</summary><p>Check the URL, try a shorter video, or reply to the original link with /retry.</p></details>"};
  if(page==="limits")return {text:"📦 <b>TRANSFER LIMITS</b>\nKnown size: 49 MB\nUnknown size: 16 MB\nPublic Reels only.\nSlow transfers may fail.",html:"<h2>📦 Transfer limits</h2><table bordered striped><tr><th>Transfer</th><th>Limit</th></tr><tr><td>Known file size</td><td>49 MB</td></tr><tr><td>Unknown size</td><td>16 MB</td></tr><tr><td>Input</td><td>Public Reels</td></tr></table><footer>Provider and runtime timeouts can apply.</footer>"};
  if(page==="ping")return {text:"⚡ <b>SYSTEM STATUS</b>\nBot: Online\nRuntime: Cloudflare Workers\nVersion: 4.2\nDelivery: Direct MP4\nThis tests the bot, not media availability."};
  if(page==="stats"){const s=statFor(chat);return {text:"📊 <b>SESSION STATISTICS</b>\nSuccessful: "+s.success+"\nFailed: "+s.failed+"\nDelivered: "+(s.bytes/1000000).toFixed(2)+" MB\n\n<i>Temporary per-instance data; resets when the Worker restarts.</i>"};}
  if(page==="privacy")return {text:"🔐 <b>PRIVACY</b>\nThe bot processes the Reel URL and Telegram chat ID to deliver the video. It retains short-lived file references and session counters in Worker memory, without a persistent download-history database. Telegram and the media provider process requests under their own policies. Only share authorized public content."};
  return {text:"ℹ️ <b>ABOUT YASH</b>\nVersion 4.2 • Cloudflare Workers\nNative rich messages with HTML fallback.\nIndependent tool for authorized public content."};
}
async function showScreen(env,chat,page,name,edit){
  const s=screen(page,name,chat),markup=inlineMenu(page);
  if(edit?.message_id){
    const nativeInput=typeof s.html==="object"?{blocks:s.html.blocks}:{html:s.html||richHTML(s.text)};
    const payload=edit.rich_message?{rich_message:nativeInput}:{text:s.text,parse_mode:"HTML",link_preview_options:{is_disabled:true}};
    const result=await telegramRequest(env,"editMessageText",{chat_id:chat,message_id:edit.message_id,reply_markup:markup,...payload});
    if(result.ok||!explicitFailure(result))return;
  }
  if(!callbackReady){await rich(env,chat,s.text+"\n\nUse /menu to reconnect the interactive menu, or /help and /file.",{},s.html);return;}
  await rich(env,chat,s.text,{reply_markup:markup},s.html);
}
async function handleCallback(env,q){
  if(!q?.id||q.message?.chat?.type!=="private"||q.from?.id!==q.message.chat.id)return;
  const data=String(q.data||"");
  const retry=data.match(/^v4:retry:(video|file):([A-Za-z0-9_-]{1,40})$/);
  const page=data.match(/^v[34]:(menu|download|video|file|help|features|limits|ping|about|privacy|stats|close)$/)?.[1];
  await telegram(env,"answerCallbackQuery",{callback_query_id:q.id});
  callbackReady=true;
  if(retry){await processUpdate(env,{message:{chat:q.message.chat,from:q.from,text:"/"+retry[1]+" https://www.instagram.com/reel/"+retry[2]+"/"}});return;}
  if(!page)return;
  if(page==="close"){await telegram(env,"deleteMessage",{chat_id:q.message.chat.id,message_id:q.message.message_id});return;}
  await showScreen(env,q.message.chat.id,page,String(q.from?.first_name||"there").slice(0,64),q.message);
}
async function processUpdate(env,update){
  if(update?.callback_query){await handleCallback(env,update.callback_query);return;}
  const m=update?.message;
  if(!m||m.chat?.type!=="private"||m.from?.is_bot||!Number.isSafeInteger(m.chat.id))return;
  const now=Date.now(),chat=m.chat.id,id=m.message_id;
  if(Number.isSafeInteger(update.update_id)){
    if(now-(recentUpdates.get(update.update_id)||0)<120000)return;
    remember(recentUpdates,update.update_id,now);
  }
  const text=String(m.text??m.caption??"").trim();
  const cmd=(text.match(/^\/([a-z]+)(?:@\w+)?(?:\s|$)/i)?.[1]||"").toLowerCase();
  const page=({start:"menu",menu:"menu",help:"help",limits:"limits",ping:"ping",about:"about",privacy:"privacy",download:"download",stats:"stats"})[cmd]||({"🏠 Menu":"menu","📖 Help":"help","📦 Limits":"limits","⚡ Status":"ping","ℹ️ About":"about","📥 Download":"download"})[text];
  if(page){
    if(page==="menu"){await removeOldKeyboard(env,chat);}
    await registerMenu(env);
    await showScreen(env,chat,page,String(m.from?.first_name||"there").slice(0,64));
    return;
  }
  const mode=cmd==="file"?"file":"video";
  const reel=reelURL(text)||(["retry","file","video"].includes(cmd)?reelURL(String(m.reply_to_message?.text??m.reply_to_message?.caption??"")):null);
  if(!reel&&["file","video"].includes(cmd)){await rich(env,chat,"📎 <b>"+(mode==="file"?"DOCUMENT":"VIDEO")+" MODE</b>\nSend /"+cmd+" followed by your authorized Reel URL, or reply to the original Reel with /"+cmd+".");return;}
  if(!reel){await rich(env,chat,cmd==="retry"?"🔁 <b>RETRY DOWNLOAD</b>\nReply to the original Reel message with /retry.":"🔗 <b>REEL LINK REQUIRED</b>\nSend a valid public Instagram Reel link. Use /help for instructions.",replyTo(id));return;}
  if(activeChats.has(chat)){await rich(env,chat,"⏳ <b>TRANSFER IN PROGRESS</b>\nSend the next Reel after the current transfer finishes.",replyTo(id));return;}
  if(now-(recentChats.get(chat)||0)<3500){await rich(env,chat,"⏱ <b>PLEASE TRY AGAIN SHORTLY</b>\nAvoid sending the same link repeatedly.",replyTo(id));return;}
  remember(recentChats,chat,now);activeChats.add(chat);
  let status;
  try{
    status=await rich(env,chat,"🎬 <b>YASH REEL DOWNLOADER</b>\n\n<code>● ○ ○</code> <b>Step 1/3</b>\n🔎 Fetching Reel media…",replyTo(id));
    await telegram(env,"sendChatAction",{chat_id:chat,action:"typing"});
    const key=chat+":"+mode+":"+reelCode(reel);
    const hit=getCachedFile(key);
    if(hit){
      const field=mode==="file"?"document":"video";
      const reused=await telegramRequest(env,mode==="file"?"sendDocument":"sendVideo",{chat_id:chat,[field]:hit.id,caption:"⚡ <b>YASH V4 • Cached delivery</b>",parse_mode:"HTML",...replyTo(id),...(mode==="video"?{supports_streaming:true}:{})});
      if(reused.ok){recordStat(chat,true,hit.bytes);await progress(env,chat,status,"✅ <b>INSTANT DELIVERY</b>\nTelegram reused the recently delivered file.\n📦 "+(hit.bytes/1000000).toFixed(2)+" MB");return;}
      if(!explicitFailure(reused)){await progress(env,chat,status,"⚠️ <b>DELIVERY NOT CONFIRMED</b>\nCheck your chat before trying again.");return;}
      deliveredFiles.delete(key);
    }
    const data=await instagram(reel);
    const url=data?.type==="video"?mediaURL(data.url):null;
    if(!url){recordStat(chat,false);await progress(env,chat,status,"❌ <b>VIDEO UNAVAILABLE</b>\nNo supported video was returned. Check your Reel or use /retry.",retryMarkup(reel,mode));return;}
    await progress(env,chat,status,"🎬 <b>YASH REEL DOWNLOADER</b>\n\n<code>● ● ○</code> <b>Step 2/3</b>\n📤 Transferring MP4 directly to Telegram…");
    await telegram(env,"sendChatAction",{chat_id:chat,action:mode==="file"?"upload_document":"upload_video"});
    const sent=await uploadReelFile(env,chat,url,mode,id);
    if(sent.ok){
      recordStat(chat,true,sent.bytes||0);
      if(sent.fileId)remember(deliveredFiles,key,{id:sent.fileId,bytes:sent.bytes||0,at:Date.now()});
      await progress(env,chat,status,"✅ <b>DOWNLOAD COMPLETE</b>\n\n<code>● ● ●</code> <b>Step 3/3</b>\n🎬 "+(mode==="file"?"MP4 document":"Playable MP4")+" delivered.\n📦 Size: <b>"+((sent.bytes||0)/1000000).toFixed(2)+" MB</b>\n⏱ Total: <b>"+((Date.now()-now)/1000).toFixed(1)+" s</b>");
    }
    else{
      recordStat(chat,false);
      const reason=sent.reason==="file_size_limit"?"The video exceeds the configured size limit.":sent.reason==="unknown_size_limit"||sent.reason==="stream_unavailable"?"The file exceeds the current transfer buffer limit.":sent.reason==="transfer_timeout"?"The transfer timed out. Try a shorter Reel.":sent.reason==="not_video"?"The provider did not return a video file.":sent.reason==="telegram_upload_rejected"?"Telegram rejected the upload.":"The direct media transfer could not complete.";
      await progress(env,chat,status,"❌ <b>DOWNLOAD FAILED</b>\n\n"+reason+"\n<code>"+htmlEscape(sent.reason)+"</code>\n\nReply to the original link with /retry to try again.",retryMarkup(reel,mode));
    }
  }catch{recordStat(chat,false);await progress(env,chat,status,"❌ <b>DOWNLOAD FAILED</b>\nThe media provider is temporarily unavailable. Try again later.",retryMarkup(reel,mode));}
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
		const registration=await telegramRequest(env,"setWebhook",{url:ORIGIN+WEBHOOK_PATH,secret_token:env.TELEGRAM_WEBHOOK_SECRET,allowed_updates:["message","callback_query"],max_connections:4});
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


const miniPage="<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\"><meta name=\"referrer\" content=\"no-referrer\"><meta name=\"theme-color\" content=\"#101329\"><title>YASH Downloader</title><script src=\"https://telegram.org/js/telegram-web-app.js?63\"></script><style>\n:root{color-scheme:dark;--bg:#090b1b;--text:#f5f4ff;--muted:#b1b5d2;--line:#7771b44d;--glass:#1c2340c7;--violet:#c481ff;--cyan:#76d8ff}*{box-sizing:border-box}body{margin:0;color:var(--text);background:radial-gradient(ellipse at 10% 20%,#3e176650,transparent 50%),radial-gradient(ellipse at 95% 40%,#17488e44,transparent 60%),var(--bg);font:14px/1.5 system-ui,-apple-system,sans-serif;min-height:100dvh}button,input,a{font:inherit}button,a{cursor:pointer;-webkit-tap-highlight-color:transparent}button{color:inherit}button:focus-visible,a:focus-visible,input:focus-visible{outline:2px solid #bb8cff;outline-offset:3px}button:disabled{opacity:.65;cursor:wait}a{color:#c79bff;text-decoration:none}main{max-width:540px;margin:auto;padding:16px 14px calc(105px + env(safe-area-inset-bottom))}header{display:flex;justify-content:space-between;align-items:center;color:#a6aac8;font-size:11px;letter-spacing:1.3px;font-weight:700}header span:first-child{color:#e9e6ff}.dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#91a8ff;margin-right:5px}.hero{position:relative;text-align:center;padding:24px 0 19px;overflow:hidden}.halo{position:absolute;z-index:-1;left:7%;top:34px;width:86%;height:190px;border-radius:50% 50% 0 0;background:linear-gradient(140deg,#2962f34d,#af43ea55,transparent 73%);border-top:1px solid #a16bff8c;box-shadow:0 -12px 60px #5d34d333}.logo{margin:0 auto 12px;width:80px;height:80px;display:grid;place-items:center;border:1px solid #f1b8ff;border-radius:25px;background:linear-gradient(145deg,#bd55e8,#452a9f 46%,#142453 70%,#00a9df);box-shadow:inset 0 0 15px #bca2ff77,0 0 28px #8d45f77a}.logo svg{width:48px;height:48px;filter:drop-shadow(0 2px 6px #29234c)}h1{font-size:clamp(27px,7.1vw,41px);font-weight:850;letter-spacing:-1.7px;line-height:1.08;margin:7px 0;font-style:italic}h1 em{font-style:inherit;background:linear-gradient(90deg,#a476ff,#e880ea);background-clip:text;-webkit-text-fill-color:transparent}.hero p{color:var(--muted);font-size:13px;margin:10px 0 13px}.tag{display:inline-flex;gap:7px;align-items:center;border-radius:99px;padding:6px 14px;border:1px solid #d56bce83;background:#40305e40;font-weight:650;font-size:12px}.tag svg{color:#f08ad9}.stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:4px 0 19px}.stat{padding:12px 5px;text-align:center;border-radius:17px;border:1px solid #b39bd044;background:linear-gradient(145deg,#5d307b81,#252b4ce0);box-shadow:inset 0 1px #ffffff18}.stat:nth-child(2){background:linear-gradient(145deg,#2a4973b5,#202747)}.stat:nth-child(3){background:linear-gradient(145deg,#664c7866,#252944)}.stat strong{display:block;font-size:21px;letter-spacing:-.6px}.stat small{display:block;color:#c2c7df;font-size:10px}.ico{width:20px;height:20px;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;fill:none;vertical-align:middle;flex-shrink:0}.stat .ico{color:#c98bff;width:23px;height:23px}.stat:nth-child(2) .ico{color:#74c9ff}.stat:nth-child(3) .ico{color:#f8d47d}.card{border:1px solid var(--line);border-radius:21px;background:linear-gradient(145deg,#262747c9,#151b34e8);box-shadow:inset 0 1px 0 #ffffff10,0 8px 25px #0002;padding:14px;margin-bottom:13px}.inputcard{padding:16px;background:linear-gradient(145deg,#322b54c9,#1b233fe8);border-color:#a388df6b}.inputrow{display:flex;align-items:center;gap:8px;border:1px solid #a991d49c;background:#292d488f;border-radius:15px;padding:6px 7px 6px 12px}.inputrow>.ico{color:#b2a4db}.inputrow input{width:100%;min-width:0;background:none;border:0;outline:none;color:#fff;font-size:13px;padding:9px 0}.inputrow input::placeholder{color:#b1b2cb}.paste{display:grid;place-items:center;width:40px;height:40px;flex-shrink:0;background:#674c9e77;border:1px solid #b18cf16b;border-radius:12px}.cta{display:flex;justify-content:center;align-items:center;gap:9px;width:100%;padding:13px 12px;border-radius:99px;margin-top:13px;background:linear-gradient(105deg,#ce5bfb,#8035ee 32%,#5144f7 65%,#199de9);border:1px solid #d9acff9c;box-shadow:inset 0 1px 5px #ffffff40,0 5px 26px #7b3af74d;font-weight:800;font-size:18px;min-height:49px}.cta:active{transform:scale(.98)}.modes{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px}.pill{display:flex;align-items:center;justify-content:center;gap:7px;padding:10px 5px;border:1px solid #7978ae55;border-radius:99px;background:#252744;font-weight:650;font-size:12px}.pill[aria-pressed=true]{background:linear-gradient(145deg,#63338c,#302957);border-color:#c896ff}.pill .ico{color:#cc84ff}.pill:nth-child(2) .ico{color:#70d2ff}.caption{font-size:12px;color:var(--muted);margin:0 0 10px}.heading{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px}.heading h2{font-size:17px;margin:0;letter-spacing:-.4px}.heading h2 svg{color:#c58aff;margin-right:4px}.link{border:0;background:none;color:#d19bff;font-size:12px;padding:5px}.empty{text-align:center;padding:18px 8px;color:var(--muted)}.empty .ico{display:block;margin:0 auto 8px;width:30px;height:30px;color:#9a89cd}.record{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #ffffff12}.record:last-child{border:0}.thumb{width:68px;height:46px;flex-shrink:0;border-radius:10px;background:linear-gradient(155deg,#9b71ca,#3a378c 65%,#162745);display:grid;place-items:center}.thumb .ico{width:24px;height:24px}.record b{display:block;font-size:13px}.record small{color:var(--muted);font-size:11px}.record .done{margin-left:auto;color:#80e6b6;font-size:11px;font-weight:700}.quick{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.tile{border:1px solid #7faaff50;border-radius:16px;padding:12px 6px;text-align:left;background:linear-gradient(140deg,#2154809c,#202d53);font-weight:700;font-size:12px;display:flex;flex-direction:column;gap:7px;min-width:0}.tile:nth-child(2){background:linear-gradient(140deg,#693289b3,#30234b);border-color:#b987df50}.tile .ico{color:#7ce4ff}.tile:nth-child(2) .ico{color:#d1a5ff}.tile span{display:flex;justify-content:space-between;align-items:center}.dock{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:min(100%,540px);padding:9px 10px calc(10px + env(safe-area-inset-bottom));background:#151a32f5;border:1px solid #8274b345;border-radius:23px 23px 0 0;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;z-index:10;backdrop-filter:blur(16px)}.dock button{display:flex;flex-direction:column;align-items:center;gap:5px;border:0;background:none;padding:9px 2px;border-radius:15px;font-size:10px;min-height:55px}.dock button.active{background:linear-gradient(145deg,#b358f9,#6135e4);box-shadow:inset 0 0 0 1px #d7b8ff88,0 3px 15px #8256ff42}.dock .ico{width:22px;height:22px}.pane[hidden],#status[hidden]{display:none!important}.pane>h2{margin:20px 0 12px;font-size:23px}.status{border-color:#9077e282}.status strong{display:block;font-size:15px}.status p{margin:5px 0;color:var(--muted);font-size:12px}.progress{height:5px;border-radius:9px;background:#ffffff15;overflow:hidden;margin:12px 0 4px}.progress i{display:block;width:45%;height:100%;background:linear-gradient(90deg,#ad65ff,#2ac5ef);border-radius:9px;animation:flow 1.3s ease-in-out infinite alternate}.status.complete .progress i{width:100%;animation:none;background:#63d9ac}.status.error .progress{display:none}@keyframes flow{from{transform:translateX(-90%)}to{transform:translateX(220%)}}details{border-bottom:1px solid #ffffff15;padding:11px 0}details:last-child{border:0}summary{font-weight:700;cursor:pointer}details p{font-size:13px;color:var(--muted)}.secondary{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;border:1px solid #a092d35c;border-radius:13px;padding:12px;margin-top:10px;background:#343154;color:#f1edff;font-weight:650}.danger{color:#ffadb7}.setting{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0}.setting input{accent-color:#af6fff;width:20px;height:20px}.note{color:#aab1ce;font-size:11px;line-height:1.6;text-align:center;margin:15px 5px}body.low-motion *,body.low-motion *:before{animation:none!important;transition:none!important}@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}@media(max-width:350px){main{padding-left:10px;padding-right:10px}.card{padding:11px}.stat strong{font-size:18px}.tile{font-size:11px}}\n</style></head><body><svg width=\"0\" height=\"0\" style=\"position:absolute\" aria-hidden=\"true\"><defs>\n<symbol id=\"i-download\" viewBox=\"0 0 24 24\"><path d=\"M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4\"/></symbol><symbol id=\"i-link\" viewBox=\"0 0 24 24\"><path d=\"m10 13 4-4m-7 6-1 1a4 4 0 0 0 6 6l4-4a4 4 0 0 0 0-6M8 12a4 4 0 0 1 0-6l4-4a4 4 0 0 1 6 6l-1 1\" transform=\"translate(0 -1)\"/></symbol><symbol id=\"i-copy\" viewBox=\"0 0 24 24\"><rect x=\"6\" y=\"6\" width=\"14\" height=\"15\" rx=\"2\"/><path d=\"M4 17H3V3h12\"/></symbol><symbol id=\"i-video\" viewBox=\"0 0 24 24\"><rect x=\"2\" y=\"5\" width=\"14\" height=\"14\" rx=\"3\"/><path d=\"m16 10 6-4v12l-6-4\"/></symbol><symbol id=\"i-file\" viewBox=\"0 0 24 24\"><path d=\"M5 2h9l5 5v15H5zM14 2v6h5M8 13h8M8 17h8\"/></symbol><symbol id=\"i-zap\" viewBox=\"0 0 24 24\"><path d=\"m13 2-9 12h7l-1 8 10-12h-8z\"/></symbol><symbol id=\"i-clock\" viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 6v6l4 2\"/></symbol><symbol id=\"i-shield\" viewBox=\"0 0 24 24\"><path d=\"m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6zM8 12l3 3 5-6\"/></symbol><symbol id=\"i-history\" viewBox=\"0 0 24 24\"><path d=\"M3 11a9 9 0 1 1 3 8M3 4v7h7M12 7v5l4 2\"/></symbol><symbol id=\"i-play\" viewBox=\"0 0 24 24\"><path d=\"m8 4 13 8-13 8z\"/></symbol><symbol id=\"i-book\" viewBox=\"0 0 24 24\"><path d=\"M12 5c-3-2-6-2-10-2v16c4 0 7 0 10 2 3-2 6-2 10-2V3c-4 0-7 0-10 2zM12 5v16\"/></symbol><symbol id=\"i-star\" viewBox=\"0 0 24 24\"><path d=\"m12 2 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z\"/></symbol><symbol id=\"i-help\" viewBox=\"0 0 24 24\"><path d=\"M3 13v-2a9 9 0 0 1 18 0v2M3 13v5h4v-7H3m18 2v5h-4v-7h4M17 18c0 3-3 4-5 4\"/></symbol><symbol id=\"i-home\" viewBox=\"0 0 24 24\"><path d=\"m2 11 10-9 10 9M5 9v13h5v-7h4v7h5V9\"/></symbol><symbol id=\"i-grid\" viewBox=\"0 0 24 24\"><rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/></symbol><symbol id=\"i-settings\" viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"m9 2 6 0 1 4 4 1 2 5-3 3 1 4-5 3-3-3-4 2-4-4 2-4-3-3 3-5 4 1z\"/></symbol><symbol id=\"i-instagram\" viewBox=\"0 0 24 24\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M17 7h.01\"/></symbol>\n</defs></svg><main><header><span>YASH / DOWNLOADER</span><span><i class=\"dot\"></i>MINI APP</span></header>\n<section class=\"pane\" id=\"home\"><div class=\"hero\"><div class=\"halo\"></div><div class=\"logo\"><svg class=\"ico\"><use href=\"#i-download\"/></svg></div><h1>YASH <em>Downloader</em></h1><p>Instagram Reels, directly in your Telegram chat.</p><div class=\"tag\"><svg class=\"ico\"><use href=\"#i-instagram\"/></svg> Instagram Reels Downloader</div></div>\n<div class=\"stats\"><div class=\"stat\"><svg class=\"ico\"><use href=\"#i-zap\"/></svg><strong id=\"count\">0</strong><small>Reels delivered</small></div><div class=\"stat\"><svg class=\"ico\"><use href=\"#i-download\"/></svg><strong id=\"total\">0 MB</strong><small>Total delivered</small></div><div class=\"stat\"><svg class=\"ico\"><use href=\"#i-clock\"/></svg><strong id=\"last\">—</strong><small>Last transfer</small></div></div>\n<form class=\"card inputcard\" id=\"downloadform\"><div class=\"inputrow\"><svg class=\"ico\"><use href=\"#i-link\"/></svg><input id=\"reel\" type=\"url\" inputmode=\"url\" placeholder=\"Paste Instagram Reel URL here…\" aria-label=\"Instagram Reel link\" required maxlength=\"2048\" autocomplete=\"off\"><button class=\"paste\" type=\"button\" id=\"paste\" aria-label=\"Paste link\"><svg class=\"ico\"><use href=\"#i-copy\"/></svg></button></div><button class=\"cta\" id=\"submit\" type=\"submit\"><svg class=\"ico\"><use href=\"#i-download\"/></svg><span>Download Reel</span></button></form>\n<div class=\"modes\"><button class=\"pill\" id=\"video\" aria-pressed=\"true\"><svg class=\"ico\"><use href=\"#i-video\"/></svg> Video</button><button class=\"pill\" id=\"file\" aria-pressed=\"false\"><svg class=\"ico\"><use href=\"#i-file\"/></svg> MP4 File</button></div>\n<div class=\"card status\" id=\"status\" hidden aria-live=\"polite\"><strong id=\"statusTitle\"></strong><p id=\"statusBody\"></p><div class=\"progress\"><i></i></div><button class=\"secondary\" id=\"openChat\" hidden>Open Telegram chat</button></div>\n<div class=\"card\"><div class=\"heading\"><h2><svg class=\"ico\"><use href=\"#i-history\"/></svg> Recent Downloads</h2><button class=\"link\" data-go=\"downloads\">See All ›</button></div><div id=\"recent\"></div></div>\n<div class=\"quick\"><button class=\"tile\" data-go=\"tools\"><svg class=\"ico\"><use href=\"#i-book\"/></svg><span>How to Use ›</span></button><button class=\"tile\" data-go=\"features\"><svg class=\"ico\"><use href=\"#i-star\"/></svg><span>Features ›</span></button><button class=\"tile\" data-go=\"support\"><svg class=\"ico\"><use href=\"#i-help\"/></svg><span>Help ›</span></button></div><p class=\"note\">Only download public Reels you own or have permission to save. History and statistics are stored on this device.</p></section>\n<section class=\"pane\" id=\"downloads\" hidden><h2>Downloads</h2><div class=\"card\"><div class=\"heading\"><h2>Delivery history</h2><button class=\"link danger\" id=\"clear\">Clear</button></div><div id=\"history\"></div></div><p class=\"caption\">Files are delivered in your bot chat. This list contains local delivery records, not stored video files.</p><button class=\"secondary\" data-go=\"home\">Download another Reel</button></section>\n<section class=\"pane\" id=\"tools\" hidden><h2>Tools &amp; Guide</h2><div class=\"card\" id=\"guide\"><div class=\"heading\"><h2>How it works</h2></div><p>1. Copy the link of your authorized public Instagram Reel.</p><p>2. Paste it and choose Video or MP4 File.</p><p>3. Tap Download Reel and check your bot chat.</p></div><div class=\"card\" id=\"features\"><div class=\"heading\"><h2>Features</h2></div><details open><summary>Direct MP4 delivery</summary><p>Playable video or document, delivered to your own Telegram chat.</p></details><details><summary>Transfer limits</summary><p>Known-size files: up to 49 MB. Unknown-size files: up to 16 MB. Media provider and runtime timeouts can apply.</p></details><details><summary>Download progress</summary><p>The Mini App shows request status, not an invented percentage or speed.</p></details></div><div class=\"card\" id=\"support\"><h2>Help &amp; FAQ</h2><details><summary>Why did a transfer fail?</summary><p>Check that the Reel is public and authorized. Try a shorter video or reopen the Mini App if your session expired.</p></details><details><summary>Where is my file?</summary><p>Open the Instavideo_robot chat to see the delivered video or document.</p></details><button class=\"secondary\" id=\"helpBot\">Open bot chat</button></div></section>\n<section class=\"pane\" id=\"settings\" hidden><h2>Settings</h2><div class=\"card\"><div class=\"setting\"><div><b>Save local history</b><div class=\"caption\">Keep delivery records on this device</div></div><input type=\"checkbox\" id=\"saveHistory\" checked aria-label=\"Save local history\"></div><div class=\"setting\"><div><b>Reduce motion</b><div class=\"caption\">Disable animated transfer indicator</div></div><input type=\"checkbox\" id=\"motion\" aria-label=\"Reduce motion\"></div><button class=\"secondary danger\" id=\"reset\">Clear local data</button></div><div class=\"card\"><h2>Privacy</h2><p class=\"caption\">Telegram session data is verified by the server before sending a file. Your bot token is never sent to the Mini App. This device stores only delivery metadata, not Reel URLs or credentials.</p><p class=\"caption\">Version: Violet Glass 1.0</p></div><a href=\"/\" class=\"secondary\">Open original website</a></section></main>\n<nav class=\"dock\" aria-label=\"Navigation\"><button class=\"active\" data-go=\"home\"><svg class=\"ico\"><use href=\"#i-home\"/></svg>Home</button><button data-go=\"downloads\"><svg class=\"ico\"><use href=\"#i-download\"/></svg>Downloads</button><button data-go=\"tools\"><svg class=\"ico\"><use href=\"#i-grid\"/></svg>Tools</button><button data-go=\"settings\"><svg class=\"ico\"><use href=\"#i-settings\"/></svg>Settings</button></nav>\n<script>\n(function(){\"use strict\";const $=id=>document.getElementById(id);const tg=window.Telegram&&window.Telegram.WebApp;try{tg?.ready();tg?.expand();tg?.setHeaderColor(\"#101329\");tg?.setBackgroundColor(\"#090b1b\");tg?.setBottomBarColor(\"#151a32\");}catch{}let mode=\"video\",busy=false;const key=\"yash-mini-history-v1\",prefsKey=\"yash-mini-prefs-v1\";function read(k,f){try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}}function write(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}let records=read(key,[]);if(!Array.isArray(records))records=[];records=records.filter(x=>x&&Number.isFinite(x.bytes)&&Number.isFinite(x.ms)&&Number.isFinite(x.at)).slice(0,50);let prefs=read(prefsKey,{save:true,motion:false});if(!prefs||typeof prefs!==\"object\")prefs={save:true,motion:false};function haptic(){try{tg?.HapticFeedback?.selectionChanged()}catch{}}function switchPane(p){const anchor=[\"features\",\"support\"].includes(p)?p:null;const target=anchor?\"tools\":p;document.querySelectorAll(\".pane\").forEach(el=>el.hidden=el.id!==target);document.querySelectorAll(\".dock button\").forEach(el=>{el.classList.toggle(\"active\",el.dataset.go===target);el.setAttribute(\"aria-current\",el.dataset.go===target?\"page\":\"false\")});window.scrollTo(0,0);if(anchor)$(anchor).scrollIntoView({block:\"start\"});haptic()}document.querySelectorAll(\"[data-go]\").forEach(b=>b.addEventListener(\"click\",()=>switchPane(b.dataset.go)));function choose(m){mode=m;$(\"video\").setAttribute(\"aria-pressed\",String(m===\"video\"));$(\"file\").setAttribute(\"aria-pressed\",String(m===\"file\"));haptic()}$(\"video\").onclick=()=>choose(\"video\");$(\"file\").onclick=()=>choose(\"file\");$(\"paste\").onclick=async()=>{try{const t=await navigator.clipboard.readText();if(t)$(\"reel\").value=t;else $(\"reel\").focus()}catch{$(\"reel\").focus();showStatus(\"Paste your link\",\"Long-press the input field and select Paste.\",\"error\")}};function fmt(n){return n>=1000000000?(n/1000000000).toFixed(2)+\" GB\":(n/1000000).toFixed(n===0?0:1)+\" MB\"}function render(){const bytes=records.reduce((a,r)=>a+r.bytes,0);$(\"count\").textContent=records.length;$(\"total\").textContent=fmt(bytes);$(\"last\").textContent=records.length?(records[0].ms/1000).toFixed(1)+\"s\":\"—\";for(const [id,list] of [[\"recent\",records.slice(0,2)],[\"history\",records]]){const root=$(id);root.replaceChildren();if(!list.length){const e=document.createElement(\"div\");e.className=\"empty\";e.textContent=\"No downloads yet. Your delivered Reels will appear here.\";root.append(e);continue}for(const r of list){const row=document.createElement(\"div\");row.className=\"record\";const thumb=document.createElement(\"span\");thumb.className=\"thumb\";thumb.textContent=r.mode===\"file\"?\"MP4\":\"▶\";const t=document.createElement(\"div\"),b=document.createElement(\"b\"),s=document.createElement(\"small\"),d=document.createElement(\"span\");b.textContent=r.mode===\"file\"?\"Instagram Reel • File\":\"Instagram Reel • Video\";s.textContent=fmt(r.bytes)+\" · \"+new Date(r.at).toLocaleDateString();d.className=\"done\";d.textContent=\"✓ Sent\";t.append(b,s);row.append(thumb,t,d);root.append(row)}}}function showStatus(title,body,state){$(\"status\").hidden=false;$(\"status\").className=\"card status \"+state;$(\"statusTitle\").textContent=title;$(\"statusBody\").textContent=body;$(\"openChat\").hidden=state!==\"complete\"&&!(!tg?.initData&&state===\"error\")}function openBot(){try{if(tg?.initData){tg.close();return}}catch{}location.href=\"https://t.me/Instavideo_robot\"}$(\"openChat\").onclick=openBot;$(\"helpBot\").onclick=openBot;function validURL(value){try{const u=new URL(value);return u.protocol===\"https:\"&&[\"instagram.com\",\"www.instagram.com\"].includes(u.hostname)&&!u.username&&!u.password&&!u.port&&/^\\/reel\\/[A-Za-z0-9_-]+\\/?$/.test(u.pathname)?(\"https://www.instagram.com\"+u.pathname):null}catch{return null}}$(\"downloadform\").onsubmit=async e=>{e.preventDefault();if(busy)return;const url=validURL($(\"reel\").value.trim());if(!url){showStatus(\"Invalid Reel link\",\"Paste an authorized public Instagram Reel URL.\",\"error\");return}if(!tg?.initData){showStatus(\"Open inside Telegram\",\"Start the bot and tap Downloader to send the file directly to your chat.\",\"error\");return}busy=true;const selected=mode,start=Date.now();$(\"submit\").disabled=true;$(\"submit\").querySelector(\"span\").textContent=\"Processing…\";showStatus(\"Transferring Reel…\",\"Fetching the source and sending your MP4. Keep this Mini App open.\",\"working\");try{tg.enableClosingConfirmation?.();const res=await fetch(\"/mini/download\",{method:\"POST\",headers:{\"Content-Type\":\"application/json\"},body:JSON.stringify({initData:tg.initData,url,mode:selected})});const j=await res.json();if(!res.ok||!j.ok)throw new Error(j.error||\"Transfer failed.\");const record={at:Date.now(),bytes:Number(j.bytes)||0,ms:Date.now()-start,mode:selected};if(prefs.save){records.unshift(record);records=records.slice(0,50);write(key,records);render()}showStatus(\"Download complete ✓\",fmt(record.bytes)+\" · Delivered as \"+(selected===\"file\"?\"MP4 file\":\"playable video\")+\". Check your Telegram chat.\",\"complete\");try{tg.HapticFeedback?.notificationOccurred(\"success\")}catch{}}catch(e){showStatus(\"Transfer not confirmed\",e.message===\"Failed to fetch\"?\"Connection interrupted. Check your bot chat before retrying.\":e.message,\"error\");try{tg.HapticFeedback?.notificationOccurred(\"error\")}catch{}}finally{busy=false;$(\"submit\").disabled=false;$(\"submit\").querySelector(\"span\").textContent=\"Download Reel\";try{tg.disableClosingConfirmation?.()}catch{}}};function clearRecords(){records=[];write(key,records);render()}$(\"clear\").onclick=()=>{if(confirm(\"Clear this device's download history?\"))clearRecords()};$(\"reset\").onclick=()=>{if(confirm(\"Clear history and reset preferences?\")){clearRecords();prefs={save:true,motion:false};write(prefsKey,prefs);applyPrefs()}};function applyPrefs(){$(\"saveHistory\").checked=prefs.save!==false;$(\"motion\").checked=!!prefs.motion;document.body.classList.toggle(\"low-motion\",!!prefs.motion)}$(\"saveHistory\").onchange=e=>{prefs.save=e.target.checked;write(prefsKey,prefs)};$(\"motion\").onchange=e=>{prefs.motion=e.target.checked;write(prefsKey,prefs);applyPrefs()};applyPrefs();render();try{tg?.BackButton?.onClick(()=>switchPane(\"home\"));tg?.SettingsButton?.onClick(()=>switchPane(\"settings\"))}catch{}})();\n</script></body></html>";
const miniInFlight=new Set(),miniRecent=new Map();
async function miniUser(initData,env){
  if(typeof initData!=="string"||initData.length>8192||!configured(env))return null;
  try{
    const params=new URLSearchParams(initData),hash=params.get("hash");
    if(!/^[0-9a-f]{64}$/i.test(hash||""))return null;
    const entries=[...params.entries()];if(new Set(entries.map(x=>x[0])).size!==entries.length)return null;
    const auth=Number(params.get("auth_date")),now=Math.floor(Date.now()/1000);
    if(!Number.isSafeInteger(auth)||auth<now-3600||auth>now+60)return null;
    params.delete("hash");params.sort();
    const check=[...params.entries()].map(([k,v])=>k+"="+v).join("\n");
    const enc=new TextEncoder(),alg={name:"HMAC",hash:"SHA-256"};
    const seed=await crypto.subtle.importKey("raw",enc.encode("WebAppData"),alg,false,["sign"]);
    const secret=await crypto.subtle.sign("HMAC",seed,enc.encode(env.TELEGRAM_BOT_TOKEN.trim()));
    const key=await crypto.subtle.importKey("raw",secret,alg,false,["verify"]);
    const sig=new Uint8Array(hash.match(/../g).map(x=>parseInt(x,16)));
    if(!await crypto.subtle.verify("HMAC",key,sig,enc.encode(check)))return null;
    const user=JSON.parse(params.get("user")||"null");
    return user&&Number.isSafeInteger(user.id)&&user.id>0&&!user.is_bot?user.id:null;
  }catch{return null;}
}
async function miniRoutes(request,env,u){
  if(u.pathname==="/mini"){
    if(!["GET","HEAD"].includes(request.method))return json({ok:false,error:"Method not allowed"},405);
    return new Response(request.method==="HEAD"?null:miniPage,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; script-src 'unsafe-inline' https://telegram.org; style-src 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'self'; frame-ancestors 'self' https://web.telegram.org https://*.telegram.org"}});
  }
  if(request.method!=="POST")return json({ok:false,error:"Method not allowed"},405);
  if(request.headers.get("Origin")!==ORIGIN||!request.headers.get("Content-Type")?.startsWith("application/json"))return json({ok:false,error:"Invalid request origin or format"},403);
  if(Number(request.headers.get("Content-Length")||0)>16384)return json({ok:false,error:"Request too large"},413);
  let body;
  try{const reader=request.body.getReader(),chunks=[];let size=0;while(true){const next=await reader.read();if(next.done)break;size+=next.value.byteLength;if(size>16384){await reader.cancel();return json({ok:false,error:"Request too large"},413);}chunks.push(next.value);}const merged=new Uint8Array(size);let offset=0;for(const c of chunks){merged.set(c,offset);offset+=c.byteLength;}body=JSON.parse(new TextDecoder().decode(merged));}catch{return json({ok:false,error:"Invalid request"},400);}
  const chat=await miniUser(body?.initData,env);
  if(!chat)return json({ok:false,error:"Telegram session expired or invalid. Reopen the Mini App from your bot."},401);
  if(typeof body.url!=="string"||body.url.length>2048||!["video","file"].includes(body.mode))return json({ok:false,error:"Invalid Reel or delivery mode"},400);
  const reel=reelURL(body.url);
  if(!reel)return json({ok:false,error:"Public Instagram Reel URL required"},400);
  if(miniInFlight.has(chat)||activeChats.has(chat)||Date.now()-(miniRecent.get(chat)||0)<3500)return json({ok:false,error:"A transfer is active or was just requested. Check your chat."},429);
  miniInFlight.add(chat);activeChats.add(chat);remember(miniRecent,chat,Date.now());
  try{
    const data=await instagram(reel),url=data?.type==="video"?mediaURL(data.url):null;
    if(!url)return json({ok:false,error:"The provider did not return a supported public Reel."},502);
    const result=await uploadReelFile(env,chat,url,body.mode);
    if(!result.ok){
      const errors={file_size_limit:"Video exceeds 49 MB.",unknown_size_limit:"Unknown-size file exceeds 16 MB.",stream_unavailable:"File exceeds the available transfer buffer.",transfer_timeout:"Transfer timed out.",telegram_upload_rejected:"Telegram rejected the upload. Start the bot and try a shorter Reel."};
      return json({ok:false,error:errors[result.reason]||"Direct upload could not be confirmed. Check your bot chat before retrying."},502);
    }
    return json({ok:true,bytes:result.bytes||0});
  }catch{return json({ok:false,error:"Media provider or transfer unavailable. Check your chat before retrying."},502);}
  finally{miniInFlight.delete(chat);activeChats.delete(chat);}
}

export default {
  async fetch(request, env, ctx) {
    const u = new URL(request.url);
    if (u.pathname === "/mini" || u.pathname === "/mini/download") return miniRoutes(request,env,u);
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
