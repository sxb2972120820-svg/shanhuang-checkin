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
    if(typeof document==='undefined')return new OffscreenCanvas(width,height);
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
  function makePaw(kind, curl = kind === 'grip' ? 1 : 0) {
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
      // 指尖从张开到合拢只沿一条轮廓移动，避免两只半透明爪子叠在一起。
      const points = [
        [-17,1,-17,-8,-25,-13,-25,-26,-27,-41,-18,-47,-10,-42,-8,-54,7,-55,10,-43,
         19,-50,28,-39,23,-26,31,-24,28,-14,21,-8,16,2,-1,11,-17,1],
        [-16,2,-17,-6,-21,-12,-23,-20,-25,-30,-20,-39,-11,-43,-5,-46,1,-46,7,-44,
         16,-42,22,-35,23,-26,25,-19,22,-11,18,-6,15,0,0,7,-16,2]
      ];
      const xy = points[0].map((v,i) => v + (points[1][i] - v) * curl);
      const path = 'M' + xy.slice(0,2).join(' ') + 'C' + xy.slice(2,32).join(' ') +
        'L' + xy.slice(32,34).join(' ') + 'Q' + xy.slice(34).join(' ') + 'Z';
      const edge = shape(path, fur);
      ctx.save();
      ctx.clip(edge);
      ctx.strokeStyle = '#efb6a358';
      ctx.lineWidth = 5;
      ctx.stroke(edge);
      if (curl < 1) {
        ctx.globalAlpha = 1 - between(curl, 0, .84);
        ctx.translate(4 * curl, 0);
        ctx.scale(1 - .26 * curl, 1 - .32 * curl);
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
    cut('tuft',[351,389,54,72],
      'M358 405Q390 382 401 417L402 446L382 458L364 450Z');
    cut('body', [224, 291, 190, 168],
      'M277 307Q302 308 331 308L346 319Q345 346 353 375L366 435Q300 428 218 451V379L258 355Q263 336 268 312Z',
      'M254 340Q266 303 290 294H328Q345 314 353 351L338 361H260Z');
    cut('leftArm', [160, 256, 127, 116],
      'M170 290L201 267L202 274Q236 305 273 308L280 331L259 356L246 359H171Z',
      'M233 313Q267 300 276 334L255 351Z');
    // 用同一幅水彩原画里的手臂做可弯曲前臂，肘尖留出圆弧与上臂交叠。
    const armEdge = 'M176 295Q193 319 211 330C233 347 253 311 230 298Q212 289 199 276Z';
    cut('forepaw', [166, 268, 84, 79], armEdge, armEdge);
    {
      const fur = parts.forepaw.image.getContext('2d');
      fur.lineWidth = 2.8;
      fur.strokeStyle = '#b2725e';
      fur.stroke(new Path2D(armEdge));
    }
    cut('mouth', [290, 256, 37, 33],
      'M294.2 263Q304 264 308.5 258Q314 264 323 263Q320 285 308.5 286C300 286 295 277 294.2 263Z');
    cut('freeArm', [314, 295, 124, 105],
      'M334 309L373 315L378 338L383 344L395 342L418 365L420 396H364L346 363L321 335Z',
      'M333 320Q351 320 367 355L334 347Z');
    for (const part of ['open','cuff','grip','thumb']) parts[part] = makePaw(part);
    parts.curl = [parts.open, ...Array.from({length:9}, (_,i) => makePaw('curl', (i+1)/10)), parts.grip];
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
    // 保留原画眼神与白色高光，只把虹膜裁出来。眼睫毛和脸颊不会跟着视线漂。
    cut('irisL', [249, 217, 35, 40],
      'M253.2 238C253.2 229 259 221 266 221C274 221 279 229 279 237C279 247 274 252.7 266 252.7C256 252.7 253.2 245 253.2 238Z');
    cut('irisR', [334, 220, 35, 40],
      'M338 239C338 231 344 224 351 224C359 224 364.4 232 364.4 239C364.4 249 359 255.7 351 255.7C342 255.7 338 248.6 338 239Z');
    // 耳根扶正小皇冠时，头顶露出浅色绒毛。在建立骨架时一次性备好底图。
    const crown = 'M282.5 153L277 130C266 127 273 111 282 118Q285 120 285 126L293 131L299 115L300 101H321L327 131L336 126C335 114 350 116 349 125Q349 130 343 132L337 154Q311 160 282.5 153Z';
    cut('tiara', [267,99,86,65], crown);
    const cap = canvas(450,440);
    const top = cap.getContext('2d');
    top.drawImage(parts.head.image,0,0);
    top.setTransform(2,0,0,2,-386,-194);
    top.globalCompositeOperation = 'destination-out';
    const mask = new Path2D(crown);
    top.lineWidth = 2;
    top.fill(mask);
    top.stroke(mask);
    top.globalCompositeOperation = 'source-over';
    const down = top.createLinearGradient(0,148,0,161);
    down.addColorStop(0, '#f2cdc0');
    down.addColorStop(.68, '#fff4eb');
    down.addColorStop(1, '#fff9f3');
    top.fillStyle = down;
    top.fill(new Path2D('M279 155Q307 143 342 154L336 161H285Z'));
    parts.bareHead = { ...parts.head, image: cap };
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
    upper: [-38,-29,76,98],
    support: [157, 256, 110, 104],
    back: [102, 64, 403, 462], head: [140, 94, 337, 284],
    ears: [95, 0, 431, 239], arms: [142, 240, 309, 173],
    body: [143, 242, 323, 352], legs: [192, 361, 241, 240],
    socks: [229, 457, 179, 146],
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
  const portraitUsers = new Map();
  function trimClothes() {
    if (clothes.size <= 2) return;
    const inUse = new Set(portraitUsers.keys());
    for (const actor of actors.values()) {
      inUse.add(rabbitPalette.key(actor.item));
      inUse.add(actor.ticket?.fabric);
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
    const { parts, defs: baseDefs } = outfits.layers(item);
    Object.assign(parts, bunnyProps.layers(item.id));
    const defs = rabbitPalette.apply(item,parts,baseDefs);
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
    // 纸样全由本地衣服和道具组成。直接解码，断网时也不必请求临时地址。
    await new Promise((resolve,reject)=>{
      image.onload=resolve;
      image.onerror=reject;
      image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source);
    });
    const atlas = canvas(width * 2, height * 2);
    atlas.getContext('2d').drawImage(image, 0, 0);
    for (const sprite of Object.values(sprites)) sprite.image = atlas;
    Object.defineProperty(sprites,'pantsColor',{value:rabbitPalette.knee(item)});
    return sprites;
  }

  function costume(item) {
    const fabric = rabbitPalette.key(item);
    const pending = clothes.get(fabric) || buildClothes(item);
    clothes.delete(fabric);
    clothes.set(fabric, pending);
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

  // 用一条连续弧线收住原画中的眼睛，睫毛随上眼睑走，困倦时也不会叠出第二排。
  function eyelid(ctx, x, y, side, blink, smile) {
    if (blink < .015) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(side, 1);
    const a = Math.min(1, blink * 1.11);
    const gap = 1 - a;
    const corner = 4 - 1.5 * smile;
    const mid = 10 - 19 * smile;
    const inner = 1 + corner * a;
    const outer = 3 * gap + (corner + .3) * a;
    const width = 5.3 + 9 * gap;
    const edge = (corner + 2 * mid - 3.5) / 3;
    const upper = -20 * gap + edge * a;
    const lower = 25.6 * gap + edge * a;
    const arc = () => {
      ctx.moveTo(-16, inner);
      ctx.bezierCurveTo(-width,upper,width,upper - 1.2 * gap,16,outer);
    };
    // 只擦去眼裂外的区域，留住朝向小物的瞳仁和眼神光。
    ctx.globalAlpha = between(a, .008, .135);
    const fur = ctx.createRadialGradient(1, -1, 18, 1, -1, 29);
    fur.addColorStop(0, '#fffcf9');
    fur.addColorStop(.51, '#fffaf7');
    fur.addColorStop(1, '#fffaf700');
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.rect(-32,-32,64,64);
    if (a < .963) {
      arc();
      ctx.bezierCurveTo(width + 1.4*gap,lower,-width - 3*gap,lower,-16,inner);
      ctx.closePath();
    }
    ctx.fill('evenodd');
    ctx.fillStyle = '#6b362b';
    ctx.beginPath();
    arc();
    ctx.lineTo(13.4, outer + 1.2);
    ctx.bezierCurveTo(width-2,upper+4,-width+1,upper+3.8,-16,inner);
    ctx.fill();
    // 两根短睫毛在外眼角，按眼睑朝向转动。
    // 睫毛根部固定在这条三次曲线的 86% 处。
    const root = (a,b,c,d) => .002744*a + .050568*b + .310632*c + .636056*d;
    ctx.translate(root(-16,-width,width,16), root(inner,upper,upper-1.2*gap,outer) + .6);
    ctx.rotate(-gap * .59);
    ctx.beginPath();
    ctx.moveTo(-2,-1);
    ctx.quadraticCurveTo(4,1,8.3,-5.2);
    ctx.quadraticCurveTo(7.7,.2,2.4,1.7);
    ctx.quadraticCurveTo(5,4,7.8,3.2);
    ctx.quadraticCurveTo(5.1,6.8,1,2.7);
    ctx.lineTo(-2,1);
    ctx.fill();
    ctx.restore();
  }

  // 小幅转动视线，眼睑仍沿着原来的轮廓闭合。
  const eyeLeft = 'M248 241C248 230 255 221 265 221C275 221 282 232 281 245C280 261 250 259 248 241Z';
  const eyeRight = 'M335 241C336 231 342 224 351 224C360 224 368 231 369 245C367 264 335 264 335 241Z';
  function gaze(ctx, rabbit, p) {
    if (Math.abs(p.lookX)+Math.abs(p.lookY) < .01 || p.blink > .78) return;
    for (const left of [true,false]) {
      const blink = left ? p.blink : Math.max(p.blink, p.wink);
      if (blink >= .78) continue;
      ctx.save();
      ctx.clip(new Path2D(left ? eyeLeft : eyeRight));
      const fur = ctx.createLinearGradient(0,220,0,255);
      fur.addColorStop(0,'#f3d6d8');
      fur.addColorStop(.46,'#fffcfb');
      fur.addColorStop(1,'#fff9f6');
      ctx.fillStyle = fur;
      ctx.fillRect(245,220,128,41);
      ctx.translate(p.lookX * .91, p.lookY * .8);
      draw(ctx, left ? rabbit.irisL : rabbit.irisR);
      ctx.restore();
    }
  }

  function expression(ctx, p, rabbit) {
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
    if (p.hum > .001 || p.sip > .001 || p.purse > .001) {
      // 收起笑容时，下唇和舌尖一起沿着鼻尖下方的弧线合拢。
      const sip = Math.max(p.sip, p.purse);
      const closed = Math.max(p.hum, Math.min(1, sip * 1.6));
      const open = 1 - closed;
      ctx.save();
      ctx.globalAlpha = between(closed, 0, .16);
      const fur = ctx.createRadialGradient(308, 269, 18, 308, 269, 25);
      fur.addColorStop(0, '#fffbf7');
      fur.addColorStop(1, '#fffbf700');
      ctx.fillStyle = fur;
      ctx.fillRect(280, 256, 56, 40);
      ctx.strokeStyle = '#8e473b';
      ctx.lineWidth = 1.8;
      ctx.lineJoin = ctx.lineCap = 'round';
      if (open > .02) {
        ctx.save();
        ctx.translate(308.5,264);
        ctx.scale(1 - .25 * closed, open);
        ctx.translate(-308.5,-264);
        draw(ctx, rabbit.mouth);
        ctx.restore();
        ctx.save();
        ctx.globalAlpha *= between(open, .04, .41);
        ctx.fillStyle = '#bb5366';
        ctx.beginPath();
        ctx.moveTo(308.5,258);
        ctx.quadraticCurveTo(304,264,295 + 3.3*closed,264);
        ctx.quadraticCurveTo(308.5,264 + 4*open,322 - 3.3*closed,264);
        ctx.quadraticCurveTo(313,264,308.5,258);
        ctx.fill();
        ctx.restore();
      }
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
  function paint(ctx, rabbit, suit, id, p, targets = {}, bodyClip=null) {
    const s = ctx.canvas.width / VIEW;
    ctx.setTransform(s, 0, 0, s, s * PAD, s * PAD);
    if(!p.trace)ctx.clearRect(-PAD, -PAD, VIEW, VIEW);
    ctx.translate(p.travel, p.lift);
    // 胸章只裁去框外的衣身、凳子和腿。手臂和小物可以自然越过纸边。
    function clipToBody(){
      const transform=ctx.getTransform();
      ctx.resetTransform();
      ctx.clip(bodyClip);
      ctx.setTransform(transform);
    }
    if (bodyClip) { ctx.save();clipToBody(); }
    if (p.stool) bunnyRecess.stool(ctx,p,!p.noGround);
    function torso() {
      ctx.translate(Math.sin(p.sway * RAD) * 190, p.rise + bunnyRecess.sitY(p));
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
      if (accessory && rabbit.space*side>0) ctx.translate(rabbit.space,-1.5);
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
    // 屈肘时，袖窿留在肩上，袖筒的下端跟随肘点旋转。
    function upperFront(side) {
      if (!p.recess) return 0;
      if (side === -1) return between(-p.leftArm,22,53)*p.front;
      return suit.prop ? between(p.rightArm,4,21) : 0;
    }
    function bentArm(side) {
      const front = upperFront(side);
      if (!front) return;
      const left = side === -1;
      const a = (left ? -11+p.leftArm : 10+p.rightArm)*RAD;
      const x = left ? 265 : 341, y = left ? 333 : 336;
      const dx = left ? -44 : 32, dy = left ? -18 : 27;
      const endX = x + dx*Math.cos(a)-dy*Math.sin(a);
      const endY = y + dx*Math.sin(a)+dy*Math.cos(a);
      const startX = left ? 260 : 349, startY = 325;
      ctx.save();
      ctx.globalAlpha = front;
      ctx.translate(startX,startY);
      ctx.rotate(Math.atan2(startX-endX,endY-startY));
      ctx.scale(1,Math.hypot(endY-startY,endX-startX)/51);
      if (suit.upper) {
        if (side>0) ctx.scale(-1,1);
        draw(ctx,suit.upper);
      } else {
        const fur=ctx.createLinearGradient(-20,0,21,0);
        fur.addColorStop(0,'#f6ccbf');
        fur.addColorStop(.32,'#fffdfa');
        fur.addColorStop(.78,'#fff9f5');
        fur.addColorStop(1,'#efc0bd');
        ctx.fillStyle=fur;
        ctx.strokeStyle='#b6755c';
        ctx.lineWidth=1.62;
        const arm=new Path2D('M-17-3C-20-25 15-24 16-4L19 52L-18 52Z');
        ctx.fill(arm);
        ctx.stroke(new Path2D('M-18 52L-17-3M16-4L19 52'));
      }
      ctx.restore();
    }

    function arm(side) {
      const foldOver = upperFront(side);
      if (foldOver >= 1 && suit.upper) return;
      ctx.save();
      if (suit.upper) ctx.globalAlpha *= 1-foldOver;
      if (side < 0) {
        turn(ctx, 265, 333, -11 + p.leftArm);
        ctx.save();
        ctx.globalAlpha = 1 - between(-p.leftArm, 23, 47);
        shoulder(true);
        ctx.restore();
        if (p.cradle > 0 || p.front > 0) {
          // 托书或抱玩偶时，上臂留在衣身后。前臂绕同一个肘点转到胸前。
          ctx.clip(new Path2D('M245 277L185 357L294 390V277Z'));
          draw(ctx, rabbit.leftArm);
          if (suit.support) draw(ctx, suit.arms, -1);
          ctx.restore();
          if (!suit.support && suit.arms) {
            ctx.save();
            turn(ctx, 265, 333, -11 + p.leftArm);
            ctx.globalAlpha *= 1-foldOver;
            draw(ctx, suit.arms, -1);
            ctx.restore();
          }
          return;
        }
        draw(ctx, rabbit.leftArm);
        wrist(ctx, 184, 279, -23 + p.wave, rabbit.open);
        wrist(ctx, 184, 279, -36, rabbit.cuff);
        draw(ctx, suit.arms, side);
        const angle = (-23 + p.wave) * RAD;
        targets.hello = point(ctx, 184 + 27 * Math.sin(angle), 279 - 27 * Math.cos(angle), s);
        if (p.active || p.toss) targets.palm = point(ctx, 184 + 47 * Math.sin(angle), 279 - 47 * Math.cos(angle), s);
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
    // 左爪可以摸脸、掖头纱或整理裙角。掌心渐渐合拢，长袖也绕同一手肘弯曲。
    function reach() {
      ctx.save();
      turn(ctx, 265, 333, -11 + p.leftArm);
      // 若正蹭着脸就点小物，肘部由这一帧直接过渡到托书或抱熊的位置。
      turn(ctx, 221, 315, p.elbow - 139 * p.cradle);
      const bend = Math.max(between(p.front, 0, .88), between(p.cradle, 0, .14));
      // 刚起手时仍保留平放的衣纹。等肘部转出来，顺着同一个袖口接到弯袖。
      function before(part, side) {
        if (bend === 1) return;
        ctx.save();
        ctx.clip(new Path2D('M158 249H280L195 361H158Z'));
        ctx.globalAlpha = 1 - between(bend, .55, 1);
        draw(ctx, part, side);
        ctx.restore();
      }
      if (!suit.support) {
        before(rabbit.leftArm);
        ctx.save();
        ctx.globalAlpha = bend;
        draw(ctx, rabbit.forepaw);
        ctx.restore();
      }
      const angle = -23 + p.wave;
      const close = Math.max(between(p.fist, .04, .86), between(p.cradle, .13, .51));
      targets.hello = point(ctx,184+25*Math.sin(angle*RAD),279-25*Math.cos(angle*RAD),s);
      wrist(ctx, 184, 279, angle, rabbit.curl[Math.round(close * 10)]);
      if (p.flask || p.towel || p.fan || p.jarDock) bunnyRecess.hand(ctx,p,angle,targets,s,PAD);
      if (p.sprig) rabbitSprig.hand(ctx,p,angle,targets,s,PAD);
      wrist(ctx,184,279,-36,rabbit.cuff);
      if (suit.support) {
        before(suit.arms,-1);
        ctx.globalAlpha = bend;
        draw(ctx,suit.support);
      }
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
      if ((id === 'peach' || id === 'soda') && p.sip > 0) {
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
      if (p.seat > 0 || p.hangL || p.hangR) {
        bunnyRecess.legs(ctx,rabbit,suit,id,p,targets,base,draw,point,s);
        return;
      }
      const move = p.leftStep || p.rightStep || p.leftToe || p.rightToe || (id === 'skate' && p.active);
      ctx.save();
      const planted=between(Math.max(p.leftKnee,p.rightKnee),0,.25);
      const pivot=309+(p.leftKnee>p.rightKnee?66:-52)*planted;
      turn(ctx, pivot, 598, p.sway);
      function half(side) {
        const left = side < 0;
        ctx.save();
        if (side) {
          const bent=left?p.leftKnee:p.rightKnee;
          if(bent>0){
            bunnyRecess.stepLeg(ctx,rabbit,suit,id,p,targets,base,draw,point,s,side,bent);
            ctx.restore();
            return;
          }
          const step = left ? p.leftStep : p.rightStep;
          ctx.translate(0, -Math.abs(step) * 1.65);
          turn(ctx, left ? 274 : 345, 435, step);
          // 膝上裤缝保留在髋骨下。小幅提脚时鞋袜和腿一起跟进。
        }
        if (base) draw(ctx, rabbit.leg, side);
        else {
          draw(ctx, suit.legs, side);
          draw(ctx, suit.socks, side);
          if (side) turn(ctx, left ? 263 : 368, 569, left ? p.leftToe : p.rightToe);
          if ((p.active || p.wheel) && side) {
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
    if (p.seat) {
      ctx.beginPath();
      // 后腰在膝盖后收窄，与坐垫上圆弧状的臀部相接。
      const s = p.seat, below = 451 - 28*s;
      ctx.moveTo(210,280);
      ctx.lineTo(416,280);
      ctx.lineTo(416,394);
      ctx.lineTo(416-46*s,402);
      ctx.lineTo(416-51*s,below);
      ctx.lineTo(210+36*s,below);
      ctx.lineTo(210+31*s,402);
      ctx.lineTo(210,394);
      ctx.clip();
    }
    draw(ctx, rabbit.body);
    ctx.restore();
    feet(false);
    if (bodyClip) ctx.restore();
    torso();
    if (p.recess && !suit.arms) {
      ctx.save();
      ctx.globalAlpha *= p.recess;
      ctx.fillStyle='#fff8f3';
      ctx.strokeStyle='#b87768';
      ctx.lineWidth=1.45;
      const shoulders=new Path2D('M246 334Q246 301 282 300L331 300Q370 306 363 343L344 339Q315 318 267 342Z');
      ctx.fill(shoulders);
      ctx.stroke(new Path2D('M246 334Q246 301 282 300'));
      ctx.restore();
    }
    arm(-1);
    arm(1);
    draw(ctx, rabbit.neck);
    ctx.save();
    neck();
    targets.mouth = point(ctx, 308, 273 - 8 * Math.max(p.sip,p.purse), s);
    targets.crown = point(ctx, 311, 119, s);
    ear(-1, false);
    ear(1, false);
    if (rabbit.decorated || Math.abs(p.crown) > .001) {
      draw(ctx, rabbit.bareHead);
      ctx.save();
      turn(ctx, 310, 153, p.crown);
      draw(ctx, rabbit.tiara);
      ctx.restore();
    } else draw(ctx, rabbit.head);
    gaze(ctx, rabbit, p);
    expression(ctx, p, rabbit);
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
    ctx.save();
    if (bodyClip) clipToBody();
    if (p.hem) turn(ctx, 305, 345, .69 * p.hem);
    if (p.lap) bunnyRecess.dress(ctx,suit,id,p,draw);
    else draw(ctx, suit.body);
    ctx.restore();
    if (p.recess) { bentArm(-1); bentArm(1); }
    // 嘴角的小奶油在爪子后面，擦过时才消失。
    if (p.day > 0 && p.dab > 0) {
      ctx.save();
      ctx.setTransform(s, 0, 0, s, s * PAD, s * PAD);
      bunnyDaydream.finish(ctx, id, p, targets);
      ctx.restore();
    }
    if (p.front > 0 && !p.cradle) reach();
    if (suit.prop) carry();
    if (p.cradle > 0) reach();
    if (p.active) {
      ctx.setTransform(s, 0, 0, s, s * PAD, s * PAD);
      if(bodyClip){
        // 截在腰间的特写不会带上鞋底的雪粒和轮滑轨迹。
        ctx.save();
        ctx.beginPath();
        ctx.rect(-PAD,-PAD,VIEW,451);
        ctx.clip();
      }
      bunnyTricks.finish(ctx, id, p, targets);
      if(bodyClip)ctx.restore();
    }
    if (p.day > 0 && (p.wheel || p.breath)) {
      ctx.setTransform(s, 0, 0, s, s * PAD, s * PAD);
      bunnyDaydream.finish(ctx, id, p, targets);
    }
    if (p.visit) {
      ctx.setTransform(s,0,0,s,s*PAD,s*PAD);
      bunnyRecess.visitor(ctx,p,targets.hello);
    }
    if (p.mist) {
      ctx.setTransform(s, 0, 0, s, s * PAD, s * PAD);
      bunnyRecess.mist(ctx,p,targets);
    }
    if (p.toss > .001) {
      ctx.setTransform(s, 0, 0, s, s * PAD, s * PAD);
      bunnyCheers.ball(ctx,p,targets.palm);
    }
    if (p.spark > .001) {
      ctx.setTransform(s, 0, 0, s, s * PAD, s * PAD);
      souvenir(ctx, p, ...targets.hello);
    }
  }

  function neutral() {
    return {
      lift: 0, rise: 0, sway: 0, torso: 0, tilt: 0, nod: 0, toss: 0, ballTime: 0,
      leftArm: 0, rightArm: 0, leftEar: 0, rightEar: 0,
      fold: 0, roll: 0, pull: 0, cradle: 0, wink: 0, sip: 0, hum: 0, travel: 0,
      leftStep: 0, rightStep: 0, leftToe: 0, rightToe: 0, leftKnee: 0, rightKnee: 0,
      recess: 0, stool: 0, seat: 0, press: 0, lap: 0, hangL: 0, hangR: 0,
      kickL: 0, kickR: 0, flask: 0, towel: 0, drink: 0, wipe: 0,
      jar: 0, jarDock: 0, jarKind: 0, jarGlow: 0, jarTilt: 0, jarDrift: 0,
      visit: 0, visitingLeaf: 0, visitAge: 0, departure: 0,
      fan: 0, spin: 0, wind: 0, fanTilt: 0, mist: 0, purse: 0,
      day: 0, lookX: 0, lookY: 0, elbow: 0, front: 0, fist: 0, crown: 0, hem: 0,
      flap: 0, pearl: 0, dab: 0, wheel: 0, toyY: 0, heart: 0, foldWing: 0,
      glass: 0, paint: 0, lamp: 0, breath: 0,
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
      rhythm.flick = t + 6.5 + Math.random() * 6.5;
      rhythm.side *= -1;
    }
    const f = t - rhythm.flick;
    const twitch = beat(f, 0, .16, .195, .43) - .23 * beat(f, .36, .49, .52, .83);
    if (rhythm.side < 0) p.leftEar -= 5.5 * twitch;
    else p.rightEar += 5.5 * twitch;
    if (t > rhythm.stretch + 2.7) rhythm.stretch = t + 17 + Math.random() * 13;
    const u = t - rhythm.stretch;
    const curl = beat(u, 0, .62, .91, 1.74);
    p.rightArm -= 1.5 * curl;
    p.tilt += 1.65 * beat(u, .14, .68, .89, 1.98);
    p.sway -= .39 * curl;
    p.leftEar -= 2.8 * beat(u, .32, .77, .97, 2.16);
  }

  // 时间单位为秒，角度单位为度。每个动作都有预备、动作和恢复。
  function gesture(kind, side, t, outfit, activity) {
    const p = neutral();
    if (kind === 'recess') {
      bunnyRecess.pose(outfit,t,p,activity,side);
      return p;
    }
    if (t < 0 || t > 3.3) return p;
    if(kind==='duet'){
      bunnyDuet.pose(p,activity,t,outfit);
      return p;
    }
    if (['daydream','scratch','crown','doze','caught'].includes(kind)) {
      bunnyDaydream.pose(kind, outfit, t, p);
      return p;
    }
    if (kind === 'warm') {
      bunnyRecess.warm(t,side,p);
      return p;
    }
    if (kind === 'cool') {
      bunnyRecess.cool(t,side,p);
      return p;
    }
    if (kind === 'warmup') {
      bunnyRecess.warmup(t,side,p);
      return p;
    }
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

    if (kind==='step') {
      // 两小步交替换重心，脚跟最后落地。长裙里的步幅更小。
      const long=['lily','rose','moon','violet','spell'].includes(outfit);
      const step=(s,delay)=>{
        const take=(a,b,c,d)=>pulse(delay+a,delay+b,delay+c,delay+d);
        const shift=take(0,.29,.68,1.05);
        const swing=take(.17,.47,.57,.86);
        const rise=take(.07,.36,.53,.77);
        const drop=take(.7,.87,.92,1.15);
        const knee=(long?1.37:2.43)*swing;
        const toe=(long?2.2:4.7)*take(.21,.49,.58,.93);
        if (s<0) { p.leftStep=knee;p.leftToe=toe; }
        else { p.rightStep=-knee;p.rightToe=-toe; }
        p.sway+=s*1.06*shift;
        p.rise+=2.14*drop-3.42*rise;
        p.torso-=s*1.35*shift;
        p.tilt-=s*1.84*take(.08,.38,.7,1.13);
        p.nod+=1.72*drop-1.41*rise;
        p.leftArm+=s*7*swing;
        p.rightArm+=s*5.9*swing;
        p.leftEar-=s*2.4*take(.11,.51,.68,1.18);
        p.rightEar+=s*2.21*take(.11,.51,.68,1.18);
        p.flutter+=2.83*(drop-rise);
        p.trail+=s*1.07*swing;
      };
      step(side,.03);
      step(-side,1.14);
      happy(2.14,2.34,2.42,2.68);
      p.blush=.43*pulse(1.93,2.22,2.49,2.92);
    }
    if (kind==='reach') {
      const exhale=pulse(.05,.94,1.62,2.85);
      const stretch=pulse(.18,1.06,1.73,2.83);
      const follow=pulse(.35,1.3,1.81,2.98);
      p.torso=side*2.68*exhale;
      p.sway=side*1.15*exhale;
      p.leftArm=18.2*stretch;
      p.rightArm=6.35*stretch;
      p.wave=5.63*follow;
      p.rise=-4.41*stretch;
      p.tilt=side*4.25*follow;
      p.nod=-2.34*follow;
      p.leftEar=-5.34*follow;
      p.rightEar=3.76*follow;
      p.lookY=-1.7*stretch;
      p.flutter=1.46*stretch;
      happy(.84,1.13,1.63,1.97);
    }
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
      if (bunnyCheers.perform(p,activity,outfit,t)) return p;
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

  // 在动图线程里只绘制一套穿搭。这里直接接收本机已栅格化的画稿，不挂首页事件。
  if(typeof document==='undefined'){
    let rabbit,suit;
    return {
      prepare({base,clothes,hat}){
        rabbit=Object.assign(buildRabbit(base),hat);
        suit=clothes;
      },
      portrait(canvas,item,pose,stillFrame,matte){
        const p=stillFrame(gesture,item.id,pose,!!suit.prop);
        paint(canvas.getContext('2d'),rabbit,suit,item.id,p,{},matte);
      }
    };
  }

  const reduced = rabbitScenes.motion;
  // 首页、衣橱、陪练共用同一套动画偏好。
  let still = reduced.matches;
  const actors = new Map();
  const boutique = document.getElementById('boutique');
  const training = document.getElementById('coach');
  const trainerLink = document.getElementById('open-coach');
  const covers = [...document.querySelectorAll('dialog:not(#boutique):not(#coach)')];
  const currentActor = ()=>actors.get(training?.open ? 'coach-bunny' : boutique.open ? 'preview-bunny' : 'home-bunny');
  let base, frame, resting=0;

  // 仅在正在看的小兔上取样，不在预览和首页各建一只计时器。
  const quiet = bunnyDaydream.schedule();
  const breaks = bunnyRecess.intervals();
  const fingers = new Set();
  let lastFrame = 0, away = false;
  const isEditing = () => document.activeElement?.matches('input,textarea,[contenteditable=true]');

  function postpone() {
    quiet.postpone(performance.now());
  }
  // 用本帧实际的皇冠和嘴角定位。小兔坐下、歪头和站着时都摸得到额头。
  function canNuzzle(starting=false){
    const actor=actors.get('home-bunny');
    if(!actor?.ready||!actor.visible||away||still||document.hidden||boutique.open||training?.open||
      covers.some(dialog=>dialog.open)||isEditing())return null;
    const kind=actor.cue?.kind;
    if(starting&&['done','special','weight','duet'].includes(kind))return null;
    return actor;
  }
  function invite(){
    const actor=canNuzzle();
    if(!actor||!actor.root.closest('#mascot-wrap')?.classList.contains('is-done')||
       trainerLink?.dataset.phase==='running'||fingers.size>1||reduced.matches)return false;
    // 长按不打断庆祝、换装彩蛋或正在进行的休息，也不排队补播。
    if(['recess','done','special','weight','duet'].includes(actor.cue?.kind))return true;
    const now=performance.now();
    const from=actor.cue&&now-actor.last<250?motion(actor,now):null;
    if(from?.recess)return true;
    const wait=from?((from.day||from.active) ? .54 : .18):0;
    const cue=quiet.invite(now,actor.item.id,new Date().getHours(),document.documentElement.dataset.season,wait*1000);
    nuzzle.reset();
    actor.cue={...cue,from,wait};
    wake();
    return true;
  }
  const nuzzle=bunnyNuzzle.bind(document.getElementById('mascot-wrap'),document.getElementById('home-bunny'),
    (x,y)=>{
      const actor=canNuzzle();
      if(!actor)return null;
      const {crown,mouth,weight,hello}=actor.targets;
      if(!crown||!mouth)return null;
      const u=x*SIZE,v=y*SIZE;
      if([weight,hello].some(at=>at&&Math.hypot(at[0]-u,at[1]-v)<51))return null;
      const a=(crown[0]+mouth[0])*.5,b=(crown[1]+mouth[1])*.5;
      if(Math.hypot((u-a)/111,(v-b)/86)>1)return null;
      return {x:a/SIZE,y:b/SIZE};
    },
    now=>{
      const actor=canNuzzle(true);
      if(!actor)return false;
      const cue=actor.cue;
      if(cue&&cue.kind!=='recess'&&cue.kind!=='settle'){
        const from=motion(actor,now);
        actor.cue={kind:'settle',start:now,from,side:1,outfit:actor.item.id};
      }
      postpone();
      actor.nextPractice=now+26000+Math.random()*13000;
      wake();
      return true;
    },invite);
  function pauseIdle(cause) {
    if(resting){clearTimeout(resting);resting=0;}
    if(frame){cancelAnimationFrame(frame);frame=0;}
    // 长帧之后可能已经收到了新的触点。只在确实离开画面时清空手势。
    breaks.clear();
    if(cause!=='gap')nuzzle.reset();
    postpone();
    lastFrame = 0;
    if(cause!=='gap')fingers.clear();
    for (const actor of actors.values()) {
      if (actor.cue?.idle || actor.cue?.kind==='duet') actor.cue = null;
      actor.nextPractice=performance.now()+26000+Math.random()*13000;
    }
  }
  function onActivity(event) {
    // WebKit 可能在衣橱合上后才送达缩略图自动滚动的尾帧。
    if (event.type === 'scroll' && !boutique.open && boutique.contains(event.target)) return;
    if (event.type === 'pointerdown') fingers.add(event.pointerId);
    if (event.type === 'pointerup' || event.type === 'pointercancel') fingers.delete(event.pointerId);
    postpone();
    if(training?.open&&trainerLink.dataset.step==='rest')breaks.clear();
    // 摸到小兔时留给 perform 处理。滚动、写备注或操作其他控件时只安静收势。
    if (event.target?.closest?.('#mascot-wrap,#preview-bunny,#coach-bunny,#home-friend')) return;
    const actor = currentActor();
    if (!actor?.cue?.idle) return;
    const now = performance.now();
    const from = motion(actor, now);
    actor.cue = { kind: 'settle', start: now, from, side: 1, outfit: actor.item.id };
  }
  for (const name of ['pointerdown','pointerup','pointercancel','keydown','input','focusin','scroll','click']) {
    document.addEventListener(name, onActivity, { capture: true, passive: true });
  }
  window.addEventListener('pagehide', pauseIdle);
  window.addEventListener('resize',()=>nuzzle.reset(),{passive:true});
  window.addEventListener('blur', () => { away = true; pauseIdle(); });
  window.addEventListener('focus', () => { away = false; postpone(); wake(); });

  function motion(actor, now) {
    if (!actor.cue) return neutral();
    const { kind, side, start, from, outfit, activity, noticed } = actor.cue;
    const elapsed = Math.max(0, (now - start) / 1000) * (actor.cue.speed || 1);
    const t = Math.max(0, elapsed - (actor.cue.wait || 0));
    const delta = gesture(kind, side, t, outfit, activity);
    if (kind === 'recess' && (!from || elapsed>=actor.cue.wait)) {
      if (noticed !== undefined) bunnyRecess.notice(delta, (now - noticed)/1000);
      const playmate=actor.cue.partner;
      if(playmate)bunnyDuet.seated(delta,playmate.id,(now-playmate.at)/1000);
      if (t >= bunnyRecess.duration) actor.cue = null;
      return delta;
    }
    if (from) {
      // 中断时从当下的肩、肘、腕角度收回，不能把上一件小物的时间线倒放。
      const seated = from.recess && (from.seat || from.stool);
      const settle = seated ? .97 : from.day ? .32 + .15 * Math.max(from.front, Math.abs(from.fold) / 180)
        : from.active ? .34 + .17 * Math.max(from.cradle, Math.abs(from.fold) / 180) : .18;
      const mix = between(elapsed, 0, settle);
      if (mix < 1) {
        if (from.active && kind !== 'special') delta.time = from.time;
        for (const key of Object.keys(delta)) {
          if (key !== 'time') delta[key] = from[key] * (1 - mix) + delta[key] * mix;
        }
        // 收势时继续吹散余下的白气，不能让它倒飞回嘴边。
        if (from.toss && kind!=='done') delta.ballTime=from.ballTime+elapsed;
        if (from.mist) delta.mist=Math.min(1,from.mist+elapsed*1.7);
      }
      if (seated) bunnyRecess.leave(from,delta,elapsed);
      if (elapsed >= (seated ? 1.55 : settle)) actor.cue.from = null;
    }
    if (t > 3.3 || (kind === 'settle' && t > .51 && !actor.cue.from) || (kind === 'caught' && t > 2.13)) actor.cue = null;
    return delta;
  }

  function perform(id, kind, side = 1, activity, at) {
    if(kind==='invite')return id==='home-bunny'&&invite();
    const actor = actors.get(id);
    if (!actor || still) return;
    if(id==='home-bunny')nuzzle.reset();
    const now = at??performance.now();
    const outfit = actor.root.dataset.wearing;
    actor.nextPractice=now+26000+Math.random()*13000;
    quiet.postpone(now);
    const cue = actor.cue;
    if(kind==='duet'){
      if(cue?.kind==='recess'){
        cue.partner={id:activity,at:now};
        wake();
        return;
      }
      if(cue?.kind==='done'&&now-cue.start<1100)return;
    }
    if (cue?.kind === 'recess' && ['pet','belly','ear','shy','hello'].includes(kind)) {
      const age = (now - cue.start) * (cue.speed || 1) / 1000;
      if (age < bunnyRecess.duration - 1.88) {
        if (cue.noticed === undefined || now - cue.noticed > 1250) cue.noticed = now;
        wake();
        return;
      }
    }
    if (cue?.idle && ['daydream','scratch','doze','crown'].includes(cue.kind)
        && ['pet','belly','ear','shy'].includes(kind)) {
      const age = (now - cue.start) * (cue.speed || 1);
      if (age > 250 && age < 2800) kind = 'caught';
    }
    if (kind === 'show' && outfit === 'cloud') kind = 'sleep';
    if (kind === 'weight' && outfit !== 'original') {
      if (actor.cue?.kind === 'special' && actor.cue.outfit === outfit && now - actor.cue.start < 2880) return;
      kind = 'special';
    }
    const from = actor.cue && now - actor.last < 250 ? motion(actor, now) : null;
    const wait = from?.recess && (from.stool || from.seat) ? .92 : 0;
    actor.cue = { kind, side, start: now, from, outfit, wait, activity };
    wake();
  }

  function display(actor, now) {
    const t = (now - actor.start) / 1000;
    const p = neutral();
    if (!still) {
      rest(t, p, actor.rhythm);
    }
    if (!still && actor.cue) {
      const delta = motion(actor, now);
      const focus = Math.min(1, delta.active + delta.day);
      if (focus) {
        // 彩蛋有自己的眨眼、耳尖跟随和停顿；保留轻微呼吸，但让触碰点准确。
        for (const name of ['blink','leftEar','rightEar','rightArm','leftArm','tilt','sway','nod']) {
          p[name] *= 1 - focus;
        }
      }
      for (const key of Object.keys(p)) {
        if (key === 'blink') p.blink = Math.max(delta.blink, p.blink);
        else p[key] += delta[key];
      }
    }
    if(!still&&actor.root.id==='home-bunny'&&nuzzle.moving)nuzzle.frame(p,now);
    paint(actor.ctx, actor.rabbit, actor.suit, actor.item.id, p, actor.targets);
    const shadow = p.stool ? Math.round((1-.55*p.stool)*20)/20 : p.lift < 0 ? Math.round(100 + p.lift * 1.8) / 100 : 1;
    if (actor.shadow !== shadow) {
      actor.shadow = shadow;
      actor.root.parentElement.style.setProperty('--ground', shadow);
    }
    actor.last = now;
  }

  // 慢呼吸时嘴角每秒只移动很短一段。眨眼和抖耳朵前提前恢复采样，
  // 触摸、穿搭彩蛋和坐下起身仍在每个可用的动画帧检查，不靠帧数推进。
  function cadence(actor,t){
    if(actor.cue||nuzzle.moving)return 15;
    const r=actor.rhythm;
    const eye=t-r.blink;
    if(eye>-.11&&eye<(r.twice ? .61 : .29))return 15;
    const ear=t-r.flick;
    if(ear>-.11&&ear<.89)return 30;
    const stretch=t-r.stretch;
    if(stretch>-.10&&stretch<2.24)return 49;
    return actor.root.id==='home-bunny'?76:61;
  }

  // 单独一帧被系统占用时，先保留支撑腿的位置。连续慢帧仍按节奏往前走，
  // 避免每隔两三百毫秒只走 32 毫秒。新动作不承担按下之前的等待。
  function advanceRest(cue,gap,now) {
    const age=Math.max(0,now-cue.start);
    const actual=Math.min(age,gap);
    if(actual<=165)return 0;
    const again=now-gap-(cue.slowAt??-Infinity)<620;
    const step=actual>1150?42:again?158:actual>380?64:Math.round(165-(actual-165)*.46);
    const skipped=actual-step;
    cue.slowAt=now;
    cue.start+=skipped;
    if(cue.noticed!==undefined)cue.noticed+=Math.min(skipped,Math.max(0,now-cue.noticed));
    if(cue.partner)cue.partner.at+=Math.min(skipped,Math.max(0,now-cue.partner.at));
    return skipped;
  }

  // 首页连续慢帧时只省掉超出显示分辨率的采样。保持画布的 CSS 尺寸和触点坐标，
  // 在闲下来后恢复。试衣放大、照相馆和导出的图始终沿用原来的精度。
  function tuneHome(actor,gap,now) {
    if(actor.root.id!=='home-bunny')return;
    const surface=actor.ctx.canvas;
    const slow=gap>108&&gap<1200;
    let next=surface.width;
    if(actor.recover){
      if(slow)actor.recover=now+11500;
      if(now<actor.recover||actor.cue||nuzzle.moving)return;
      next=actor.resolution;
      actor.recover=0;
    }else{
      actor.strain=slow&&actor.cue?(actor.strain||0)+1:Math.max(0,(actor.strain||0)-.55);
      if(actor.strain<5)return;
      actor.strain=0;
      const width=surface.getBoundingClientRect().width;
      if(!width)return;
      next=Math.max(432,Math.ceil(width*devicePixelRatio));
      if(next>actor.resolution*.91)return;
      actor.recover=now+11500;
    }
    if(next!==surface.width){
      surface.width=surface.height=next;
      actor.last=-Infinity;
    }
  }

  // 手机熄屏、切后台或弹出扭蛋机时停止待机绘制。只运行看得见的一只。
  function tick(now) {
    frame = 0;
    if (document.hidden || away || still || covers.some(dialog => dialog.open)) return;
    const actor = currentActor();
    if (!actor?.ready || !actor.visible) return;
    if (boutique.open && (boutique.dataset.panel === 'gacha' || boutique.classList.contains('drawing'))) return;
    // 前台偶尔掉帧时延续之前的支撑姿势。熄屏、切后台仍走 pauseIdle。
    const gap = lastFrame ? now - lastFrame : 0;
    if (gap > 165 && gap < 3600 && actor.cue?.kind === 'recess' && !actor.cue.interval) {
      quiet.defer(advanceRest(actor.cue,gap,now));
    } else if (gap > 1600) pauseIdle('gap');
    lastFrame = now;
    if (training?.open || !boutique.open && trainerLink?.dataset.phase==='running') {
      const segment=rabbitCoach.segment;
      if(training?.open) {
        breaks.watch(segment,now);
        if(!actor.cue&&!fingers.size&&!isEditing()) {
          const pause=breaks.take(now,actor.item.id,document.documentElement.dataset.season);
          if(pause) {
            actor.cue=pause;
            actor.nextPractice=now+(pause.kind==='recess'?bunnyRecess.duration*1000:3300)+27000;
          }
        }
        if(actor.cue?.interval&&segment?.step!=='rest') {
          actor.cue={kind:'settle',start:now,from:motion(actor,now),side:1,outfit:actor.item.id};
        }
      }
      // 收起计时面板后仍可在公园看它偶尔踏步。暂停或结束后再回到平时的待机动作。
      if (!actor.cue && now>=actor.nextPractice && trainerLink?.dataset.phase==='running' && trainerLink.dataset.step!=='rest' &&
          (!segment||segment.left>5400) && !fingers.size && !isEditing()) {
        const i=actor.practiceCount++;
        // 只在打开的陪练里，偶尔跟练选好的项目。沿用原有间隔。
        const activity=training?.open&&i%3===1&&trainerLink.dataset.step!=='ready'?rabbitCoach.sport:'';
        const kind=activity?'done':['step','warmup','reach'][i%3];
        actor.cue={kind,activity,side:i%2?1:-1,start:now,outfit:actor.item.id,idle:true};
        actor.nextPractice=now+29000+Math.random()*14000;
      }
    } else if (now >= quiet.due && !actor.cue) {
      if (fingers.size || isEditing() || (boutique.open && boutique.dataset.panel !== 'closet')) {
        quiet.postpone(now);
      } else {
        const onHome = !boutique.open;
        const done = onHome && actor.root.closest('#mascot-wrap')?.classList.contains('is-done');
        actor.cue = quiet.take(now, actor.item.id, new Date().getHours(), onHome, done, document.documentElement.dataset.season);
      }
    }
    const time = (now - actor.start) / 1000;
    tuneHome(actor,gap,now);
    const interval=cadence(actor,time);
    if(now-actor.last>=interval-(interval>32?9:0))display(actor,now);
    wake(interval-(now-actor.last));
  }

  function wake(delay=0) {
    // 手指一动就取消待机等待。慢动作才延后申请下一帧，不叠加计时器。
    if(resting){clearTimeout(resting);resting=0;}
    if(frame||away||document.hidden||still)return;
    if(delay>33){
      resting=setTimeout(()=>{resting=0;wake();},delay-11);
    }else frame=requestAnimationFrame(tick);
  }

  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      const actor = actors.get(entry.target.id);
      if (!actor) continue;
      const visible = entry.isIntersecting && entry.intersectionRatio >= .52;
      if (actor.visible !== visible) {
        actor.visible = visible;
        if(!visible&&actor.root.id==='home-bunny')nuzzle.reset();
        if(!visible&&actor.root.id==='coach-bunny')breaks.clear();
        if (actor.cue?.idle) actor.cue = null;
        postpone();
      }
    }
    wake();
  }, { threshold: [0,.52] }) : null;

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
      root, ctx, resolution, visible: !observer, last: 0, ready: false, targets: {},
      start: performance.now(), rhythm: { blink: 2.47, flick: 4.3, stretch: 9.4, side: -1 }
    };
    actor.practiceCount=0;
    actor.nextPractice=performance.now()+27000;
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
    postpone();
    if (actor.item?.id !== item.id) actor.cue = null;
    if(id==='home-bunny'&&actor.item&&rabbitPalette.key(actor.item)!==rabbitPalette.key(item))nuzzle.reset();
    actor.ready=false;
    const ticket=actor.ticket={start:performance.now(),outfit:item.id,fabric:rabbitPalette.key(item)};
    try {
      // 合并同一帧的多次试穿。较早的异步任务不能覆盖最后一次选择。
      await Promise.resolve();
      if (ticket!==actor.ticket) return;
      const img=document.getElementById('rabbit-art');
      base ||= loadPortrait(img).catch(err=>{base=null;throw err;});
      const [rabbit,suit]=await Promise.all([base,costume(item)]);
      if (actor.ticket!==ticket) return;
      actor.rabbit=rabbitCrowns.dressed(rabbit,item.crown,item.id);
      actor.suit=suit;
      actor.item=item;
      trimClothes();
      const now=performance.now();
      if (actor.cue && actor.cue.start >= ticket.start) actor.cue.start = now;
      display(actor,now);
      actor.ctx.canvas.dataset.wearing=item.id;
      actor.ctx.canvas.dataset.tone=String(item.tone||0);
      actor.ctx.canvas.dataset.crown=item.crown||'gold';
      actor.ready=true;
      show(actor);
      wake();
    } catch(err) {
      if (actor.ticket!==ticket) return;
      clothes.delete(ticket.fabric);
      actor.root.classList.remove('is-alive','is-still');
      actor.root.parentElement.style.removeProperty('--ground');
      console.warn('小兔载入中，暂用原画',err);
    }
  }

  function syncMotion() {
    if (still !== reduced.matches) pauseIdle();
    still = reduced.matches;
    // 当换装和系统设置同时发生时，两处画布可能在不同一帧准备好。逐只核对显示状态。
    for (const actor of actors.values()) {
      if (!actor.ready || actor.root.classList.contains('is-still') === still) continue;
      actor.cue = null;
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
    pauseIdle();
    if (!document.hidden) syncMotion();
  }
  document.addEventListener('visibilitychange', resume);
  window.addEventListener('pageshow', () => { away = false; resume(); });
  const dialogs = new MutationObserver(() => { pauseIdle(); syncMotion(); });
  dialogs.observe(boutique, { attributes: true, attributeFilter: ['open','data-panel','class'] });
  if (training) {
    dialogs.observe(training,{attributes:true,attributeFilter:['open']});
    training.addEventListener('close',()=>{
      const actor=actors.get('coach-bunny');
      if (training.open || !actor) return;
      // 收起面板就归还临时画布。计时不靠小兔绘制的帧数。
      actor.ticket=null;
      observer?.unobserve(actor.root);
      actor.ctx.canvas.width=actor.ctx.canvas.height=0;
      actor.ctx.canvas.remove();
      actor.root.classList.remove('is-alive','is-still');
      delete actor.root.dataset.wearing;
      delete actor.root.dataset.tone;
      actors.delete('coach-bunny');
      trimClothes();
    });
  }
  for (const modal of covers) dialogs.observe(modal, { attributes: true, attributeFilter: ['open'] });
  function hit(id,x,y) {
    const actor = actors.get(id);
    const targets = actor?.targets;
    if (!targets) return null;
    // 擦汗、掖头纱时爪子会经过脸边。额头仍然可以摸，手中的小物只在贴近脸时缩小热区。
    const sitting = actor.cue?.kind === 'recess';
    const face = actor.cue?.idle && x >= .35 && x <= .64 && y > .21 && y < (sitting ? .58 : .495);
    for (const key of ['weight','hello']) {
      if ((sitting || face) && key === 'hello') continue;
      const center = targets[key];
      const radius = key === 'weight' ? (face ? 42 : 82) : 70;
      if (center && Math.hypot(center[0]-x*SIZE,center[1]-y*SIZE) < radius) return key;
    }
    return sitting ? 'pet' : null;
  }
  // 主页面和工作线程各持一份贴图，转交时不会把正在穿着的衣服摘掉。
  async function filmLayers(item){
    const fabric=rabbitPalette.key(item),copies=[];
    const copy=async image=>{
      const bitmap=await createImageBitmap(image);
      copies.push(bitmap);
      return bitmap;
    };
    portraitUsers.set(fabric,(portraitUsers.get(fabric)||0)+1);
    try{
      const suit=await costume(item);
      const base=await copy(document.getElementById('rabbit-art'));
      const clothes={pantsColor:suit.pantsColor};
      const atlas=Object.values(suit)[0]?.image;
      if(atlas){
        const image=await copy(atlas);
        for(const [key,layer] of Object.entries(suit))clothes[key]={...layer,image};
      }
      const hat=rabbitCrowns.dressed({},item.crown,item.id);
      if(hat.tiara)hat.tiara={...hat.tiara,image:await copy(hat.tiara.image)};
      return {art:{base,clothes,hat},copies};
    }catch(error){
      copies.forEach(c=>c.close());
      throw error;
    }finally{
      releasePortrait(fabric);
    }
  }
  function releasePortrait(fabric){
    const users=portraitUsers.get(fabric)-1;
    if(users)portraitUsers.set(fabric,users);
    else portraitUsers.delete(fabric);
    trimClothes();
  }

  // 按当时的衣服和姿势绘制一张独立的手帐配图，不改变首页或衣橱的穿搭。
  async function portrait(canvas,item,pose=0,stillFrame=null,matte=null) {
    const id=item.id;
    const fabric=rabbitPalette.key(item);
    portraitUsers.set(fabric,(portraitUsers.get(fabric)||0)+1);
    try {
      const original = document.getElementById('rabbit-art');
      base ||= loadPortrait(original).catch(err=>{base=null;throw err;});
      const [originalHead,suit] = await Promise.all([base,costume(item)]);
      const rabbit=rabbitCrowns.dressed(originalHead,item.crown,item.id);
      const p = stillFrame ? stillFrame(gesture,id,pose,!!suit.prop) : [
        () => gesture('hello',1,.73,id),
        () => gesture('recess',1,4.93,id,'rest'),
        () => gesture('pet',1,.64,id),
        () => gesture('recess',-1,5.88,id),
        () => gesture('show',1,.98,id),
        () => gesture('recess',-1,7.45,id,'nap')
      ][pose % 6]();
      if (!stillFrame && pose === 0) { p.tilt -= 3.8; p.blush += .4; }
      const ctx=canvas.getContext('2d');
      // 动图共用一张量好的裁片。静态特写先画全身，再按当帧轮廓裁剪。
      if(matte&&typeof matte!=='function')paint(ctx,rabbit,suit,id,p,{},matte);
      else {
        paint(ctx,rabbit,suit,id,p);
        if(matte)paint(ctx,rabbit,suit,id,p,{},matte(canvas));
      }
    } finally {
      releasePortrait(fabric);
    }
  }
  return { wear, perform, hit, portrait, filmLayers };
})();
