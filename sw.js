const CACHE_NAME = 'shanhuang-cute-v34';
const ASSETS = [
  './',
  './index.html',
  './css/style.css?v=34',
  './css/park.css?v=34',
  './css/journal.css?v=34',
  './css/closet.css?v=34',
  './css/garden.css?v=34',
  './css/coach.css?v=34',
  './css/backup.css?v=34',
  './css/studio.css?v=34',
  './css/friends.css?v=34',
  './css/offline.css?v=34',
  './css/lookup.css?v=34',
  './css/week.css?v=34',
  './css/interval.css?v=34',
  './css/scenery.css?v=34',
  './css/stamps.css?v=34',
  './css/memory.css?v=34',
  './js/park.js?v=34',
  './js/tailor.js?v=34',
  './js/palette.js?v=34',
  './js/outfits.js?v=34',
  './js/props.js?v=34',
  './js/recess.js?v=34',
  './js/daydream.js?v=34',
  './js/tricks.js?v=34',
  './js/sky-art.js?v=34',
  './js/scenery.js?v=34',
  './js/duet.js?v=34',
  './js/bunny.js?v=34',
  './js/diary.js?v=34',
  './js/botany.js?v=34',
  './js/fauna.js?v=34',
  './js/friends.js?v=34',
  './js/garden.js?v=34',
  './js/calendar-art.js?v=34',
  './js/prints.js?v=34',
  './js/studio.js?v=34',
  './js/lookup.js?v=34',
  './js/week-art.js?v=34',
  './js/week.js?v=34',
  './js/memory.js?v=34',
  './js/journal.js?v=34',
  './js/interval.js?v=34',
  './js/coach.js?v=34',
  './js/stamps.js?v=34',
  './js/archive.js?v=34',
  './js/backup.js?v=34',
  './js/offline.js?v=34',
  './js/drafts.js?v=34',
  './js/app.js?v=34',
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
  "index.html": "c654c777fb5f95dbe0c324e85ce3ec480cac03a33f72685660aad129bef3b6ab",
  "css/style.css": "5ca4ba0293c2cb227a249d04379251231793de26e56344223a1e91072f5dcac6",
  "css/park.css": "974ec96eb4e71be4d3f7ad1fbbfad6b03fde7e0aafbbf2cd6ee1a1bc4e649506",
  "css/journal.css": "2901d137cb3ef58b48fed084c60cde1908c5857265a0afbfde81cff2d264d756",
  "css/closet.css": "5a52e3635817591ce25d51dc5e6a6b1302c2469df83a59f406573bb1b4fa8793",
  "css/garden.css": "27382c5264572c55e007e37d79ad9686cbf23ff029e971a0f6a2d61f5bf1a26b",
  "css/coach.css": "fa98f72e8f5d8beee5b4045162f12809c3c0c9a254ae59ce59565cc751a5d94a",
  "css/backup.css": "fa20392dde855484932cbed06cd6c170434de301954012a0fa23a669f9386cbf",
  "css/studio.css": "a7c3faf53606af1de51f9971a9b0ec6b1665a5495e889012dc4172b52b5794f8",
  "css/friends.css": "ec06cf6d96076afff535d7e4c854378c1823e9dce647c6c4c322d089a189f358",
  "css/offline.css": "ba8fef5ad34031af42516cce2b39ae12cec5e54b849bb8e342bf2ce286ead388",
  "css/lookup.css": "cda5ff0aa64ed80e09fffbccecebd09688affe8ba6951977c71021c2183cd602",
  "css/week.css": "63db98bd27102c2c6c8ca3ee1cdfad4a028f5701706ce02fa0b2ef336b52b738",
  "css/interval.css": "3b9246fce0c11fe0e94ca61704adc961d96df1c65f12a507dd314c50203f6bcf",
  "css/scenery.css": "252f44af911c2b38920f3972089edce1a4a9545bb8fc0d9565ae826311ac6609",
  "css/stamps.css": "f1cb7cc68bd8ee2b1dadd82c37c8c5a844b787b4654f32d309dc4602e676d75b",
  "css/memory.css": "d9d1bb17b757a5f201806e98da7fed003e77e9fd216be9945b98e7c69c8e53a1",
  "js/park.js": "e1080ae37dd9cb3baf2d766e61317e63fe1f60ee5b0b0ee9d085605e253b5b36",
  "js/tailor.js": "8e742cf7ff29af00f7b219bd09aba2410432d334bbc8a630b44b74a89a46af93",
  "js/palette.js": "d7c7226e556461fa737d20dbbf9e8890515e73c7754afd2c09508796fdcbadc1",
  "js/outfits.js": "a9434719805a903b7248227caedce8949f0f00d544826460face27d5a349570c",
  "js/props.js": "c2fb08d93d607e644be875e330af090107282b86b158fbbb508ee02a860df2a1",
  "js/recess.js": "6ed854746c8d8d2dca5b07be4d2404c95132d97a6bdbd373b8c72e391fb7f685",
  "js/daydream.js": "c22f38c74c504b6eaf32778214c90bb3e3425bc8cdc04bbddbdb997d38dc6947",
  "js/tricks.js": "97c6db5956419fc732ec081c694dd50ec3dc69bd27d9f8090f56e3fcfcae2d3b",
  "js/sky-art.js": "3443f6b48a92ddbe493a8bf4143204817f8fb43cff31822e341955fba74eb989",
  "js/scenery.js": "d4c524d88d4fcaebc4adff372e482398bcd8416ad27d0226fac131b93f523249",
  "js/duet.js": "4cdcbdee2b9f108d342637458759146fb0a38d3b18c869b672f8d093bfe107bd",
  "js/bunny.js": "d9c492a87bec15e7c21a7c520701dae46ba7c7971b35ce252ab2f2d66eb29899",
  "js/diary.js": "796e61469a7103ad19e4ee440136bd4d5158473fe4652da5ed03ae7e3cd8e59c",
  "js/botany.js": "c394440fdfbd85251549898fab432ea0cc38e22717935b001cf230aa83a164b5",
  "js/fauna.js": "ace0deff157b950dbdfa5000bef54be0c4a0d604add6c6a17cf199e2924f1bba",
  "js/friends.js": "0ae14e87e801fdf53cb98fcca41a6b94ae7aea5768cf553f5549c405fe9e2843",
  "js/garden.js": "a4d6feb39c748a4d1dd646d5b48db788a06eb72b7abfe4bf0a5c9fd89c10b2a2",
  "js/calendar-art.js": "8d75ec28f2fa413d054044cb007d51a7b3e7ee09befc3555d3a90e335bb59cdf",
  "js/prints.js": "d999fca2469675df069f36babdbdb3c331e36389b6abc70015dadedc301733ca",
  "js/studio.js": "f750a2bb1a5edb2e06568bd558c63e6a67c7fd1d4d8a72e8e0cbec7eb1353aac",
  "js/lookup.js": "2fd38f102fcbf1a9c31f56c2afc6917d6f319d14ed6a6ebf3e858066516727bd",
  "js/week-art.js": "e166658346a0c8ddff3130c343697140ab04d7387886875a30190515638a45c7",
  "js/week.js": "31dbc5338b9d1e45aaaea65b84ef57f2701e885a938d9b48917b8c411d81fee2",
  "js/memory.js": "814944e220ea3b10b2e835ea0aa3238a7add5ac96a7c12f2c50d28d0eba1f0c5",
  "js/journal.js": "48949393a20b21d099ef8881959fbf48cb2344208c31ef5e188bba649ae50d37",
  "js/interval.js": "6f3d3c30c4733f3e8de862fe6a6c1c7f0367ad7cecb22afc43694fe2ba95fc6d",
  "js/coach.js": "6642849666c724293f881260a8def168318199101adfececa013dfb63b68f8ed",
  "js/stamps.js": "05a3fac83a135df875cda83bc2d0b4199d1bda85fb9bdd7b1f88f2c91f358c97",
  "js/archive.js": "3902ac0f618418f0a5c37ca3ba2d349c5d9d88df1c181a35460e3e7bbf768b46",
  "js/backup.js": "572eef7d951911f5d123b81a4f125087ebc446e9eb709c9798eb02a1decd8606",
  "js/offline.js": "bd47f73b565e9e6ac109442b77d11b2d5b6a1e42d498e7e0dcae78ba5d89e002",
  "js/drafts.js": "1ce6083bd2f4372dd0d9562767932d5c7bd096c81f2414bc8879f6e6c3916d43",
  "js/app.js": "bd977bc8b95a9e2b6fe29a7ef7e47f7e22d9dde7b5dbcf9a9215d511d5665cd5",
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

// 同一站点可能还有别的项目。只认属于本目录的小兔旧包，允许跳过中间的版本。
async function olderBundles() {
  const list=[];
  for (const name of await caches.keys()){
    if(!/^shanhuang-cute-v[1-9]\d*$/.test(name))continue;
    const version=Number(name.split('-v').pop());
    if(version>=VERSION)continue;
    const cache=await caches.open(name);
    const entries=await cache.keys();
    if(entries.length&&entries.every(r=>r.url.startsWith(scope)))list.push({version,name,cache});
  }
  return list.sort((a,b)=>b.version-a.version);
}

async function installBundle() {
  // 资源新旧由本版清单核对。命中旧缓存时仍验内容，失败才单独下载。
  const ready=[];
  const previous=await olderBundles().catch(()=>[]);
  const old=previous[0]?.cache;
  await group(ASSETS,async(path,i)=>{
    if(old&&keyOf(path)!=='index.html'){
      try {
        const hit=await old.match(address(path),{ignoreSearch:true});
        if(hit&&await valid(path,hit.clone())){ready[i]=hit;return;}
      } catch { /* 旧包或单项不可读，照常联网获取。 */ }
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
  const obsolete=await olderBundles().catch(()=>[]);
  await Promise.allSettled(obsolete.map(({name})=>caches.delete(name)));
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
