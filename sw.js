const CACHE_NAME = 'shanhuang-cute-v51';
const ASSETS = [
  './',
  './index.html',
  './css/style.css?v=51',
  './css/park.css?v=51',
  './css/journal.css?v=51',
  './css/closet.css?v=51',
  './css/garden.css?v=51',
  './css/coach.css?v=51',
  './css/backup.css?v=51',
  './css/studio.css?v=51',
  './css/friends.css?v=51',
  './css/offline.css?v=51',
  './css/lookup.css?v=51',
  './css/week.css?v=51',
  './css/interval.css?v=51',
  './css/scenery.css?v=51',
  './css/stamps.css?v=51',
  './css/months.css?v=51',
  './css/memory.css?v=51',
  './css/distance.css?v=51',
  './css/moonlight.css?v=51',
  './css/crowns.css?v=51',
  './js/park.js?v=51',
  './js/tailor.js?v=51',
  './js/palette.js?v=51',
  './js/outfits.js?v=51',
  './js/props.js?v=51',
  './js/recess.js?v=51',
  './js/daydream.js?v=51',
  './js/tricks.js?v=51',
  './js/sky-art.js?v=51',
  './js/scenery.js?v=51',
  './js/duet.js?v=51',
  './js/nuzzle.js?v=51',
  './js/crowns.js?v=51',
  './js/cheers.js?v=51',
  './js/bunny.js?v=51',
  './js/diary.js?v=51',
  './js/botany.js?v=51',
  './js/fauna.js?v=51',
  './js/friends.js?v=51',
  './js/sprig.js?v=51',
  './js/garden.js?v=51',
  './js/calendar-art.js?v=51',
  './js/seasons-art.js?v=51',
  './js/decals.js?v=51',
  './js/sunroom.js?v=51',
  './js/prints.js?v=51',
  './js/gif.js?v=51',
  './js/animated.js?v=51',
  './js/studio.js?v=51',
  './js/lookup.js?v=51',
  './js/week-art.js?v=51',
  './js/week.js?v=51',
  './js/memory.js?v=51',
  './js/journal.js?v=51',
  './js/interval.js?v=51',
  './js/distance.js?v=51',
  './js/cues.js?v=51',
  './js/coach.js?v=51',
  './js/stamps.js?v=51',
  './js/months.js?v=51',
  './js/archive.js?v=51',
  './js/backup.js?v=51',
  './js/offline.js?v=51',
  './js/drafts.js?v=51',
  './js/keepsake.js?v=51',
  './js/app.js?v=51',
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
  "index.html": "298f8c9ece7c39a63b5702cffd00a3ede017cccf9fffcd1c4186d1424d48b5ad",
  "css/style.css": "3d58268cdc8d11ba798253e38502f6091a422b23948711867eb82a6aef2cccd8",
  "css/park.css": "2c83e3bfb965bdac1dcf76dc403d038d41067ce42ecf4d5a5f71870b3edf0ba3",
  "css/journal.css": "d03710f3cedbd1ef0de20acbe62a533e41aea86a50fc4d4c0bd90df1d1d87e78",
  "css/closet.css": "5a52e3635817591ce25d51dc5e6a6b1302c2469df83a59f406573bb1b4fa8793",
  "css/garden.css": "a2cbe7505239870e9930951372004fda5e4879d449f11ef05b8fb475d45625e0",
  "css/coach.css": "e858b03d72b09fe464092548878b81c792986f9fa6b00bc985c2378177d471da",
  "css/backup.css": "fa20392dde855484932cbed06cd6c170434de301954012a0fa23a669f9386cbf",
  "css/studio.css": "a5caa4d8c5792922e85fea885f02a019c1c4fa39a40fad96aa43fc2174834013",
  "css/friends.css": "ec06cf6d96076afff535d7e4c854378c1823e9dce647c6c4c322d089a189f358",
  "css/offline.css": "ba8fef5ad34031af42516cce2b39ae12cec5e54b849bb8e342bf2ce286ead388",
  "css/lookup.css": "94bc44660cb4c8659a462450b86c26616b00813ea597aa3a23e1b0b4898e88b5",
  "css/week.css": "1e6486a666dbed7f413c2713d4ccf6eee1d6b24aa716b6684ea496e7de0bfe36",
  "css/interval.css": "831f74d873ce92dc7691006874af77ce5b5dfd08011a860aa4cfea5e3c151d2b",
  "css/scenery.css": "274adc4dcef13887f7de6e2cd6f2b5db644bf3d6470772c57d0f5aae6f32da40",
  "css/stamps.css": "f1cb7cc68bd8ee2b1dadd82c37c8c5a844b787b4654f32d309dc4602e676d75b",
  "css/months.css": "4a51795b3aece14e7125450ad0dd831b396693f64f3dec75a5f252454224dcd5",
  "css/memory.css": "8bf40e764c524feb06cfa1665ba2d54cc9298a8bcca889f1a483780d66d03297",
  "css/distance.css": "ca3df74a241c12ba8a8b2e4d380b9a6a014a578d58cd52b411630eafc6671dfc",
  "css/moonlight.css": "0c454770e25e6d53c975498929d60b17e6f6f8845e5aab4c9ab6bc3d8367d5e5",
  "css/crowns.css": "c496154ca14ab21a0c4296f5180bbaec2ad590a1c607bbabb2fb021548184f8b",
  "js/park.js": "0a1edeed0035bb8ed635ffe9220295b36f18f7f2b46edfe693b81622596344e5",
  "js/tailor.js": "8e742cf7ff29af00f7b219bd09aba2410432d334bbc8a630b44b74a89a46af93",
  "js/palette.js": "d7c7226e556461fa737d20dbbf9e8890515e73c7754afd2c09508796fdcbadc1",
  "js/outfits.js": "a9434719805a903b7248227caedce8949f0f00d544826460face27d5a349570c",
  "js/props.js": "c2fb08d93d607e644be875e330af090107282b86b158fbbb508ee02a860df2a1",
  "js/recess.js": "788ed4b5a99e0f16d6be459105fd5bad8c74197d3c67061a12454987a2a2d531",
  "js/daydream.js": "df63497d19d093c917a5e5389b85b09df2a3764b6f43525e561446b6931c279f",
  "js/tricks.js": "97c6db5956419fc732ec081c694dd50ec3dc69bd27d9f8090f56e3fcfcae2d3b",
  "js/sky-art.js": "3443f6b48a92ddbe493a8bf4143204817f8fb43cff31822e341955fba74eb989",
  "js/scenery.js": "0390a6f5b14d9cd9ea8b9bf4a4b9dab52a6744dbd53ba14c5180404d3a67e137",
  "js/duet.js": "210b8ac51ccea9ac49966b844ad3129925628f7b12b0c5c842ba44917f613171",
  "js/nuzzle.js": "bf76e012976c9840fff7fb6e322d45e3158769e844adb681697ea9e556bbd0ff",
  "js/crowns.js": "c343770877d3f05c64e3c77b3494e1c88b87e04eadff6fa9a2b506a7cf66e117",
  "js/cheers.js": "f28ec49f37ada51b5e9786739689beab42094b159820f12b8e7bb2972e11c50e",
  "js/bunny.js": "496e75dd8ce29c028dbea5f42404022ac364feddf124fa9f0735a115383f22ae",
  "js/diary.js": "b3aa39485b30c037483a8f996ae6e5518b7be0b6bc4c233ae96da67fea1e385b",
  "js/botany.js": "6e037a69c4e6eb9eb9db326eac589c27863f52e4953a458f56b3871115644f9b",
  "js/fauna.js": "5420938cea484320878dd3547201b9ad46fceb2acdc81bae993e681903cf840a",
  "js/friends.js": "bbfd40b930b3807bf8c7d73f30963695d7b32ad8050227007c499f765d3e7f48",
  "js/sprig.js": "069cd1653ee4e33e5adcc43749c16537485d5c5c3c8d93047e99f924ae2433b2",
  "js/garden.js": "34e987806b10228d0fd56f1ff338055f028e1a4255adbf036db9c637cba437eb",
  "js/calendar-art.js": "8d75ec28f2fa413d054044cb007d51a7b3e7ee09befc3555d3a90e335bb59cdf",
  "js/seasons-art.js": "7b525d20025890e2174d12d1e8d25f338cf393b876e1c5dcc4e8cf53c5a04f71",
  "js/decals.js": "5f66323b2f172d84a09e62b6116f041a12882f46b316a5e4fae829fd75c0bec0",
  "js/sunroom.js": "c2d33556109163053bac16cab89877f1babf4c46cf7b119ed15e2d49b0ceb752",
  "js/prints.js": "49f767aada2558109fe6569d9f66c9a23d30860d6e3a4a7ce3b570555117f152",
  "js/gif.js": "f6b554c1b69ac40488a622bda164c8a8259f0f914de3080f54c6db013cffa9c8",
  "js/animated.js": "1f7ab336a9852cfa9491194ba812209feae0bfe04d4eb7919a5115665608557c",
  "js/studio.js": "5abc74a739f88ecd777ab1f8066bf094af24c95666cdbbe6441b49e2f2eafab9",
  "js/lookup.js": "e4ff720734bfce0e33d216d98fa341b980f5b60971a79572cc67d33e62261e57",
  "js/week-art.js": "e166658346a0c8ddff3130c343697140ab04d7387886875a30190515638a45c7",
  "js/week.js": "25d0ad574f88ee6f5ff28f347f802cb2de988a0a64fbd5fa472e2144ef6fa916",
  "js/memory.js": "ef326d35ad0ddadbfddbc8bfbd0ecafb33eca21ab475cc5efb8dce301ffabbeb",
  "js/journal.js": "00ac147457edb53839c2d2f3101caf8f8a043cce0bc823f3124fe49d4ee13c1d",
  "js/interval.js": "9c19b96e3e53ccd3f8e2bccecd981af51f30b104af2eabbe0164f18e8e21346e",
  "js/distance.js": "3fc988c7f9363119d679a041e4aac3f59809b046d2128c51f3acf626eee2e24a",
  "js/cues.js": "ba67d412d7c5bc7c6db5e075300d22bc659535c09bf83448bb44900f93f35357",
  "js/coach.js": "3536f0ea60857c99934bb9a5a1431156710e1fc152b19d2c90d7b9296df2700d",
  "js/stamps.js": "05a3fac83a135df875cda83bc2d0b4199d1bda85fb9bdd7b1f88f2c91f358c97",
  "js/months.js": "64db3e1a3418a0503f282752b56109df63bd249360e69669c8b8f79a5a1aad66",
  "js/archive.js": "1352bfdf5ae0f7bfbf33fff2be4b1829761e99267c51c55dbde774ddc9a45f6c",
  "js/backup.js": "6d90994ff6f2252dca31b1e220df75a247d078c775b5f80ced389138e2200bc0",
  "js/offline.js": "bd47f73b565e9e6ac109442b77d11b2d5b6a1e42d498e7e0dcae78ba5d89e002",
  "js/drafts.js": "1ce6083bd2f4372dd0d9562767932d5c7bd096c81f2414bc8879f6e6c3916d43",
  "js/keepsake.js": "b359fd0e4757454795262cdeecff354742dfe53dd77ad2838da6ff0ddfe8db50",
  "js/app.js": "326296b5263729195db1ed018432772f02a80ee619f2276ef32f055393209e63",
  "manifest.json": "6edb312799c3b63146025a79e553fc462c54e9af1eb5fdcf0d87e317eb38a712",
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
