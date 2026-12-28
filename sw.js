const CACHE_NAME = 'shanhuang-cute-v63';
const ASSETS = [
  './',
  './index.html',
  './css/style.css?v=63',
  './css/park.css?v=63',
  './css/journal.css?v=63',
  './css/closet.css?v=63',
  './css/pairs.css?v=63',
  './css/garden.css?v=63',
  './css/coach.css?v=63',
  './css/backup.css?v=63',
  './css/studio.css?v=63',
  './css/friends.css?v=63',
  './css/offline.css?v=63',
  './css/lookup.css?v=63',
  './css/week.css?v=63',
  './css/interval.css?v=63',
  './css/scenery.css?v=63',
  './css/guide.css?v=63',
  './css/stamps.css?v=63',
  './css/months.css?v=63',
  './css/memory.css?v=63',
  './css/distance.css?v=63',
  './css/moonlight.css?v=63',
  './css/crowns.css?v=63',
  './js/park.js?v=63',
  './js/tailor.js?v=63',
  './js/palette.js?v=63',
  './js/outfits.js?v=63',
  './js/props.js?v=63',
  './js/recess.js?v=63',
  './js/daydream.js?v=63',
  './js/tricks.js?v=63',
  './js/sky-art.js?v=63',
  './js/scenery.js?v=63',
  './js/duet.js?v=63',
  './js/nuzzle.js?v=63',
  './js/crowns.js?v=63',
  './js/cheers.js?v=63',
  './js/bunny.js?v=63',
  './js/diary.js?v=63',
  './js/botany.js?v=63',
  './js/fauna.js?v=63',
  './js/friends.js?v=63',
  './js/sprig.js?v=63',
  './js/garden.js?v=63',
  './js/calendar-art.js?v=63',
  './js/seasons-art.js?v=63',
  './js/decals.js?v=63',
  './js/sunroom.js?v=63',
  './js/prints.js?v=63',
  './js/gif.js?v=63',
  './js/animated.js?v=63',
  './js/studio.js?v=63',
  './js/lookup.js?v=63',
  './js/week-art.js?v=63',
  './js/week.js?v=63',
  './js/memory.js?v=63',
  './js/journal.js?v=63',
  './js/interval.js?v=63',
  './js/distance.js?v=63',
  './js/cues.js?v=63',
  './js/coach.js?v=63',
  './js/stamps.js?v=63',
  './js/months.js?v=63',
  './js/pairs.js?v=63',
  './js/archive.js?v=63',
  './js/backup.js?v=63',
  './js/offline.js?v=63',
  './js/drafts.js?v=63',
  './js/keepsake.js?v=63',
  './js/guide.js?v=63',
  './js/app.js?v=63',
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
  "index.html": "f7862e219a0d7622545659f944d11f7b3d10e156058d292c8af41d21fa430ae9",
  "css/style.css": "c572e8aa54edffb08d48d28a0aa4baa2ef50ca4dffc80907d8601be0ded0c284",
  "css/park.css": "2c83e3bfb965bdac1dcf76dc403d038d41067ce42ecf4d5a5f71870b3edf0ba3",
  "css/journal.css": "d3beee934d30a96438196302ce690e3a0c8b9f6a6c73edfd239f35f2b797bb3e",
  "css/closet.css": "5a52e3635817591ce25d51dc5e6a6b1302c2469df83a59f406573bb1b4fa8793",
  "css/pairs.css": "205f1a75cf63aac96520ea51328905361a056f42748157ac1160f533265b112e",
  "css/garden.css": "a2cbe7505239870e9930951372004fda5e4879d449f11ef05b8fb475d45625e0",
  "css/coach.css": "db2fc0b5b0f09d81d9e78a97ff7d20f2949121f9a13a3710a9cafe5350c8535e",
  "css/backup.css": "1a7b939919bfc32a4561dc6a5977c8b576c214ab168490930fa3c8ec6aaa06a9",
  "css/studio.css": "2f1aa71d19b411a9c3b869a98caa5986a2ad26191970fb16fb18cbd103f8e4fe",
  "css/friends.css": "ec06cf6d96076afff535d7e4c854378c1823e9dce647c6c4c322d089a189f358",
  "css/offline.css": "ba8fef5ad34031af42516cce2b39ae12cec5e54b849bb8e342bf2ce286ead388",
  "css/lookup.css": "df7c37458b658acc9fe9b719867ecd85616dbaefa4b5f4185283c0d4cfc65872",
  "css/week.css": "1679bf35b37b6a37b08ab3b2ce4ffad3536bc242a1eeead8dbd2812272044dd2",
  "css/interval.css": "b54480c2cbbe05ac2d84f36c1e5a22106b3f67f7171bd515a3b68693c9fc2efa",
  "css/scenery.css": "274adc4dcef13887f7de6e2cd6f2b5db644bf3d6470772c57d0f5aae6f32da40",
  "css/guide.css": "349db9f532ec1b55790fa9152668009b9a0b1736c322037814c75f953f50785c",
  "css/stamps.css": "f1cb7cc68bd8ee2b1dadd82c37c8c5a844b787b4654f32d309dc4602e676d75b",
  "css/months.css": "4a51795b3aece14e7125450ad0dd831b396693f64f3dec75a5f252454224dcd5",
  "css/memory.css": "ce0416b1a9a6bf5e631184a346d65c6f269bf24a9709a74b6988dadcaf7bb0e1",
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
  "js/scenery.js": "8621edac1a35a6427738d55b5489733f333c9285798cecb3391dbd7e89c3f040",
  "js/duet.js": "210b8ac51ccea9ac49966b844ad3129925628f7b12b0c5c842ba44917f613171",
  "js/nuzzle.js": "bf76e012976c9840fff7fb6e322d45e3158769e844adb681697ea9e556bbd0ff",
  "js/crowns.js": "c343770877d3f05c64e3c77b3494e1c88b87e04eadff6fa9a2b506a7cf66e117",
  "js/cheers.js": "f28ec49f37ada51b5e9786739689beab42094b159820f12b8e7bb2972e11c50e",
  "js/bunny.js": "496e75dd8ce29c028dbea5f42404022ac364feddf124fa9f0735a115383f22ae",
  "js/diary.js": "b3aa39485b30c037483a8f996ae6e5518b7be0b6bc4c233ae96da67fea1e385b",
  "js/botany.js": "6e037a69c4e6eb9eb9db326eac589c27863f52e4953a458f56b3871115644f9b",
  "js/fauna.js": "5420938cea484320878dd3547201b9ad46fceb2acdc81bae993e681903cf840a",
  "js/friends.js": "9e5246786ce843fea6ec802dab10f9db471040f336108f59e8f5e363885491c9",
  "js/sprig.js": "069cd1653ee4e33e5adcc43749c16537485d5c5c3c8d93047e99f924ae2433b2",
  "js/garden.js": "34e987806b10228d0fd56f1ff338055f028e1a4255adbf036db9c637cba437eb",
  "js/calendar-art.js": "8d75ec28f2fa413d054044cb007d51a7b3e7ee09befc3555d3a90e335bb59cdf",
  "js/seasons-art.js": "d3fc4d5a6d5ae82a5849f769ab16d6d5a8bc6d6da7d4f30039ceb1d708017b3d",
  "js/decals.js": "5f66323b2f172d84a09e62b6116f041a12882f46b316a5e4fae829fd75c0bec0",
  "js/sunroom.js": "c2d33556109163053bac16cab89877f1babf4c46cf7b119ed15e2d49b0ceb752",
  "js/prints.js": "ed79738a30cbac4409cf50e7ebed331c8ab6ce9131bd08b8c5c85e3337b15d20",
  "js/gif.js": "f6b554c1b69ac40488a622bda164c8a8259f0f914de3080f54c6db013cffa9c8",
  "js/animated.js": "1f7ab336a9852cfa9491194ba812209feae0bfe04d4eb7919a5115665608557c",
  "js/studio.js": "22d5bd9f928f648530086fb31131449e10dd01d26e897f0012828bc0e6639339",
  "js/lookup.js": "93f87f9e675e83a821c9f1917f5e2746caceb9c59187b86777b77328b10b2a82",
  "js/week-art.js": "ed70a583a7d8a2076f1bd073dd76902a473540f382b68ab72f9b2e4843bc2615",
  "js/week.js": "30d2ab1d88bd090b28b291f7c5b97a31575180936d1de3a8b4aba6d506066a8b",
  "js/memory.js": "7b2f117534152dbd9c579ea6a2f76100684717fef2e1e571dfaaa0a48de7a21a",
  "js/journal.js": "9959c88922644083e5aba56515b1e64f495da35d052c73d3a215397718ab53af",
  "js/interval.js": "9c19b96e3e53ccd3f8e2bccecd981af51f30b104af2eabbe0164f18e8e21346e",
  "js/distance.js": "3fc988c7f9363119d679a041e4aac3f59809b046d2128c51f3acf626eee2e24a",
  "js/cues.js": "50abe91df4c7f74272ad0df1bb9d7b948321f26afd003943f907edea31227f12",
  "js/coach.js": "7a264971d39a5ee6e2e02b63df049dc2ef34c4598cb5e62f3781ac6c22567b0c",
  "js/stamps.js": "05a3fac83a135df875cda83bc2d0b4199d1bda85fb9bdd7b1f88f2c91f358c97",
  "js/months.js": "f069063631855fbf5fc0ae09697f2cd36d0b25eb583ae7454560c679e572cb56",
  "js/pairs.js": "2a865bdaf7acdf6fc2576a7b2de466100672c2c6b3130b45bbe8621c98af44ce",
  "js/archive.js": "6df44d8a096c71c48f12a3bc65c35180b3c0478a7ee160c0f7262e4423c72865",
  "js/backup.js": "96ff1453545ec08f41e5160887d208b57b7b094ceec46d32f0ed94727577e8da",
  "js/offline.js": "bd47f73b565e9e6ac109442b77d11b2d5b6a1e42d498e7e0dcae78ba5d89e002",
  "js/drafts.js": "1ce6083bd2f4372dd0d9562767932d5c7bd096c81f2414bc8879f6e6c3916d43",
  "js/keepsake.js": "cdffdf87aa2f1bacc8ad543c2d890b3e65c96e2864aa18ebd39736ebaa7035f8",
  "js/guide.js": "2df4ccb995de5b62fbb047b200814032ef2ce03593fff6de40fc0ac8716f8b60",
  "js/app.js": "8f26ae7c925a6a97e70e946e7055450c83f9e2a7870a6d7861a2da485776ce6e",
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
const PARK_HELP = "<!doctype html><html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\"><title>珊皇炼体阁 · 重新打开公园</title></head><body>\n  <style>\n    #park-help[hidden] { display:none!important }\n    html[data-park-help] body>*:not(#park-help) { display:none!important }\n    html[data-park-help],html[data-park-help] body {\n      display:block!important; overflow:auto!important; width:100%!important; min-height:100%;\n      height:auto!important; padding:0!important; margin:0!important; background:#fff6f0!important;\n    }\n    #park-help {\n      position:relative; box-sizing:border-box; z-index:999; width:100%; min-height:100vh; min-height:100svh;\n      display:grid; place-items:center; padding:calc(18px + env(safe-area-inset-top,0px)) 18px calc(18px + env(safe-area-inset-bottom,0px));\n      color:#463448; background:radial-gradient(ellipse at 50% 15%,#fffce6,transparent 52%),linear-gradient(155deg,#ffeadf,#fff7f1 45%,#ffe1de);\n      font:15px/1.65 -apple-system,BlinkMacSystemFont,\"PingFang SC\",\"Microsoft YaHei\",sans-serif; text-align:center;\n    }\n    #park-help div {\n      box-sizing:border-box; width:min(100%,342px); margin:0 auto; padding:25px 23px 24px;\n      background:#fffcf8; border:2px solid #fff; border-radius:31px;\n      box-shadow:0 3px #f4ccc3,0 20px 55px -21px #ad635644;\n    }\n    #park-help svg { display:block; width:138px; height:115px; margin:0 auto 5px }\n    #park-help h1:focus { outline:none }\n    #park-help h1 { font-weight:800; font-family:inherit; font-size:22px; line-height:1.4; color:inherit; margin:0; }\n    #park-help p { margin:12px 0 16px; color:#76525c; font:inherit; text-wrap:balance; }\n    #park-help button {\n      width:100%; margin:0; min-height:48px; padding:11px 0; border:0; border-radius:17px; touch-action:manipulation;\n      font:inherit; font-weight:750; color:#fff; background:#bd2d56; box-shadow:0 2px #932745; cursor:pointer;\n    }\n    #park-help button:disabled { background:#956077; box-shadow:none; cursor:wait; }\n    #park-help button:focus-visible { outline:3px solid #dc7548; outline-offset:4px; }\n    #park-help small { display:block; margin-top:14px; font-size:13px; color:#865761; line-height:1.5 }\n    @media (prefers-color-scheme:dark) {\n      html[data-park-help],html[data-park-help] body {background:#1f203e!important}\n      #park-help { background:radial-gradient(ellipse at 70% 0,#484a76,transparent 64%),linear-gradient(165deg,#28294c,#1a1b34); color:#fff9fd }\n      #park-help div { background:#343554; border-color:#484866; box-shadow:0 4px #1f213e,0 20px 48px -20px #121326 }\n      #park-help p,#park-help small { color:#e3d9ec }\n    }\n  </style>\n  <section id=\"park-help\" role=\"main\" hidden aria-labelledby=\"park-head\">\n    <div>\n      <svg aria-hidden=\"true\" viewBox=\"0 0 150 125\" stroke=\"#905753\" stroke-width=\"2.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\">\n        <ellipse cx=\"74\" cy=\"111\" rx=\"58\" ry=\"8\" fill=\"#ffc9bf\" stroke=\"none\" opacity=\".65\"/>\n        <path d=\"M24 65C15 53 5 73 23 78C41 66 28 59 24 65Z\" fill=\"#fb91a3\" stroke=\"#b85b6d\" stroke-width=\"1.7\"/>\n        <path d=\"m120 32 2 7 7 2-7 2-2 7-2-7-7-2 7-2z\" fill=\"#ffdd86\" stroke=\"#d7974f\" stroke-width=\"1.6\"/>\n        <g transform=\"rotate(-7 74 77)\">\n          <path fill=\"#fffdfa\" d=\"M52 54C40 42 25 13 35 9C46 3 64 30 66 48C71 47 77 47 81 49C85 30 95 5 106 12C116 19 105 42 96 55C118 69 114 95 93 101C79 106 53 104 44 97C28 84 32 67 52 54Z\"/>\n          <path d=\"M54 45C45 34 36 18 39 17S55 34 58 44M88 46C90 32 101 16 103 20S99 35 92 47\" stroke=\"#ffacb3\" fill=\"#ffacb3\"/>\n          <path d=\"m61 48-3-10 8 4 6-8 5 9 9-3-5 11Q70 47 61 48Z\" fill=\"#ffda74\" stroke=\"#b27143\"/>\n          <circle fill=\"#ff7b96\" stroke=\"#b54e6c\" cx=\"72\" cy=\"43\" r=\"2\"/>\n          <ellipse cx=\"57\" cy=\"74\" rx=\"3\" ry=\"4\" fill=\"#683c3e\"/><ellipse cx=\"88\" cy=\"74\" rx=\"3\" ry=\"4\" fill=\"#683c3e\"/>\n          <path d=\"M54 64l6-2m24 0 6 2M68 82q2 3 5 0 2 3 5 0M71 79h3\"/>\n          <path d=\"M46 82l6 1m42-1 6-1\" stroke=\"#ffb3b7\" stroke-width=\"6\"/>\n        </g>\n        <path d=\"M33 110C13 109 18 84 36 89Q41 83 48 88L102 90Q111 84 118 90C133 87 137 111 117 111Z\" fill=\"#ffdad6\"/>\n        <path d=\"M25 103h104\" stroke=\"#f9adab\" stroke-dasharray=\"2 5\"/>\n        <path d=\"M46 97C43 84 62 83 64 94C66 105 47 106 46 97ZM89 96C89 82 106 83 106 95C106 105 89 105 89 96Z\" fill=\"#fffdfa\"/>\n      </svg>\n      <h1 id=\"park-head\" tabindex=\"-1\">公园还没准备好</h1>\n      <p id=\"park-reason\" role=\"status\" aria-live=\"polite\">有些网页文件没能打开，请联网后重试。</p>\n      <button id=\"park-retry\" type=\"button\">检查并重新打开</button>\n      <small>请保留桌面图标和网站数据</small>\n    </div>\n  </section>\n  <noscript><style>body>*:not(noscript){display:none!important}body{display:block!important;padding:20px!important}</style>请允许浏览器运行 JavaScript，再打开小兔的公园。请保留原来的桌面图标和网站数据。</noscript>\n  <script>\n  // 主程序本身缺失时也能启动。只请求当前入口的静态资源，不读写运动数据。\n  (()=>{\n    'use strict';\n    const root=document.documentElement;\n    function start(){\n      if(root.hasAttribute('data-park-ready'))return;\n      const card=document.getElementById('park-help');\n      const line=document.getElementById('park-reason');\n      const button=document.getElementById('park-retry');\n      let busy=false;\n      root.setAttribute('data-park-help','');\n      card.hidden=false;\n      document.getElementById('park-head').focus({preventScroll:true});\n      const offline=()=>{line.textContent='现在没有网络，请联网后重试。';};\n      if(navigator.onLine===false)offline();\n      addEventListener('online',()=>{if(!busy)line.textContent='网络已连接。点下方按钮，检查网页文件。';});\n      addEventListener('offline',()=>{if(!busy)offline();});\n      function repair(worker){\n        return new Promise(resolve=>{\n          if(!worker||worker.state!=='activated'){resolve(false);return;}\n          const channel=new MessageChannel();\n          function done(good){clearTimeout(timer);channel.port1.close();resolve(good);}\n          const timer=setTimeout(()=>done(false),24000);\n          channel.port1.onmessage=({data})=>done(!!data&&!data.failed&&data.total>0&&data.missing===0);\n          try{\n            worker.postMessage({type:'bunny-bundle',repair:true},[channel.port2]);\n          }catch{done(false);}\n        });\n      }\n      function changed(reg,worker){\n        const next=reg.installing||reg.waiting||reg.active;\n        if(!next||next===worker)return false;\n        return new Promise(resolve=>{\n          const check=()=>{\n            if(next.state==='activated')finish(true);\n            else if(next.state==='redundant')finish(false);\n          };\n          function finish(ok){\n            clearTimeout(timer);\n            next.removeEventListener('statechange',check);\n            resolve(ok);\n          }\n          const timer=setTimeout(()=>finish(false),23000);\n          next.addEventListener('statechange',check);\n          check();\n        });\n      }\n      async function openPark(){\n        let sw;\n        try{sw=navigator.serviceWorker;}catch{}\n        const worker=sw?.controller;\n        if(!worker||new URL(worker.scriptURL).href!==new URL('./sw.js',location.href).href)return true;\n        if(await repair(worker))return true;\n        // 旧版已被替换时，尝试取一份完整的新版，核对失败仍留在当前页。\n        const reg=await sw.getRegistration();\n        if(!reg)return false;\n        if(reg.active===worker&&!reg.installing&&!reg.waiting)await reg.update();\n        if(!await changed(reg,worker))return false;\n        return repair(reg.active);\n      }\n      button.onclick=async()=>{\n        if(busy)return;\n        if(navigator.onLine===false){offline();return;}\n        busy=true;\n        button.disabled=true;\n        button.textContent='正在检查…';\n        line.textContent='正在核对网页文件，请稍等。';\n        let timer;\n        try{\n          const limit=new Promise(resolve=>{timer=setTimeout(()=>resolve(false),48000);});\n          if(await Promise.race([openPark(),limit])){\n            location.reload();\n            return;\n          }\n        }catch{}finally{\n          clearTimeout(timer);\n          busy=false;\n          button.disabled=false;\n          button.textContent='再试一次';\n        }\n        if(navigator.onLine===false)offline();\n        else line.textContent='这次还没补齐。请检查网络和可用空间，稍后再试。';\n      };\n    }\n    document.addEventListener('DOMContentLoaded',()=>setTimeout(start,0),{once:true});\n  })();\n  </script>\n  </body></html>";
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
  if(cache) {
    try {return await refill(cache,path);}
    catch {if(request.mode!=='navigate')return Response.error();}
  }
  if(request.mode!=='navigate')return fetch(request);
  // 仍然优先使用在线首页，它可能已经是完整的新版本。只有取不到时才显示应急卡。
  try {
    const next=await fetch(request);
    if(next.ok&&/text\/html/i.test(next.headers.get('content-type')||''))return next;
  } catch {}
  return new Response(PARK_HELP,{headers:{
    'Content-Type':'text/html; charset=utf-8',
    'Cache-Control':'no-store',
    'X-Park-Help':'1'
  }});
}

self.addEventListener('fetch',event=>{
  const request=event.request;
  if (request.method!=='GET'||!request.url.startsWith(scope))return;
  const url=new URL(request.url);
  if (request.mode==='navigate') {url.hash='';url.search='';}
  const path=paths.get(url.href);
  if (path)event.respondWith(deliver(request,path));
});
