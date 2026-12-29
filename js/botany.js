/* 小兔花园 · 十二个月的纸上植物
   花冠与枝叶都有自己的轮廓。公园、月花瓶和月份小图章共用一份原稿。 */
const rabbitFlowers = (() => {
  'use strict';

  const names=['雪花莲','粉山茶','樱花','郁金香','铃兰','绣球花','向日葵','小雏菊','金桂','波斯菊','棉花','冬青果'];
  const paper=['d5e5ed','fae0e3','ffe0de','ffe2c9','dbead8','dae1ff','ffe6ad','f5ecc8','ffdfb1','ffd8cf','ecddcf','f3d9dc'];
  const colors={
    pearl:  '748d9a b8c9db e4edf8 fffff7',
    frost:  '6c998d 9ecbbd dff1e7 fffef6',
    blush:  'bd6c76 e695a6 ffb9c2 fff4e8',
    shell:  'c78586 f2acaa ffd0cc fff8ec',
    peony:  'aa5165 db577d f68fa1 ffdec5',
    sakura: 'c37985 f897ab ffbac8 fff2f2',
    lilac:  '776297 967aca c8a4ea f3e1ff',
    lilypad:'437f73 63a487 9bd2ad d4efbb',
    fern:   '537354 7fa062 bad580 e3eca5',
    green:  '36655a 39846b 74bd90 cce9a3',
    spruce: '34565e 377c76 71ae9a c1dfb9',
    azure:  '647da7 699ad6 98c9fb e4f5ff',
    corn:   '675a94 827dc2 b1b4f2 eaddff',
    gold:   'bc7037 e89e32 ffd050 fff39b',
    peach:  'b66749 ef885e ffac7e ffe2ad',
    honey:  'ab6434 ed9133 ffbc38 ffee7f',
    ruby:   '9e3848 cd3348 f56465 ffd995',
    mocha:  '754745 995749 d18257 ffde89',
    cloud:  'ab8274 dabfa9 fcead4 fffefb'
  };
  for (const type of Object.keys(colors)) colors[type]=colors[type].split(' ').map(s=>'#'+s);
  const tau=2*Math.PI;
  const rad=angle=>angle*Math.PI/180;
  function rng(seed) {
    let n=((seed||1)*13939+1)>>>0;
    return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
  }
  function brush(g) {
    g.lineCap=g.lineJoin='round';
    function color(ramp,values) {
      values.forEach((v,i)=>ramp.addColorStop(i/(values.length-1),v));
      return ramp;
    }
    const line=(x,y,u,v,...values)=>color(g.createLinearGradient(x,y,u,v),values);
    const wash=(x,y,r,...values)=>color(g.createRadialGradient(x,y,0,x,y,r),values);
    function shape(p,fill,edge,w=1) {
      const path=typeof p==='string'?new Path2D(p):p;
      if (fill) { g.fillStyle=fill;g.fill(path); }
      if (edge && w>0) { g.strokeStyle=edge;g.lineWidth=w;g.stroke(path); }
    }
    const pen=(p,color,w)=>shape(p,null,color,w);
    function oval(x,y,a,b,fill,edge,w=1,turn=0) {
      const p=new Path2D();
      p.ellipse(x,y,Math.abs(a),Math.abs(b),rad(turn),0,tau);
      shape(p,fill,edge,w);
    }
    const disk=(x,y,r,fill,edge,w)=>oval(x,y,r,r,fill,edge,w);
    function place(x,y,angle,sx,sy,draw) {
      g.save();
      g.translate(x,y);
      if (angle) g.rotate(rad(angle));
      g.scale(sx,sy);
      draw();
      g.restore();
    }
    function leaf(x,y,angle,length,span,mix='lilypad',curl=1) {
      const [rim,deep,mid,high]=colors[mix];
      place(x,y,angle,span/50*curl,length/100,()=>{
        shape('M0 0Q-47 -34 -4 -81Q5 -92 6 -101C46 -60 30 -19 0 0Z',
          line(-23,-45,26,-39,high,mid,deep),rim+'b0',2.6);
        shape('M0 -1Q-6 -43 5 -96Q46 -50 0 -1Z',deep+'80');
        pen('M0 -2Q-7 -48 5 -90M-2 -39Q-12 -44 -16 -58M-2 -33Q8 -42 13 -50',high+'cf',2.6);
        pen('M-18 -56Q-16 -67 -4 -80','#ffffefb0',3.1);
      });
    }
    function twinkle(x,y,r,tint='#fff8bd') {
      place(x,y,11,r/10,r/10,()=>{
        shape('M0 -14Q2 -2 10 0Q2 1 0 14Q-2 2 -10 0Q-2 -1 0 -14Z',tint,'#fff9f9',1.6);
      });
    }
    return {line,wash,shape,pen,oval,disk,place,leaf,twinkle};
  }

  // 花冠在 240×240 的画室里完成，花心为原点，半径约 100。
  function paintHead(g,month,variation) {
    const {line,wash,shape,pen,oval,disk,place,leaf}=brush(g);
    const rand=rng(97*month+variation*23);
    const pick=(...xs)=>xs[variation%xs.length];
    const petalForms={
      heart:'M0 3C-18 -5 -47 -43 -42 -72Q-38 -104 -12 -98L0 -87Q15 -109 34 -93C53 -75 35 -23 0 3Z',
      round:'M0 0C-27 -17 -53 -63 -36 -90C-18 -109 24 -101 35 -89C52 -61 33 -18 0 0Z',
      long:'M0 0Q-23 -51 -15 -83C-6 -114 17 -97 17 -74Q14 -19 0 0Z',
      sun:'M0 -11C-21 -42 -21 -71 4 -102Q5 -92 15 -78Q25 -61 0 -11Z',
      scallop:'M0 -2Q-36 -31 -35 -93Q-21 -99 -15 -94Q-4 -104 4 -98Q16 -105 24 -95L34 -91Q39 -34 0 -2Z'
    };
    function petals(count,start,type,tint,base=0,size=1,width=1) {
      const [edge,shade,mid,glow]=colors[tint];
      for (let j=0;j<count;j++) {
        const a=start+360*(j+rand()*.05)/count;
        place(0,0,a,1,1,()=>place(0,-base,0,size*width,size*(.953+.066*rand()),()=>{
          shape(petalForms[type],line(0,-102,12,-8,glow,mid,mid,shade),edge+'ce',type==='long'?2:2.2);
          pen(type==='long'||type==='sun'?'M1 -22Q-2 -47 0 -73':'M1 -9Q-6 -31 -2 -60M-2 -28Q-15 -47 -21 -62',shade+'9f',1.6);
          if(type==='round'||type==='heart'||type==='scallop'){
            pen(type==='scallop'?'M-23 -83Q-12 -91 -6 -86':'M-32 -77Q-28 -91 -18 -90','#ffffffdf',4);
            pen('M8 -29Q20 -50 19 -65',glow+'d8',2.6);
          }
        }));
      }
    }
    function pollen(radius,n=12,tint='gold') {
      const [edge,shade,mid,glow]=colors[tint];
      disk(0,0,radius,wash(-radius*.24,-radius*.4,radius*1.4,glow,mid,shade),edge,1.8);
      for(let i=0;i<n;i++){
        const a=i*2.4, r=radius*Math.sqrt((i+.5)/n)*.91;
        disk(Math.cos(a)*r,Math.sin(a)*r,Math.max(1.8,radius/7),i%3===0?glow:edge+'bd');
      }
    }
    function blossom(n,type,tint,angle=0) {
      petals(n,angle,type,tint);
      disk(0,0,58,wash(0,0,58,'#c0535c98','#ffd4a300'));
      for(let i=0;i<11;i++)place(0,0,i*360/11,1,1,()=>{
        const h=-(28+rand()*14);
        pen('M0 0Q4 -17 0 '+h,'#fff5df',2.5);
        disk(0,h,4.7,'#ffe590','#bf674b',1.7);
      });
      pollen(13,6);
    }
    function ball(x,y,r,type) {
      const [edge,deep,mid,light]=colors[type];
      disk(x,y,r,wash(x-r*.43,y-r*.52,r*1.52,light,mid,mid,deep),edge,2.9);
      oval(x-r*.39,y-r*.52,r*.22,r*.12,'#fff',null,0,-28);
      disk(x+r*.09,y-r*.58,r*.071,'#fff');
    }

    function bell(x,y,a,k,tint,short) {
      place(x,y,a,k,k,()=>{
        const [rim,shadow,mid,high]=colors[tint];
        shape('M-25 -32L0 -49L27 -32L0 -5Z',
          line(-26,0,25,4,'#4f8064','#a1c272','#769864'),'#547653',3.7);
        if (short) {
          shape('M-6 -31C-57 -26 -43 15 -57 30Q-39 48 -24 32Q-3 55 17 33Q32 43 50 32C33 11 49 -23 7 -31Z',
            line(-44,-11,38,20,mid,high,high,shadow),rim,3.8);
          pen('M-38 2Q-33 -14 -15 -19','#fff',5);
          pen('M-21 13L-24 32M16 10L17 33',shadow+'ee',3);
          disk(-7,45,6,'#e6a54f');
        } else {
          for (const i of [-1,1]) {
            place(0,-22,-i*17,i*.89,1.13,()=>{
              shape('M0 0Q-37 28 -28 95C19 86 29 26 4 0Z',line(-25,0,25,20,mid,high,shadow),rim,3);
              pen('M-3 20Q-13 52 -15 76',shadow,2.8);
            });
          }
          shape('M0 -24Q-32 11 -25 56Q-12 92 0 76Q24 88 29 47Q15 -15 0 -24Z',
            line(-28,-5,17,42,mid,high,mid),rim,2.5);
          pen('M-16 57Q3 32 17 56','#96b872',7);
        }
      });
    }
    switch(month) {
      case 1: // 纤细弯垂的雪花莲
        leaf(-7,90,-28,152,30,'lilypad');
        pen('M-7 91C-63 -99 13 -123 30 -47','#699361',6.5);
        pen('M-15 -75Q19 -91 26 -52','#cfdf98',3);
        bell(23,-21,9,1.05,pick('pearl','frost','pearl'),false);
        break;
      case 2: // 重瓣山茶
        petals(7,30,'round',pick('blush','peony','shell'),0,1,.94);
        petals(6,-3,'round',pick('peony','peony','blush'),0,.78,1.06);
        petals(5,26,'round',pick('blush','blush','shell'),0,.52,1.26);
        pollen(24,17);
        break;
      case 3: blossom(5,'heart',pick('sakura','shell','blush'),-5);break;
      case 4: {
        const [edge,dark,mid,high]=colors[pick('peony','peach','blush')];
        shape('M-32 -53Q13 -111 67 -76L37 53H-31Z',line(0,-79,-10,39,high,mid,dark),edge,2.7);
        shape('M1 72Q-58 25 -53 -60L-3 -95Q62 -65 55 27Q44 71 1 72Z',
          line(-55,-43,47,12,dark,mid,dark),edge,2.7);
        shape('M0 84Q-99 36 -73 -82Q-17 -62 20 16L42 47Q24 83 0 84Z',
          line(-75,6,12,-10,mid,high,mid,dark),edge,2.9);
        shape('M-21 78C-40 5 38 -57 78 -85Q109 73 1 85Z',
          line(-26,3,78,39,high,mid,dark),edge,3.2);
        pen('M-59 -51Q-68 -15 -34 35M59 -54Q12 -1 12 45',high+'c0',5);
        pen('M-8 62Q-3 24 29 -17',high,3.6);
        break;
      }
      case 5:
        leaf(-26,89,-29,177,57,'green');
        pen('M-32 92C-66 -83 -11 -108 39 -74M-33 -18L23 -42M-34 23L11 20','#638d64',6.5);
        bell(37,-50,21,.67,'frost',true);
        bell(30,-4,11,.82,'pearl',true);
        bell(9,59,10,1,'frost',true);
        break;
      case 6: // 一簇小绣球
      case 9: {
        const blue=month===6;
        const family=blue ? ['corn','azure','lilac'] : ['gold','peach','honey'];
        disk(0,0,78,colors[family[variation%3]][1]);
        for(let i=0;i<11;i++){
          const distance=i<7?65:i<10?33:0;
          place(Math.cos(i*2.69)*distance,Math.sin(i*2.69)*distance,i*27,.46,.45,()=>{
            petals(4,29,'round',family[(i+variation)%3],0,.95,1.38);
            pollen(16,5,blue?'pearl':'mocha');
          });
        }
        break;
      }
      case 7:
        petals(14,-6,'sun','honey',0,.99,.85);
        petals(13,12,'sun',pick('gold','honey','gold'),0,.91,1.05);
        pollen(42,39,'mocha');
        break;
      case 8:
        petals(14,0,'long',pick('pearl','frost','pearl'));
        petals(13,13,'long',pick('pearl','pearl','shell'),0,.83);
        pollen(33,20);
        break;
      case 10:
        petals(8,9,'scallop',pick('peony','peach','blush'));
        pollen(23,15);
        break;
      case 11:
        for(const side of [-1,1])place(0,46,side*37,side,1,()=>{
          shape('M0 41Q-4 19 -12 14Q-49 -5 -54 -93Q-2 -57 0 41Z',line(-34,0,2,-27,'#c58c6d','#855046'),'#794a41',4);
        });
        for (const [x,y,r] of [[-31,-19,49],[32,-42,45],[56,4,48],[-43,25,48],[7,37,55]]){
          const [edge,deep,mid,glow]=colors[pick('cloud','pearl','cloud')];
          disk(x,y,r,wash(x-r*.19,y-r*.4,r*1.44,glow,glow,mid,deep),edge+'bd',2.4);
          oval(x-r*.24,y-r*.37,r*.35,r*.19,'#ffffffcb',null,0,-35);
        }
        pen('M-35 76Q4 99 52 72','#ac795c',6);
        break;
      case 12:
        leaf(0,36,-48,132,65,'spruce');
        leaf(-6,37,28,144,62,'green',-1);
        leaf(0,40,75,93,38,'spruce',-1);
        ball(1,-26,38,'ruby');
        ball(36,30,42,variation===2?'peony':'ruby');
        ball(-34,29,46,'ruby');
        pen('M-65 -61Q-53 -80 -14 -61M9 -87Q31 -105 65 -76','#fffdfa',8);
        break;
    }
  }

  // 同一季的场景与相册共享少量透明花冠，不常驻全年大图。
  const heads=new Map();
  function drawHead(g,month,i,x,y,r,angle=0,lean=1) {
    const tone=i%3, key=month*3+tone;
    let c=heads.get(key);
    if (!c) {
      if(typeof document==='undefined')c=new OffscreenCanvas(288,288);
      else {c=document.createElement('canvas');c.width=c.height=288;}
      const pen=c.getContext('2d');
      if (!pen) return;
      pen.setTransform(1.2,0,0,1.2,144,144);
      paintHead(pen,month,tone);
    }
    heads.delete(key);
    heads.set(key,c);
    if(heads.size>9){
      const k=heads.keys().next().value;
      const old=heads.get(k);
      heads.delete(k);
      old.width=old.height=0;
    }
    g.save();
    g.translate(x,y);
    g.rotate(rad(angle));
    g.scale(1,lean);
    g.drawImage(c,-r*1.2,-r*1.2,r*2.4,r*2.4);
    g.restore();
  }

  // 首页的小花只占两边草地，按两侧错落排开，离脚尖和工具留有余量。
  // 左右交替长，出现 31 枝时仍不互相盖住花心。
  const beds=[
    [49,24,10],[76,28,9.3],[23,24,8.9],[62,16,8.8],
    [36,32,8.6],[89,21,8],[12,31,7.1],[58,34,8.2],
    [36,14,7.8],[100,32,6.5],[21,13,6.8],[73,38,7.1],
    [47,38,6.8],[78,13,6.6],[10,15,6.3],[94,11,6.2]
  ];
  function meadow(canvas,month,n,side,expand=1) {
    const g=canvas.getContext('2d');
    if (!g) return;
    g.setTransform(1,0,0,1,0,0);
    g.clearRect(0,0,canvas.width,canvas.height);
    const left=side===0;
    g.setTransform(canvas.width/114*(left?1:-1),0,0,canvas.height/52,left?0:canvas.width,0);
    const {oval,pen,leaf,line}=brush(g);
    const green=month===12||month<3?'spruce':month>=9?'fern':'green';
    const list=[];
    const many=left?Math.ceil(n/2):Math.floor(n/2);
    const size=many<=3?1.21:many<=6?1.09:1;
    const rand=rng(month*31+side*13);
    const bg=month===12||month<3?'#938286':'#7c674d';
    oval(53,43,many?49:28,5,line(0,0,106,0,bg+'00',bg+'49',bg+'00'));
    for(let i=0;i<Math.max(1,many);i++){
      const [x,y,r]=beds[i];
      const adjust=(x-52)*.07;
      const fx=x+(rand()-.5)*3;
      const fy=y+(rand()-.5)*2.2;
      const turn=(rand()-.5)*37;
      const sx=x-adjust+2*(rand()-.5), sy=41+(fx+27)%5;
      const last=i===many-1;
      const scale=last?expand:1;
      const dy=fy+(sy-fy)*.77*(1-scale);
      const h=sy-dy;
      list.push({i,x:fx,y:dy,r:r*scale*size,a:turn*(1.7-.7*scale),lean:.94+rand()*.09});
      oval(sx,sy,11,2.5,bg+'30');
      const controls='M'+sx+' '+sy+'Q'+(sx+turn*.18)+' '+(sy-h*.55)+' '+fx+' '+dy;
      pen(controls,colors[green][0]+'dc',1.55);
      pen(controls,colors[green][2],.86);
      const angle=i%2?-53:54;
      leaf(sx,sy,angle,Math.min(15,h+4),6.8,green,1);
      leaf(sx,sy-1,-angle*.72,Math.min(16,h+3),7.4,green,-1);
    }
    const xs=many>=5 ? [18,35,57,84,96] : many>1 ? [38,56,81] : [46,58];
    for(const x of xs){
      const s=x<50?-1:1;
      leaf(x,44,(42+rand()*28)*s,9+rand()*9,6,'lilypad',-s);
      leaf(x,45,(6+rand()*45)*s,10+rand()*5,4.8,'fern',s);
    }
    list.sort((a,b)=>a.y-b.y);
    for (const v of list) {
      if (!many) {
        leaf(v.x,v.y+5,52,13,8,'lilypad');
        leaf(v.x,v.y+6,-45,14,9,'fern',-1);
      } else if (v.r>.03) {
        drawHead(g,month,v.i+side,v.x,v.y,v.r,v.a,v.lean);
      }
    }
    if(month===12||month<=2) {
      const snow=line(0,41,0,48,'#fffffc','#ece8f4','#ccc4d600');
      for(const f of list){
        const a=2.7+rand()*3;
        oval(f.x,44,a*1.35,a*.58,snow);
      }
      for(const x of xs) oval(x+7,44,5,1.55,snow);
    }
    canvas.dataset.count=String(many);
  }

  function stamp(canvas,month) {
    const g=canvas.getContext('2d');
    if (!g) return;
    g.setTransform(canvas.width/100,0,0,canvas.height/100,0,0);
    const {leaf}=brush(g);
    leaf(46,82,-59,35,23,'lilypad',-1);
    leaf(53,85,47,40,19,'fern');
    drawHead(g,month,0,50,44,39,month===1?3:-7);
  }

  // 珍珠釉小兔花器。先画内沿，插入枝叶，再画兔耳与正面的釉色。
  function pot(g,back,month,id='bunny') {
    if(id!=='bunny'&&rabbitPots.find(id)){rabbitPots.atelier(g,back,id,month);return;}
    const {shape,pen,oval,line,wash,disk,place}=brush(g);
    const glaze='#996356';
    const gold=line(-120,0,120,15,'#aa6551','#ffd889','#ffedb9','#eaa368','#c0664c');
    if (back) {
      oval(6,493,200,18,line(-183,0,194,0,'#af706100','#ad695137','#84493866','#b77a6130','#aa695400'));
      oval(0,493,121,12,'#8f4a3928');
      oval(0,478,83,19,'#c78366',glaze,2.6);
      oval(0,475,81,17,'#ffe3cd','#db9769',3);
      oval(0,325,100,25,'#fff2e2',glaze,3.5);
      oval(0,326,87,17,line(0,309,0,343,'#76423a','#b97b63','#f6bcab'),'#b57255',2.8);
      return;
    }
    const shade=wash(-47,369,185,'#fffefd','#fffaf4','#fff6ec','#f5cac0','#bc796b');
    const cheek=wash(0,0,27,'#ff9f9fde','#ffa8a679','#ffe1cd00');
    for(const side of [-1,1])place(side*79,351,side*17,side,1,()=>{
      shape('M-20 5C-27 -55 -11 -118 14 -108C34 -103 31 -42 17 6Z',
        line(-23,-60,27,-61,'#e7a9a2','#fffefb','#fffdf6','#f4c2ad'),glaze,3.4);
      shape('M-7 -18C-6 -58 2 -99 14 -92Q26 -83 12 -17Z',
        line(-6,-65,22,-60,'#c97076','#ffadaf','#ffe0d2'),'#d3837b',2.2);
      pen('M9 -74Q3 -59 3 -40','#fff7e9aa',5);
    });
    shape('M-101 323Q-94 344 0 345Q95 344 101 323C94 352 130 369 123 417C121 467 62 488 0 488C-67 488 -124 468 -125 417C-129 376 -99 351 -101 323Z',shade,glaze,3.8);
    pen('M-99 329Q-88 349 -2 350Q83 351 99 329',gold,5.8);
    pen('M-96 341Q-65 358 -5 358Q66 359 96 341','#fff9e5',3);
    pen('M-98 379Q-119 415 -100 435','#ffffffcc',9);
    pen('M-101 368Q-92 356 -78 353','#ffffffec',4);
    for (const side of [-1,1])place(side*48,408,side*5,side,1,()=>{
      oval(2,0,10,12.5,line(0,-11,0,10,'#442a31','#76483a'),'#673532',1.6);
      disk(-.7,-4,3.7,'#ffffff');
      disk(6,4,2,'#ffdbad');
      pen('M10 -5L14 -8','#663832',2.6);
      place(23,17,2,1,.73,()=>disk(0,0,29,cheek));
      pen('M13 18L16 12M24 18L26 13M32 18L34 14','#ef827b',2.6);
      oval(22,10,4,2,'#fff7edcf');
    });
    pen('M0 416Q-3 428 -14 421M0 416Q5 427 14 421','#924d47',3.5);
    shape('M0 409C-7 404 -14 410 0 418C13 410 7 404 0 409Z','#e97d79','#a75753',1.6);
    oval(-2,410,2.6,1.2,'#fff1dd');
    // 小蝴蝶结与金色铃铛。
    const red=month===6||month===1?'#759abd':month===12?'#c64154':'#e4657a';
    place(91,338,23,.9,.9,()=>{
      for(const side of [-1,1])place(0,0,0,side,1,()=>{
        shape('M0 5Q12 19 9 46L22 37L32 39Q30 16 8 -1Z',
          line(8,6,19,37,red,'#ffab93',red),'#a0494f',2.7);
        shape('M4 -6Q39 -42 43 -19Q53 7 41 16Q33 23 4 8Z',
          line(11,-15,33,17,red,'#ffb6aa',red),'#a0494f',3);
        pen('M6 -1Q17 -10 29 -12M10 5L24 9','#91454d',2.4);
        pen('M27 -19L34 -20','#ffefd1',3.5);
      });
      disk(0,0,11,wash(-4,-4,18,'#fffadb','#ffd277','#c97539'),'#a35545',2.7);
      disk(-2,-3,3,'white');
    });
  }

  function windowLight(g,month,rand=rng(712+month)){
    const {line,wash,shape,pen,disk}=brush(g);
    const tint='#'+paper[month-1];
    // 若隐若现的窗格、微尘和桌面划痕。
    g.fillStyle=line(0,0,0,520,tint,'#fff8e8','#fff6ef');
    g.fillRect(-320,0,640,520);
    g.fillStyle=wash(-174,126,315,'#fffef5cf','#fffaf20a');
    g.fillRect(-320,0,640,460);
    pen('M-245 0V415M260 0V411M-320 155H320','#ffffff91',12);
    for(let i=0;i<36;i++){
      const x=rand()*640-320, y=rand()*424;
      disk(x,y,3+rand()*10,i%3?'#fffef37a':tint+'69');
    }
    shape('M-320 418Q0 402 320 418L320 520H-320Z',
      line(0,418,0,520,'#fff7ec','#ffe9d4','#f9d8c5'));
    pen('M-320 418Q0 402 320 418','#fffcfa',7);
    for(let i=0;i<9;i++){
      const y=425+10*i;
      pen('M-320 '+y+'Q0 '+(y-6)+' 320 '+y,i%2?'#fffcef65':'#bd846812',2);
    }
  }
  function postcard(canvas,month,n,cutout=false,potId='bunny') {
    const g=canvas.getContext('2d');
    if(!g) return;
    const scale=canvas.width/640;
    g.setTransform(scale,0,0,scale,320*scale,0);
    const {line,wash,shape,pen,oval,disk,place,leaf,twinkle}=brush(g);
    const rand=rng(712+month);
    const stem=month===12||month===1?'spruce':month>8?'fern':month<6?'lilypad':'green';
    const tones=colors[stem];
    if (cutout) {
      for(let i=0;i<108;i++) rand();
    } else {
      windowLight(g,month,rand);
    }
    pot(g,true,month,potId);
    const cluster=[];
    const spread=122+Math.min(n,20)*4.1;
    const height=66+Math.min(n,21)*1.64;
    const size=Math.min(76,136/Math.sqrt(n||1)+9);
    const upright=[1,4,5,12].includes(month);
    for (let i=0;i<n;i++) {
      const angle=(i-1)*2.4+3.26;
      const r=Math.sqrt(i/Math.max(1,n-1));
      const x=n===2?(i?60:-60):Math.cos(angle)*r*spread;
      const y=n===2?(i?164:131):163+Math.sin(angle)*r*height-(i?0:6);
      const radius=size*(.95+rand()*.14)*(1-.08*r);
      const tilt=Math.atan2(x,313-y)*57*(upright ? .45 : .61)+(rand()-.5)*(upright?12:44);
      cluster.push({x,y,i,radius,tilt});
    }
    if(!n) {
      pen('M0 334Q15 213 -21 161',tones[0],8);
      pen('M0 334Q15 213 -21 161',tones[2],5);
      leaf(-12,195,-54,112,56,'lilypad',-1);
      leaf(-4,213,39,144,62,stem,1);
      leaf(1,280,-18,100,44,'green');
      place(-6,143,8,1,1,()=>{
        shape('M0 18C-42 -4 -11 -27 0 -9C16 -31 39 2 0 18Z','#ff9aae','#bf686e',2);
      });
    }
    const foliage=n?Math.min(n+4,16):0;
    for(let i=0;i<foliage;i++){
      const a=77*(i*2/(foliage-1)-1);
      const len=129+rand()*59+(n>3?45:0);
      const x=a*.34,y=315+rand()*20;
      place(x,y,a,1,1,()=>{
        pen('M0 0Q-10 '+(-len*.6)+' 0 '+(-len),tones[1]+'ce',3.2);
        leaf(0,-len+35,-6,58+rand()*21,22+rand()*19,i%3?stem:'fern',i%2?1:-1);
        leaf(-4,-len+72,38,50,30,stem,-1);
        leaf(-4,-len+91,-34,63,27,'lilypad');
      });
    }
    for (const {x,y,i} of cluster) {
      const side=x>=0?1:-1;
      const sx=x*.174,sy=327;
      const qx=x*.39+(rand()-.5)*30, qy=296-(325-y)*.36;
      const path='M'+sx+' '+sy+' Q'+qx+' '+qy+' '+x+' '+y;
      pen(path,tones[0]+'ba',6);
      pen(path,tones[2],3.7);
      const lx=(sx+2*qx+x)*.25,ly=(sy+2*qy+y)*.25;
      leaf(lx,ly,side*(31+rand()*58),63+rand()*40,22+rand()*23,i%2?stem:'lilypad',side);
      if(n<=4)leaf(lx,ly+24,side*(-51+rand()*10),76,38,'green',-side);
    }
    const fabric=month===12||month===6||month===9;
    cluster.sort((a,b)=>a.y-b.y);
    for(const {x,y,i,radius,tilt} of cluster){
      const h=radius;
      oval(x+4,y+6,h*1.12,h,wash(x+4,y+7,h*1.12,'#7748394d','#75423920','#863c3100'));
      drawHead(g,month,i,x,y,h,tilt,fabric?1:.96+rand()*.04);
    }
    pot(g,false,month,potId);
    if(n>0) {
      // 桌面只散落两片小叶，花瓶里的枝数才代表实际打卡天数。
      leaf(-183,472,-119,55,22,stem);
      leaf(-182,471,70,48,23,'lilypad');
      oval(-175,477,16,5,'#be77681d');
      oval(-165,471,12,5,'#fff3c8','#d59765',1.8,-24);
    }
    for(const [x,y,r] of [[-264,193,10],[-183,55,7],[208,292,10],[252,114,9],[-186,346,5]]) twinkle(x,y,r);
  }

  // 花瓶旁的长尾小团雀。两次轻跳之间歪头，眼皮、脚趾、羽翼与尾羽跟着重心走。
  function visitor(canvas,month,t=0) {
    const g=canvas.getContext('2d');
    if (!g) return;
    const scale=canvas.width/320;
    g.setTransform(scale,0,0,scale,0,0);
    g.clearRect(0,0,320,260);
    birdAt(g,month,t);
  }
  function birdAt(g,month,t=0,shadow=true) {
    const {shape,pen,oval,line,wash,disk,place}=brush(g);
    const ease=(a,b)=>{
      const u=Math.min(1,Math.max(0,(t-a)/(b-a)));
      return u*u*(3-2*u);
    };
    const curve=(a,b)=>1-Math.abs(1-2*ease(a,b));
    const pulse=(a,b,c)=>ease(a,b)-ease(b,c);
    const getClose=ease(.31,.69)-ease(1.98,2.4);
    const jump=(a,b)=>{
      const progress=Math.min(1,Math.max(0,(t-a)/(b-a)));
      const u=.68*progress+.32*ease(a,b);
      return 4*u*(1-u);
    };
    const up=jump(.31,.69)+jump(1.98,2.4);
    const crouch=pulse(.03,.24,.35)+.65*pulse(.63,.76,.98)+pulse(1.67,1.94,2.02)+.64*pulse(2.37,2.47,2.7);
    const turn=ease(.8,1.07)-ease(1.44,1.8);
    const eyes=curve(.08,.32)+curve(1.39,1.53)+curve(2.34,2.52);
    const wag=pulse(.4,.75,1.01)+pulse(1.26,1.45,1.74)+pulse(2.12,2.43,2.7);
    const x=202-getClose*14, y=164-up*14+crouch*5;
    const edge='#64464a',accent=['#7184a1','#ad7379','#9e7562','#947161'][Math.floor(month%12/3)];
    if(shadow)oval(x+5,217,52-up*7,7,line(x-42,0,x+64,0,'#a6635400','#8d47444f','#a8614700'));
    place(x,y,-up*4+turn*4,1,1,()=>{
      place(26,6,3-5*up+wag*11,1,1,()=>{
        shape('M0 -1Q31 2 75 -28Q73 -13 58 -4Q78 -10 78 -8Q61 14 12 18Z',
          line(32,-21,39,21,accent,'#5c4855','#977478'),edge,2.7);
        pen('M51 -10L64 -17M53 3L64 0','#f9eece',4.2);
      });
      for (const i of [-1,1])place(13*i-3,36,i*up*12,1,1-.34*up-.33*crouch,()=>{
        pen('M0 0L-2 15L-13 18M-2 15L3 19',edge,3.9);
      });
      shape('M-39 9Q-34 -34 4 -27Q38 -29 47 4Q58 43 4 43Q-34 42 -39 9Z',
        wash(-8,1,59,'#fffefa','#fffbef','#ffceae','#c68168'),edge,3);
      place(23,-5,5-wag*7,1,1,()=>{
        shape('M-9 -4Q24 -17 33 17Q26 30 7 27Q-18 21 -9 -4Z',
          line(6,-12,20,32,accent,'#564556','#91676a'),edge,2.7);
        pen('M-4 12Q4 21 11 19M5 6Q10 13 17 14','#ffe4cb',3.4);
      });
      place(-6,-12,-8*turn+4*crouch,1,1,()=>{
        shape('M-39 -4Q-37 -42 0 -43Q45 -44 42 2C38 30 -41 39 -39 -4Z',
          wash(-7,-29,66,'#fffffc','#fffbf1','#f9dfd4','#d9a59d'),edge,2.9);
        shape('M17 -39Q47 -31 41 5Q26 1 22 -13Q19 -27 17 -39Z',accent);
        pen('M25 -30Q37 -25 37 -11','#ffdfc0',3.6);
        for(const [x,y] of [[-31,-6],[4,-6]]) {
          if(eyes<.8){
            oval(x,y,4.9,6.8*(1-eyes),'#3f2c32');
            disk(x-1,y-2.2,1.85,'white');
          } else pen('M'+(x-4)+' '+y+'q4 4 8 0',edge,2.8);
        }
        oval(13,5,8,4,'#f9aa9d');
        oval(-34,4,4,3,'#f9aa9d');
        shape('M-13 -1L-25 4Q-17 12 -10 6Z','#f09f53','#814f3f',1.8);
        disk(15,3.5,1.5,'white');
      });
    });
    if(turn>.1){
      g.save();
      g.globalAlpha=turn;
      place(x-57+turn*3,y-51-turn*7,-12,.59,.59,()=>{
        shape('M0 15C-36 -4 -13 -21 0 -9C15 -23 34 -4 0 15Z','#fb8d9c','#c86c78',3);
      });
      g.restore();
    }
  }

  return { names, meadow, stamp, postcard, windowLight, visitor, brush, drawHead, birdAt, pot };
})();
