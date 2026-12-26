/* 珊皇炼体阁 · 小兔的动作
   使用原画和衣橱同一套 627 × 627 坐标。左右均以观看者为准。
   脚跟、腰、肩、颈和耳根是旋转中心，关节与衣片共用绘制变换。 */
const bunnyLife = (() => {
  'use strict';

  const SIZE = 627;
  const PAD = 46;
  const VIEW = SIZE + PAD * 2;
  const RAD = Math.PI / 180;
  const TAU = Math.PI * 2;
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = n => { n = clamp(n); return n * n * (3 - 2 * n); };
  const between = (t, a, b) => ease((t - a) / (b - a));
  const beat = (t, a, b, c, d) => between(t, a, b) * (1 - between(t, c, d));

  function canvas(width, height) {
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    return c;
  }

  function turn(ctx, x, y, degrees) {
    ctx.translate(x, y);
    ctx.rotate(degrees * RAD);
    ctx.translate(-x, -y);
  }

  // 小爪子是独立关节。水彩毛边、肉垫、护腕只烘焙一次，点按时整只爪子围绕腕部摆动。
  function makePaw(kind) {
    const texture = canvas(144, 168);
    const ctx = texture.getContext('2d');
    ctx.setTransform(2, 0, 0, 2, 72, 124);
    ctx.lineJoin = ctx.lineCap = 'round';
    const gradient = (x, y, a, b, stops) => {
      const paint = ctx.createLinearGradient(x, y, a, b);
      stops.forEach(([n, color]) => paint.addColorStop(n, color));
      return paint;
    };
    const fur = gradient(-5,-48,7,0, [
      [0,'#ffe5d9'],[.22,'#fffaf4'],[.5,'#fffefd'],[.76,'#fff7ee'],[1,'#eebdc0']
    ]);
    const pad = gradient(0,-45,0,-10,[[0,'#ffbcc2'],[.57,'#ff9db0'],[1,'#ffc7cb']]);
    function shape(d, fill, stroke = '#ae6758', w = 1.65) {
      const path = new Path2D(d);
      ctx.fillStyle = fill;
      ctx.fill(path);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = w;
      ctx.stroke(path);
      return path;
    }
    function oval(x, y, rx, ry, angle, fill) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, angle, 0, TAU);
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (kind === 'thumb') {
      shape('M-5 4C-17-3-12-16-5-20C4-25 15-18 13-10C12-4 1 2-5 4Z',
        gradient(-7,-21,2,5,[[0,'#fff3ea'],[.39,'#fffefa'],[1,'#f3c2c0']]));
    } else if (kind === 'cuff') {
      const knit = gradient(-23,0,24,0, [
        [0,'#d7587b'],[.22,'#ff8fab'],[.54,'#ffd5db'],[.76,'#ffa5bd'],[1,'#e46083']
      ]);
      shape('M-22-7Q-21-12-17-10Q0-7 17-10Q22-11 22-6L22 6Q22 11 17 11Q0 15-17 11Q-22 11-22 6Z', knit, '#ae5167');
      for (let i = -18; i <= 18; i += 4) {
        const offset = i * i / 170;
        for (let j = -4; j < 11; j += 4) {
          oval(i,j-offset,1.05,2.2,-.5,'#fff7eb89');
          oval(i+1.8,j-offset,1,2.1,.6,'#cc515f36');
        }
      }
    } else {
      const open = kind === 'open';
      const edge = shape(open
        ? 'M-17 1C-17-8-25-13-25-26C-27-41-18-47-10-42C-8-54 7-55 10-43C19-50 28-39 23-26C31-24 28-14 21-8L16 2Q-1 11-17 1Z'
        : 'M-16 2Q-17-6-23-17C-30-39-9-50 7-44C25-41 32-21 18-6L15 0Q0 7-16 2Z', fur);
      ctx.save();
      ctx.clip(edge);
      ctx.strokeStyle = '#efb6a358';
      ctx.lineWidth = 5;
      ctx.stroke(edge);
      if (open) {
        oval(-14.5,-32,5.2,7,.32 * -1,pad);
        oval(0,-38,5.1,6.9,0,pad);
        oval(14,-33,5.1,6.6,.34,pad);
        shape('M-11-12C-14-16-10-20-6-21C-4-27 4-27 6-22C13-19 15-12 8-10Q1-12-5-9Q-10-9-11-12Z',
          pad, '#eb87977a', .9);
        oval(-3,-21,2.2,1.4,-.7,'#fff6ee');
      }
      ctx.restore();
    }
    // 细小的纸纹用固定种子，静态与动态不会闪烁。
    const pixels = ctx.getImageData(0,0,144,168);
    const data = pixels.data;
    let seed = 433;
    for (let i = 0; i < data.length; i += 4) {
      if (!data[i+3]) continue;
      seed = (seed * 16807) % 2147483647;
      const grain = (seed / 2147483647 - .5) * (kind === 'cuff' ? 21 : 11);
      for (let j = 0; j < 3; j++) data[i+j] += grain;
    }
    ctx.putImageData(pixels,0,0);
    return { image: texture, x: -36, y: -62, w: 72, h: 84 };
  }

  function wrist(ctx, x, y, angle, texture) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle * RAD);
    draw(ctx, texture);
    ctx.restore();
  }

  // 关节藏在重叠的毛发下面。手与哑铃是完整的刚体，举铃时手指不滑动。
  function buildRabbit(img) {
    const parts = {};
    function cut(name, box, outline, under) {
      const [x, y, w, h] = box;
      const texture = canvas(2 * w, 2 * h);
      const ctx = texture.getContext('2d');
      ctx.setTransform(2, 0, 0, 2, -2 * x, -2 * y);
      if (under) {
        ctx.fillStyle = '#fff6f1';
        if (name === 'body') {
          const fur = ctx.createLinearGradient(0, 304, 0, 325);
          fur.addColorStop(0, '#eed3cc');
          fur.addColorStop(1, '#fffbf1');
          ctx.fillStyle = fur;
        }
        ctx.fill(new Path2D(under));
      }
      ctx.clip(new Path2D(outline));
      ctx.drawImage(img, 0, 0, SIZE, SIZE);
      parts[name] = { image: texture, x, y, w, h };
    }
    cut('leg', [223, 390, 190, 230],
      'M218 423Q298 406 334 418L357 392H410V623H218Z');
    cut('body', [224, 291, 190, 168],
      'M277 307Q302 308 331 308L346 319Q345 346 353 375L366 435Q300 428 218 451V379L258 355Q263 336 268 312Z',
      'M254 340Q266 303 290 294H328Q345 314 353 351L338 361H260Z');
    cut('leftArm', [160, 256, 127, 116],
      'M170 290L201 267L202 274Q236 305 273 308L280 331L259 356L246 359H171Z',
      'M233 313Q267 300 276 334L255 351Z');
    cut('freeArm', [314, 295, 124, 105],
      'M334 309L373 315L378 338L383 344L395 342L418 365L420 396H364L346 363L321 335Z',
      'M333 320Q351 320 367 355L334 347Z');
    for (const part of ['open','cuff','grip','thumb']) parts[part] = makePaw(part);
    cut('rightArm', [314, 275, 189, 122],
      'M334 309L373 315L377 301L395 290L404 282H501V396H364L346 363L321 335Z',
      'M333 320Q351 320 367 355L334 347Z');
    cut('leftEar', [180, 0, 121, 183],
      'M177 0H302V116L291 125L284 120Q277 114 272 119L271 129L277 131L282 154L270 163L247 168L221 165H179Z',
      'M265 107L285 108Q292 133 293 159L256 170L248 134Z');
    cut('rightEar', [317, 0, 128, 185],
      'M319 0H447V172L373 170L345 162L339 153L344 132Q353 131 349 119L343 117L329 128L319 114Z',
      'M353 106L335 111Q329 132 326 158L358 170L379 151Z');
    cut('head', [193, 97, 225, 220],
      'M206 239L209 232L204 190L243 169Q250 163 261 158L257 153L264 155L259 146L269 154L282 152L277 130C266 127 273 111 282 118Q285 120 285 126L293 131L299 115L300 101H321L327 131L336 126C335 114 350 116 349 125Q349 130 343 132L337 153L349 155L354 147L352 156L363 152L357 159L374 169L419 199L418 280L394 283L381 292L367 299L335 308Q308 312 278 307L236 294L215 279L202 266L198 252Z',
      'M239 177Q266 143 308 151Q353 148 378 177L376 200H246Z');
    // 颈下保留原画的绒毛和阴影，用渐隐边缘盖住肩膀交叠处。
    const fur = canvas(160, 76);
    const seam = fur.getContext('2d');
    seam.setTransform(2, 0, 0, 2, -532, -584);
    seam.drawImage(img, 562, 620, 92, 57, 266, 300, 80, 30);
    seam.globalCompositeOperation = 'destination-in';
    seam.translate(307, 311);
    seam.scale(41, 19);
    const fade = seam.createRadialGradient(0, 0, .58, 0, 0, 1);
    fade.addColorStop(0, '#fff');
    fade.addColorStop(1, '#ffffff00');
    seam.fillStyle = fade;
    seam.fillRect(-1, -1, 2, 2);
    parts.neck = { image: fur, x: 266, y: 292, w: 80, h: 38 };
    return parts;
  }

  // 将一套分层的矢量服装放在同一张透明画布上。只在切换衣服时绘制一次。
  const boxes = {
    prop: [374, 225, 160, 162], moving: [374, 225, 160, 162],
    detail: [374, 225, 160, 162], forearm: [330, 322, 104, 81],
    support: [157, 256, 110, 104],
    back: [102, 64, 403, 462], head: [140, 94, 337, 284],
    ears: [95, 0, 431, 239], arms: [142, 240, 309, 173],
    body: [143, 242, 323, 352], legs: [192, 361, 241, 240],
    feet: [185, 439, 252, 197], front: [185, 439, 252, 197]
  };

  // 每张图集只占用实际用到的宽高。按衣片高度排几种行宽，保留最省画布的一种。
  // 两倍像素下每片仍有 8px 透明边距，旋转或缩放时不会采到相邻图案。
  function layoutClothes(names) {
    let best;
    for (const limit of [580, 660, 750, 800, 860, 960, 1050, 1120, 1280]) {
      const rows = [], sprites = {};
      let width = 0, height = 0;
      for (const name of names) {
        const [x, y, w, h] = boxes[name];
        let row = rows.find(r => r.used + w + 8 <= limit);
        if (!row) {
          row = { top: height, used: 0 };
          rows.push(row);
          height += h + 8;
        }
        sprites[name] = { x, y, w, h, sx: row.used + 4, sy: row.top + 4 };
        row.used += w + 8;
        width = Math.max(width, row.used);
      }
      if (!best || width * height < best.width * best.height) best = { width, height, sprites };
    }
    return best;
  }
  const clothes = new Map();
  // 连续滑动时主动释放不再显示的旧图集。首页和试衣间可能还在等同一套衣服。
  function trimClothes() {
    if (clothes.size <= 2) return;
    const inUse = new Set();
    for (const actor of actors.values()) {
      inUse.add(actor.item?.id);
      inUse.add(actor.ticket?.outfit);
    }
    for (const [id, pending] of clothes) {
      if (clothes.size <= 2) break;
      if (inUse.has(id)) continue;
      clothes.delete(id);
      pending.then(sprites => {
        const atlas = Object.values(sprites)[0]?.image;
        if (atlas) atlas.width = atlas.height = 0;
      }, () => {});
    }
  }
  async function buildClothes(item) {
    if (!item.draw) return {};
    const { parts, defs } = outfits.layers(item);
    Object.assign(parts, bunnyProps.layers(item.id));
    if (!parts.prop) delete parts.forearm;
    const names = Object.keys(boxes).filter(name => parts[name])
      .sort((a, b) => boxes[b][3] - boxes[a][3]);
    const { width, height, sprites } = layoutClothes(names);
    let content = '';
    for (const name of names) {
      const { x, y, sx, sy } = sprites[name];
      content += `<g transform="translate(${sx - x} ${sy - y})">${parts[name]}</g>`;
    }
    const source = `<svg xmlns="http://www.w3.org/2000/svg" width="${width * 2}" height="${height * 2}"
      viewBox="0 0 ${width} ${height}" stroke-linejoin="round" stroke-linecap="round">
      <defs>${defs}</defs>${content}</svg>`;
    const image = new Image();
    const url = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml' }));
    try {
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = reject;
        image.src = url;
      });
      const atlas = canvas(width * 2, height * 2);
      atlas.getContext('2d').drawImage(image, 0, 0);
      for (const sprite of Object.values(sprites)) sprite.image = atlas;
    } finally {
      URL.revokeObjectURL(url);
    }
    return sprites;
  }

  function costume(item) {
    const pending = clothes.get(item.id) || buildClothes(item);
    clothes.delete(item.id);
    clothes.set(item.id, pending);
    trimClothes();
    return pending;
  }

  function draw(ctx, part, side = 0) {
    if (!part) return;
    const { image, x, y, w, h, sx = 0, sy = 0 } = part;
    const start = side > 0 ? 308 - x : 0;
    const span = side < 0 ? 308 - x : w - start;
    ctx.drawImage(image, (sx + start) * 2, sy * 2, span * 2, h * 2, x + start, y, span, h);
  }

  // 眼睑从上下两边合拢，保留原画的眼睛与高光。开心时眼尾上扬，困时松弛。
  function eyelid(ctx, x, y, side, blink, smile) {
    if (blink < .015) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(side, 1);
    const a = Math.min(1, blink * 1.14);
    const corner = 4 - smile * 1.5;
    const mid = 10 - smile * 19;
    const top = -29 + (corner + 29) * a;
    const arch = -32 + (mid + 32) * a;
    const lower = 24 - (24 - corner) * a;
    const base = 26 - (26 - mid) * a;
    const fur = ctx.createRadialGradient(2, -1, 21, 2, -1, 34);
    fur.addColorStop(0, '#fffcf9');
    fur.addColorStop(.5, '#fffaf6f5');
    fur.addColorStop(1, '#fffbf700');
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.moveTo(-34, -36);
    ctx.lineTo(-34, top + 2);
    ctx.lineTo(-17, top + 1);
    ctx.quadraticCurveTo(1, arch + 1, 19, top + 1);
    ctx.lineTo(36, top - 1);
    ctx.lineTo(36, -36);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-34, 37);
    ctx.lineTo(-34, lower);
    ctx.lineTo(-17, lower);
    ctx.quadraticCurveTo(1, base, 19, lower);
    ctx.lineTo(36, lower - 1);
    ctx.lineTo(36, 37);
    ctx.fill();
    ctx.globalAlpha = between(a, .18, .64);
    ctx.fillStyle = '#6b362b';
    ctx.beginPath();
    ctx.moveTo(-16, top + 1);
    ctx.quadraticCurveTo(0, arch - 4, 16, top - 1.5);
    ctx.quadraticCurveTo(21, top, 24, top - 4);
    ctx.quadraticCurveTo(23, top + 2, 17, top + 2);
    ctx.quadraticCurveTo(11, top, 20, top + 4);
    ctx.quadraticCurveTo(15, top + 6, 12, top + 2);
    ctx.quadraticCurveTo(0, arch + 1.6, -16, top + 1);
    ctx.fill();
    ctx.restore();
  }

  function expression(ctx, p) {
    eyelid(ctx, 263, 235, -1, p.blink, p.smile);
    eyelid(ctx, 353, 238, 1, Math.max(p.blink, p.wink), Math.max(p.smile, p.wink));
    if (p.blush > .01) {
      ctx.save();
      ctx.globalAlpha = p.blush;
      for (const [x,y] of [[245,260], [369,263]]) {
        const blush = ctx.createRadialGradient(x, y, 1, x, y, 30);
        blush.addColorStop(0, '#fc547969');
        blush.addColorStop(1, '#ff668200');
        ctx.fillStyle = blush;
        ctx.fillRect(x - 30, y - 30, 60, 60);
        ctx.strokeStyle = '#d75a69b8';
        ctx.lineCap = 'round';
        ctx.lineWidth = 2.2;
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.moveTo(x + i * 6 - 1, y + 4);
          ctx.lineTo(x + i * 6 + 1, y + 1);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    if (p.hum > .001 || p.sip > .001) {
      // 合嘴时沿原画的两段嘴角重描，保留鼻尖和两侧的毛色。
      const sip = p.sip;
      ctx.save();
      ctx.globalAlpha = Math.max(p.hum, Math.min(1, sip * 1.6));
      const fur = ctx.createRadialGradient(308, 269, 18, 308, 269, 25);
      fur.addColorStop(0, '#fffbf7');
      fur.addColorStop(1, '#fffbf700');
      ctx.fillStyle = fur;
      ctx.fillRect(280, 256, 56, 40);
      ctx.strokeStyle = '#8e473b';
      ctx.lineWidth = 1.8;
      ctx.lineJoin = ctx.lineCap = 'round';
      ctx.stroke(new Path2D('M308.5 255L308.5 258M288.5 258.8C292.5 265.5 304 266 308.5 258C312 265.8 324 265.8 328.1 259.4'));
      if (sip > .001) {
        ctx.translate(308.5, 265);
        ctx.scale(Math.min(1, sip * 1.6), Math.min(1, sip * 1.6));
        ctx.beginPath();
        ctx.ellipse(0, 0, 4.3, 4.9, 0, 0, TAU);
        ctx.fillStyle = '#c96067';
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffabb5';
        ctx.beginPath();
        ctx.ellipse(0, 2, 2.7, 1.7, 0, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
    // 呵欠时嘴从微笑过渡到圆口，露出浅粉色的舌尖。
    if (p.yawn > .01) {
      ctx.save();
      ctx.translate(308, 273);
      ctx.globalAlpha = between(p.yawn, 0, .58);
      const soft = ctx.createRadialGradient(0, 0, 26, 0, 0, 34);
      soft.addColorStop(0, '#fffbf7');
      soft.addColorStop(1, '#fffbf700');
      ctx.fillStyle = soft;
      ctx.fillRect(-35,-17,70,49);
      ctx.strokeStyle = '#a3544d';
      ctx.lineWidth = 2.2;
      ctx.fillStyle = '#ab3957';
      ctx.beginPath();
      ctx.ellipse(0, 0, 12 - p.yawn * 3, 11 + p.yawn * 4, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff9da9';
      ctx.beginPath();
      ctx.ellipse(0, 5, 7 - 1.5 * p.yawn, 4 + p.yawn * 1.8, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  function point(ctx,x,y,s) {
    const m=ctx.getTransform();
    return [(m.a*x+m.c*y+m.e)/s-PAD,(m.b*x+m.d*y+m.f)/s-PAD];
  }

  // 跟着掌心落下的花、萤火、枫叶或雪。落下时先减速，短暂停留再随风离开。
  function souvenir(ctx,p,x,y) {
    const season=document.documentElement.dataset.season;
    const u=p.flight;
    ctx.save();
    ctx.globalAlpha=clamp(p.spark);
    ctx.translate(x-30*(1-u)+14*Math.sin(u*TAU)-34*p.away,
      y-40-162*(1-u)*(1-u)-88*p.away-5*Math.sin(u*10));
    ctx.scale(.76,.76);
    ctx.rotate(-.5+u*1.6+p.away*.96);
    const glow=ctx.createRadialGradient(0,0,2,0,0,53);
    glow.addColorStop(0,'#fffef2f0');glow.addColorStop(1,'#ffefc300');
    ctx.fillStyle=glow;ctx.fillRect(-53,-53,106,106);
    const circle=(x,y,r,color)=>{
      ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
    };
    ctx.lineCap='round';
    if(season==='autumn'){
      ctx.fillStyle='#ef853e';ctx.strokeStyle='#c86435';ctx.lineWidth=2;
      const leaf=new Path2D('M0 14L-24 6L-17 2L-25 -12L-8 -7L-2 -29L7 -9L23 -16L19 3L24 6L5 12Z');
      ctx.fill(leaf);ctx.stroke(leaf);
      ctx.strokeStyle='#ffe7a3';ctx.stroke(new Path2D('M-1 -18L4 19M2 5L14 -5M1 3L-11 -4'));
    } else if(season==='winter') {
      for(let i=0;i<6;i++){
        ctx.rotate(TAU/6);
        const flake=new Path2D('M0 0L0 -22M-7 -17L0 -10L7 -17');
        ctx.lineWidth=7;ctx.strokeStyle='#85b8e39c';ctx.stroke(flake);
        ctx.lineWidth=3.6;ctx.strokeStyle='#fff';ctx.stroke(flake);
      }
      circle(0,0,4,'#fffbec');
    } else if(season==='summer') {
      const night=document.documentElement.dataset.sky==='dark';
      ctx.rotate(-1.05);
      const spread=.7+.27*Math.sin(u*28+p.away*20);
      for(let i=-1;i<=1;i+=2){
        ctx.save();ctx.scale(i*spread,1);
        ctx.fillStyle=night?'#ffe881bc':'#fff9dc';ctx.strokeStyle=night?'#fff6bf':'#cf8542';ctx.lineWidth=2.5;
        const wing=new Path2D('M0 1Q-3 -22 -19 -21Q-35 -19 -17 -2C-29 8 -10 23 0 1Z');
        ctx.fill(wing);ctx.stroke(wing);ctx.restore();
      }
      circle(0,3,night?12:5,night?'#fff38c':'#ed9e4f');circle(0,-6,4,'#af7442');
    } else {
      for(let i=0;i<5;i++){
        ctx.rotate(TAU/5);ctx.fillStyle='#ffb1c4';ctx.strokeStyle='#d96889';ctx.lineWidth=1.9;
        const petal=new Path2D('M0 2C-22 -14 -8 -28 0 -19C8 -28 22 -14 0 2Z');
        ctx.fill(petal);ctx.stroke(petal);
      }
      circle(0,0,5,'#ffed8f');
    }
    ctx.restore();
  }

  // 每帧只合成小兔的活动关节。先画遮挡物的后层，再按身体结构装配前层。
  function paint(ctx, rabbit, suit, id, p, targets = {}) {
    const s = ctx.canvas.width / VIEW;
    ctx.setTransform(s, 0, 0, s, s * PAD, s * PAD);
    ctx.clearRect(-PAD, -PAD, VIEW, VIEW);
    ctx.translate(p.travel, p.lift);
    function torso() {
      ctx.translate(Math.sin(p.sway * RAD) * 190, p.rise);
      turn(ctx, 305, 404, p.torso);
    }
    function neck() {
      ctx.translate(0, p.nod);
      turn(ctx, 308, 302, p.tilt);
    }
    function ear(side, accessory) {
      ctx.save();
      turn(ctx, side < 0 ? 263 : 356, 155, side < 0 ? p.leftEar : p.rightEar);
      if (!accessory && p.active) {
        if (side > 0) targets.ear = point(ctx, 392, 49, s);
        else targets.leftEar = point(ctx, 226, 48, s);
      }
      if (accessory) draw(ctx, suit.ears, side);
      else draw(ctx, side < 0 ? rabbit.leftEar : rabbit.rightEar);
      ctx.restore();
    }
    // 衔接旋转后的肩线和颈下的短绒，阴影随手臂转动。
    function shoulder(left) {
      const shade = ctx.createLinearGradient(0, 301, 0, 326);
      shade.addColorStop(0, '#edc6c0');
      shade.addColorStop(.47, '#f7e0d9');
      shade.addColorStop(1, '#fff8f000');
      ctx.fillStyle = shade;
      const seam = left ? 'M268 310.5Q277 308 283 299' : 'M336 310Q325 303 317 297';
      ctx.fill(new Path2D(seam + (left ? 'L289 328H265Z' : 'L314 328H345Z')));
      ctx.strokeStyle = '#a46654';
      ctx.lineWidth = 1.3;
      ctx.lineCap = 'round';
      ctx.stroke(new Path2D(seam));
    }
    function arm(side) {
      ctx.save();
      if (side < 0) {
        turn(ctx, 265, 333, -11 + p.leftArm);
        ctx.save();
        ctx.globalAlpha = 1 - between(-p.leftArm, 23, 47);
        shoulder(true);
        ctx.restore();
        if (p.cradle > 0) {
          // 托书或抱玩偶时，上臂留在衣身后。前臂绕同一个肘点转到胸前。
          ctx.clip(new Path2D('M251 277L191 357L294 390V277Z'));
          draw(ctx, rabbit.leftArm);
          draw(ctx, suit.arms, -1);
          ctx.restore();
          return;
        }
        draw(ctx, rabbit.leftArm);
        wrist(ctx, 184, 279, -23 + p.wave, rabbit.open);
        wrist(ctx, 184, 279, -36, rabbit.cuff);
        draw(ctx, suit.arms, side);
        const angle = (-23 + p.wave) * RAD;
        targets.hello = point(ctx, 184 + 27 * Math.sin(angle), 279 - 27 * Math.cos(angle), s);
        if (p.active) targets.palm = point(ctx, 184 + 47 * Math.sin(angle), 279 - 47 * Math.cos(angle), s);
      } else if (suit.prop) {
        // 持物的上臂停在身体后方。下半袖和爪子稍后从手肘接上。
        turn(ctx, 341, 336, 10 + p.rightArm - 18 * p.raise);
        ctx.save();
        ctx.globalAlpha = 1 - between(p.rightArm, 19, 42);
        shoulder(false);
        ctx.restore();
        ctx.save();
        ctx.beginPath();
        ctx.rect(310, 286, 64, 128);
        ctx.clip();
        draw(ctx, rabbit.freeArm);
        if (suit.forearm) draw(ctx, suit.arms, 1);
        ctx.restore();
        if (!suit.forearm) draw(ctx, suit.arms, 1);
      } else {
        // 原装和运动装只保留右侧哑铃，平时垂在身旁。
        turn(ctx, 341, 336, 29 + p.rightArm - 36 * p.raise);
        shoulder(false);
        draw(ctx, rabbit.rightArm);
        draw(ctx, suit.arms, side);
        targets.weight = point(ctx, 435, 336, s);
      }
      ctx.restore();
    }
    function cradle() {
      const bend = p.cradle;
      ctx.save();
      turn(ctx, 265, 333, -11 + p.leftArm);
      turn(ctx, 221, 315, -139 * bend);
      const angle = -23 + p.wave;
      targets.hello = point(ctx,184+25*Math.sin(angle*RAD),279-25*Math.cos(angle*RAD),s);
      // 手心在合拢的途中翻向内侧，落在书角或玩偶的下沿。
      const closed = between(bend,.13,.51);
      if (closed > 0) {
        ctx.globalAlpha = Math.min(1, closed * 2);
        wrist(ctx, 184, 279, angle, rabbit.grip);
      }
      if (closed < 1) {
        ctx.globalAlpha = 1 - closed;
        wrist(ctx, 184, 279, angle, rabbit.open);
      }
      ctx.globalAlpha = 1;
      wrist(ctx,184,279,-36, rabbit.cuff);
      draw(ctx, suit.support);
      ctx.restore();
    }
    function carry() {
      const upper = 10 + p.rightArm - 18 * p.raise;
      const angle = 2 + .3 * p.rightArm - 3 * p.raise + p.roll;
      ctx.save();
      turn(ctx, 341, 336, upper);
      turn(ctx, 373, 363, p.fold);
      // 先画前臂，再绕爪心补偿旋转。袖口、爪垫和小物共享同一个握点。
      // 前臂朝向屏幕时，肘到袖口的投影变短；护腕和小物仍保持原来的大小。
      ctx.save();
      ctx.translate(373, 363);
      ctx.scale(1 - p.pull / 48, 1);
      ctx.translate(-373, -363);
      if (!suit.forearm) {
        const fur = ctx.createLinearGradient(372, 341, 383, 388);
        fur.addColorStop(0, '#ffede3');
        fur.addColorStop(.36, '#fffdf8');
        fur.addColorStop(.74, '#fff7f2');
        fur.addColorStop(1, '#ebc2c8');
        const path = new Path2D('M356 349Q366 343 376 345L398 342Q418 351 418 368Q393 389 366 383C347 380 342 362 356 349Z');
        ctx.fillStyle = fur;
        ctx.fill(path);
        ctx.lineWidth = 1.55;
        ctx.strokeStyle = '#ae695b';
        ctx.stroke(path);
        ctx.strokeStyle = '#f6ded576';
        ctx.lineWidth = 2.5;
        ctx.stroke(new Path2D('M354 356Q351 370 366 379Q381 384 395 377'));
      }
      ctx.restore();
      ctx.translate(-p.pull, 0);
      wrist(ctx, 409, 354, 44, rabbit.grip);
      wrist(ctx, 409, 354, 49, rabbit.cuff);
      if (suit.forearm) {
        ctx.save();
        ctx.translate(421, 363);
        ctx.scale(1 - p.pull / 48, 1);
        ctx.translate(-421, -363);
        draw(ctx, suit.forearm);
        ctx.restore();
      }
      turn(ctx, 426, 338, angle - upper - p.fold);
      targets.weight = point(ctx, 449, 316, s);
      if (p.active) targets.tip = point(ctx, 464, 279, s);
      if (id === 'peach' && p.sip > 0) {
        const m = ctx.getTransform().inverse();
        const x = (targets.mouth[0] + PAD) * s, y = (targets.mouth[1] + PAD) * s;
        p.strawX = x * m.a + y * m.c + m.e - 449;
        p.strawY = x * m.b + y * m.d + m.f - 316;
      }
      bunnyTricks.small(ctx, id, p, suit, draw);
      wrist(ctx, 423, 350, -11, rabbit.thumb);
      ctx.restore();
    }
    if (suit.back) {
      ctx.save();
      torso();
      if (id === 'teddy' || id === 'rain' || id === 'lily') {
        neck();
        if (id === 'lily') turn(ctx, 308, 142, p.trail);
        draw(ctx, suit.back);
      } else if (id === 'violet' || id === 'honey') {
        for (const side of [-1, 1]) {
          ctx.save();
          turn(ctx, 306, 390, side * p.flutter);
          draw(ctx, suit.back, side);
          ctx.restore();
        }
      } else {
        turn(ctx, 306, 329, p.trail);
        draw(ctx, suit.back);
      }
      ctx.restore();
    }
    // 重心从脚踝到腰传递，鞋底支撑点不随呼吸漂浮。裤腰在身体上方、上衣下方。
    function feet(base) {
      const move = p.leftStep || p.rightStep || p.leftToe || p.rightToe || (id === 'skate' && p.active);
      ctx.save();
      turn(ctx, 309, 598, p.sway);
      function half(side) {
        const left = side < 0;
        ctx.save();
        if (side) {
          const step = left ? p.leftStep : p.rightStep;
          ctx.translate(0, -Math.abs(step) * 1.65);
          turn(ctx, left ? 274 : 345, 435, step);
          // 膝上裤缝保留在髋骨下。小幅提脚时鞋袜和腿一起跟进。
        }
        if (base) draw(ctx, rabbit.leg, side);
        else {
          draw(ctx, suit.legs, side);
          if (side) turn(ctx, left ? 263 : 368, 569, left ? p.leftToe : p.rightToe);
          if (p.active && side) {
            const x = left ? 257 : 375;
            targets[left ? 'leftShoe' : 'rightShoe'] = point(ctx, x, 590, s);
          }
          draw(ctx, suit.feet, side);
          draw(ctx, suit.front, side);
        }
        ctx.restore();
      }
      if (move) {
        half(-1); half(1);
        ctx.save();
        ctx.beginPath(); ctx.rect(290, 398, 35, 74); ctx.clip();
        draw(ctx, base ? rabbit.leg : suit.legs);
        ctx.restore();
      } else half(0);
      ctx.restore();
    }
    feet(true);
    ctx.save();
    torso();
    draw(ctx, rabbit.body);
    ctx.restore();
    feet(false);
    torso();
    arm(-1);
    arm(1);
    draw(ctx, rabbit.neck);
    ctx.save();
    neck();
    targets.mouth = point(ctx, 308, 273 - 8 * p.sip, s);
    targets.crown = point(ctx, 311, 119, s);
    ear(-1, false);
    ear(1, false);
    draw(ctx, rabbit.head);
    expression(ctx, p);
    if (suit.ears) {
      ear(-1, true);
      ear(1, true);
    }
    draw(ctx, suit.head);
    ctx.restore();
    if (p.active) {
      targets.badge = point(ctx, 304, 361, s);
      targets.hem = point(ctx, 302, 470, s);
    }
    draw(ctx, suit.body);
    if (suit.prop) carry();
    if (p.cradle > 0) cradle();
    if (p.active) {
      ctx.setTransform(s, 0, 0, s, s * PAD, s * PAD);
      bunnyTricks.finish(ctx, id, p, targets);
    }
    if (p.spark > .001) {
      ctx.setTransform(s, 0, 0, s, s * PAD, s * PAD);
      souvenir(ctx, p, ...targets.hello);
    }
  }

  function neutral() {
    return {
      lift: 0, rise: 0, sway: 0, torso: 0, tilt: 0, nod: 0,
      leftArm: 0, rightArm: 0, leftEar: 0, rightEar: 0,
      fold: 0, roll: 0, pull: 0, cradle: 0, wink: 0, sip: 0, hum: 0, travel: 0,
      leftStep: 0, rightStep: 0, leftToe: 0, rightToe: 0,
      active: 0, time: 0, detail: 0, bob: 0, turn: 0,
      wave: 0, raise: 0, spark: 0, flight: 0, away: 0,
      trail: 0, flutter: 0, blink: 0, blush: 0, smile: 0, yawn: 0
    };
  }

  function blinkAt(t) {
    return beat(t, 0, .082, .121, .225);
  }

  function rest(t, p, rhythm) {
    // 呼吸有轻微变速，肩膀先动，头和耳尖依次滞后。每次眨眼分别安排。
    const breath = phase => .5 - .5 * Math.cos(t * 1.56 + .29 * Math.sin(.78 * t) - phase);
    const air = breath(0);
    p.rise = -2.7 * air;
    p.nod = -1.25 * breath(.21);
    p.sway = .37 * Math.sin(t * .85);
    p.torso = .32 * Math.sin(t * .87 - .5);
    p.tilt = .66 * Math.sin(t * .92 - .6) + .22 * Math.sin(t * 1.48);
    p.leftArm = 1.2 * breath(-.15) - .54;
    p.rightArm = 1.04 - 1.8 * breath(.32);
    p.leftEar = .78 * Math.sin(1.56 * t - .41);
    p.rightEar = -.72 * Math.sin(1.53 * t - .8);
    p.flutter = 1.15 * Math.sin(2.15 * t);
    p.trail = .42 * Math.sin(t * 1.45 - 1);
    if (t > rhythm.blink + .68) {
      rhythm.blink = t + 2.8 + Math.random() * 3.45;
      rhythm.twice = Math.random() < .17;
    }
    const since = t - rhythm.blink;
    p.blink = Math.max(blinkAt(since), rhythm.twice ? blinkAt(since - .32) : 0);
    if (t > rhythm.flick + 1.18) {
      rhythm.flick = t + 4.1 + Math.random() * 4.4;
      rhythm.side *= -1;
    }
    const f = t - rhythm.flick;
    const twitch = beat(f, 0, .16, .195, .43) - .23 * beat(f, .36, .49, .52, .83);
    if (rhythm.side < 0) p.leftEar -= 5.5 * twitch;
    else p.rightEar += 5.5 * twitch;
    if (t > rhythm.stretch + 2.7) rhythm.stretch = t + 8 + Math.random() * 9;
    const u = t - rhythm.stretch;
    const curl = beat(u, 0, .62, .91, 1.74);
    p.rightArm -= 1.5 * curl;
    p.tilt += 1.65 * beat(u, .14, .68, .89, 1.98);
    p.sway -= .39 * curl;
    p.leftEar -= 2.8 * beat(u, .32, .77, .97, 2.16);
  }

  // 时间单位为秒，角度单位为度。每个动作都有预备、动作和恢复。
  function gesture(kind, side, t, outfit) {
    const p = neutral();
    if (t < 0 || t > 3.3) return p;
    if (kind === 'special') {
      bunnyTricks.pose(outfit, t, p);
      return p;
    }
    const pulse = (a, b, c, d) => beat(t, a, b, c, d);
    const bend = (l, r) => { p.leftEar = -l; p.rightEar = r; };
    const happy = (a, b, c, d) => {
      p.blink = pulse(a, b, c, d);
      p.smile = p.blink;
    };

    if (kind === 'pet') {
      const rub = pulse(0, .36, .56, 1.26);
      p.tilt = side * (4.4 * rub - .55 * pulse(.95, 1.32, 1.4, 1.8));
      p.nod = 2.2 * pulse(0, .2, .22, .44) - 2.4 * pulse(.26, .48, .65, 1);
      p.torso = side * 1.15 * rub;
      p.sway = side * .65 * rub;
      p.leftArm = -2.7 * rub;
      p.rightArm = 3.6 * rub;
      const ears = pulse(.08, .42, .72, 1.4);
      bend((7 + side) * ears, (7 - side) * ears);
      happy(.06, .18, .69, .91);
      p.blush = pulse(.1, .4, .83, 1.54);
    }
    if (kind === 'ear') {
      const flick = 10 * pulse(0, .21, .25, .53) - 2.2 * pulse(.44, .61, .65, .95);
      const echo = 2.8 * pulse(.16, .35, .39, .82);
      bend(side < 0 ? flick : echo, side > 0 ? flick : echo);
      p.tilt = side * 2.45 * pulse(.02, .32, .43, .98);
      p.nod = -1.8 * pulse(0, .2, .28, .76);
      happy(.05, .14, .24, .39);
      p.blush = .57 * pulse(.12, .33, .42, .93);
    }
    if (kind === 'belly' || kind === 'shy') {
      const shy = kind === 'shy';
      const giggle = pulse(0, .19, .24, .48) + .63 * pulse(.34, .52, .58, .88);
      const tuck = pulse(0, .31, shy ? .88 : .6, shy ? 1.7 : 1.24);
      p.tilt = side * (shy ? 4.75 : 3.1) * tuck;
      p.rise = -3.2 * giggle;
      p.nod = 2.5 * tuck + 1.2 * giggle;
      p.sway = side * .68 * tuck;
      p.leftArm = 2.2 * giggle - 3.6 * tuck;
      p.rightArm = -3 * giggle - 3.2 * tuck;
      const flop = (shy ? 12 : 7) * pulse(.08, .4, shy ? .83 : .58, shy ? 1.86 : 1.35);
      bend(flop + 2 * giggle, flop * .91);
      happy(.04, .15, shy ? .84 : .54, shy ? 1.08 : .78);
      p.blush = pulse(0, .32, .84, 1.81);
    }
    if (kind === 'hello') {
      const lift = pulse(0, .42, 1.03, 1.64);
      p.leftArm = 8.8 * lift - 1.3 * pulse(0, .12, .14, .29);
      p.wave = lift * (-3 + 12 * Math.sin((t - .17) * 8.8));
      p.torso = .8 * lift;
      p.tilt = -3.4 * pulse(.07, .54, .74, 1.61);
      p.sway = .54 * lift;
      p.rise = -1.9 * lift;
      bend(2.2 * lift, 3.6 * lift);
      if (side < 0) happy(.56, .72, .88, 1.08);
      p.blush = .42 * pulse(.24, .53, .91, 1.53);
    }
    if (kind === 'weight') {
      const lift = pulse(.1, .63, .89, 1.67) - .07 * pulse(0, .13, .15, .31);
      p.raise = lift;
      p.leftArm = -2.4 * lift;
      p.torso = -1.6 * lift;
      p.tilt = 3.8 * pulse(.12, .64, .87, 1.68);
      p.sway = -.8 * lift;
      p.rise = -2.4 * lift;
      bend(2.2 * lift, 4 * lift);
      p.blink = blinkAt(t - .83);
    }
    if (kind === 'catch') {
      const reach = pulse(.18, 1, 1.94, 2.82);
      p.leftArm = 7.5 * reach;
      p.wave = -16 * reach;
      p.tilt = -4 * pulse(.15, .86, 1.94, 2.83);
      p.torso = -1.4 * reach;
      p.sway = -.7 * reach;
      p.nod = -3 * pulse(0, .68, .81, 1.45) + 1.8 * pulse(1.09, 1.47, 1.5, 2);
      p.flight = between(t, 0, 1.34);
      p.away = between(t, 1.86, 2.78);
      p.spark = pulse(0, .39, 1.96, 2.73);
      bend(5.1 * reach, 2.5 * reach);
      happy(1.29, 1.47, 1.73, 1.96);
    }
    if (kind === 'wind') {
      const breeze = pulse(.18, 1, 1.23, 2.28);
      p.leftEar = side * 6 * breeze;
      p.rightEar = side * 9 * pulse(.39, 1.19, 1.35, 2.46);
      p.tilt = side * 1.8 * breeze;
      p.trail = side * 2.6 * breeze;
      p.flutter = Math.sin(6.3 * t) * 2.6 * breeze;
      p.blink = blinkAt(t - 1.02);
    }
    if (kind === 'done') {
      // 蹬地后的飞行段按抛物线运动，落地时先屈身，耳朵最后落稳。
      const prep = pulse(0, .15, .17, .3);
      const land = pulse(.53, .67, .7, .99);
      const jump = clamp((t - .204) / .405);
      const up = pulse(.13, .375, .45, .82);
      p.lift = -15 * 4 * jump * (1 - jump);
      p.rise = 4.7 * prep + 4.3 * land - 1.8 * up;
      p.nod = 1.9 * (prep + land);
      p.leftArm = 5.6 * up - 3.1 * (land + prep);
      p.rightArm = -8.6 * up + 4.2 * (land + prep);
      p.tilt = -2.8 * pulse(.2, .51, .55, 1.14);
      const flop = 5.4 * prep - 3.4 * up + 8.2 * pulse(.54, .74, .78, 1.22);
      bend(flop, flop * .9);
      p.flutter = 5.4 * (up - land);
      p.trail = 1.2 * (up - land);
      happy(.17, .29, .53, .75);
      p.blush = .82 * pulse(.17, .44, .78, 1.35);
    }
    if (kind === 'show') {
      // 轻转肩膀，停一下展示衣服，重心再回到双脚之间。
      const pose = pulse(.01, .52, .9, 1.68);
      const returnStep = pulse(1.35, 1.72, 1.79, 2.2);
      p.sway = side * 1.32 * pose;
      p.torso = side * (2.85 * pose - .41 * returnStep);
      p.tilt = side * (-5.8 * pulse(.17, .65, 1, 1.93));
      p.nod = 2 * pulse(.05, .28, .32, .63);
      p.leftArm = 2.1 * pose;
      p.rightArm = -6.8 * pose;
      bend(4.9 * pulse(.2, .6, 1, 1.92), 2.2 * pose);
      p.trail = -side * 2.6 * pulse(.2, .68, 1, 1.9);
      p.flutter = 3.9 * pulse(.1, .52, .6, 1.18);
      happy(.46, .6, .88, 1.05);
      p.blush = .82 * pulse(.27, .63, 1.06, 1.67);
    }
    if (kind === 'sleep') {
      const stretch = pulse(.23, 1.09, 1.3, 2.25);
      const dip = pulse(1.35, 1.82, 1.93, 2.63);
      p.blink = pulse(.08, .49, 1.73, 2.21);
      p.yawn = pulse(.31, 1.11, 1.24, 1.86);
      p.nod = -2.1 * stretch + 3 * dip;
      p.tilt = 3.2 * pulse(.38, 1.5, 1.73, 2.8);
      p.rise = -3.1 * stretch;
      p.leftArm = 3.8 * stretch - 1.4 * dip;
      p.rightArm = -5.7 * stretch + 3.1 * dip;
      bend(8.4 * pulse(.46, 1.32, 1.87, 2.88), 9 * pulse(.52, 1.52, 1.79, 2.92));
    }
    return p;
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // 动画和静态帧共用同一份设置，在切换时统一应用到两个画布。
  let still = reduced.matches;
  const actors = new Map();
  const boutique = document.getElementById('boutique');
  const covers = [document.getElementById('day-modal'), document.getElementById('name-dialog')].filter(Boolean);
  let base, frame;

  function motion(actor, now) {
    if (!actor.cue) return neutral();
    const { kind, side, start, from, outfit } = actor.cue;
    const t = Math.max(0, (now - start) / 1000);
    const delta = gesture(kind, side, t, outfit);
    if (from) {
      // 中断时从当下的肩、肘、腕角度收回，不能把上一件小物的时间线倒放。
      const settle = from.active ? .34 + .17 * Math.max(from.cradle, Math.abs(from.fold) / 180) : .18;
      const mix = between(t, 0, settle);
      if (mix < 1) {
        if (from.active && kind !== 'special') delta.time = from.time;
        for (const key of Object.keys(delta)) {
          if (key !== 'time') delta[key] = from[key] * (1 - mix) + delta[key] * mix;
        }
      } else actor.cue.from = null;
    }
    if (t > 3.3) actor.cue = null;
    return delta;
  }

  function perform(id, kind, side = 1) {
    const actor = actors.get(id);
    if (!actor || still) return;
    const now = performance.now();
    const outfit = actor.root.dataset.wearing;
    if (kind === 'show' && outfit === 'cloud') kind = 'sleep';
    if (kind === 'weight' && outfit !== 'original') {
      if (actor.cue?.kind === 'special' && actor.cue.outfit === outfit && now - actor.cue.start < 2880) return;
      kind = 'special';
    }
    const from = actor.cue && now - actor.last < 250 ? motion(actor, now) : null;
    actor.cue = { kind, side, start: now, from, outfit };
    actor.next = now + 8100 + Math.random() * 3300;
    wake();
  }

  function display(actor, now) {
    const t = (now - actor.start) / 1000;
    const p = neutral();
    if (!still) {
      rest(t, p, actor.rhythm);
      if (!actor.cue && now > actor.next) {
        const idle = ['catch', 'wind', 'hello', 'wind'];
        const kind = idle[actor.idleIndex++ % idle.length];
        actor.cue = { kind, side: Math.random() < .5 ? -1 : 1, start: now };
        actor.next = now + 10500 + Math.random() * 4500;
      }
    }
    if (!still && actor.cue) {
      const delta = motion(actor, now);
      if (delta.active) {
        // 彩蛋有自己的眨眼、耳尖跟随和停顿；保留轻微呼吸，但让触碰点准确。
        for (const name of ['blink','leftEar','rightEar','rightArm','leftArm','tilt','sway','nod']) {
          p[name] *= 1 - delta.active;
        }
      }
      for (const key of Object.keys(p)) {
        if (key === 'blink') p.blink = Math.max(delta.blink, p.blink);
        else p[key] += delta[key];
      }
    }
    paint(actor.ctx, actor.rabbit, actor.suit, actor.item.id, p, actor.targets);
    const shadow = p.lift < 0 ? Math.round(100 + p.lift * 1.8) / 100 : 1;
    if (actor.shadow !== shadow) {
      actor.shadow = shadow;
      actor.root.parentElement.style.setProperty('--ground', shadow);
    }
    actor.last = now;
  }

  // 手机熄屏、切后台或弹出扭蛋机时停止待机绘制。两处只运行看得见的一只。
  function tick(now) {
    frame = 0;
    if (document.hidden || still || covers.some(dialog => dialog.open)) return;
    const actor = actors.get(boutique.open ? 'preview-bunny' : 'home-bunny');
    if (!actor?.ready || !actor.visible) return;
    if (boutique.open && (boutique.dataset.panel === 'gacha' || boutique.classList.contains('drawing'))) return;
    const time = (now - actor.start) / 1000;
    const blink = time - actor.rhythm.blink;
    const fast = actor.cue || (blink > -.04 && blink < .61);
    if (now - actor.last >= (fast ? 15 : 32)) display(actor, now);
    wake();
  }

  function wake() {
    if (!frame && !document.hidden && !still) frame = requestAnimationFrame(tick);
  }

  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      const actor = actors.get(entry.target.id);
      if (actor) actor.visible = entry.isIntersecting;
    }
    wake();
  }) : null;

  function createActor(id) {
    const root = document.getElementById(id);
    const zoom = id === 'preview-bunny' ? 1.75 : 1.15;
    const resolution = Math.round(VIEW * (devicePixelRatio >= 2 ? zoom : 1));
    const layer = canvas(resolution, resolution);
    layer.className = 'bunny-canvas';
    layer.setAttribute('aria-hidden', 'true');
    const bleed = (PAD / SIZE * 100) + '%';
    layer.style.setProperty('--bleed', bleed);
    const ctx = layer.getContext('2d');
    if (!ctx) return null;
    root.appendChild(layer);
    const actor = {
      root, ctx, visible: !observer, last: 0, ready: false, targets: {},
      idleIndex: 0, next: performance.now() + 6000,
      start: performance.now(), rhythm: { blink: 2.47, flick: 1.29, stretch: 6.4, side: -1 }
    };
    actors.set(id, actor);
    observer?.observe(root);
    return actor;
  }

  function show(actor) {
    actor.root.classList.toggle('is-alive', !still);
    actor.root.classList.toggle('is-still', still);
  }

  // 衣橱和首页共用同一张分层原画，首帧就绪前先显示静态的小兔。
  function loadPortrait(img) {
    if (img.complete && img.naturalWidth) return Promise.resolve(buildRabbit(img));
    return new Promise((resolve,reject)=>{
      const ready=()=>{
        img.removeEventListener('load',ready);
        img.removeEventListener('error',ready);
        if (img.naturalWidth) resolve(img);
        else reject(new Error('小兔原画未能加载'));
      };
      if(img.complete) ready();
      else {
        img.addEventListener('load',ready);
        img.addEventListener('error',ready);
      }
    }).then(buildRabbit);
  }

  async function wear(id,item) {
    if (typeof Path2D === 'undefined') return;
    const actor=actors.get(id)||createActor(id);
    if (!actor) return;
    if (actor.item?.id !== item.id) actor.cue = null;
    actor.ready=false;
    const ticket=actor.ticket={start:performance.now(),outfit:item.id};
    try {
      // 合并同一帧的多次试穿。较早的异步任务不能覆盖最后一次选择。
      await Promise.resolve();
      if (ticket!==actor.ticket) return;
      const img=document.getElementById('rabbit-art');
      base ||= loadPortrait(img).catch(err=>{base=null;throw err;});
      const [rabbit,suit]=await Promise.all([base,costume(item)]);
      if (actor.ticket!==ticket) return;
      actor.rabbit=rabbit;
      actor.suit=suit;
      actor.item=item;
      trimClothes();
      const now=performance.now();
      if (actor.cue && actor.cue.start >= ticket.start) actor.cue.start = now;
      display(actor,now);
      actor.ctx.canvas.dataset.wearing=item.id;
      actor.ready=true;
      show(actor);
      wake();
    } catch(err) {
      if (actor.ticket!==ticket) return;
      clothes.delete(item.id);
      actor.root.classList.remove('is-alive','is-still');
      actor.root.parentElement.style.removeProperty('--ground');
      console.warn('小兔载入中，暂用原画',err);
    }
  }

  function syncMotion() {
    still = reduced.matches;
    // 当换装和系统设置同时发生时，两处画布可能在不同一帧准备好。逐只核对显示状态。
    for (const actor of actors.values()) {
      if (!actor.ready || actor.root.classList.contains('is-still') === still) continue;
      actor.cue = null;
      actor.next = performance.now() + 6000;
      display(actor, performance.now());
      show(actor);
    }
    wake();
  }
  let motionTimer;
  reduced.addEventListener('change', () => {
    syncMotion();
    // 同一帧内快速切换两次时，浏览器可能只派发第一次变化。等设置稳定后再核对。
    clearTimeout(motionTimer);
    motionTimer = setTimeout(syncMotion, 100);
  });
  function resume() {
    if (!document.hidden) syncMotion();
  }
  document.addEventListener('visibilitychange', resume);
  window.addEventListener('pageshow', resume);
  const dialogs = new MutationObserver(syncMotion);
  dialogs.observe(boutique, { attributes: true, attributeFilter: ['open','data-panel','class'] });
  for (const modal of covers) dialogs.observe(modal, { attributes: true, attributeFilter: ['open'] });
  function hit(id,x,y) {
    const targets=actors.get(id)?.targets;
    if (!targets) return null;
    for (const key of ['weight','hello']) {
      const center=targets[key];
      const radius = key === 'weight' ? 82 : 70;
      if (center && Math.hypot(center[0]-x*SIZE,center[1]-y*SIZE) < radius) return key;
    }
    return null;
  }
  return { wear, perform, hit };
})();
