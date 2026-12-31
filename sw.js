const CACHE_NAME = 'shanhuang-cute-v89';
const ASSETS = [
  './',
  './index.html',
  './css/style.css?v=89',
  './css/park.css?v=89',
  './css/journal.css?v=89',
  './css/closet.css?v=89',
  './css/pairs.css?v=89',
  './css/garden.css?v=89',
  './css/coach.css?v=89',
  './css/backup.css?v=89',
  './css/studio.css?v=89',
  './css/friends.css?v=89',
  './css/offline.css?v=89',
  './css/lookup.css?v=89',
  './css/week.css?v=89',
  './css/interval.css?v=89',
  './css/scenery.css?v=89',
  './css/guide.css?v=89',
  './css/stamps.css?v=89',
  './css/months.css?v=89',
  './css/memory.css?v=89',
  './css/distance.css?v=89',
  './css/moonlight.css?v=89',
  './css/crowns.css?v=89',
  './css/vases.css?v=89',
  './css/wreath.css?v=89',
  './js/park.js?v=89',
  './js/tailor.js?v=89',
  './js/palette.js?v=89',
  './js/outfits.js?v=89',
  './js/props.js?v=89',
  './js/recess.js?v=89',
  './js/daydream.js?v=89',
  './js/tricks.js?v=89',
  './js/landscape.js?v=89',
  './js/sky-art.js?v=89',
  './js/scenery.js?v=89',
  './js/duet.js?v=89',
  './js/nuzzle.js?v=89',
  './js/crowns.js?v=89',
  './js/cheers.js?v=89',
  './js/bunny.js?v=89',
  './js/diary.js?v=89',
  './js/botany.js?v=89',
  './js/pottery.js?v=89',
  './js/shelf.js?v=89',
  './js/fauna.js?v=89',
  './js/friends.js?v=89',
  './js/sprig.js?v=89',
  './js/garden.js?v=89',
  './js/calendar-art.js?v=89',
  './js/seasons-art.js?v=89',
  './js/decals.js?v=89',
  './js/sunroom.js?v=89',
  './js/prints.js?v=89',
  './js/gif.js?v=89',
  './js/animated.js?v=89',
  './js/studio.js?v=89',
  './js/lookup.js?v=89',
  './js/week-art.js?v=89',
  './js/week.js?v=89',
  './js/post.js?v=89',
  './js/memory.js?v=89',
  './js/wreath.js?v=89',
  './js/journal.js?v=89',
  './js/interval.js?v=89',
  './js/distance.js?v=89',
  './js/cues.js?v=89',
  './js/coach.js?v=89',
  './js/stamps.js?v=89',
  './js/months.js?v=89',
  './js/stylist.js?v=89',
  './js/pairs.js?v=89',
  './js/archive.js?v=89',
  './js/backup.js?v=89',
  './js/offline.js?v=89',
  './js/drafts.js?v=89',
  './js/keepsake.js?v=89',
  './js/guide.js?v=89',
  './js/app.js?v=89',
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
  './icons/wreath.webp',
  './icons/stand.webp',
  './icons/rabbit-base.webp'
];

// 发布时按文件内容更新下面的清单。文本统一按 UTF-8 和 LF 核对。
const EXPECTED = {
  "index.html": "aa1b941d668cd95d94cd2c5c61f8f59c78eb536a560556b37efcd079f721e0ae",
  "css/style.css": "0b2ef217b12e160c8384b7575c77c56f8d02adb5fd62e8d79f0561f7a1ed0b82",
  "css/park.css": "da1ed6c47eeaec3f8d5ac69e21e0e422d1d7968ef2091fd339b273c015b9c48e",
  "css/journal.css": "04aa474ac88e24fd0646d59e0dd66db282f77e8f8eda089548dfe67e948273d7",
  "css/closet.css": "5a52e3635817591ce25d51dc5e6a6b1302c2469df83a59f406573bb1b4fa8793",
  "css/pairs.css": "1d981c847e2886ac380b62452a4d96fac0f67f994c0fb25bd3bdecdd0b40b1fb",
  "css/garden.css": "a2cbe7505239870e9930951372004fda5e4879d449f11ef05b8fb475d45625e0",
  "css/coach.css": "0de4c1668d8b4c6b301c050fedd71fa5a2f045df8cd0164fc07a62a5f8c438c8",
  "css/backup.css": "1a7b939919bfc32a4561dc6a5977c8b576c214ab168490930fa3c8ec6aaa06a9",
  "css/studio.css": "930cd9cfde676de6711b68295dfd052ce97beba52ea3f34390ab606aa1838f23",
  "css/friends.css": "ec06cf6d96076afff535d7e4c854378c1823e9dce647c6c4c322d089a189f358",
  "css/offline.css": "ba8fef5ad34031af42516cce2b39ae12cec5e54b849bb8e342bf2ce286ead388",
  "css/lookup.css": "540281136203a33e6adf9ebf041240debc2860bbb203b12f6b862eefd2316208",
  "css/week.css": "1679bf35b37b6a37b08ab3b2ce4ffad3536bc242a1eeead8dbd2812272044dd2",
  "css/interval.css": "b54480c2cbbe05ac2d84f36c1e5a22106b3f67f7171bd515a3b68693c9fc2efa",
  "css/scenery.css": "3a5c61eb61d5dd23c25c3b30f061f8b43e99b62d06477fac081585893a6c5ec8",
  "css/guide.css": "349db9f532ec1b55790fa9152668009b9a0b1736c322037814c75f953f50785c",
  "css/stamps.css": "f1cb7cc68bd8ee2b1dadd82c37c8c5a844b787b4654f32d309dc4602e676d75b",
  "css/months.css": "7310fd4aba6c51aada6f1b56ebf36f9406d0066ace717ccebfbf6d79db6f2453",
  "css/memory.css": "9974ee663dbbbed7f6cc0bc0c116a6a663f0489c8057fab3685d3133d49998a1",
  "css/distance.css": "15fb5f1d2e716e1054737d1f7ba1d7588f2ef8f6339c20d7e16ac00846be7c50",
  "css/moonlight.css": "0c454770e25e6d53c975498929d60b17e6f6f8845e5aab4c9ab6bc3d8367d5e5",
  "css/crowns.css": "c496154ca14ab21a0c4296f5180bbaec2ad590a1c607bbabb2fb021548184f8b",
  "css/vases.css": "a5b5207d0886f3b4be50252519b4d286fa5f8734404366b37b2626b5f3f0243d",
  "css/wreath.css": "02a858a9d42946d6852b7b5ca2e4249790dfac5f973572023d9481667b452262",
  "js/park.js": "3fd807ccc1440d4a9af2004d912b3ef0c1bf7bd1b09d4ac56c14ccf975a825a5",
  "js/tailor.js": "8e742cf7ff29af00f7b219bd09aba2410432d334bbc8a630b44b74a89a46af93",
  "js/palette.js": "d7c7226e556461fa737d20dbbf9e8890515e73c7754afd2c09508796fdcbadc1",
  "js/outfits.js": "a9434719805a903b7248227caedce8949f0f00d544826460face27d5a349570c",
  "js/props.js": "c2fb08d93d607e644be875e330af090107282b86b158fbbb508ee02a860df2a1",
  "js/recess.js": "3660c781fde8275d25f4fa523dc718e1a0464b43085f6758a0524a543b4f3999",
  "js/daydream.js": "a7940bbf56882b81b652dba3bac51feb9c29325266db967cb5c2649623b3ac96",
  "js/tricks.js": "97c6db5956419fc732ec081c694dd50ec3dc69bd27d9f8090f56e3fcfcae2d3b",
  "js/landscape.js": "8fc0d4eb69eb8191bdb1ad1e8699a8156704ac7766facaa18a831978a084f33c",
  "js/sky-art.js": "153c2ff9669d93a28287d50542b9c4bc7bf890d54cd1331e7fa414ec552c0907",
  "js/scenery.js": "8f392a9d5bd5e9d003d44d323d54b4d5dccbfb91e45fa38e973f71ecf5fb5bd3",
  "js/duet.js": "210b8ac51ccea9ac49966b844ad3129925628f7b12b0c5c842ba44917f613171",
  "js/nuzzle.js": "7d112cd46ecbfddf21aba5369069d1c21f322b57b22060b84845e0ca20811be0",
  "js/crowns.js": "c343770877d3f05c64e3c77b3494e1c88b87e04eadff6fa9a2b506a7cf66e117",
  "js/cheers.js": "cb4f6d519d9b22618feb48951c6c4f85ad98fff281b60e0ee812c0c7b47c3bab",
  "js/bunny.js": "46e1b0bdd485a280e7fcede815ba1b266d92a3224e4f10e45d92b6ab018dda91",
  "js/diary.js": "0ebe9f0889c764c5943eafc0ce2cb25e1e4393f11693674c09d5f08d319f99f3",
  "js/botany.js": "622578d0aa4b2d0fbdfbf2e2b8f698e8b44e5a3058833cb32fe8d97a6c2547c7",
  "js/pottery.js": "4c19fa42ecb106fa955fd82ce2644f4ea396c6a07255fe2db852c84ab1ba8a42",
  "js/shelf.js": "04c0d4c8e6e1d8f6d4cc55b0d60dfd621b2255d64707d04c5a77ef91a0e48e1f",
  "js/fauna.js": "5420938cea484320878dd3547201b9ad46fceb2acdc81bae993e681903cf840a",
  "js/friends.js": "ed0828ae5f0b14e8fdda3fd0bd2653cc34f20c0a824a1d251debceb8a5ee5d15",
  "js/sprig.js": "3bc6f8fa0020e1233d44228d93b080bfbc0c2beb978987dfefb5b59a569cf1f1",
  "js/garden.js": "fdac276d91829efeca33223bf586e0b1e8e8c547adda4788194333ca579d09fa",
  "js/calendar-art.js": "a58d3f572704ead8149bebce4712dbed18eaaa41e00db348f24b7982e143f7ee",
  "js/seasons-art.js": "a01df90fae37623ead7c84e855a30e9f6692f463b288834340ec5964fc15c72f",
  "js/decals.js": "15e6ef30224870bb51e22b2316f11ce21513a50fadf52af51ef6d0afa8078676",
  "js/sunroom.js": "1efe76712335a0839b9c3f2ae1d23482ea6d0fc6f9696010a0f83c607a5fe3a0",
  "js/prints.js": "7513a741268dc0638b3be3901059b4f920ca9dfae7402f7552cda1b5f4521105",
  "js/gif.js": "f6b554c1b69ac40488a622bda164c8a8259f0f914de3080f54c6db013cffa9c8",
  "js/animated.js": "4df8013ef82d9035a8f1477f83a5f5ac3f8265ad84b91523236ec1e867257550",
  "js/studio.js": "165662ce6e75e30c06f5b19e187625d35b9b2e04f3eeac621b27c65016129c8b",
  "js/lookup.js": "64d2f89fa1dcb69ebce053a4106a0e35c691cbd8160361d1469f498146fb64b5",
  "js/week-art.js": "ed70a583a7d8a2076f1bd073dd76902a473540f382b68ab72f9b2e4843bc2615",
  "js/week.js": "56d2f7be143f6f40e3e95418bef4ffccc681c92cdd1a51eb18bd9eafeefbd128",
  "js/post.js": "0aaac93968f4916973f0ea6db02db2b0062878b2d9a6ffea092048dd925827b7",
  "js/memory.js": "ad69e65b04481a35582df7faa1dcf145c3aa8d0a773713a97c87f16e573f6f80",
  "js/wreath.js": "a525eb250d24fe2cab1de043bd47a4a855e41d6b43b06fafcf84264a6b69361d",
  "js/journal.js": "9ecacf10f2335d9830acd5a80f24eebb57f59ef1b17424b12125e3d200b5748b",
  "js/interval.js": "a728d9787c49334cb6c9baf6b9dc4a60d820b0ba5978371de07ceb5df95c0b21",
  "js/distance.js": "3fc988c7f9363119d679a041e4aac3f59809b046d2128c51f3acf626eee2e24a",
  "js/cues.js": "50abe91df4c7f74272ad0df1bb9d7b948321f26afd003943f907edea31227f12",
  "js/coach.js": "34ed8894be449de9d26baa2f1fe052d35839ff968445495926f2f29f75054b61",
  "js/stamps.js": "05a3fac83a135df875cda83bc2d0b4199d1bda85fb9bdd7b1f88f2c91f358c97",
  "js/months.js": "8ccaba535af60ba75ee14f492aab8e66dcba1c28e6bc09de909628b7fbb318b6",
  "js/stylist.js": "73c0f01561a2d91c90eff5a3f54749c81dd2f4bc866b7a87ca70d4e26e6c5337",
  "js/pairs.js": "bceb0316ff3a5bd4fa518e97d337bf9bffd48fe77550e3e77ce10328670b18bd",
  "js/archive.js": "77e5b5d9339e38f7c35eb5d4ae055e81c930ad12a5bf9aedbd83c0f32b52d482",
  "js/backup.js": "1efbcd30568293fde77ab436f6869f8207ecf0971979e7b5c25345f361bfeab5",
  "js/offline.js": "bf7af78ab47f7a537a4f31a4c0a04bca9a3830b429866141e1f744e88fafc4bc",
  "js/drafts.js": "1ce6083bd2f4372dd0d9562767932d5c7bd096c81f2414bc8879f6e6c3916d43",
  "js/keepsake.js": "1e16c718c6c4dfdbf31be0b18e2c6d231407a445d4a77b1c816b8a5c8d462edc",
  "js/guide.js": "dcd032f057b3c70c3de1d150326d2de50070758bd2ebf43c312a83aabfddb49f",
  "js/app.js": "608db3ead3a955d15da0eebf14a69467396ac11fbce27fe1bdf7d13c82294883",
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
  "icons/wreath.webp": "de0ca1cdc7574f76361a72f4e24e4fc6d90955c55518e47850ebfcbc05b40f1a",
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

// 初装先核对首页刚用到的文件。某些浏览器在这里仍会联网，等待时间与重新下载相同。
async function installedAsset(path) {
  const stop=new AbortController();
  const timer=setTimeout(()=>stop.abort(),19000);
  try {
    const found=await fetch(address(path),{
      mode:'same-origin',credentials:'same-origin',cache:'only-if-cached',redirect:'error',signal:stop.signal
    });
    if(await valid(path,found.clone()))return found;
  } catch { /* 浏览器也可能用网络异常表示没有命中。 */ }
  finally {clearTimeout(timer);}
  if(stop.signal.aborted)throw new Error('离线资源等待超时');
  return getFile(path);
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
    ready[i]=!old&&keyOf(path)!=='index.html'?await installedAsset(path):await getFile(path);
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
    await Promise.all(['./','./index.html'].map(async path=>{
      if(have.has(address(path))&&!await cachedCover(cache,path))good--;
    }));
  }
  return {version:VERSION,total:ASSETS.length,missing:ASSETS.length-good};
}
self.addEventListener('message',event=>{
  if (event.data?.type!=='bunny-bundle'||!event.ports[0]||!event.source?.url?.startsWith(scope))return;
  const port=event.ports[0];
  event.waitUntil(offlineStatus(event.data.repair===true)
    .then(state=>port.postMessage(state),()=>port.postMessage({version:VERSION,failed:true})));
});

async function cachedCover(cache,path) {
  // 主屏幕入口可能是目录或 index.html，两份应和同一份首页清单相符。
  // 只有一份损坏时先借另一份打开，完整性检查仍会提示补齐。
  try {
    const response=await cache.match(address(path));
    if(response&&await valid(path,response.clone()))return response;
  } catch {}
  return null;
}

async function deliver(request,path) {
  let cache;
  const home=keyOf(path)==='index.html';
  try {
    cache=await caches.open(CACHE_NAME);
    if(home){
      const doc=await cachedCover(cache,path) || await cachedCover(cache,path==='./'?'./index.html':'./');
      if(doc)return doc;
    } else {
      const hit=await cache.match(address(path));
      if(hit)return hit;
    }
  } catch { /* 浏览器暂时不允许缓存时优先保证能在线打开 */ }
  if(cache) {
    try {return await refill(cache,path);}
    catch {if(request.mode!=='navigate')return Response.error();}
  }
  if(request.mode!=='navigate'||!home)return fetch(request);
  // 仍然优先使用在线首页，它可能已经是完整的新版本。只有取不到时才显示应急卡。
  try {
    const next=await fetch(request);
    if(next.ok&&/text\/html/i.test(next.headers.get('content-type')||'')){
      // 网络返回的可能已是下一版，可以沿用它。空白页、门户页和截断的首页都回到应急卡。
      const source=await next.clone().text();
      if(source.includes('id="checkin-today-btn"')&&/<\/html>\s*$/i.test(source))return next;
    }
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
