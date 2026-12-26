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
    cut('leftArm', [94, 192, 193, 180],
      'M98 198H210L211 224L205 239L200 255L202 274Q236 305 273 308L280 331L259 356L246 359H95Z',
      'M233 313Q267 300 276 334L255 351Z');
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
    return parts;
  }

  // 将一套分层的矢量服装放在同一张透明画布上。只在切换衣服时绘制一次。
  const boxes = {
    back: [102, 64, 403, 462], head: [140, 94, 337, 284],
    ears: [95, 0, 431, 239], arms: [142, 240, 309, 173],
    body: [143, 242, 323, 352], legs: [192, 361, 241, 240],
    feet: [185, 439, 252, 197], front: [185, 439, 252, 197]
  };

  const clothes = new Map();
  async function buildClothes(item) {
    if (!item.draw) return {};
    const { parts, defs } = outfits.layers(item);
    let x = 0, y = 0, row = 0, content = '';
    const sprites = {};
    // 预留透明边距，衣服缩放时不会采样到相邻衣片。
    const width = 800;
    const names = Object.keys(boxes).filter(name => parts[name])
      .sort((a, b) => boxes[b][3] - boxes[a][3]);
    for (const name of names) {
      const [left, top, w, h] = boxes[name];
      if (x + w + 8 > width) { y += row; row = 0; x = 0; }
      const dx = x + 4, dy = y + 4;
      content += `<g transform="translate(${dx - left} ${dy - top})">${parts[name]}</g>`;
      sprites[name] = { x: left, y: top, w, h, sx: dx, sy: dy };
      row = Math.max(h + 8, row);
      x += w + 8;
    }
    const height = row + y;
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
    if (!clothes.has(item.id)) {
      if (clothes.size >= 2) clothes.delete(clothes.keys().next().value);
      clothes.set(item.id, buildClothes(item));
    }
    return clothes.get(item.id);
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
    eyelid(ctx, 353, 238, 1, p.blink, p.smile);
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

  // 每帧只合成小兔的活动关节。先画遮挡物的后层，再按身体结构装配前层。
  function paint(ctx, rabbit, suit, id, p) {
    const s = ctx.canvas.width / VIEW;
    ctx.setTransform(s, 0, 0, s, s * PAD, s * PAD);
    ctx.clearRect(-PAD, -PAD, VIEW, VIEW);
    ctx.translate(0, p.lift);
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
      if (accessory) draw(ctx, suit.ears, side);
      else draw(ctx, side < 0 ? rabbit.leftEar : rabbit.rightEar);
      ctx.restore();
    }
    function arm(side) {
      ctx.save();
      if (side < 0) turn(ctx, 265, 333, p.leftArm);
      else turn(ctx, 341, 336, p.rightArm);
      draw(ctx, side < 0 ? rabbit.leftArm : rabbit.rightArm);
      draw(ctx, suit.arms, side);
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
    ctx.save();
    turn(ctx, 309, 598, p.sway);
    draw(ctx, rabbit.leg);
    ctx.restore();
    ctx.save();
    torso();
    draw(ctx, rabbit.body);
    ctx.restore();
    ctx.save();
    turn(ctx, 309, 598, p.sway);
    draw(ctx, suit.feet);
    draw(ctx, suit.legs);
    draw(ctx, suit.front);
    ctx.restore();
    torso();
    arm(-1);
    arm(1);
    ctx.save();
    neck();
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
    draw(ctx, suit.body);
  }

  function neutral() {
    return {
      lift: 0, rise: 0, sway: 0, torso: 0, tilt: 0, nod: 0,
      leftArm: 0, rightArm: 0, leftEar: 0, rightEar: 0,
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
    p.rightArm -= 4.6 * curl;
    p.tilt += 1.65 * beat(u, .14, .68, .89, 1.98);
    p.sway -= .39 * curl;
    p.leftEar -= 2.8 * beat(u, .32, .77, .97, 2.16);
  }

  // 时间单位为秒，角度单位为度。每个动作都有预备、动作和恢复。
  function gesture(kind, side, t) {
    const p = neutral();
    if (t < 0 || t > 3.3) return p;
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
    if (kind === 'weight' || kind === 'hello') {
      const wave = kind === 'hello';
      const curl = wave
        ? .81 * pulse(0, .35, .41, .76) + .61 * pulse(.56, .94, .99, 1.54)
        : pulse(.08, .5, .77, 1.45) - .15 * pulse(0, .13, .15, .33);
      p.leftArm = (side < 0 ? 6.7 : -1.9) * curl;
      p.rightArm = (side > 0 ? -9.8 : 1.6) * curl;
      p.torso = -side * 1.3 * curl;
      p.tilt = side * 3 * pulse(.02, .46, .67, 1.48);
      p.sway = -side * .74 * curl;
      p.rise = -2.3 * curl;
      bend(2.1 * curl, 3.6 * curl);
      if (wave) happy(.51, .64, .89, 1.09);
      else p.blink = blinkAt(t - .73);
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
  const actors = new Map();
  const boutique = document.getElementById('boutique');
  const covers = [document.getElementById('day-modal'), document.getElementById('name-dialog')].filter(Boolean);
  let base, frame;

  function motion(actor, now) {
    if (!actor.cue) return neutral();
    const { kind, side, start, from } = actor.cue;
    const t = Math.max(0, (now - start) / 1000);
    const delta = gesture(kind, side, t);
    if (t < .13 && from) {
      // 连续轻点时沿用上一帧的姿势，交叉过渡，避免两次动作叠加放大。
      const mix = between(t, 0, .13);
      for (const key of Object.keys(delta)) delta[key] = from[key] * (1 - mix) + delta[key] * mix;
    }
    if (t > 3.3) actor.cue = null;
    return delta;
  }

  function perform(id, kind, side = 1) {
    const actor = actors.get(id);
    if (!actor || reduced.matches) return;
    const now = performance.now();
    actor.cue = { kind, side, start: now, from: actor.cue ? motion(actor, now) : null };
    wake();
  }

  function display(actor, now) {
    const t = (now - actor.start) / 1000;
    const p = neutral();
    rest(t, p, actor.rhythm);
    if (actor.cue) {
      const delta = motion(actor, now);
      for (const key of Object.keys(p)) {
        if (key === 'blink') p.blink = Math.max(delta.blink, p.blink);
        else p[key] += delta[key];
      }
    }
    paint(actor.ctx, actor.rabbit, actor.suit, actor.item.id, p);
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
    if (document.hidden || reduced.matches || covers.some(dialog => dialog.open)) return;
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
    if (!frame && !document.hidden && !reduced.matches) frame = requestAnimationFrame(tick);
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
    const resolution = devicePixelRatio >= 3 ? Math.round(VIEW * 1.25) : VIEW;
    const layer = canvas(resolution, resolution);
    layer.className = 'bunny-canvas';
    layer.setAttribute('aria-hidden', 'true');
    const bleed = (PAD / SIZE * 100) + '%';
    layer.style.setProperty('--bleed', bleed);
    const ctx = layer.getContext('2d');
    if (!ctx) return null;
    root.appendChild(layer);
    const actor = {
      root, ctx, visible: !observer, last: 0, ready: false,
      start: performance.now(), rhythm: { blink: 2.47, flick: 1.29, stretch: 6.4, side: -1 }
    };
    actors.set(id, actor);
    observer?.observe(root);
    return actor;
  }

  async function wear(id, item) {
    if (reduced.matches || typeof Path2D === 'undefined') return;
    const actor = actors.get(id) || createActor(id);
    if (!actor) return;
    // 新衣片就绪之前保留上一帧。换装较快时也不会闪回静态兔子。
    actor.ready = false;
    const token = actor.ticket = { start: performance.now() };
    try {
      await Promise.resolve();
      if (actor.ticket !== token || reduced.matches) return;
      const img = actor.root.querySelector('img');
      base ||= img.decode().then(() => buildRabbit(img)).catch(err => { base = null; throw err; });
      const [rabbit, suit] = await Promise.all([base, costume(item)]);
      // 快速切换衣服时，较慢的一套不能覆盖最后一次选择。
      if (actor.ticket !== token || reduced.matches) return;
      actor.rabbit = rabbit;
      actor.suit = suit;
      actor.item = item;
      const now = performance.now();
      if (actor.cue && actor.cue.start >= token.start) actor.cue.start = now;
      display(actor, now);
      actor.ctx.canvas.dataset.wearing = item.id;
      actor.ready = true;
      actor.root.classList.add('is-alive');
      wake();
    } catch (err) {
      // 资源解码失败时保留原生图片和 SVG 换装，打卡和抽取始终可用。
      if (actor.ticket !== token) return;
      actor.root.classList.remove('is-alive');
      actor.root.parentElement.style.removeProperty('--ground');
      clothes.delete(item.id);
      console.warn('小兔暂用静态穿搭', err);
    }
  }

  let still = reduced.matches;
  function syncMotion() {
    if (still === reduced.matches) return;
    still = reduced.matches;
    for (const id of ['home-bunny', 'preview-bunny']) {
      const root = document.getElementById(id);
      if (!root) continue;
      root.classList.remove('is-alive');
      root.parentElement.style.removeProperty('--ground');
      const a = actors.get(id);
      if (a) { a.cue = null; a.ready = false; a.ticket = null; a.shadow = null; }
      if (!still && root.dataset.wearing) {
        wear(id, outfits.styles.find(item => item.id === root.dataset.wearing) || { id: 'original' });
      }
    }
  }
  let motionTimer;
  reduced.addEventListener('change', () => {
    syncMotion();
    // 同一帧内快速切换两次时，浏览器可能只派发第一次变化。等设置稳定后再核对。
    clearTimeout(motionTimer);
    motionTimer = setTimeout(syncMotion, 100);
  });
  function resume() {
    if (!document.hidden) { syncMotion(); wake(); }
  }
  document.addEventListener('visibilitychange', resume);
  window.addEventListener('pageshow', resume);
  const dialogs = new MutationObserver(wake);
  dialogs.observe(boutique, { attributes: true, attributeFilter: ['open','data-panel','class'] });
  for (const modal of covers) dialogs.observe(modal, { attributes: true, attributeFilter: ['open'] });
  return { wear, perform };
})();
