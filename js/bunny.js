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

  // 头、耳、辫子、衣身、握把、腿与鞋分别取自同一张手绘原稿。
  // 坐标使用面向屏幕的左右。关节藏在衣袖、腰头或袜口下方。
  const masks = {
    head: [262,100,320,321,
      'M267 365L280 205L337 162L352 183L376 151L415 103L454 113L448 148L463 163L503 146L577 216L581 368L517 420L486 394L481 354Q467 371 449 378Q436 384 402 358L405 390L383 408L302 421Z'],
    earL: [321,0,113,201,
      'M324 6H433L418 95L377 148L350 198L327 148Z'],
    earR: [430,78,171,148,
      'M436 159L446 77H596V224H539L503 154L464 169Z'],
    braid: [303,328,143,368,
      'M320 362Q330 332 382 332L402 361Q416 391 400 412Q418 440 397 467Q413 504 378 526Q399 530 395 546L391 550L382 545L392 585Q396 606 439 616L408 611L393 601Q408 634 377 662L347 689L322 684L356 668L357 650Q316 634 330 596L341 555L349 536L335 537L334 514L353 517Q336 487 343 479Q335 454 345 441Q335 432 345 414Q309 397 320 362Z'],
    neck: [376,330,138,162,
      'M386 365Q433 393 457 380L484 358L482 400L498 417L465 477L392 415Z'],
    top: [231,393,417,355,
      'M236 572L256 421L338 421L404 405L455 463L483 395L537 405L620 451L644 612Q582 637 553 636L544 685L552 707L529 725L478 732L356 726L333 709L339 677L326 628Q316 605 246 598L234 601Z'],
    skirt: [216,693,433,352,
      'M345 711Q441 735 533 712L543 747Q595 811 619 975L605 1004Q461 1055 281 1010L279 954L277 925L269 895Q285 808 336 749Z'],
    loose: [201,880,87,183,
      'M228 895Q244 889 266 894L265 921Q278 953 271 986Q272 1024 262 1020L276 1040Q274 1047 270 1043Q270 1050 263 1046L212 1024L209 950Z'],
    bell: [592,885,154,168,
      'M623 924L663 909Q672 938 692 956L735 942L745 1017L697 1042L616 1047L600 1009Q603 977 627 973L625 968Z'],
    legL: [249,927,190,724,
      'M283 1048L416 1048L412 1295L421 1462L413 1621L339 1630L294 1516L281 1145Z'],
    legR: [408,930,180,701,
      'M430 1046H558L562 1270L514 1546L493 1611L425 1618L420 1443L426 1194Z'],
    shoeL: [306,1582,146,189,
      'M330 1595H417V1639Q437 1648 429 1659L421 1660L425 1679Q437 1702 439 1719V1764H315Z'],
    shoeR: [400,1563,150,192,
      'M422 1574H515L545 1685L540 1752L444 1746L442 1702L439 1684L425 1661Q440 1651 421 1641Z']
  };

  function paintedPart(source, spec) {
    const [x,y,w,h,d]=spec;
    const image=canvas(w,h), ctx=image.getContext('2d');
    ctx.translate(-x,-y);
    ctx.save();
    ctx.clip(new Path2D(d));
    ctx.drawImage(source,0,0,W,H);
    ctx.restore();
    return {image,x,y,w,h};
  }

  const fill=(g,d,color)=>{
    g.fillStyle=color;
    g.fill(new Path2D(d));
  };
  const stroke=(g,d,color,width)=>{
    g.strokeStyle=color;
    g.lineWidth=width;
    g.stroke(new Path2D(d));
  };
  function buildRabbit(img) {
    const parts={};
    for (const [name,spec] of Object.entries(masks)) parts[name]=paintedPart(img,spec);
    function under(name,paint) {
      const g=parts[name].image.getContext('2d');
      g.save();g.globalCompositeOperation='destination-over';
      paint(g);g.restore();
    }
    under('head',g=>fill(g,'M334 196Q379 97 485 161L529 225L355 267Z','#493835'));
    under('earL',g=>fill(g,'M342 143L376 136L351 193Z','#f8e9e8'));
    under('earR',g=>fill(g,'M445 152L481 143L464 164Z','#f5e6e4'));
    under('neck',g=>{
      const tint=g.createLinearGradient(433,348,441,457);
      tint.addColorStop(0,'#d9a9a0');tint.addColorStop(1,'#ffdfd7');
      fill(g,'M400 354H480L484 406L504 433L461 480L390 423Z',tint);
    });
    under('skirt',g=>{
      const pleat=g.createLinearGradient(249,881,307,891);
      pleat.addColorStop(0,'#e49e9e');pleat.addColorStop(.6,'#f1b5b2');pleat.addColorStop(1,'#facaC8');
      const edge='M346 729Q277 798 248 997L310 1016L405 869Z';
      fill(g,edge,pleat);stroke(g,edge,'#a37070',1.8);
      stroke(g,'M254 993Q275 877 348 743','#ab585457',2);
      stroke(g,'M250 983Q262 990 290 994','#ffede8',5.2);
      fill(g,'M598 952L615 971L606 1002L588 1008Z','#efb6b3');
    });
    // 辫子移开时露出的肩线和白色翻领。
    const top=parts.top.image.getContext('2d');
    const cotton=top.createLinearGradient(344,477,404,630);
    cotton.addColorStop(0,'#f8ebeb');cotton.addColorStop(.7,'#f7e5e1');cotton.addColorStop(1,'#f2e0de');
    fill(top,'M314 431L387 412L432 448L399 494L402 582L441 619L388 625L373 689L342 685L333 629L326 581L334 534Z',cotton);
    fill(top,'M326 491Q321 531 328 605L320 555ZM336 658Q387 632 420 609Q377 639 336 677M340 521L380 578L339 548Z','#d8afaa49');
    fill(top,'M368 415L402 412L447 459Q427 482 412 485Q389 474 368 415Z','#fff4f1');
    stroke(top,'M389 447Q403 497 422 482Q433 474 448 461','#bb5b5c',4.2);
    under('top',g=>fill(g,'M352 677L532 685L533 730L343 725Z','#f4e3e0'));
    // 上缘延伸到不同裙长之上，鞋帮隐藏在袜口下。
    function thigh(name,path,x1,x2) {
      const g=parts[name].image.getContext('2d');
      const y=parts[name].y, x=parts[name].x;
      const layer=canvas(184,191), q=layer.getContext('2d');
      q.translate(-x,-y);
      const tint=q.createLinearGradient(x1,0,x2,0);
      for (const [k,color] of [[0,'#e5aea3'],[.24,'#f5cfc5'],[.64,'#fbded6'],[1,'#edc3b8']]) tint.addColorStop(k,color);
      fill(q,path,tint);stroke(q,path,'#b97b749c',1.5);
      const ramp=q.createLinearGradient(0,1054,0,1111);
      ramp.addColorStop(0,'#fff');ramp.addColorStop(1,'#fff0');
      q.globalCompositeOperation='destination-in';q.fillStyle=ramp;q.fillRect(x,y,184,191);
      g.drawImage(layer,x,y);
    }
    thigh('legL','M282 934Q267 988 292 1114L411 1114L421 934Z',276,417);
    thigh('legR','M429 934L434 1114H544Q573 988 557 934Z',434,568);
    under('shoeR',g=>{
      const edge='M428 1624Q416 1645 426 1668L440 1691L469 1632Z';
      fill(g,edge,'#eddeda');stroke(g,edge,'#b89990',1.5);
      stroke(g,'M426 1641Q423 1662 442 1676','#cdb0ac',2.1);
    });
    under('shoeL',g=>fill(g,'M349 1634L407 1621L426 1688Q429 1736 370 1740Z','#f9ebe8'));
    under('bell',g=>fill(g,'M626 925L660 912L680 958L640 974Z','#f8dcd6'));
    under('loose',g=>fill(g,'M231 899L260 899L258 950L227 949Z','#fadad0'));
    parts.hands=document.getElementById('gesture-art');
    return parts;
  }

  const boxes = {
    back:[39,42,783,1614], bag:[302,369,350,463], body:[230,327,442,518], waist:[105,601,643,1065],
    legs:[202,651,501,1084], feet:[190,1110,550,670],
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
    if(parts.sleeve) suits.sleeve=parts.sleeve;
    suits.sport=(parts.feet||'').includes('<!--sport-->');
    suits.boot=(parts.feet||'').includes('<!--boot-->');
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
    const b=clamp(amount*1.045);
    if(b<.02) return;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(-.062);
    ctx.scale(side,1);
    // 两端眼角固定，上眼睑沿弧线落下。半睁时保留原画里的瞳孔和高光。
    const closed=7.6-10.5*smile;
    const top=-11.8+(closed+11.8)*b;
    const bottom=7.8+(closed-7.8)*b;
    const inner=4-b*.9, outer=.8+b*.78;
    const line=(h,offset=0)=>`M-18 ${inner+offset} C-10 ${h+offset} 5 ${h+offset-.9} 18 ${outer+offset}`;
    const hide=new Path2D(line(top,1.25)+'L32 -2V-18H-29L-27 6Z '+
      line(bottom,-.62)+'L32 -3V17H-26L-26 6Z');
    ctx.save();
    ctx.clip(hide);
    ctx.scale(1,.605);
    const skin=ctx.createRadialGradient(0,0,7,0,0,30);
    skin.addColorStop(0,'#fbded5');skin.addColorStop(.46,'#f9d9d1');
    skin.addColorStop(.68,'#f5cbc3e9');skin.addColorStop(1,'#f4bdaf00');
    ctx.globalAlpha=between(b,0,.28);
    ctx.fillStyle=skin;ctx.fillRect(-33,-34,66,68);
    ctx.restore();
    ctx.globalAlpha=between(b,0,.26);
    stroke(ctx,line(top,-4.25),'#a9585544',1.18);
    const lash=line(top)+`Q22 ${outer} 23 ${outer-3.8}L21 ${outer+.3}L24 ${outer-.3}
      Q20 ${outer+2} 16 ${outer+2}C4 ${top+2.1} -7 ${top+3.8} -18 ${inner}Z`;
    fill(ctx,lash,'#54312e');
    stroke(ctx,line(top,.65),'#49282694',1.05);
    ctx.restore();
  }
  function expression(ctx,p) {
    eyelid(ctx,400,287,-1,Math.max(p.blink,p.wink),Math.max(p.smile,p.wink));
    eyelid(ctx,472,283,1,p.blink,p.smile);
    if (p.blush>.01) {
      ctx.save();
      for (const [x,y] of [[393,308],[482,305]]) {
        const blush=ctx.createRadialGradient(x,y,1,x,y,25);
        blush.addColorStop(0,'#fa6c7285');blush.addColorStop(1,'#ff7a7700');
        ctx.globalAlpha=p.blush*.39;ctx.fillStyle=blush;ctx.fillRect(x-26,y-26,52,52);
      }
      ctx.restore();
    }
  }

  // 双脚位置固定。将左右腿从自然并拢的底稿分别绕髋外展，脚踝反向补偿。
  // 换重心只动髋膝，鞋底始终贴在原地。长裤和高筒袜使用同一条支撑线。
  function lowerBody(ctx,rabbit,suit,original,p) {
    if (!suit.lower) {
      const surface=canvas(480,750), g=surface.getContext('2d');
      g.translate(-206,-909);
      for (const [side,x,angle] of [['L',347,2.35],['R',500,-6.55]]) {
        g.save();
        turn(g,x,960,angle);
        draw(g,rabbit['leg'+side]);
        g.restore();
      }
      const hem=original?1022:(suit.waist?.hem||1030);
      const shade=g.createLinearGradient(0,hem-9,0,hem+50);
      shade.addColorStop(0,'#984e422e');shade.addColorStop(1,'#ae5f4900');
      g.globalCompositeOperation='source-atop';
      g.fillStyle=shade;g.fillRect(206,hem-52,480,105);
      suit.lower=surface;
    }
    const widePants = suit.legs && !suit.boot;
    function footwear() {
      if (original || suit.sport) {
        ctx.save();ctx.translate(72,1);draw(ctx,rabbit.shoeR);ctx.restore();
        ctx.save();ctx.translate(-26,1);draw(ctx,rabbit.shoeL);ctx.restore();
      }
      draw(ctx,suit.feet);
    }
    if(widePants) footwear();
    ctx.save();
    turn(ctx,443,1599,Math.atan2(p.shift,860)/RAD);
    if (!suit.legs) ctx.drawImage(suit.lower,206,909);
    else draw(ctx,suit.legs);
    ctx.restore();
    if(!widePants) footwear();
  }

  // 前臂先向前屈再抬高。俯仰与向身体内外转动的角度分开计算，
  // 肘到腕的空间长度固定，朝向镜头时能看到的长度自然缩短。
  const FOREARM=206;
  function limb(left,p) {
    const load=left ? p.reach : p.curl;
    const elbowX=left ? 282-39*load+p.elbowX+p.armDrift : 597+8*load-p.armDrift;
    const elbowY=left ? 699-47*load+p.elbowY : 706-24*load;
    const a=(left ? 11+p.bend : 13+119*load)*RAD;
    const yaw=(left ? 63+p.yaw : 68-38*load)*RAD;
    const length=left ? FOREARM : 216;
    const x=length*Math.sin(a)*Math.sin(yaw)*(left?-1:1);
    const y=length*Math.cos(a);
    const z=length*Math.sin(a)*Math.cos(yaw);
    return {
      left,elbowX,elbowY,x:elbowX+x,y:elbowY+y,
      angle:Math.atan2(-x,y)/RAD,span:Math.hypot(x,y),
      depth:z/length
    };
  }

  function shade(ctx,r,material) {
    const ramp=ctx.createLinearGradient(-r,0,r,0);
    ramp.addColorStop(0,material[1]);
    ramp.addColorStop(.32,material[2]);
    ramp.addColorStop(.63,material[3]);
    ramp.addColorStop(1,material[1]);
    return ramp;
  }
  const skin=['#aa6c6496','#efc2ba','#f8d8d0','#fce2db'];

  function upper(ctx,j,sleeve,original) {
    const x=j.left ? (original?295:310) : 578;
    const y=j.left ? 510 : 536;
    const dx=j.elbowX-x,dy=j.elbowY-y;
    const m=sleeve?.cloth||skin;
    const r=sleeve?40:30;
    const h=Math.hypot(dx,dy);
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(Math.atan2(-dx,dy));
    const d=`M${-r} 0Q${-r-4} ${h*.42} ${3-r} ${h}
      C${4-r} ${h+r} ${r-4} ${h+r} ${r-3} ${h}
      Q${r+2} ${h*.45} ${r} 0Z`;
    fill(ctx,d,shade(ctx,r,m));stroke(ctx,d,m[0],sleeve?2.1:1.4);
    if (!sleeve) {
      ctx.fillStyle='#ac5e541c';
      ctx.fill(new Path2D(`M${-r} 0H${r}V${h*.68}Q0 ${h*.52} ${-r} ${h*.63}Z`));
    }
    ctx.restore();
  }

  function forearm(ctx,j,sleeve) {
    const m=sleeve?.cloth||skin;
    const r=sleeve?39:28, w=sleeve?27:17.8;
    const h=j.span;
    ctx.save();
    ctx.translate(j.elbowX,j.elbowY);
    ctx.rotate(j.angle*RAD);
    const edge=`M${-r} 1C${-r-5} ${h*.29} ${-w-4} ${h*.69} ${-w} ${h+4}
      H${w}C${w+3} ${h*.73} ${r+9} ${h*.42} ${r} 1`;
    const end=`C${r-2} ${-r*1.25} ${2-r} ${-r*1.25} ${-r} 1Z`;
    fill(ctx,edge+end,shade(ctx,r+4,m));
    stroke(ctx,edge,m[0],sleeve?2.25:1.32);
    const joint=ctx.createRadialGradient(0,0,1,0,0,r);
    joint.addColorStop(0,m[2]);joint.addColorStop(.55,m[2]+'d0');joint.addColorStop(1,m[2]+'00');
    ctx.fillStyle=joint;ctx.fillRect(-r,-r,r*2,r*2);
    if (sleeve) {
      if(Math.abs(j.angle)>58) stroke(ctx,'M'+r+' 1'+end.slice(0,-1),m[0]+'5b',1.65);
      fill(ctx,`M${-r+3} 1L14 ${h*.16}L-15 ${h*.12}L7 ${h*.31}Z`,m[0]+'39');
      stroke(ctx,`M-28 10Q-36 ${h*.2} -23 ${h*.65}M21 ${h*.45}L6 ${h*.53}`,'#fff8ee9c',4.5);
      const cuff=sleeve.trim;
      const ribbon=`M-30 ${h-35}Q0 ${h-26} 30 ${h-35}L26 ${h+2}Q0 ${h+10} -26 ${h+2}Z`;
      fill(ctx,ribbon,shade(ctx,w,cuff));stroke(ctx,ribbon,cuff[0],2);
      for(let i=-2;i<=2;i++) stroke(ctx,`M${i*10} ${h-24}l0 20`,cuff[0]+'b3',2);
      if(sleeve.paint&&!j.left) {
        for (const [u,v,ink] of [[.16,.11,'#ffc246'],[-.22,.51,'#9762bd'],[.31,.34,'#60c4b4']]) {
          ctx.fillStyle=ink;ctx.beginPath();ctx.arc(r*u,h*v,9,0,TAU);ctx.fill();
        }
      }
    } else {
      stroke(ctx,`M${-r+4} 1Q${-r+2} ${h*.32} ${-w+1} ${h*.76}`,'#fff7ef96',2.4);
      if(Math.abs(j.angle)>34) stroke(ctx,'M-19 5Q-9 -2 3 -1','#bd84793b',1.3);
    }
    ctx.restore();
  }

  // 手势按掌骨和手绳的位置对齐。举手经过侧面时先收指，手腕在手肘后面收住。
  const palms={
    hello:[137,3,273,421,247,405,.391],
    peace:[660,8,207,418,747,404,.391],
    fist:[1153,86,238,332,1258,397,.359],
    cover:[151,519,206,419,242,918,.378],
    catch:[538,582,404,357,885,873,.373],
    soft:[1157,517,206,418,1267,918,.382]
  };

  // 用短弧转动，避免经过竖直方向时从 180° 跳到 -180°。
  const follow=(a,b,t)=>a+(b-a-360*Math.round((b-a)/360))*t;
  function wrist(j,p) {
    const lift=clamp(p.reach);
    const inside=p.cover>lift*.5;
    const u=clamp(p.bend/145);
    const arc=inside ? 190-165*u : -169+151*u;
    const target=inside ? 16 : -5-35*between(p.catch,.34,.7);
    let angle=follow(j.angle-180,arc,inside ? .68 : .5);
    angle=follow(angle,target,between(lift,.63,1));
    angle=follow((j.angle-11)*.7-180,angle,between(lift,.02,.45));
    return angle+p.wave+between(p.catch,.54,.87)*5+p.wrist;
  }

  function hand(ctx,j,parts,p) {
    ctx.save();
    ctx.translate(j.x,j.y);
    const lift=clamp(p.reach);
    const loose=!parts.hands?.complete || !parts.hands.naturalWidth;
    const rad=wrist(j,p)*RAD;
    const radius=71-9*between(lift,.16,.37)+6*between(p.catch,.42,.57);
    const center=[j.x+radius*Math.sin(rad),j.y-radius*Math.cos(rad)];
    ctx.rotate(rad);
    // 用单帧手势保持指尖清楚，切换那一帧仍共用同一腕骨坐标。
    if (loose || lift<.265) {
      ctx.rotate(Math.PI);
      ctx.translate(-247,-898);
      draw(ctx,parts.loose);
    } else {
      const pose=p.catch>.47 ? 'catch' : p.cover>.4 ? 'cover' :
        p.peace>.77 ? 'peace' : p.fist>.57 ? 'fist' : p.open>.73 ? 'hello' : 'soft';
      const [x,y,w,h,ox,oy,k]=palms[pose];
      if (pose==='catch') {
        ctx.rotate(46*RAD);
        ctx.beginPath();ctx.moveTo(-185,-156);ctx.lineTo(23,-156);ctx.lineTo(26,-5);
        ctx.lineTo(-28,18);ctx.lineTo(-187,19);ctx.clip();
      }
      ctx.drawImage(parts.hands,x,y,w,h,(x-ox)*k,(y-oy)*k,w*k,h*k);
    }
    ctx.restore();
    return center;
  }

  function dumbbell(ctx,j,parts,p) {
    ctx.save();
    ctx.translate(j.x,j.y);
    ctx.rotate((j.angle+13+p.grip)*RAD);
    ctx.translate(-643,-919);
    draw(ctx,parts.bell);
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
    const original=id==='original';
    const stance={...p,shift:p.shift-12};
    const base=name=>draw(ctx,rabbit[name]);
    const wear=name=>draw(ctx,suit[name]);
    const pose=()=>{
      ctx.translate(stance.shift,p.rise);
      turn(ctx,437,739,p.torso+p.sway+1.45);
    };
    const L=limb(true,p),R=limb(false,p);
    if(suit.back) {
      ctx.save();pose();turn(ctx,436,452,p.trail*.48);wear('back');ctx.restore();
    }
    lowerBody(ctx,rabbit,suit,original,stance);
    ctx.save();
    pose();
    upper(ctx,L,suit.sleeve,original);
    upper(ctx,R,suit.sleeve,original);
    base('neck');
    if (original) base('top');
    else wear('body');
    ctx.save();
    turn(ctx,437,739,p.flutter-p.torso*.52-2.74);
    if (original) base('skirt');
    else wear('waist');
    ctx.restore();
    if (suit.bag) {
      ctx.save();turn(ctx,359,432,p.trail*.4);wear('bag');ctx.restore();
    }
    forearm(ctx,R,suit.sleeve);
    dumbbell(ctx,R,rabbit,p);
    if (targets) {
      const a=(R.angle+13+p.grip)*RAD;
      targets.weight=point(ctx,R.x+24*Math.cos(a)-78*Math.sin(a),R.y+24*Math.sin(a)+78*Math.cos(a),s);
    }

    ctx.save();
    ctx.translate(0,p.nod);
    turn(ctx,443,362,p.tilt-.68);
    base('head');
    ctx.save();turn(ctx,360,165,p.leftEar);base('earL');ctx.restore();
    ctx.save();turn(ctx,471,152,p.rightEar);base('earR');ctx.restore();
    expression(ctx,p);
    ctx.save();ctx.translate(6,-2);wear('head');ctx.restore();
    ctx.save();
    turn(ctx,370,383,p.trail-p.tilt*.8);
    base('braid');
    ctx.translate(-39,-6);
    wear('braid');
    ctx.restore();ctx.restore();

    forearm(ctx,L,suit.sleeve);
    const [x,y]=hand(ctx,L,rabbit,p);
    const palm=point(ctx,x,y,s);
    if(targets) targets.hello=palm;
    ctx.restore();
    if(p.spark>.01) souvenir(ctx,p,palm[0]-7,palm[1]-6);
  }

  function neutral() {
    return {rise:0,sway:0,torso:0,tilt:0,nod:0,shift:0,
      reach:0,bend:0,yaw:0,elbowX:0,elbowY:0,armDrift:0,curl:0,grip:0,wave:0,wrist:0,
      open:0,fist:0,cover:0,catch:0,peace:0,spark:0,flight:0,away:0,
      leftEar:0,rightEar:0,trail:0,flutter:0,blink:0,wink:0,blush:0,smile:0};
  }

  function blinkAt(t) {
    return beat(t,0,.078,.117,.211);
  }

  function rest(t,p,rhythm) {
    const breath=phase=>.5-.5*Math.cos(t*1.49+.27*Math.sin(.86*t)-phase);
    const air=breath(0);
    p.rise=-3.6*air;
    p.shift=3.4*Math.sin(t*.76-.3);
    p.nod=-1.55*breath(.27);
    p.sway=.38*Math.sin(t*.81);
    p.torso=.24*Math.sin(t*1.24-.46);
    p.tilt=.61*Math.sin(t*.9-.51)-p.sway*.38;
    p.armDrift=1.25*Math.sin(t*.87-.77);
    p.wave=.87*Math.sin(t*1.38);
    p.grip=.84*breath(.41);
    p.leftEar=.81*Math.sin(1.49*t-.47);
    p.rightEar=-.98*Math.sin(1.52*t-.88);
    p.flutter=.44*Math.sin(1.41*t)-.61*p.sway;
    p.trail=1.16*Math.sin(t*1.24-.97);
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
    if (t>rhythm.stretch+2.7) rhythm.stretch=t+16+Math.random()*10;
    const u=t-rhythm.stretch;
    p.wave-=2.1*beat(u,0,.73,1,2);
    p.tilt+=1.13*beat(u,.08,.78,.92,2.02);
    p.trail-=1.36*beat(u,.3,.91,1.1,2.35);
  }

  // 先移重心，再屈肘、送腕，最后让辫子、耳朵和衣摆回落。
  // 各段有独立的起止时间，收手比抬手略慢。
  function gesture(kind,side,t) {
    const p=neutral();
    if (t<0 || t>3.3) return p;
    const at=(...args)=>beat(t,...args);
    function smile(a,b,c,d) {
      p.blink=at(a,b,c,d);p.smile=p.blink;
    }
    function reach(shoulder,elbow,bend,plane,x=0,y=0) {
      p.reach=shoulder;
      p.bend=bend*elbow;
      // 用肘部到手腕的横向距离限定抬手路径。掩嘴经过胸前，招手从外侧画弧。
      // 约束水平方向的投影，让前臂朝向镜头时的缩短和转身一样连续。
      if (plane>=30) p.yaw=(plane-63)*elbow;
      else {
        const start=Math.sin(11*RAD)*Math.sin(63*RAD);
        const end=Math.sin((11+bend)*RAD)*Math.sin(plane*RAD);
        const arc=plane< -40 ? -.31 : plane<0 ? .54 : .39;
        const offset=start+(end-start)*elbow+arc*Math.sin(Math.PI*elbow);
        p.yaw=Math.asin(Math.max(-1,Math.min(1,offset/Math.sin((11+p.bend)*RAD))))/RAD-63;
      }
      p.elbowX=x*shoulder;p.elbowY=y*shoulder;
    }
    if (kind==='pet') {
      const lean=at(0,.52,.78,1.58);
      p.tilt=side*4.2*lean;
      p.nod=3.5*at(0,.26,.34,.62)-2*at(.39,.59,.71,1.1);
      p.torso=side*.7*lean;
      p.shift=side*5.4*lean;
      p.leftEar=-3.6*at(.16,.56,.79,1.61);
      p.rightEar=3.6*at(.19,.6,.88,1.69);
      p.trail=-side*2.1*at(.18,.62,.88,1.69);
      smile(.11,.28,.76,1.02);
      p.blush=at(.1,.42,1,1.81);
    } else if (kind==='ear') {
      const flick=7*at(0,.21,.25,.56)-1.85*at(.48,.7,.75,1.04);
      const echo=2.4*at(.18,.4,.45,.92);
      p.leftEar=-(side<0?flick:echo);
      p.rightEar=side>0?flick:echo;
      p.tilt=side*2.15*at(.08,.35,.5,1.12);
      p.nod=-1.99*at(0,.26,.4,.78);
      smile(.07,.17,.3,.48);
      p.blush=.42*at(.12,.33,.47,1);
    } else if (kind==='belly'||kind==='shy') {
      const shy=kind==='shy';
      const laugh=at(0,.23,.3,.54)+.57*at(.4,.63,.69,1.1);
      const tuck=at(0,.38,shy?1.13:.72,shy?2.04:1.54);
      p.tilt=-side*(shy?3.7:2.25)*tuck;
      p.rise=-4.2*laugh;
      p.nod=5*tuck+2*laugh;
      p.torso=side*.72*tuck;
      p.leftEar=-4.5*tuck-1.4*laugh;p.rightEar=4.7*tuck;
      smile(.09,.22,shy?1:.59,shy?1.23:.86);
      p.blush=at(0,.42,1,2.03);p.shift=-side*7*tuck;
      if(shy) {
        const lift=at(.02,.73,1.25,2.27);
        reach(lift,at(.07,.75,1.26,2.24),140,-48,33,-11);
        p.cover=lift;
        p.wave=3.6*lift;
        p.nod+=3.3*lift;
      }
    } else if(kind==='weight') {
      const curl=at(.11,.92,1.2,2.37);
      p.curl=curl;
      p.grip=8*at(.17,.98,1.29,2.43);
      p.shift=-9*at(0,.86,1.3,2.48);
      p.torso=-.98*curl;
      p.tilt=2.53*at(.22,1,1.32,2.51);
      p.rise=-3.3*curl;
      p.nod=2.1*at(1.04,1.32,1.42,1.7);
      p.rightEar=1.8*at(.32,1.07,1.44,2.5);
      p.blink=blinkAt(t-1.26);
    } else if(kind==='hello'||kind==='enter') {
      const start=kind==='enter';
      const lift=at(.02,.84,1.98,3.14);
      const up=at(.06,.89,1.97,3.12);
      const swing=at(.68,.94,.97,1.27)+.7*at(1.34,1.59,1.64,1.96);
      reach(lift,up,145,5,3,-9);
      p.yaw+=4*swing;
      p.open=up;
      p.wave=(start?6:8)*(at(.97,1.23,1.29,1.59)-swing);
      p.shift=-9*lift;p.sway=-.76*lift;
      p.tilt=-2.67*at(.17,.81,1.45,2.31);
      p.nod=3.4*at(.73,1.01,1.09,1.48);
      p.trail=2.21*at(.33,.86,1.34,2.29);
      p.leftEar=-3.2*at(.49,.98,1.23,2.16);
      p.blush=.57*lift;
      if (side<0) p.wink=at(1.03,1.2,1.38,1.61);
      else if (!start) smile(1.15,1.33,1.46,1.72);
    } else if (kind==='peace'||kind==='done'||kind==='pep') {
      const v=kind==='peace';
      const pose=at(.02,.84,1.66,2.74);
      const accent=at(.4,.71,.82,1.23);
      reach(pose,at(.06,.88,1.62,2.71),v?146:135,v?-29:12,v?19:12,v?-12:9);
      if(v) p.peace=pose;
      else {
        p.fist=pose;
        p.elbowY-=22*accent;
        p.bend+=6*accent;
      }
      p.wave=(v?-4:2)*pose;
      p.shift=-12*pose;
      p.rise=2.6*at(.02,.19,.23,.4)-5.5*accent;
      p.torso=-1.23*pose;
      p.tilt=-3.3*at(.28,.85,1.44,2.32);
      p.nod=4.8*at(.69,.98,1.04,1.39);
      p.trail=2.7*at(.25,.91,1.52,2.62);
      p.flutter=-1.24*at(.24,.92,1.49,2.51);
      p.leftEar=-4.5*at(.31,.94,1.42,2.29);
      p.rightEar=3.1*at(.39,.98,1.42,2.36);
      if(v) p.wink=at(.81,.96,1.24,1.53);
      else smile(.59,.76,.93,1.17);
      p.blush=at(.38,.9,1.39,2.09);
    } else if(kind==='show'||kind==='twirl'||kind==='step') {
      const long=kind==='twirl', idle=kind==='step';
      const pose=at(.04,.89,1.36,2.52);
      const settle=at(2.04,2.53,2.66,3.24);
      const lean=pose-.14*settle;
      p.shift=side*(idle?11:15)*lean;
      p.torso=side*(long?1.84:1.14)*lean;
      p.tilt=-side*(idle?1.72:3.5)*at(.24,.96,1.34,2.63);
      p.nod=2.7*at(.11,.41,.5,.92);
      p.bend=(long?20:idle?1.3:7.5)*pose;
      p.elbowX=-(long?19:idle?1.2:7)*pose;
      p.curl=(long ? .105 : .026)*pose;
      p.wave=-9*pose;
      p.leftEar=-2.78*at(.33,1,1.37,2.67);p.rightEar=2.12*pose;
      p.trail=-side*3.21*at(.24,1,1.42,2.7);
      p.flutter=-side*((long?2.8:1.25)*at(.28,1.1,1.49,2.53)-.55*settle);
      if(!idle) {
        smile(.82,.98,1.2,1.47);
        p.blush=.66*at(.41,.93,1.37,2.1);
      }
    } else if(kind==='wind') {
      const breeze=at(.04,.93,1.56,2.89);
      const follow=at(.3,1.33,1.71,3.21);
      p.tilt=side*3.37*breeze;p.torso=side*.78*breeze;p.shift=side*7.4*breeze;
      p.nod=-4.3*at(.25,1,1.48,2.34)+2.6*at(1.62,2,2.26,2.81);
      p.leftEar=-side*6.9*follow;p.rightEar=-side*5*follow;
      p.trail=side*5.45*follow;p.flutter=side*1.95*follow;
      p.bend=6*breeze;p.wave=-4*follow;
      p.curl=.024*breeze;
      smile(.44,.71,1.55,1.98);
    } else if (kind==='catch') {
      const palm=at(.05,.98,2.31,3.29);
      reach(.76*palm,at(.12,.91,2.28,3.22),94,26,14,3);
      p.catch=palm;
      p.sway=-1.05*palm;p.shift=-7*palm;
      p.tilt=-3.95*at(.34,1.41,2.16,3.1);
      p.nod=5.93*at(.63,1.66,2.07,3.11);
      p.trail=2.83*at(.21,1.07,2.1,3.27);
      p.rightEar=4.2*at(.18,.92,1.58,2.77);
      p.leftEar=-3.95*at(.93,1.78,2.15,3.19);
      p.spark=at(.73,1.09,2.31,2.65);
      p.flight=between(t,.65,1.83);
      p.away=between(t,2.1,2.68);
      smile(1.81,1.95,2.09,2.31);
      p.blush=.6*at(.97,1.78,2.16,2.81);
    } else if (kind==='sleep') {
      const stretch=at(.27,1.15,1.4,2.48);
      const lift=at(.06,.87,1.91,2.95);
      reach(lift,at(.17,.94,1.88,2.86),139,-58,64,-18);
      p.cover=lift;p.wave=1*lift;
      p.blink=at(.16,.57,1.94,2.4);
      p.nod=-2.8*stretch+5.9*at(1.49,2.06,2.19,2.79);
      p.tilt=-2.1*at(.39,1.57,1.87,2.97);
      p.rise=-3.8*stretch;
      p.leftEar=-4.7*at(.49,1.34,1.92,2.98);
      p.rightEar=5.86*at(.57,1.54,1.84,3.1);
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
    if (from && t<.92) {
      // 连点时从上一个手势接续。手已经举起就直接在空中换手势。
      const mix=between(t,0,.18+.46*from.reach);
      const right=between(t,0,.18+.46*from.curl);
      const ahead=.88*between(from.reach,.32,.81);
      if (from.reach>.02 && t<ahead) {
        const goal=gesture(kind,side,ahead);
        if (goal.reach) {
          for (const k of ['reach','bend','yaw','elbowX','elbowY','open','cover','peace','fist','catch','wave']) delta[k]=goal[k];
        }
      }
      if (mix<1 || right<1) {
        const lifting=delta.reach>0;
        const end=limb(true,delta);
        const offset=wrist(end,delta)-(end.angle-180);
        for (const k of Object.keys(delta)) {
          const w=k==='curl'||k==='grip' ? right : mix;
          delta[k]=from[k]*(1-w)+delta[k]*w;
        }
        if (from.reach>.02 && mix<1) {
          // 沿弧线移动前臂，再换算回屈肘角和横向转角。保留腕与前臂的相对方向。
          const begin=limb(true,from);
          const finish=lifting ? follow(begin.angle,end.angle,1) : end.angle;
          const angle=begin.angle+(finish-begin.angle)*mix;
          const turn=Math.abs(finish-begin.angle);
          const span=(begin.span*(1-mix)+end.span*mix)*(1-.39*between(turn,45,169)*Math.sin(Math.PI*mix));
          const flex=Math.acos(Math.min(1,Math.max(-1,span*Math.cos(angle*RAD)/FOREARM)));
          delta.bend=flex/RAD-11;
          delta.yaw=Math.asin(Math.max(-1,Math.min(1,span*Math.sin(angle*RAD)/Math.max(.01,FOREARM*Math.sin(flex)))))/RAD-63;
          const startOffset=wrist(begin,from)-(begin.angle-180);
          const j=limb(true,delta);
          const goal=follow(startOffset,offset,mix)+(j.angle-180);
          delta.wrist=0;
          const actual=wrist(j,delta);
          delta.wrist=follow(actual,goal,1)-actual;
        }
      }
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
    const from=actor.cue && now-actor.last<220 ? motion(actor,now) : null;
    actor.cue = { kind, side, start: now, from };
    actor.next=now+7200+Math.random()*2200;
    wake();
  }

  function idle(actor,now) {
    if (actor.cue || now<actor.next) return;
    const order=['catch','step','wind','step','hello','pet','wind','catch','step','peace'];
    const index=actor.idleIndex++;
    const kind=order[index%order.length];
    const side=index%3===1?1:-1;
    actor.cue={kind,side,start:now};
    actor.next=now+8100+Math.random()*3500;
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
    // 首次弱网打开时，等手势到齐后再开始需要举手的新动作，避免半途变换手型。
    if (!actor.handsReady && !p.reach) {
      const hands=actor.rabbit.hands;
      actor.handsReady=!!(hands?.complete && hands.naturalWidth);
    }
    if (!actor.handsReady && p.reach) {
      p.reach=p.bend=p.yaw=p.elbowX=p.elbowY=p.wave=p.wrist=p.spark=0;
    }
    paint(actor.ctx, actor.rabbit, actor.suit, actor.item.id, p, actor.targets);
    const shadow = 1 - Math.round(Math.abs(p.shift)*.3)/100;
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

  // 手势图晚到时，衣橱和站姿仍可先显示。两处人物共享同一份原画。
  function loadPortrait(img) {
    if (img.complete && img.naturalWidth) return Promise.resolve(buildRabbit(img));
    return new Promise((resolve,reject)=>{
      const ready=()=>{
        img.removeEventListener('load',ready);
        img.removeEventListener('error',ready);
        if (img.naturalWidth) resolve(img);
        else reject(new Error('立绘未能加载'));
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
    actor.ready=false;
    const ticket=actor.ticket={start:performance.now()};
    try {
      // 合并同一帧的多次试穿。较早的异步任务不能覆盖最后一次选择。
      await Promise.resolve();
      if (ticket!==actor.ticket) return;
      const img=actor.root.querySelector('img');
      base ||= loadPortrait(img).catch(err=>{base=null;throw err;});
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
