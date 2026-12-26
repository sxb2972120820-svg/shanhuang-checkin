/* 四季公园 · 茶棕侧辫
   原画为 887 × 1774。左右均以看屏幕的人为准。骨架从脚、腰、肩、肘到腕，
   头发和两只耳朵随头转动，换装时只替换每一层的衣片。 */
const bunnyLife = (() => {
  'use strict';

  const W = 887, H = 1774, PAD = 106;
  const VW = W + 2 * PAD, VH = H + 2 * PAD;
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

  // 裁片仅在原画首次解码后做一次。发辫、抬起的手、握柄和肩线各有遮挡顺序。
  const masks = {
    legs: [250, 925, 461, 818,
      'M253 1050H416L438 1740H258ZM423 1050H567L622 1279L706 1653V1739H548L430 1275Z'],
    skirt: [206, 705, 408, 333,
      'M343 707Q413 725 467 727L528 722L532 744L558 794L610 954L613 1004L550 1020L515 1024L475 1030L416 1029L358 1026L303 1019L208 997L209 756Z'],
    top: [258, 400, 378, 338,
      'M299 418L378 420L412 406L490 404L504 407L531 434L619 447L635 625L604 638L603 621Q581 623 558 634L550 657L543 723L530 732Q407 727 334 715L336 623L332 606Q346 602 344 597Q336 565 290 561Q283 535 285 473L298 432Z'],
    neck: [370, 320, 140, 165,
      'M400 375Q422 387 453 388Q473 388 486 373L486 407L503 438L479 478L406 414L391 380Z'],
    armR: [545, 607, 87, 137,
      'M553 630Q576 619 604 620L608 661L620 709Q621 730 601 736Q571 744 563 712L551 683Z'],
    foreR: [548, 670, 144, 252,
      'M564 713C560 675 604 674 618 696L689 884L638 906L563 740Z'],
    bell: [607, 871, 164, 146,
      'M627 890L672 870L709 921H762V1009H610V942L637 923Z'],
    earL: [300, 3, 113, 206,
      'M302 0H410V95L365 140Q351 182 327 205Q319 176 315 155L305 122Z'],
    earR: [422, 88, 163, 128,
      'M435 155Q467 79 524 95L580 117V212H510L507 146Q481 149 461 167Z'],
    head: [254, 117, 309, 308,
      'M263 316L253 264L318 143L328 163L350 153L369 115L438 120L436 151L454 167L479 151L506 181L554 252L560 365L517 411L511 416L490 397L486 357Q464 391 447 386Q424 381 402 370L409 404L388 423L316 417L300 392L297 377L273 356Z'],
    braid: [308, 335, 168, 357,
      'M322 367Q356 334 391 359L409 373L419 407Q434 412 437 439L432 451Q445 472 427 495Q436 515 416 531Q435 541 432 558L420 553L427 597Q448 620 467 626Q444 623 427 605Q397 563 408 565L417 586Q446 632 415 664L394 686L383 689L401 671L390 659L386 651L377 646Q351 616 383 574L383 564L370 578L370 569L391 537L376 541Q369 519 393 524Q374 504 384 482Q369 480 373 452L350 432L334 411L310 396Z']
  };

  // 遮在衣摆下面的腿和关节留有活动量，屈肘、换短裤或俯身时不会出现透明缝隙。
  const joins = {
    armR: ['M559 609L597 612L604 644L615 690Q626 723 601 736Q572 741 565 710L553 660Z'],
    foreR: ['M565 718Q559 694 586 682Q611 682 620 711L670 884L640 897Z'],
    bell: ['M639 895L668 884L688 931L665 957L643 946Z'],
    neck: ['M391 369L455 344L481 343L487 411L502 427L482 481L389 470Z'],
    earL: ['M317 145L360 138L348 175L328 201Z'],
    earR: ['M442 151L476 134L460 166L435 155Z'],
    head: ['M306 218Q340 142 386 142Q453 128 499 195L450 268L358 301Z'],
    braid: ['M336 363L375 354L403 382L391 420L358 403Z']
  };

  function buildRabbit(img) {
    const parts = {};
    for (const [name, [x, y, w, h, path]] of Object.entries(masks)) {
      const c = canvas(w,h), ctx = c.getContext('2d');
      ctx.translate(-x,-y);
      const fur = name.startsWith('ear');
      const dark = name === 'head' || name === 'braid';
      if (joins[name]) {
        const skin = ctx.createLinearGradient(x,y,x+w*.65,y+h);
        skin.addColorStop(0, name === 'neck' ? '#d8a49e' : '#f6d4cc');
        skin.addColorStop(.57, name === 'neck' ? '#e9bfb5' : '#fee4df');
        skin.addColorStop(1, '#f8d9d0');
        ctx.fillStyle = dark ? '#493737' : fur ? '#fbebe9' : skin;
        for (const shape of joins[name]) ctx.fill(new Path2D(shape));
      }
      ctx.save();
      ctx.clip(new Path2D(path));
      ctx.drawImage(img,0,0,W,H);
      ctx.restore();
      if (name==='legs') {
        // 腿部接色只服务于不同长度的裙装。下摆阴影由衣裙层绘制。
        for (const [d,a,b] of [
          ['M258 938Q270 1021 290 1118L385 1118Q390 1042 403 938Z',274,393],
          ['M409 938Q430 1046 456 1118L549 1118Q557 1025 564 938Z',433,557]
        ]) {
          ctx.save();
          const layer=canvas(w,220), g=layer.getContext('2d');
          g.translate(-x,-y);
          const fill=g.createLinearGradient(a,0,b,0);
          fill.addColorStop(0,'#edc3b9');fill.addColorStop(.22,'#f8d5cc');
          fill.addColorStop(.57,'#fbe0db');fill.addColorStop(1,'#f5d5cd');
          const line=new Path2D(d);
          g.fillStyle=fill;g.fill(line);
          g.lineWidth=1.7;g.strokeStyle='#b9817799';g.stroke(line);
          const fade=g.createLinearGradient(0,1064,0,1114);
          fade.addColorStop(0,'white');fade.addColorStop(1,'#ffffff00');
          g.globalCompositeOperation='destination-in';g.fillStyle=fade;g.fillRect(x,y,w,220);
          ctx.drawImage(layer,x,y);
          ctx.restore();
        }
      }
      parts[name] = {image:c,x,y,w,h};
    }
    // 立绘中手肘是弯的，补全被手臂挡住的短袖和肘窝，可自然垂手或向外伸手。
    function limb(x,y,w,h,fill,edge,highlight,shade) {
      const image=canvas(w,h), c=image.getContext('2d');
      c.translate(-x,-y);
      const light=c.createLinearGradient(x,y,x+w,y);
      light.addColorStop(0,'#f1c3b9');light.addColorStop(.29,'#fce2dc');
      light.addColorStop(.6,'#fbdbd2');light.addColorStop(1,'#ebbbb1');
      c.fillStyle=light;c.fill(new Path2D(fill));
      c.strokeStyle='#ae737186';c.lineWidth=1.4;c.stroke(new Path2D(edge));
      c.strokeStyle='#fff8ef96';c.lineWidth=2;c.stroke(new Path2D(highlight));
      c.fillStyle='#c779702b';c.fill(new Path2D(shade));
      return {image,x,y,w,h};
    }
    parts.armL=limb(237,524,112,156,
      'M285 541Q270 585 251 638C240 667 282 692 303 655Q324 614 340 579Z',
      'M285 541Q270 585 251 638M300 659Q324 614 340 579',
      'M272 589Q260 622 255 635',
      'M277 563L336 587L318 622Q318 600 275 578Z');
    parts.foreL=limb(226,475,90,208,
      'M247 484Q246 534 243 579C241 608 245 626 249 652C255 689 302 684 302 648Q308 621 296 579Q282 530 280 485Z',
      'M247 484Q246 534 243 579C241 608 245 626 249 652M302 648Q308 621 296 579Q282 530 280 485',
      'M250 512Q250 549 246 584Q244 607 252 639',
      'M277 504Q284 537 294 579Q307 617 297 647Q299 603 289 580Q278 545 277 504Z');
    const seam=parts.top.image.getContext('2d');
    seam.fillStyle='#faebe8';
    seam.fill(new Path2D('M270 548Q269 522 286 468Q288 476 287 518L306 554L296 563L272 561Z'));
    seam.strokeStyle='#ddbbb6';seam.lineWidth=1.8;
    seam.stroke(new Path2D('M272 560Q270 510 291 459'));
    seam.strokeStyle='#cd6b6e';seam.lineWidth=3.6;
    seam.stroke(new Path2D('M274 560Q288 559 303 563'));
    // 原画的辫子原本搭在网球衫上。补画被挡住的衣领与衣褶，避免风吹动时露出第二根丝带。
    const jersey=seam.createLinearGradient(355,465,415,667);
    jersey.addColorStop(0,'#f5e5e4');jersey.addColorStop(.46,'#f9e9e8');jersey.addColorStop(1,'#f2e1de');
    seam.fillStyle=jersey;
    seam.fill(new Path2D('M335 421Q382 409 404 421Q426 437 441 474L427 492L439 532L445 594L480 630L437 641Q439 680 378 685L363 641L356 584L365 531L367 452Z'));
    seam.fillStyle='#fffaf744';
    seam.fill(new Path2D('M366 670Q388 640 432 598L461 613L392 666L362 682ZM367 558Q389 592 417 601Q388 599 367 558'));
    seam.fillStyle='#d7acaa39';
    seam.fill(new Path2D('M369 657L429 578Q416 614 369 657M366 579L386 612L368 598Z'));
    seam.fillStyle='#faedec';seam.strokeStyle='#ceaba9';seam.lineWidth=1;
    const lapel=new Path2D('M383 409Q421 430 471 474Q448 498 438 496Q411 488 383 440Z');
    seam.fill(lapel);seam.stroke(lapel);
    seam.strokeStyle='#bd5556';seam.lineWidth=4;
    seam.stroke(new Path2D('M396 462Q420 494 438 496Q446 497 456 489'));
    return parts;
  }

  // 所有图层用同一原画坐标，裁掉透明部分。新服装装配完成才替换当前穿搭。
  const boxes = {
    back:[39,42,783,1614], bag:[302,369,350,463], body:[230,327,442,518], waist:[105,601,643,1065],
    legs:[202,651,501,1084], feet:[190,1110,550,653],
    foreL:[188,420,161,303], foreR:[510,627,199,330],
    head:[228,-8,418,423], braid:[329,447,165,222]
  };

  const clothes = new Map();
  async function buildClothes(item) {
    if (!item.draw) return {};
    const { parts, defs } = outfits.layers(item);
    const suits = {};
    const width = 1400;
    let content = '', x = 0, y = 0, row = 0;
    for (const n of Object.keys(boxes).filter(n=>parts[n]).sort((a,b)=>boxes[b][3]-boxes[a][3])) {
      const [left,top,w,h] = boxes[n];
      if (x+w+8 > width) { x=0; y+=row; row=0; }
      const sx=x+4, sy=y+4;
      content += `<g transform="translate(${sx-left} ${sy-top})">${parts[n]}</g>`;
      suits[n]={ x:left,y:top,w,h,sx,sy };
      row=Math.max(row,h+8); x+=w+8;
    }
    const height = Math.ceil((y+row)/4)*4;
    const source = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"
      viewBox="0 0 ${width} ${height}" stroke-linecap="round" stroke-linejoin="round">
      <defs>${defs}</defs>${content}</svg>`;
    const url=URL.createObjectURL(new Blob([source],{type:'image/svg+xml'}));
    try {
      const image=new Image();
      await new Promise((resolve,reject)=>{
        image.onload=resolve; image.onerror=reject; image.src=url;
      });
      // 只缓存略高于显示分辨率的衣片，连续试穿时减少手机图形内存占用。
      const scale=devicePixelRatio>=3 ? .75 : .625;
      const atlas=canvas(width*scale,Math.ceil(height*scale));
      atlas.getContext('2d').drawImage(image,0,0,width*scale,height*scale);
      for (const sprite of Object.values(suits)) {
        sprite.image=atlas;
        sprite.scale=scale;
      }
      if (suits.waist) suits.waist.hem=parts.hem;
    } finally { URL.revokeObjectURL(url); }
    return suits;
  }

  function costume(item) {
    if (!clothes.has(item.id)) {
      if (clothes.size >= 2) clothes.delete(clothes.keys().next().value);
      clothes.set(item.id,buildClothes(item));
    }
    return clothes.get(item.id);
  }
  function draw(ctx,part) {
    if (!part) return;
    const {image,x,y,w,h,sx=0,sy=0,scale=1}=part;
    ctx.drawImage(image,sx*scale,sy*scale,w*scale,h*scale,x,y,w,h);
  }

  // 两眼的倾角和弧度分别按底稿描出。眼皮合拢时虹膜被上下眼睑遮住。
  function eyelid(ctx,x,y,side,amount,smile) {
    const b = clamp(amount*1.05);
    if (b < .02) return;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(-.221);
    ctx.scale(side,1);
    const top = -13+b*(15-4*smile), bottom=10-b*(8+4*smile);
    const arch=top-5*(1-b)+(5-11*smile)*b;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-35,-26);ctx.lineTo(35,-26);ctx.lineTo(35,top);
    ctx.quadraticCurveTo(1,arch+2,-35,top+4);ctx.closePath();
    ctx.moveTo(35,26);ctx.lineTo(-35,26);ctx.lineTo(-35,bottom);
    ctx.quadraticCurveTo(1,bottom+4*(1-b)+b*(5-11*smile)-2,35,bottom-2);
    ctx.closePath();
    ctx.clip();
    ctx.scale(1,.59);
    const skin=ctx.createRadialGradient(0,-1,5,0,0,33);
    skin.addColorStop(0,'#f9d9d3');skin.addColorStop(.53,'#f9d9d3');
    skin.addColorStop(.68,'#f7d6d0f5');skin.addColorStop(1,'#f6c6ba00');
    ctx.globalAlpha=between(b,0,.23);
    ctx.fillStyle=skin;ctx.fillRect(-36,-38,72,76);
    ctx.restore();
    ctx.globalAlpha=between(b,0,.36);
    ctx.beginPath();
    ctx.moveTo(-14,top-2);ctx.quadraticCurveTo(2,arch-8,18,top-5);
    ctx.strokeStyle='#a9585554';ctx.lineWidth=1;ctx.stroke();
    ctx.fillStyle='#4b2b2b';
    ctx.beginPath();
    ctx.moveTo(-17,top+2); ctx.quadraticCurveTo(0,arch-3,16,top-1);
    ctx.quadraticCurveTo(19,top-1,23,top-4);
    ctx.lineTo(20,top);ctx.lineTo(22,top+1);ctx.lineTo(16,top+1.3);
    ctx.quadraticCurveTo(0,arch+2.4,-17,top+2);ctx.fill();
    ctx.restore();
  }
  function expression(ctx,p) {
    eyelid(ctx,393,298,-1,Math.max(p.blink,p.wink),Math.max(p.smile,p.wink));
    eyelid(ctx,465,281,1,p.blink,p.smile);
    if (p.blush>.01) {
      ctx.save();
      for (const [x,y] of [[396,320],[483,301]]) {
        const blush=ctx.createRadialGradient(x,y,1,x,y,25);
        blush.addColorStop(0,'#fa6c7285');blush.addColorStop(1,'#ff7a7700');
        ctx.globalAlpha=p.blush*.68;ctx.fillStyle=blush;ctx.fillRect(x-26,y-26,52,52);
      }
      ctx.restore();
    }
    if (p.yawn>.02) {
      ctx.save();
      ctx.globalAlpha=p.yawn;
      ctx.translate(448,344);ctx.rotate(-.19);
      ctx.save();ctx.scale(1,.55);
      const wash=ctx.createRadialGradient(0,0,21,0,0,33);
      wash.addColorStop(0,'#fee6e3');wash.addColorStop(1,'#ffe7e400');
      ctx.fillStyle=wash;ctx.fillRect(-35,-35,70,70);ctx.restore();
      ctx.fillStyle='#df8382';ctx.beginPath();ctx.ellipse(0,0,8,6,0,0,TAU);ctx.fill();
      ctx.fillStyle='#9c4f55';ctx.beginPath();ctx.ellipse(0,-1,6.6,4.8,0,0,TAU);ctx.fill();
      ctx.fillStyle='#f0a29e';ctx.beginPath();ctx.ellipse(-.5,2.2,4.4,1.65,0,0,TAU);ctx.fill();
      ctx.restore();
    }
  }

  // 以腕骨为原点画掌心。手指按指节依次张合，握拳时拇指最后收回。
  function hand(ctx, p) {
    const open=clamp(p.open), curl=clamp(p.fist);
    const dropped=1-between(p.reach,.04,.48);
    const fan=open*(1-curl);
    ctx.save();
    ctx.translate(264,489);
    ctx.scale(1-.19*dropped,1-.09*dropped);
    ctx.lineWidth=1.35;ctx.lineJoin='round';ctx.lineCap='round';
    const tone=ctx.createLinearGradient(-26,-60,31,-36);
    tone.addColorStop(0,'#efc2b7');tone.addColorStop(.28,'#f7d6ce');
    tone.addColorStop(.76,'#fce1da');tone.addColorStop(1,'#edbbaf');
    const line='#ab7069b3';
    const shape=(path,fill,pen=line)=>{
      const d=new Path2D(path);
      if (fill) {ctx.fillStyle=fill;ctx.fill(d);}
      if (pen) {ctx.strokeStyle=pen;ctx.stroke(d);}
    };
    // 小指到食指。指尖越过掌缘，再逐渐向掌心弯曲。
    const digits=[[-24,-60,45,10,35],[-13,-68,55,12.6,20],[0,-72,61,13.5,7],[13,-70,55,13.8,-7]];
    for (let i=0;i<4;i++) {
      const [x,y,length,width,angle]=digits[i];
      const flex=clamp(curl*1.36-i*.11)*(i<2 ? 1 : 1-p.peace);
      const a=-4-(angle-3)*fan+i*1.6+7*dropped+(i===2?-12:i===3?12:0)*p.peace;
      ctx.save();
      ctx.translate(x*(.85+.15*fan),y);
      ctx.rotate(a*RAD);
      const l=length*(1-.81*flex), r=width/2;
      const bend=(1-fan)*(1-flex)*(7-i-14*dropped);
      const digit=new Path2D();
      digit.moveTo(-r-1,8);
      digit.quadraticCurveTo(-r-1,-l*.47,-r+bend,-l+5);
      digit.quadraticCurveTo(-r+bend+1,-l-3,1+bend,-l-2);
      digit.quadraticCurveTo(r+bend,-l-2,r+bend,-l+6);
      digit.quadraticCurveTo(r+.8,-l*.4,r+1,9);
      ctx.fillStyle=i%2?'#fadbd3':'#f8d7ce';
      ctx.fill(digit);ctx.strokeStyle=line;ctx.stroke(digit);
      ctx.restore();
    }
    shape('M-16 5L-17 -15Q-30 -34 -30 -55L-28 -63Q-8 -80 19 -72L24 -57Q34 -50 30 -35Q28 -23 17 -14L16 6',tone,null);
    shape('M-16 6L-17 -15Q-30 -36 -30 -59M16 6L17 -13Q32 -27 30 -42',null);
    if(curl>.05){
      ctx.save();ctx.globalAlpha=clamp(curl*2.2);
      for(let i=0;i<4;i++) {
        ctx.save();
        if(i>=2) ctx.globalAlpha*=1-p.peace;
        ctx.translate(-22+i*12.3,-60-Math.sin(i*.8)*9);
        ctx.rotate((i-1)*.07);ctx.scale(1,curl);
        shape('M-6 -4Q-5 -10 4 -7L7 8Q7 17 0 17Q-8 17 -6 -4Z','#f9d8cf');
        shape('M-3 12Q0 14 4 11',null,'#d9988fa6');
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.save();ctx.translate(21,-38);ctx.rotate((12+29*fan-55*curl-25*dropped)*RAD);
    shape('M-10 2Q-9 -13 -5 -19L-7 -36Q-5 -44 3 -40L9 -16Q12 -3 7 4','#f9d8ce');
    ctx.restore();
    if(dropped<.9) shape('M-14 -22Q0 -17 10 -24M-21 -52Q-6 -44 0 -47M0 -46Q-11 -35 -5 -28',null,'#cc877e54');
    ctx.scale(1/(1-.19*dropped),1);
    shape('M-19 -4C-12 2 8 5 19 -2L19 5Q2 15 -19 3Z','#d96061','#a94847');
    shape('M-15 -1Q-8 3 4 3',null,'#fba699');
    ctx.restore();
  }

  // 双腿、鞋袜和裤装共用同一套支点。膝下单独旋转，支撑脚始终留在原地。
  function legs(ctx,rabbit,suit,original,p) {
    if (!suit.lower) {
      const image=canvas(550,1112), g=image.getContext('2d');
      g.translate(-190,-651);
      draw(g,rabbit.legs);
      if (!suit.legs) {
        const hem=original ? 1028 : (suit.waist?.hem || 1049);
        const grad=g.createLinearGradient(0,hem-8,0,hem+40);
        grad.addColorStop(0,'#91484340');grad.addColorStop(1,'#a4504500');
        g.save();g.globalCompositeOperation='source-atop';
        g.fillStyle=grad;g.fillRect(248,hem-65,320,110);
        g.restore();
      }
      draw(g,suit.legs);draw(g,suit.feet);
      suit.lower=image;
    }
    ctx.save();
    turn(ctx,344,1728,Math.atan2(p.shift,981)/RAD);
    const strip=(x,y,w,h)=>ctx.drawImage(suit.lower,x-190,y-651,w,h,x,y,w,h);
    if (p.step>.01) {
      strip(190,651,550,556);
      strip(190,1205,236,558);
      turn(ctx,517,1200,-p.step);
      strip(426,1191,314,572);
    } else ctx.drawImage(suit.lower,190,651);
    ctx.restore();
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
    ctx.translate(x+55*(1-u)+19*Math.sin(u*6.28)-34*p.away,
      y-35-222*(1-u)*(1-u)-102*p.away-5*Math.sin(u*10));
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

  function paint(ctx,rabbit,suit,id,p,targets) {
    const s=ctx.canvas.width/VW;
    ctx.setTransform(s,0,0,s,PAD*s,PAD*s);
    ctx.clearRect(-PAD,-PAD,VW,VH);
    const drawBase = name=>draw(ctx,rabbit[name]);
    const wear = name=>draw(ctx,suit[name]);
    const original = id==='original';
    const turnBody = ()=>{
      ctx.translate(p.shift,p.rise);
      turn(ctx,428,747,p.torso+p.sway);
    };
    if (suit.back) {
      ctx.save();turnBody();turn(ctx,450,451,p.trail);
      wear('back'); ctx.restore();
    }
    legs(ctx,rabbit,suit,original,p);
    ctx.save();
    turnBody();
    ctx.save();
    ctx.translate(p.yawn*4,-16*p.yawn);
    drawBase('armL');ctx.restore();
    drawBase('armR');
    drawBase('neck');
    if (original) drawBase('top');
    else wear('body');
    // 裙摆绕腰头摆动，裤装和鞋袜已随腿部动作绘制。
    ctx.save();turn(ctx,430,734,p.flutter);
    if (original) drawBase('skirt');
    else wear('waist');
    ctx.restore();
    if (suit.bag) {
      ctx.save();turn(ctx,359,432,p.trail*.45);wear('bag');ctx.restore();
    }
    // 肘先屈，腕部随后反向收住，哑铃与手掌保持同一个握点。
    ctx.save();
    turn(ctx,589,706,p.rightArm);
    drawBase('foreR'); wear('foreR');
    turn(ctx,654,893,p.grip);
    drawBase('bell');
    if (targets) targets.weight=point(ctx,685,963,s);
    ctx.restore();
    // 后发、折耳和直耳分开，前面的发辫盖过衣领。
    ctx.save();
    ctx.translate(0,p.nod);
    turn(ctx,442,360,p.tilt);
    drawBase('head');
    ctx.save();turn(ctx,345,169,p.leftEar);drawBase('earL');ctx.restore();
    ctx.save();turn(ctx,458,155,p.rightEar);drawBase('earR');ctx.restore();
    expression(ctx,p);
    wear('head');
    ctx.save();
    turn(ctx,365,387,p.trail-p.tilt*.82);
    drawBase('braid');wear('braid');
    ctx.restore();ctx.restore();
    // 伸出的手掌和袖口有独立转轴。始终在发丝和上衣前面。
    ctx.save();
    const reach=clamp(p.reach);
    ctx.translate(9*p.yawn,-24*p.yawn);
    turn(ctx,275,648,-159*(1-reach)+p.leftArm);
    drawBase('foreL');wear('foreL');
    turn(ctx,264,489,p.wave-23*(1-reach));
    hand(ctx,p);
    const palm=(targets||p.spark>.01) ? point(ctx,264,425,s) : null;
    if (targets) targets.hello=palm;
    ctx.restore();ctx.restore();
    if (p.spark>.01) {
      ctx.setTransform(s,0,0,s,PAD*s,PAD*s);
      souvenir(ctx,p,palm[0],palm[1]);
    }
  }

  function neutral() {
    return { rise:0,sway:0,torso:0,tilt:0,nod:0,shift:0,step:0,
      open:0,fist:0,reach:0,wink:0,peace:0,spark:0,flight:0,away:0,
      leftArm:0,rightArm:0,wave:0,grip:0,leftEar:0,rightEar:0,
      trail:0,flutter:0,blink:0,blush:0,smile:0,yawn:0 };
  }

  function blinkAt(t) {
    return beat(t,0,.078,.117,.211);
  }

  function rest(t,p,rhythm) {
    const breath=phase=>.5-.5*Math.cos(t*1.49+.27*Math.sin(.86*t)-phase);
    const air=breath(0);
    p.rise=-4.4*air;
    p.shift=4.2*Math.sin(t*.84-.3);
    p.nod=-1.8*breath(.24);
    p.sway=.53*Math.sin(t*.92);
    p.torso=.32*Math.sin(t*1.22-.44);
    p.tilt=.66*Math.sin(t*1.07-.39)+.31*Math.sin(t*1.68);
    p.leftArm=-1.4-.9*breath(-.12);
    p.wave=.85*Math.sin(t*1.5);
    p.rightArm=-1.6-1.1*breath(.22);
    p.grip=1.1*breath(.47);
    p.leftEar=1.1*Math.sin(1.56*t-.41);
    p.rightEar=-1.34*Math.sin(1.53*t-.8);
    p.flutter=.53*Math.sin(1.79*t)-.62*p.sway;
    p.trail=1.46*Math.sin(t*1.42-1);
    if (t>rhythm.blink+.68) {
      rhythm.blink=t+2.9+Math.random()*3.65;
      rhythm.twice=Math.random()<.16;
    }
    const since=t-rhythm.blink;
    p.blink=Math.max(blinkAt(since),rhythm.twice ? blinkAt(since-.33):0);
    if (t>rhythm.flick+1.18) {
      rhythm.flick=t+5.3+Math.random()*5.4;
      rhythm.side*=-1;
    }
    const f=t-rhythm.flick;
    const twitch=beat(f,0,.19,.205,.48)-.23*beat(f,.4,.53,.58,.9);
    if (rhythm.side<0) p.leftEar-=4.5*twitch;
    else p.rightEar+=5.4*twitch;
    if (t>rhythm.stretch+2.7) rhythm.stretch=t+11+Math.random()*10;
    const u=t-rhythm.stretch;
    p.wave-=4.8*beat(u,0,.73,1,2);
    p.tilt+=1.4*beat(u,.08,.78,.92,2.02);
    p.trail-=1.36*beat(u,.3,.91,1.1,2.35);
  }

  function gesture(kind,side,t) {
    const p=neutral();
    if (t<0 || t>3.3) return p;
    const at=(...args)=>beat(t,...args);
    function smile(a,b,c,d) {
      p.blink=at(a,b,c,d);p.smile=p.blink;
    }
    if (kind==='pet') {
      const lean=at(0,.4,.61,1.27);
      p.tilt=side*(3.85*lean-.45*at(.93,1.26,1.41,1.68));
      p.nod=3.5*at(0,.25,.31,.58)-2.1*at(.35,.51,.68,1.07);
      p.torso=side*.59*lean;
      p.leftArm=-1.2*lean;
      p.leftEar=-3.5*at(.12,.43,.72,1.45);
      p.rightEar=4.6*at(.15,.52,.78,1.5);
      smile(.08,.21,.62,.88);
      p.blush=at(.06,.39,.83,1.48);
    } else if (kind==='ear') {
      const flick=9*at(0,.19,.23,.53)-2.1*at(.44,.62,.66,.94);
      const echo=2.7*at(.15,.35,.39,.8);
      p.leftEar=-(side<0?flick:echo);
      p.rightEar=side>0?flick:echo;
      p.tilt=side*2.15*at(.04,.32,.43,.96);
      p.nod=-2.2*at(0,.24,.35,.69);
      smile(.05,.14,.24,.39);
      p.blush=.54*at(.12,.33,.42,.93);
    } else if (kind==='belly'||kind==='shy') {
      const shy=kind==='shy';
      const giggle=at(0,.19,.24,.48)+.6*at(.34,.52,.58,.88);
      const tuck=at(0,.31,shy ? .91:.6,shy?1.67:1.27);
      p.tilt=-side*(shy?3.55:2.1)*tuck;
      p.rise=-5.5*giggle;
      p.nod=5.4*tuck+2.1*giggle;
      p.sway=side*.78*tuck;
      p.wave=-(shy?6:3)*tuck;
      p.leftArm=-1.7*giggle;
      p.rightArm=-1.5*tuck;
      const flop=(shy?8:4)*at(.08,.4,shy ? .81:.58,shy?1.86:1.35);
      p.leftEar=-flop-1.9*giggle;p.rightEar=flop*.89;
      smile(.04,.16,shy ? .81:.54,shy?1.03:.78);
      p.blush=at(0,.32,.84,1.81);
      p.shift=-side*12*tuck;
      if (shy) {
        p.reach=at(0,.6,1.34,2.07);
        p.leftArm=24*p.reach;p.wave=8*p.reach;
        p.fist=.76*at(.06,.53,1.4,1.88);
        p.tilt-=3.8*p.reach;
      }
    } else if (kind==='weight') {
      const curl=at(.05,.68,.82,1.78);
      p.rightArm=-83*curl;
      p.shift=-17*curl;
      p.leftArm=7*curl;
      p.grip=14*at(.09,.7,.85,1.81);
      p.torso=-.86*curl;
      p.sway=-.47*curl;
      p.tilt=2.54*at(.1,.7,.81,1.88);
      p.rise=-3.6*curl;
      p.wave=-4.5*curl;
      p.rightEar=2.1*at(.28,.79,.96,1.95);
      p.blink=blinkAt(t-.83);
    } else if (kind==='hello'||kind==='enter') {
      const enter=kind==='enter';
      const q=t+(enter ? .55:0);
      const greet=p.reach=beat(q,0,.58,1.83,2.56);
      p.open=beat(q,.15,.62,1.79,2.44);
      const swing=beat(q,.43,.74,.78,1.06)+.84*beat(q,1.02,1.32,1.36,1.68);
      p.leftArm=3.1*greet-7.5*swing;
      p.wave=-14*swing+9*beat(q,.78,1.03,1.08,1.32)+6*beat(q,1.36,1.65,1.72,1.99);
      p.sway=-1.36*greet;p.tilt=-3.15*beat(q,.19,.68,1.41,2.03);
      p.nod=3*beat(q,.65,.94,1.02,1.38);
      p.shift=-16*greet;
      p.trail=3.6*beat(q,.26,.86,1.07,1.94);
      p.leftEar=-4.6*beat(q,.44,.87,1.18,1.95);
      p.blush=.76*greet;
      if (side<0) p.wink=beat(q,.89,1.06,1.33,1.52);
      else p.smile=p.blink=beat(q,1.07,1.19,1.36,1.57);
    } else if (kind==='peace') {
      const pose=p.reach=at(0,.6,1.73,2.43);
      p.shift=-20*pose;
      p.torso=-1.9*pose;
      p.tilt=-4*at(.25,.88,1.4,2.19);
      p.nod=3*at(.52,.83,.95,1.31);
      p.leftArm=10*pose+4*at(.66,.91,.98,1.46);
      p.fist=at(0,.44,1.82,2.42);
      p.peace=at(.28,.68,1.51,2.08);
      p.wave=-12*pose;
      p.step=8*at(.22,.84,1.33,1.93);
      p.trail=3.4*at(.21,.8,1.44,2.3);
      p.flutter=-2*at(.18,.87,1.47,2.34);
      p.leftEar=-5.8*at(.26,.85,1.34,2.11);
      p.rightEar=3.9*at(.34,1,1.36,2.17);
      p.wink=at(.63,.78,1.24,1.51);
      p.blush=at(.36,.89,1.46,1.97);
    } else if (kind==='done'||kind==='pep') {
      const cheer=kind==='done';
      const joy=at(.06,.55,1.12,1.94);
      const pump=at(.3,.56,.7,.97)+.7*at(.95,1.13,1.24,1.53);
      p.rise=5*at(0,.17,.2,.3)-7*joy-4*pump;
      p.reach=at(.04,.52,1.49,2.17);
      p.leftArm=15*p.reach-19*pump;
      p.fist=at(.01,.39,1.63,2.14);
      p.wave=7*p.reach-6*pump;
      p.shift=-25*joy;
      p.step=(cheer?12:6)*at(.25,.69,.94,1.61);
      p.torso=-1.7*joy;
      p.tilt=-3.5*at(.18,.58,.74,1.47);
      p.nod=6*at(.64,.84,.88,1.23);
      p.leftEar=-7.1*at(.3,.64,.89,1.47);
      p.rightEar=5.4*at(.36,.71,.96,1.54);
      p.trail=4.6*at(.21,.67,.87,1.45);
      p.flutter=-2.2*joy;p.blush=at(.21,.48,.94,1.66);
      if (cheer) p.wink=at(.4,.54,.81,1.08);
      else smile(.44,.56,.85,1.13);
    } else if (kind==='show'||kind==='twirl'||kind==='step') {
      const long=kind==='twirl', idle=kind==='step';
      const pose=at(.02,.71,1.19,2.18);
      const settle=at(1.67,2.19,2.41,2.96);
      const lean=pose-.25*settle;
      p.shift=side*(idle?21:27)*lean;
      p.step=(long?0:idle?5.8:9.7)*at(.26,.86,1.12,1.87);
      p.sway=side*1.46*lean;
      p.torso=side*(long?1.35:.83)*lean;
      p.tilt=-side*4.85*at(.18,.8,1.24,2.28);
      p.nod=3.1*at(.08,.35,.41,.82);
      p.leftArm=(long?33:idle?8:15)*lean;
      p.open=(idle ? .1:.36)*pose;p.wave=(long?11:5)*pose;
      p.rightArm=-(long?13:6)*pose;
      p.grip=(long?10:4)*pose;
      p.leftEar=-4.2*at(.31,.84,1.22,2.27);p.rightEar=3*pose;
      p.trail=-side*5.7*at(.2,.92,1.22,2.39);
      p.flutter=-side*((long?3.4:2.75)*at(.2,.88,1.26,2.15)-1.14*settle);
      if(!idle) {
        smile(.66,.82,1.12,1.34);
        p.blush=.8*at(.31,.76,1.26,2.03);
      }
    } else if (kind==='wind') {
      const breeze=at(.04,.89,1.37,2.8);
      const follow=at(.27,1.25,1.55,3.07);
      p.tilt=side*5*breeze;p.torso=side*.98*breeze;p.shift=side*10*breeze;
      p.nod=-5*at(.24,1,1.42,2.29)+3*at(1.56,2,2.23,2.7);
      p.leftEar=-side*8*follow;p.rightEar=-side*6*follow;
      p.trail=side*7*follow;p.flutter=side*2.5*follow;
      p.leftArm=14*breeze;p.wave=-6*follow;
      p.rightArm=-3*breeze;p.open=.33*breeze;
      smile(.42,.71,1.48,1.94);
    } else if (kind==='catch') {
      const reach=at(0,.79,2.36,3.28);
      p.reach=.516*reach;
      p.wave=-4*reach;p.open=.38*reach;
      p.sway=-1.9*reach;p.shift=-15*reach;
      p.tilt=-4.8*at(.23,1.48,2.19,3.07);
      p.nod=7*at(.58,1.58,2.08,3.16);
      p.trail=4.1*at(.12,1,2.11,3.26);
      p.rightEar=5*at(.16,.8,1.49,2.65);
      p.leftEar=-4*at(.91,1.73,2.17,3.14);
      p.spark=at(.58,.97,2.25,2.66);
      p.flight=between(t,.57,1.84);
      p.away=between(t,2.04,2.68);
      smile(1.67,1.83,2.07,2.27);
      p.blush=.78*at(.97,1.78,2.16,2.81);
    } else if (kind==='sleep') {
      const stretch=at(.23,1.09,1.3,2.25);
      const dip=at(1.35,1.82,1.93,2.63);
      p.blink=at(.08,.49,1.73,2.21);
      p.yawn=at(.31,1.11,1.24,1.86);
      p.nod=-3.3*stretch+4.6*dip;
      p.tilt=-2.84*at(.38,1.5,1.73,2.8);
      p.rise=-4.7*stretch;
      p.reach=at(.1,.83,1.78,2.62);
      p.leftArm=28*p.reach;p.wave=7*p.reach;
      p.fist=.12*p.reach;
      p.leftEar=-6.2*at(.46,1.32,1.87,2.88);
      p.rightEar=7.2*at(.52,1.52,1.79,2.92);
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
    if (t < .46 && from) {
      // 连续轻点时沿用上一帧的姿势，交叉过渡，避免两次动作叠加放大。
      const mix = between(t, 0, .16+.3*Math.max(from.reach,from.step/12));
      for (const key of Object.keys(delta)) delta[key] = from[key] * (1 - mix) + delta[key] * mix;
    }
    if (t > 3.3) actor.cue = null;
    return delta;
  }

  function perform(id, kind, side = 1) {
    const actor = actors.get(id);
    if (!actor || reduced.matches) return;
    const now = performance.now();
    if (kind==='show') {
      const suit=actor.root.dataset.wearing;
      if (['mint','tennis','sprint','skate','dance','snow','rock'].includes(suit)) kind='pep';
      if (['rose','violet','moon','lagoon','lily','spell','matcha','holly'].includes(suit)) kind='twirl';
      if (suit==='cloud') kind='sleep';
    }
    const from=actor.cue && actor.ready && now-actor.last<180 ? motion(actor,now) : null;
    actor.cue = { kind, side, start: now, from };
    actor.next=now+7200+Math.random()*2200;
    wake();
  }

  function idle(actor,now) {
    if (actor.cue || now<actor.next) return;
    const order=['catch','step','wind','hello','step','catch','pet','wind','peace','step'];
    const index=actor.idleIndex++;
    const kind=order[index%order.length];
    const side=index%3===1?1:-1;
    actor.cue={kind,side,start:now};
    actor.next=now+6800+Math.random()*2900;
  }

  function display(actor, now) {
    const t = (now - actor.start) / 1000;
    const p = neutral();
    if (!reduced.matches) {
      idle(actor,now);
      rest(t, p, actor.rhythm);
    }
    if (actor.cue && !reduced.matches) {
      const delta = motion(actor, now);
      for (const key of Object.keys(p)) {
        if (key === 'blink') p.blink = Math.max(delta.blink, p.blink);
        else p[key] += delta[key];
      }
    }
    paint(actor.ctx, actor.rabbit, actor.suit, actor.item.id, p, actor.targets);
    const shadow = Math.round(100 - p.step * 1.28) / 100;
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
    const factor = devicePixelRatio >= 3 ? .64 : .49;
    const layer = canvas(Math.round(VW*factor),Math.round(VH*factor));
    layer.className = 'bunny-canvas';
    layer.setAttribute('aria-hidden','true');
    layer.style.setProperty('--bleed-x', PAD/W*100+'%');
    layer.style.setProperty('--bleed-y', PAD/H*100+'%');
    const ctx = layer.getContext('2d');
    if (!ctx) return null;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    root.appendChild(layer);
    const actor = {
      root,ctx,visible:!observer,last:0,ready:false,targets:{},idleIndex:0,
      next:performance.now()+4500,
      start:performance.now(),rhythm:{blink:2.47,flick:1.29,stretch:6.4,side:-1}
    };
    actors.set(id,actor);
    observer?.observe(root);
    return actor;
  }

  function show(actor) {
    actor.root.classList.toggle('is-alive', !reduced.matches);
    actor.root.classList.toggle('is-still', reduced.matches);
  }

  async function wear(id,item) {
    if (typeof Path2D === 'undefined') return;
    const actor=actors.get(id)||createActor(id);
    if (!actor) return;
    actor.ready=false;
    const ticket=actor.ticket={start:performance.now()};
    try {
      // 合并同一帧的多次试穿。较早的异步任务不能覆盖最后一次选择。
      await Promise.resolve();
      if (ticket!==actor.ticket) return;
      const img=actor.root.querySelector('img');
      base ||= img.decode().then(()=>buildRabbit(img)).catch(err=>{base=null;throw err;});
      const [rabbit,suit]=await Promise.all([base,costume(item)]);
      if (actor.ticket!==ticket) return;
      actor.rabbit=rabbit;
      actor.suit=suit;
      actor.item=item;
      const now=performance.now();
      if (!actor.firstFrame && !reduced.matches) {
        actor.firstFrame=true;
        actor.next=now+4500;
        actor.cue ||= {kind:'enter',start:now,side:1};
      }
      if (actor.cue && actor.cue.start>=ticket.start) actor.cue.start=now;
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

  let still=reduced.matches;
  function syncMotion() {
    if (still===reduced.matches) return;
    still=reduced.matches;
    for (const actor of actors.values()) {
      actor.cue=null;
      if (!actor.ready) continue;
      display(actor,performance.now());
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
    if (!document.hidden) { syncMotion(); wake(); }
  }
  document.addEventListener('visibilitychange', resume);
  window.addEventListener('pageshow', resume);
  const dialogs = new MutationObserver(wake);
  dialogs.observe(boutique, { attributes: true, attributeFilter: ['open','data-panel','class'] });
  for (const modal of covers) dialogs.observe(modal, { attributes: true, attributeFilter: ['open'] });
  function hit(id,x,y) {
    const targets=actors.get(id)?.targets;
    if (!targets) return null;
    for (const key of ['hello','weight']) {
      const center=targets[key];
      if (center && Math.hypot(center[0]-x*W,center[1]-y*H)<130) return key;
    }
    return null;
  }
  return { wear, perform, hit };
})();
