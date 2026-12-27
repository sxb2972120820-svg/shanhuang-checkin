const CACHE_NAME = 'shanhuang-cute-v28';
const ASSETS = [
  './',
  './index.html',
  './css/style.css?v=28',
  './css/park.css?v=28',
  './css/journal.css?v=28',
  './css/closet.css?v=28',
  './css/garden.css?v=28',
  './css/coach.css?v=28',
  './css/backup.css?v=28',
  './css/studio.css?v=28',
  './css/friends.css?v=28',
  './css/offline.css?v=28',
  './css/lookup.css?v=28',
  './css/week.css?v=28',
  './css/interval.css?v=28',
  './js/park.js',
  './js/tailor.js?v=28',
  './js/palette.js?v=28',
  './js/outfits.js?v=28',
  './js/props.js?v=28',
  './js/recess.js?v=28',
  './js/daydream.js?v=28',
  './js/tricks.js?v=28',
  './js/bunny.js?v=28',
  './js/diary.js?v=28',
  './js/botany.js?v=28',
  './js/fauna.js?v=28',
  './js/friends.js?v=28',
  './js/garden.js?v=28',
  './js/prints.js?v=28',
  './js/studio.js?v=28',
  './js/lookup.js?v=28',
  './js/week-art.js?v=28',
  './js/week.js?v=28',
  './js/journal.js?v=28',
  './js/interval.js?v=28',
  './js/coach.js?v=28',
  './js/archive.js?v=28',
  './js/backup.js?v=28',
  './js/offline.js?v=28',
  './js/drafts.js?v=28',
  './js/app.js?v=28',
  './manifest.json',
  './icons/favicon.svg',
  './icons/icon-180.png',
  './icons/icon-512.png',
  './icons/gacha.svg',
  './icons/rabbit-looks.webp',
  './icons/rabbit-tones.webp',
  './icons/park.webp',
  './icons/park-summer.webp',
  './icons/park-autumn.webp',
  './icons/park-winter.webp',
  './icons/stand.webp',
  './icons/rabbit-base.webp'
];

// 发布时按文件内容更新下面的清单。文本统一按 UTF-8 和 LF 核对。
const EXPECTED = {
  "index.html": "7205058df7e0ff1b75e75db212fe14df708519bef7940a0de20b2a4406fb5e9f",
  "css/style.css": "5e165c77940141b01428aa41c5000d4dbe895c17c16f9b17768c18aa9777ee08",
  "css/park.css": "974ec96eb4e71be4d3f7ad1fbbfad6b03fde7e0aafbbf2cd6ee1a1bc4e649506",
  "css/journal.css": "eebb34077f9fb931fcd5596536406a4ac8db508f558180124f54bfd1da11b8e9",
  "css/closet.css": "5a52e3635817591ce25d51dc5e6a6b1302c2469df83a59f406573bb1b4fa8793",
  "css/garden.css": "27382c5264572c55e007e37d79ad9686cbf23ff029e971a0f6a2d61f5bf1a26b",
  "css/coach.css": "fa98f72e8f5d8beee5b4045162f12809c3c0c9a254ae59ce59565cc751a5d94a",
  "css/backup.css": "fa20392dde855484932cbed06cd6c170434de301954012a0fa23a669f9386cbf",
  "css/studio.css": "dbb672c63a1830b8d80287c9f5a42b7e0c4eac10e0df3fe8c756845bd1a90694",
  "css/friends.css": "ec06cf6d96076afff535d7e4c854378c1823e9dce647c6c4c322d089a189f358",
  "css/offline.css": "ba8fef5ad34031af42516cce2b39ae12cec5e54b849bb8e342bf2ce286ead388",
  "css/lookup.css": "cda5ff0aa64ed80e09fffbccecebd09688affe8ba6951977c71021c2183cd602",
  "css/week.css": "63db98bd27102c2c6c8ca3ee1cdfad4a028f5701706ce02fa0b2ef336b52b738",
  "css/interval.css": "3b9246fce0c11fe0e94ca61704adc961d96df1c65f12a507dd314c50203f6bcf",
  "js/park.js": "76afb5c58f38673e05b081ddb3baa84c74195c3dc9bef0b72dccba97b97c2259",
  "js/tailor.js": "8e742cf7ff29af00f7b219bd09aba2410432d334bbc8a630b44b74a89a46af93",
  "js/palette.js": "d7c7226e556461fa737d20dbbf9e8890515e73c7754afd2c09508796fdcbadc1",
  "js/outfits.js": "a9434719805a903b7248227caedce8949f0f00d544826460face27d5a349570c",
  "js/props.js": "c2fb08d93d607e644be875e330af090107282b86b158fbbb508ee02a860df2a1",
  "js/recess.js": "6ed854746c8d8d2dca5b07be4d2404c95132d97a6bdbd373b8c72e391fb7f685",
  "js/daydream.js": "c22f38c74c504b6eaf32778214c90bb3e3425bc8cdc04bbddbdb997d38dc6947",
  "js/tricks.js": "97c6db5956419fc732ec081c694dd50ec3dc69bd27d9f8090f56e3fcfcae2d3b",
  "js/bunny.js": "cd4560a907869b50a4b67dc9a019d2823206d280d5a143df86b24c69ae6e39ca",
  "js/diary.js": "9e3a837cc015e46e6d93e6d2230e8bef392f41139a5600cd0e5887bfef299960",
  "js/botany.js": "c394440fdfbd85251549898fab432ea0cc38e22717935b001cf230aa83a164b5",
  "js/fauna.js": "ace0deff157b950dbdfa5000bef54be0c4a0d604add6c6a17cf199e2924f1bba",
  "js/friends.js": "a81c9451865f6ec3fbfb957cc558b8d0b2b66c89b24dab38e795321aaa61a65f",
  "js/garden.js": "2e2422a2f8b52a88bfbb8bbd8a9c2fb32b4320e294a281b940416115584176d7",
  "js/prints.js": "12467d8170110302162543eac1e166bc6da137f00b0e9846d1cb9d4827260cf7",
  "js/studio.js": "569bf02312550794e7670bc592c4a9d989ab6829a3b2915640061813e1319c62",
  "js/lookup.js": "2fd38f102fcbf1a9c31f56c2afc6917d6f319d14ed6a6ebf3e858066516727bd",
  "js/week-art.js": "e166658346a0c8ddff3130c343697140ab04d7387886875a30190515638a45c7",
  "js/week.js": "514556fbb881afa90cfcfb71466d0af2141addc49624d667c52aeb5e91e5b019",
  "js/journal.js": "ecc8193e87a053434be5767ff0ef48a2ae9029f4f8e2d137d478afef262515ac",
  "js/interval.js": "6f3d3c30c4733f3e8de862fe6a6c1c7f0367ad7cecb22afc43694fe2ba95fc6d",
  "js/coach.js": "d30d5012e72c988b5b5d008fa2c466678384fb5db9c09bba782033e45f5171c6",
  "js/archive.js": "bf91724571239850b1b4508985d94bd2ea7be0da61a2b91640c62b13adc2302e",
  "js/backup.js": "5fc79435b0a8501db482255f41905283984ca9251c38d8bcfa768be4f4d72956",
  "js/offline.js": "bd47f73b565e9e6ac109442b77d11b2d5b6a1e42d498e7e0dcae78ba5d89e002",
  "js/drafts.js": "1ce6083bd2f4372dd0d9562767932d5c7bd096c81f2414bc8879f6e6c3916d43",
  "js/app.js": "345ffb6cc0d26fa4b87880c2b7dfa620a35302714ee5e5e264e419019aed98fe",
  "manifest.json": "e8630cfc6fd42e4097e9d139b241be41884a28b966203b3a4cf5f59db5dfeec7",
  "icons/favicon.svg": "7488a3b50607f81a86664fcab96a548bb1f9e1921e2fdda77029499388a431b0",
  "icons/icon-180.png": "e5030527cc603f1b3e1908a3baa0730b8dbf14736e86edef90ec5f633ce14d90",
  "icons/icon-512.png": "f252d0b4e388caff6e4e27cf4a228f1b94015e94b767664fc83c8b553ab2a080",
  "icons/gacha.svg": "fb2ad40f240ceed96ae75dd9c8688de4dd1656ad2b6011d82d6bd364e56e9ea3",
  "icons/rabbit-looks.webp": "ae133fea633d3d8beec3801b9e118e938b565f434d4ef6cc945583cfd8c558b8",
  "icons/rabbit-tones.webp": "cd67dbebb6f4a8ccb999ee8170bc6567c04c7fb3aa9f87c2786ea2c901b6ba1b",
  "icons/park.webp": "18bf7772ebd6822e32815f9eff8b1fad5c2d916778b02080867defe36ab2c1d5",
  "icons/park-summer.webp": "03060d77cd87f018f1499011fa2e802073d2acb2806d0d2b364d0ab636bdf298",
  "icons/park-autumn.webp": "97e1849f4448ff9e97c575c0de16c5dd63f3e972c1e5a342c69a8a095f14d34d",
  "icons/park-winter.webp": "ae1e5e692a71846089975f6208adc66aa80027a1ddc4ac7968fb310662b4f10e",
  "icons/stand.webp": "77def2408fc7fb7e919f152cb12418004269c55579855de7ac28d66dd2858f4d",
  "icons/rabbit-base.webp": "4091d0a162af4380455fd7393f622a9435983dde1428e5bcf7dbc8abae14d127"
};
const VERSION = Number(CACHE_NAME.split('-v').pop());
const scope = self.registration.scope;
const address = path=>new URL(path,scope).href;
const paths = new Map(ASSETS.map(path=>[address(path),path]));
const keyOf = path=>path==='./'?'index.html':path.slice(2).split('?')[0];
const pending = new Map();

async function valid(path,response) {
  if (!response || response.status!==200) return false;
  const file=keyOf(path);
  const type=response.headers.get('content-type')||'';
  if (file.endsWith('.js')&&!/javascript|ecmascript/i.test(type))return false;
  if (file.endsWith('.css')&&!/text\/css/i.test(type))return false;
  if (file.endsWith('.html')&&!/text\/html/i.test(type))return false;
  let data;
  try {
    data=await response.arrayBuffer();
    if (/\.(html|css|js|svg|json)$/.test(file)) {
      const text=new TextDecoder('utf-8',{fatal:true}).decode(data);
      data=new TextEncoder().encode(text.replace(/\r\n/g,'\n'));
    }
  } catch {return false;}
  const digest=await crypto.subtle.digest('SHA-256',data);
  return Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')===EXPECTED[file];
}

async function getFile(path) {
  const link=address(path);
  const stop=new AbortController();
  const timer=setTimeout(()=>stop.abort(),19000);
  try {
    const response=await fetch(link,{cache:'reload',credentials:'same-origin',signal:stop.signal});
    if (!await valid(path,response.clone())) throw new Error('资源与本版不一致');
    return response;
  } finally {clearTimeout(timer);}
}

async function group(list,work) {
  let next=0;
  async function run(){
    while(next<list.length) {
      const i=next++;
      await work(list[i],i);
    }
  }
  await Promise.all(Array.from({length:Math.min(6,list.length)},run));
}

async function installBundle() {
  // 新文件全数到齐且版本一致才开始交接。网络或存储不足，不动原来可用的缓存。
  const ready=[];
  const prior='shanhuang-cute-v'+(VERSION-1);
  const old=(await caches.has(prior))?await caches.open(prior):null;
  await group(ASSETS,async(path,i)=>{
    // 沿用上一版完全相同的原画。旧图损坏或这一版重绘时才重新下载。
    if(old&&path.startsWith('./icons/')){
      try {
        const hit=await old.match(address(path));
        if(hit&&await valid(path,hit.clone())){ready[i]=hit;return;}
      } catch { /* 旧图无法读取，改为联网获取。 */ }
    }
    ready[i]=await getFile(path);
  });
  const existed=await caches.has(CACHE_NAME);
  const cache=await caches.open(CACHE_NAME);
  try {
    await group(ASSETS,(path,i)=>cache.put(address(path),ready[i]));
  } catch(e) {
    if(!existed)await caches.delete(CACHE_NAME);
    throw e;
  }
  await self.skipWaiting();
}
self.addEventListener('install',e=>e.waitUntil(installBundle()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const keys=await caches.keys();
  const obsolete=keys.filter(k=>/^shanhuang-cute-v\d+$/.test(k)&&Number(k.split('-v').pop())<VERSION);
  await Promise.all(obsolete.map(k=>caches.delete(k)));
  await self.clients.claim();
})()));

async function refill(cache,path) {
  // 合并同时请求的同一项。只写回清单里验证过的静态资源。
  if (!pending.has(path)) pending.set(path,(async()=>{
    const fresh=await getFile(path);
    try {await cache.put(address(path),fresh.clone());} catch { /* 本次仍然可以直接使用 */ }
    return fresh;
  })().finally(()=>pending.delete(path)));
  return (await pending.get(path)).clone();
}

async function offlineStatus(repair) {
  const cache=await caches.open(CACHE_NAME);
  let good=0;
  if (repair) {
    await group(ASSETS,async path=>{
      try {
        const prior=await cache.match(address(path));
        if (!await valid(path,prior)) {
          await refill(cache,path);
          if (!await valid(path,await cache.match(address(path)))) return;
        }
        good++;
      } catch { /* 离线时只报告缺失数，保留其余内容。 */ }
    });
  } else {
    const have=new Set((await cache.keys()).map(r=>r.url));
    good=ASSETS.filter(p=>have.has(address(p))).length;
  }
  return {version:VERSION,total:ASSETS.length,missing:ASSETS.length-good};
}
self.addEventListener('message',event=>{
  if (event.data?.type!=='bunny-bundle'||!event.ports[0]||!event.source?.url?.startsWith(scope))return;
  const port=event.ports[0];
  event.waitUntil(offlineStatus(event.data.repair===true)
    .then(state=>port.postMessage(state),()=>port.postMessage({version:VERSION,failed:true})));
});

async function deliver(request,path) {
  let cache;
  try {
    cache=await caches.open(CACHE_NAME);
    const hit=await cache.match(address(path));
    if (hit)return hit;
    if (request.mode==='navigate') {
      const other=await cache.match(address(path==='./'?'./index.html':'./'));
      if (other)return other;
    }
  } catch { /* 浏览器暂时不允许缓存时优先保证能在线打开 */ }
  if (!cache) return fetch(request);
  try {
    return await refill(cache,path);
  } catch {
    // 旧缓存若已被系统回收，新版首页可在联网时引导重新安装完整资源。
    if (request.mode==='navigate')return fetch(request);
    return Response.error();
  }
}

self.addEventListener('fetch',event=>{
  const request=event.request;
  if (request.method!=='GET'||!request.url.startsWith(scope))return;
  const url=new URL(request.url);
  if (request.mode==='navigate') {url.hash='';url.search='';}
  const path=paths.get(url.href);
  if (path)event.respondWith(deliver(request,path));
});
