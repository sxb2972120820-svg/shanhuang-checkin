/* 珊皇炼体阁 · 四季公园
   本地时钟控制光照。风景只在时间变化时重绘，小兔和衣橱仍使用原来的穿搭数据。 */
const parkPainting = (() => {
  'use strict';

  // 只在离线换季时，按当前网页的版本读已安装的画稿。每次只取这一季。
  const source=document.currentScript?.src;
  const version=source&&new URL(source).searchParams.get('v');
  async function loadSeason(image,art) {
    const path='./icons/'+art+'.webp';
    if(version&&navigator.onLine===false) {
      try {
        const cached=await caches.match(path,{cacheName:'shanhuang-cute-v'+version});
        if(cached?.ok) {
          const bytes=new Uint8Array(await cached.arrayBuffer());
          if(bytes.length){
            let encoded='';
            // 每段是 3 字节的整数倍，段内无需补位。
            for(let i=0;i<bytes.length;i+=24576){
              encoded+=btoa(String.fromCharCode(...bytes.subarray(i,i+24576)));
            }
            image.src='data:image/webp;base64,'+encoded;
            return;
          }
        }
      } catch { /* 首次加载、缓存不可用时仍可从原地址获取。 */ }
    }
    image.src=path;
  }

  const html = document.documentElement;
  const theme = document.querySelector('meta[name="theme-color"]');
  let view, pane, boutique, breeze, ctx, float;

  const tau = Math.PI * 2;
  const clamp = v => Math.min(1, Math.max(0, v));
  const ease = (v, a, b) => {
    const t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const rgb = hex => [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16));
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const hex = color => '#' + color.map(c => c.toString(16).padStart(2, '0')).join('');
  const blend = (a, b, t) => hex(mix(rgb(a), rgb(b), t));

  // 每幅水彩在天空、山脊、绿篱和路面的纸色。用纸色校准光源，保留枝叶和雪面的纹理。
  const rows = [0, .34, .59, .65, .705, .79, 1];
  const seasons = {
    spring: {
      src: 'park', sky: 'f2dfeb ffdde0 ffe9d8', ground: 'fff6ef', ink: '57383c',
      paper: 'fddee0 fddede fde7d8 d4d4bf ded8ac fcd9be fdddbe'
    },
    summer: {
      src: 'park-summer', sky: 'bbe1f6 d3eef9 fff5df', ground: 'f1f9f5', ink: '414450',
      paper: 'd3e7fd dcedfc f6f5ec c5d8ce cfd9ac fde4c3 fde3c3'
    },
    autumn: {
      src: 'park-autumn', sky: 'e1e6f3 ffe5d6 ffedd7', ground: 'fff4e9', ink: '613c35',
      paper: 'dae9f9 eceef2 feecdd e1c9bc e6d2b1 fcdcbf fde0c0'
    },
    winter: {
      src: 'park-winter', sky: 'c5d8f6 dce4fa fff1ec', ground: 'f3f5fe', ink: '43405a',
      paper: 'c9d4fc d9dffd f8ecee d1d0e7 dbd9e2 fdf6f3 fdf5f3'
    }
  };

  function lightAt(date) {
    const month = date.getMonth();
    const season = ['winter','spring','summer','autumn'][Math.floor((month + 1) / 3) % 4];
    const art = seasons[season];
    const paper = art.paper.split(' ');
    const hour = date.getHours() + date.getMinutes() / 60;
    // 北半球的示意日长。按一年中的进度平滑移动晨昏，不读取位置或联网获取天气。
    const year = date.getFullYear();
    const jan = Date.UTC(year, 0, 1);
    const progress = (Date.UTC(year, month, date.getDate()) - jan) / (Date.UTC(year + 1, 0, 1) - jan);
    const halfDay = 6 + .86 * Math.cos(tau * (progress - .47));
    const noon = 12.15;
    const morning = hour < noon;
    const altitude = halfDay - Math.abs(hour - noon);
    const snow = season === 'winter';
    // 每行从天顶到路面。日落保留冷色树影，雪地在月光下比草地亮一些。
    const keys = [
      [-1.4, '30375e 505787 9388b3 55567f 45496e ' + (snow ? '9296bb 63678e' : '73658b 524e74')],
      [-.58, '626a9f 998cc3 f2b6bc 9f819e 716384 ' + (snow ? 'c6b9d8 918fb6' : 'bf8f9a 8c718e')],
      [ .02, morning ? 'c7b9dc ffbfca ffdeb6 d6b7bb a7978d f1cbb7 c7a6b7'
                     : 'b4a4d6 fca6ae ffc783 d99b98 ad7e79 f6b492 d29395'],
      [1.05, morning ? 'd7d7f3 ffd9dc fff0cb dfcbbf cbc39f fce0c2 f1d5c6'
                     : 'e7c8dd ffc5b4 ffdfab e6b99e c6a380 ffd09b eab796'],
      [2.9, art.sky + ' ' + paper.slice(3).join(' ')]
    ];
    let i = 1;
    while (i < keys.length - 1 && altitude > keys[i][0]) i++;
    const [a, low] = keys[i - 1], [b, high] = keys[i];
    const t = ease(altitude, a, b);
    const next = high.split(' ').map(rgb);
    const colors = low.split(' ').map((c, j) => mix(rgb(c), next[j], t));
    const gold = ease(altitude, -.68, .06) * (1 - ease(altitude, .2, 2.9));
    const night = 1 - ease(altitude, -1.4, -.08);
    const lamps = 1 - ease(altitude, -.64, .15);
    const direction = Math.sin(Math.PI * (noon - hour) / 12);
    if (snow) {
      colors[5] = mix(colors[5], rgb(morning ? 'ffebdf' : 'ffdbca'), gold * .55);
      colors[4] = mix(colors[4], rgb('b0b3ca'), gold * .35);
    }
    return { season, art, paper: paper.map(rgb), colors, morning, altitude, gold, night, lamps, direction };
  }

  function palette(light) {
    const { season, art, colors, gold, night, lamps, direction, morning } = light;
    const sky = hex(colors[0]);
    const dim = ease(lamps, .04, 1) * .6 + night * .4;
    const page = blend(art.ground, morning ? 'ffefea' : 'ffe9dc', gold);
    const surface = blend(page.slice(1), '303453', dim);
    // 标题在天顶与第一层云之间，日期的位置稍低。黄昏先加深墨色，再换成月白。
    const luminance = color => {
      const [r, g, b] = color.map(v => ((v / 255 + .055) / 1.055) ** 2.4);
      return .2126 * r + .7152 * g + .0722 * b;
    };
    const titleLight = luminance(mix(colors[0], colors[1], .26));
    const dateLight = luminance(mix(colors[0], colors[1], .47));
    const pageLight = luminance(rgb(surface.slice(1)));
    const skyInk = dateLight < .18;
    const readable = level => skyInk ? blend('fff7eb', 'ffffff', ease(level, .06, .17))
      : blend('04030c', art.ink, ease(level, .18, .47));
    const set = (key, val) => html.style.setProperty('--' + key, val);
    html.dataset.season = season;
    html.dataset.sky = skyInk ? 'dark' : 'light';
    if (theme) theme.content = sky;
    set('zenith', sky);
    set('title-ink', readable(titleLight));
    set('date-ink', readable(dateLight));
    const veil = skyInk ? .095 * ease(dateLight,.13,.18) : .108 * (1-ease(dateLight,.18,.29));
    set('date-veil', veil<.001 ? 'transparent' :
      'rgba('+(skyInk?'24,22,56,':'255,246,237,')+veil.toFixed(3)+')');
    set('horizon', hex(colors[2]));
    set('path', hex(colors[5]));
    set('page', surface);
    // 安装提示直接印在页底，和日历卡片的底色不同。
    set('tip-ink', pageLight < .18 ? blend('d8dbf7', 'ffffff', ease(pageLight, .055, .17))
      : blend('010108', '79575b', ease(pageLight, .18, .82)));
    set('paper', blend('fffefd', 'e1e3f6', dim));
    set('porcelain', blend('fffbf5', 'eae9fb', dim));
    set('rim', blend('ffffff', 'f1eeff', dim));
    set('ink-main', blend(art.ink, '343555', dim));
    set('ink-sub', blend('835d5b', '595779', dim));
    set('line', blend('f1dcd7', 'bbbcd9', dim));
    set('rose-wash', blend('fff0f0', 'fbe1ee', dim));
    set('mild', blend('fff8ef', 'f2eafb', dim));
    set('pink-deep', blend('b33458', '9e2752', dim));
    set('strawberry', blend('d3365b', 'c3315a', dim));
    set('button-top', blend('fb7390', 'ee698b', dim));
    set('button-ink', blend('c92e53', 'b52754', dim));
    set('button-base', blend('ef506e', 'dc426b', dim));
    set('button-edge', blend('bc2b51', 'a72951', dim));
    set('shade', blend('a96a62', '3b345c', dim));
    set('shade-x', (direction * (3 + 7 * gold)).toFixed(2) + 'px');
    set('shade-size', (1 + gold * .33).toFixed(3));
    set('shine', (1 - night * .28).toFixed(2));
    set('night', night.toFixed(3));
    set('card-shadow', blend('aa6257', '141430', dim));
    set('light-haze', blend('fff6e7', 'c1baec', dim));
    set('page-edge', blend('f9ece7', '242941', dim));
    set('fur-light', night > .01 ? 'brightness(' + (1 - .043 * night).toFixed(3) + ')'
      : gold > .01 ? 'sepia(' + (.065 * gold).toFixed(3) + ')' : 'none');
    if (breeze) skyBreeze(season, night);
  }

  function pool(ctx, x, y, w, h, color, opacity) {
    if (opacity <= .001) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(w, h);
    ctx.globalAlpha *= opacity;
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, '#' + color);
    g.addColorStop(.44, '#' + color + '83');
    g.addColorStop(1, '#' + color + '00');
    ctx.fillStyle = g;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  function dot(ctx, x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fillStyle = color;
    ctx.fill();
  }

  // 同一幅画的光照计算分两步，先压暗，再给较亮的颜色补光。枝叶和云朵不随时刻错位。
  function tint(ctx, { paper, colors }) {
    const shade = ctx.createLinearGradient(0, 0, 0, 400);
    const fill = ctx.createLinearGradient(0, 0, 0, 400);
    rows.forEach((y, j) => {
      const base = paper[j], target = colors[j];
      shade.addColorStop(y, hex(base.map((c, k) => Math.round(255 * clamp(target[k] / c)))));
      fill.addColorStop(y, hex(base.map((c, k) => Math.round(120 * clamp((target[k] - c) / (255 - c))))));
    });
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, 400, 400);
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, 400, 400);
    ctx.globalCompositeOperation = 'source-over';
  }

  function sunlight(ctx, { altitude, morning, direction, gold, night }) {
    const day = ease(altitude, -.5, 2);
    const x = morning ? 86 : 314;
    const y = 191 - 80 * ease(altitude, -.22, 1.34);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    pool(ctx, 200 - direction * 135, 108, 212, 190, 'fff2c8', .23 * day);
    pool(ctx, x, y, 147, 126, morning ? 'ffe9b5' : 'ffb85f', gold * .57);
    pool(ctx, x, y, 60, 55, 'ffdb86', gold * .83);
    pool(ctx, 204, 303, 133, 22, 'fff0c7', .25 * day + .31 * gold);
    // 太阳靠近地平线后隐入远树，午间仅保留漫射光。
    const disc = ease(altitude, -.04, .42) * (1 - ease(altitude, .82, 1.4));
    if (disc > 0) {
      ctx.globalAlpha = disc * .95;
      dot(ctx, x, y, 12, '#fff8c3');
      pool(ctx, x, y, 21, 21, 'ffe681', .76);
      ctx.globalAlpha = 1;
    }
    pool(ctx, 220, 308, 121, 31, 'c9c7ff', .23 * night);
    pool(ctx, 197, 227, 108, 128, 'ffe6cb', .12 * night);
    ctx.restore();
  }

  function moonlight(ctx, night) {
    if (night < .01) return;
    ctx.save();
    ctx.globalAlpha = night;
    const x = 312, y = 143;
    pool(ctx, x, y, 59, 57, 'ffeabe', .16);
    pool(ctx, x, y, 27, 27, 'ffeaaa', .31);
    ctx.fillStyle = '#ffefc1';
    ctx.beginPath();
    ctx.moveTo(x + 5, y - 13);
    ctx.bezierCurveTo(x - 14, y - 14, x - 15, y + 12, x + 2, y + 12);
    ctx.bezierCurveTo(x + 9, y + 12, x + 13, y + 7, x + 14, y + 3);
    ctx.bezierCurveTo(x + 4, y + 9, x - 4, y - 5, x + 5, y - 13);
    ctx.fill();
    const stars = [[19,81,.72],[52,110,.84],[76,86,.6],[83,139,1.3],[124,128,.65],
      [82,169,.53],[134,154,.9],[202,24,.8],[194,65,1.2],[222,44,.56],
      [259,134,.76],[283,110,.72],[347,96,1.32],[380,72,.62],[355,117,.66],
      [337,155,.73],[273,166,.82],[252,194,.66],[109,217,.86]];
    for (const [sx,sy,r] of stars) {
      dot(ctx, sx, sy, r, '#fff6dce0');
      if (r > 1) {
        pool(ctx,sx,sy,7,7,'ffde98',.34);
        ctx.fillStyle = '#fff7d8';
        ctx.fillRect(sx - .45, sy - 3.4, .9, 6.8);
        ctx.fillRect(sx - 2.9, sy - .4, 5.8, .8);
      }
    }
    ctx.restore();
  }

  // 白栅栏边的小球灯。先有草地上的一小片暖光，灯芯再亮起来。
  function lightPost(ctx, x, y, size, { lamps, night, season }) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    const post = blend('a78478','575070',lamps);
    const cap = blend('ab7f68','74596a',lamps);
    const bulb = blend('fff8e7','ffdf91',lamps);
    ctx.globalAlpha = .73 + .26 * lamps;
    pool(ctx, 0, 3, 36, 8, 'ffd195', .38 * lamps);
    pool(ctx, 0, -16, 31, 32, 'ffb46e', .34 * lamps);
    ctx.fillStyle = post;
    ctx.fillRect(-1.1, -25, 2.2, 26);
    ctx.fillRect(-2, -5, 4, 6);
    ctx.fillRect(-3.1, -.8, 6.2, 1.6);
    ctx.fillStyle = '#ffe1b87a';
    ctx.fillRect(-.55, -23, .75, 17);
    ctx.fillStyle = cap;
    ctx.fillRect(-2.7, -24, 5.4, 1.6);
    dot(ctx, 0, -28.3, 5.5, cap);
    dot(ctx, 0, -28.3, 4.6, bulb);
    dot(ctx, -.9, -29, 3.1, '#fffde8');
    if (season === 'winter') {
      ctx.strokeStyle = blend('ffffff','ced7f7',night);
      ctx.lineCap = 'round';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, -28.6, 5.1, 3.6, 5.65);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'screen';
    pool(ctx, 0, -28, 24, 24, 'ff9844', .66 * lamps);
    pool(ctx, 0, -28, 11, 11, 'ffdc80', .56 * lamps);
    ctx.restore();
  }

  // 白色积雪、云边和栅栏会反射月光。只在更换画稿后提取一次高光，深色树枝仍保留细节。
  function highlights(image) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 960;
    const mask = canvas.getContext('2d');
    if (!mask) return null;
    mask.drawImage(image, 0, 0, 960, 960);
    mask.globalCompositeOperation = 'color';
    mask.fillStyle = 'white';
    mask.fillRect(0, 0, 960, 960);
    mask.globalCompositeOperation = 'color-burn';
    mask.fillStyle = '#141823';
    mask.fillRect(0, 0, 960, 960);
    mask.globalCompositeOperation = 'destination-in';
    const band = mask.createLinearGradient(0, 0, 0, 960);
    for (const [y, a] of [[0,0],[.2,.3],[.4,.76],[.51,.34],[.58,0],[.63,0],[.66,1],[.72,1],[.76,0]]) {
      band.addColorStop(y, 'rgba(0,0,0,' + a + ')');
    }
    mask.fillStyle = band;
    mask.fillRect(0, 0, 960, 960);
    return canvas;
  }

  let reflected;
  let currentImage, requested, stamp, timer;
  let revision = 0;

  function mirror(canvas){
    const mirror=canvas.getContext('2d');
    if(!mirror||!revision)return;
    mirror.drawImage(view,0,0,canvas.width,canvas.height);
    if(float&&!float.hidden){
      const {x,y,w,h}=rabbitSky.bounds(view.dataset.scenery);
      mirror.drawImage(float,x*canvas.width/400,y*canvas.height/400,w*canvas.width/400,h*canvas.height/400);
    }
  }
  function copyWindow() {
    if(!boutique.open){
      if(pane.width>1)pane.width=pane.height=1;
      delete pane.dataset.frame;
      return;
    }
    if (!revision || pane.dataset.frame === String(revision)) return;
    if (pane.width !== 960) pane.width = pane.height = 960;
    mirror(pane);
    pane.dataset.frame = String(revision);
  }

  function paintPark(ctx,light,photo,lights,scene,floating=false) {
    ctx.drawImage(photo, 0, 0, 400, 400);
    tint(ctx, light);
    if (light.lamps > .01) {
      if (lights) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = light.lamps * (light.season === 'winter' ? .49 : .24);
        ctx.drawImage(lights, 0, 0, 400, 400);
        ctx.restore();
      }
    }
    sunlight(ctx, light);
    if(scene==='rain'||rabbitSky.land(scene))rabbitSky.paint(ctx,scene,light,floating);
    moonlight(ctx, light.night);
    lightPost(ctx, 103, 292, .96, light);
    lightPost(ctx, 298, 288, .77, light);
  }

  // 手帐的日期独立于首页。只保留最后打开的一个季节，快速翻页不会改变首页的光线。
  let pageArt;
  async function picture(canvas,date,options={}) {
    const light = lightAt(date);
    const src = light.art.src;
    let image = currentImage;
    if (!image || image.dataset.src !== src) {
      if (pageArt?.src !== src) {
        const img = new Image();
        const ready = new Promise((resolve,reject) => {
          img.onload = () => resolve(img);
          img.onerror = () => {
            if (pageArt?.img === img) pageArt = null;
            reject(new Error('未载入公园配图'));
          };
        });
        pageArt = { src, img, ready };
        loadSeason(img,src);
      }
      image = await pageArt.ready;
    }
    const c = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height, side = Math.max(w,h);
    const dy = h*.67-side*.65;
    c.save();
    c.translate((w-side)*.5,options.sky?-70*side/400:Math.min(0,Math.max(h-side,dy)));
    c.scale(side/400,side/400);
    let lamps;
    if (light.lamps > .01) {
      if (image === currentImage) lamps = reflected ||= highlights(image);
      else lamps = highlights(image);
    }
    paintPark(c,light,image,lamps,options.rain?'rain':options.field);
    if (lamps && lamps !== reflected) lamps.width = lamps.height = 0;
    c.restore();
    return { season: light.season, night: light.night, gold:light.gold };
  }
  function draw(light) {
    if (!ctx || !currentImage) return;
    ctx.setTransform(view.width / 400, 0, 0, view.height / 400, 0, 0);
    if (light.lamps > .01) reflected ||= highlights(currentImage);
    const scene=rabbitScenes.scene;
    float.hidden=!rabbitSky.fillFloat(float,light,scene);
    paintPark(ctx,light,currentImage,reflected,scene,!float.hidden);
    if(float.hidden&&float.width>1)float.width=float.height=1;
    if(scene==='balloon'||scene==='stars')rabbitSky.paint(ctx,scene,light,!float.hidden);
    view.dataset.scenery=scene;
    revision++;
    view.dataset.season = light.season;
    copyWindow();
  }

  // 花瓣、树叶和细雪避开兔子的脸。所有运动都由 CSS 控制，背景本身不逐帧刷新。
  function skyBreeze(season, night) {
    const scene=rabbitScenes.scene;
    const kind = scene==='rain'||scene==='stars'?scene:scene==='balloon'?'still':
      season === 'winter' ? 'snow'
      : night > .25 ? (season === 'autumn' ? 'still' : 'firefly')
      : season === 'spring' ? 'petal' : season === 'autumn' ? 'leaf' : 'butterfly';
    if (breeze.dataset.kind === kind) return;
    breeze.dataset.kind = kind;
    const particles = {
      rain:[8,14,21,27,33,36,74,79,84,87,93,98,22,81,17,97],stars:[10,19,27,67,83,90],
      snow: [5,17,28,36,66,77,87,95], petal: [15,83,21], leaf: [14,79],
      firefly: [10,28,70,91], butterfly: [25], still: []
    };
    breeze.replaceChildren(...particles[kind].map((x, i) => {
      const item = document.createElement('i');
      item.style.left = x + '%';
      item.style.setProperty('--drift', (x > 50 ? -1 : 1) * (10 + (7 * i) % 16) + 'px');
      item.style.setProperty('--duration', (13 + i * 3 % 8) + 's');
      item.style.setProperty('--delay', -((i * 4.73 + 4) % 16) + 's');
      if(kind==='rain'||kind==='stars'){
        item.style.setProperty('--offset',(kind==='rain'?18+(i*27)%43:[34,39,25,33,38,22][i])+'%');
        item.style.setProperty('--span',(kind==='rain'?2.7+(i*3%8)/5:4.7+(i%4)*1.23)+'s');
      }
      return item;
    }));
  }

  function update() {
    clearTimeout(timer);
    if (document.hidden) return;
    const date = new Date();
    timer = setTimeout(update, 60040 - date.getTime() % 60000);
    const light = lightAt(date);
    // 即使从后台跨过月份或调整了时区，也只以现在的本地时间为准。
    const key = [date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes()].join('-');
    if (key === stamp) return;
    stamp = key;
    palette(light);
    if (!ctx) {
      view.parentElement.style.setProperty('--static-garden', 'url("./icons/' + light.art.src + '.webp")');
      return;
    }
    if (currentImage?.dataset.src === light.art.src) {
      requested = null;
      draw(light);
      return;
    }
    if (requested?.dataset.src === light.art.src) return;
    const image = requested = new Image();
    image.dataset.src = light.art.src;
    image.onload = () => {
      if (image !== requested) return;
      requested = null;
      currentImage = image;
      reflected = null;
      if (!document.hidden) draw(lightAt(new Date()));
      else stamp = '';
    };
    image.onerror = () => {
      if (image !== requested) return;
      requested = null;
      stamp = '';
      // 网络中途断开时，保留已有画稿并按当前的时间照明。下一分钟再试新画稿。
      if (currentImage && !document.hidden) draw(lightAt(new Date()));
    };
    loadSeason(image,light.art.src);
  }

  function mount() {
    float = document.getElementById('park-float');
    view = document.getElementById('park-view');
    pane = document.getElementById('park-window');
    boutique = document.getElementById('boutique');
    breeze = document.getElementById('park-breeze');
    if (!view || !pane || !boutique || !breeze) return;
    ctx = view.getContext('2d');
    new MutationObserver(copyWindow).observe(boutique, { attributes: true, attributeFilter: ['open'] });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => { breeze.hidden = !entry.isIntersecting; }).observe(view);
    }
    document.addEventListener('visibilitychange', update);
    window.addEventListener('pageshow', update);
    window.addEventListener('pagehide', () => clearTimeout(timer));
    update();
  }

  if (document.readyState === 'loading') {
    // 首屏绘制前确定天空颜色，避免深夜冷启动闪出粉色的春天。
    const light = lightAt(new Date());
    palette(light);
    const preload = document.createElement('link');
    preload.rel = 'preload';
    preload.as = 'image';
    preload.href = './icons/' + light.art.src + '.webp';
    document.head.appendChild(preload);
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else mount();
  function repaint(){
    stamp='';
    if(view)update();
  }
  return {picture,lightAt,mirror,repaint};
})();
