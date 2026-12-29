/* 小兔照相馆 · 四张 1179 × 2556 壁纸、三种 4:5 卡片与方形透明贴纸。画面只接收造型、日期和姿势。 */
const rabbitPrint = (() => {
  'use strict';
  const tau=Math.PI*2;
  const flowers=rabbitFlowers;
  const paperHeight=2556/1179*1000;
  const accents=[
    ['#dde7f6','#a8c7de','#6986aa'], ['#ffe5e5','#ee9cad','#b35672'],
    ['#ffebea','#ffa8ae','#cc6779'], ['#ffeddf','#ffa174','#b55b56'],
    ['#e1f3dc','#91c6a3','#437873'], ['#ebe8ff','#a8a9ec','#7863af'],
    ['#fff0c2','#ffc05c','#bb7146'], ['#fff4d7','#dba868','#a77350'],
    ['#ffefd2','#ffbc65','#a26537'], ['#ffe7e3','#ed929f','#ad5774'],
    ['#f9e9da','#d3a68a','#a76556'], ['#fce5e4','#eb8494','#ab4959']
  ];
  const rgb=a=>'rgb('+a.join(',')+')';
  function rng(value) {
    return ()=>((value=(Math.imul(1664525,value)+1013904223)>>>0)/4294967296);
  }
  function sheet(w,h=w) {
    const canvas=document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    return canvas;
  }
  function free(canvas) { canvas.width=canvas.height=0; }
  function shadow(g,x,y,w,h,color) {
    const {place,oval,wash}=flowers.brush(g);
    place(x,y,0,1,h/w,()=>oval(0,0,w,w,wash(0,0,w,color,color.slice(0,7)+'00')));
  }
  function figure(g,photo,x,y,size,night=0) {
    shadow(g,x,y+5,size*.32,size*.045,'#6d42496f');
    shadow(g,x,y+3,size*.19,size*.022,'#6438444e');
    g.save();
    if (night>.12&&'filter' in g) g.filter='brightness('+(1-.08*night)+') saturate('+(1-.12*night)+')';
    g.drawImage(photo,x-size*.5,y-size*.916,size,size);
    g.restore();
  }
  function companion(g,friend,month,pose,x,y,size,flip=false) {
    const t=[1.16,1.48,0,1.33,.51,.21][pose%6];
    rabbitFauna.draw(g,friend,month,t,x,y,size,flip);
  }
  // 伙伴的耳尖、团雀的尾巴和长裙都留在同一画面里，分开安排左右边界。
  const layouts={
    park: {x:445,y:1660,size:883,guestX:755,guestY:1661,guestSize:146},
    cream:{x:458,y:1541,size:766,guestX:731,guestY:1541,guestSize:129},
    room: {x:665,y:1085,size:817,guestX:287,guestY:1088,guestSize:168,flip:true}
  };
  function layout(id,friend='bird',outfit,act){
    const spec={...layouts[id]};
    if(friend==='none'&&id!=='room')spec.x=500;
    // 铃兰长裙坐下后会铺开，给旁边的伙伴留一小道空隙。
    if(outfit==='lily'&&act>=17&&friend!=='none'&&(id==='park'||id==='cream'))spec.x-=14;
    if(friend!=='none'&&friend!=='bird')spec.guestSize*=1.16;
    return spec;
  }
  function together(g,photo,s,month,pose,friend,night,shift=0){
    figure(g,photo,s.x+shift,s.y,s.size,night);
    companion(g,friend,month,pose,s.guestX,s.guestY,s.guestSize,s.flip);
  }
  function sprig(g,m,x,y,s,a) {
    const {place,leaf,pen}=flowers.brush(g);
    place(x,y,a,s,s,()=>{
      pen('M0 0Q19 -69 0 -115','#629982',6);
      leaf(8,-23,-56,85,49,'lilypad',-1);
      leaf(8,-37,48,79,44,'green');
      leaf(8,-66,-29,72,37,'fern');
      flowers.drawHead(g,m,1,0,-122,57,-4,1);
    });
  }

  async function park(g,photo,date,pose,friend,scene,placement) {
    const {line,oval,shape,place,disk,twinkle,wash}=flowers.brush(g);
    const light=parkPainting.lightAt(date);
    const month=date.getMonth()+1;
    const rand=rng(150+month), sky=rgb(light.colors[0]), night=light.night, floor=rgb(light.colors[6]);
    const h=paperHeight;
    const crown=night>.65?'#262c55':light.gold>.65?'#a9a7dc':
      {spring:'#eed9ef',summer:'#9dceef',autumn:'#cddbee',winter:'#b8c9ea'}[light.season];
    g.fillStyle=line(0,0,0,h,crown,sky,sky,floor,floor);
    g.fillRect(0,0,1000,h);
    // 左右各有一层很淡的云，正上方留给锁屏时钟。
    if (night<.96) {
      g.save();
      g.globalAlpha=(1-night)*.50;
      for (const [x,y,s] of [[-34,630,1.15],[937,734,-1],[786,615,-.34],[231,707,.36]]) {
        place(x,y,-4,s,Math.abs(s),()=>{
          shape('M-86 13Q-61 -73 8 -51C28 -131 143 -127 154 -56Q208 -72 216 -33Q291 -53 306 0Q192 21 -86 13Z',
            line(0,-111,0,21,'#fffefbfa','#fff9edaf','#fff4ed00'));
        });
      }
      g.restore();
    }
    const view=sheet(1600);
    try {
      await parkPainting.picture(view,date,{field:rabbitSky.land(scene)?scene:undefined});
      const c=view.getContext('2d');
      const mask=c.createLinearGradient(0,0,0,view.height);
      for(const [p,a] of [[0,0],[.14,.88],[.20,1],[.92,1],[1,0]])mask.addColorStop(p,'rgba(0,0,0,'+a+')');
      c.globalCompositeOperation='destination-in';
      c.fillStyle=mask;
      c.fillRect(0,0,view.width,view.height);
      g.drawImage(view,-180,540,1360,1360);
    } finally { free(view); }
    if(scene!=='season'&&!rabbitSky.land(scene)){
      g.save();g.translate(0,510);g.scale(2.5,2.5);
      rabbitSky.paint(g,scene,light,false,false);g.restore();
    }
    for(let i=0;i<75;i++){
      const x=rand()*1000,y=45+rand()*885;
      const dim=y<560&&x>110&&x<890;
      disk(x,y,(rand()*.99+1.3)*(night?1:1.6),dim?'#ffffff30':night>.5?'#fffee4b0':'#fffdf785');
    }
    for(const [x,y,r] of [[125,816,9],[893,578,12],[272,743,8],[764,861,10],[928,1157,8],[60,553,6]]) {
      if(night>.4)oval(x,y,r*6,r*6,wash(x,y,r*6,'#ffeca645','#fffbdb00'));
      twinkle(x,y,r,night>.5?'#fff5c6':'#fff7cb');
    }
    // 足下和近处的花沿用手帐当月品种，朵数固定，不映射打卡信息。
    g.save();
    g.globalAlpha=1-night*.56;
    for (let i=0;i<2;i++) {
      const bed=sheet(912,416);
      flowers.meadow(bed,month,10,i);
      if(friend==='none')g.drawImage(bed,i?767:-107,i?1512:1495,335,153);
      else g.drawImage(bed,i?870:-133,i?1525:1509,312,143);
      free(bed);
    }
    g.restore();
    if(night>.14) {
      g.fillStyle=wash(480,1380,506,'#ffd9bd40','#ffe3ae17','#fce4c400');
      g.fillRect(0,815,1000,1090);
    }
    together(g,photo,placement,month,pose,friend,night);
    g.save();
    g.globalAlpha=1-night*.46;
    for (const [x,y,s,a] of [[44,1807,1.0,16],[187,1837,.6,-9],[907,1769,.65,-18],[976,1812,1.2,-3],[864,1831,.61,10]]) sprig(g,month,x,y,s,a);
    g.restore();
    g.fillStyle=line(0,1710,0,2048,floor.replace('rgb(','rgba(').replace(')',',0)'),floor);
    g.fillRect(0,1710,1000,460);
    // 长壁纸的草地低于正方形公园。将涟漪移到脚下的小路。
    if(scene==='rain'){
      for(const [x,y,r] of [[301,1723,18],[561,1759,14],[688,1716,24],[407,1864,13],[118,1701,10]]){
        oval(x,y,r,r*.19,null,'#fffaf6be',1.6);
        oval(x+2,y-r*.42,r*.073,r*.12,'#fffdf5dd');
      }
    }
    const tone=night>.6?'#fff1b38c':'#fffff7ae';
    for(let i=0;i<28;i++){
      const x=rand()*1000, y=1620+rand()*420;
      if(y<1690 && x>239&&x<921) continue;
      oval(x,y,rand()*9+2,2.2,tone,null,0,-18+rand()*32);
    }
  }

  // 柔软的双层缎带，在转折处露出深色内衬。
  function ribbon(g,x,y,scale,angle,month) {
    const {shape,pen,place,line,oval}=flowers.brush(g);
    const [milk,pink,rim]=accents[month-1];
    place(x,y,angle,scale,scale,()=>{
      for (const side of [-1,1]) {
        place(0,0,0,side,1,()=>{
          shape('M8 0C89 25 37 105 155 118L121 139L126 168C49 156 61 73 3 30Z',
            line(39,26,104,131,rim,pink,milk,pink),rim,3);
          pen('M25 21C70 68 57 127 118 145','#fff9ebcf',4);
          shape('M5 -12C75 -57 131 -100 142 -45Q153 -6 134 36C114 71 32 30 5 18Z',
            line(43,-64,80,49,pink,milk,pink,pink),rim,4);
          shape('M23 8C68 -8 145 2 129 34C115 57 54 39 23 8Z',line(57,7,102,49,pink,rim,rim),rim,2.2);
          pen('M47 -27C96 -56 120 -73 130 -39','#fff9ec',6);
          pen('M18 -2C33 -6 43 -20 61 -17M34 7Q69 24 80 23',rim+'b0',3);
          oval(114,-12,6,9,'#fff7e5b8');
        });
      }
      shape('M-20 -16Q-10 -27 13 -21Q28 -18 23 18Q12 31 -16 24Q-31 17 -20 -16Z',
        line(-24,0,22,3,rim,pink,milk,pink),rim,3.5);
      pen('M-8 -10q3-6 15-3','#fff9eb',4);
    });
  }
  function heart(g,x,y,r,angle,color,edge) {
    const {shape,pen,place,line}=flowers.brush(g);
    place(x,y,angle,r/40,r/40,()=>{
      shape('M0 38C-71 -6 -35 -53 0 -19C34 -54 70 -7 0 38Z',
        line(-8,-24,15,41,'#fff4e7',color,color),edge,3.6);
      pen('M-26 -9Q-24 -18 -14 -17','#fff8ef',6);
    });
  }
  function lace(g,x,y,rx,ry,count,pink) {
    const {oval,disk}=flowers.brush(g);
    const path=new Path2D();
    for(let i=0;i<count;i++) {
      const a=(i/count)*tau;
      const u=x+rx*Math.cos(a),v=y+ry*Math.sin(a);
      path.moveTo(u+42,v);
      path.arc(u,v,42,0,tau);
    }
    g.save();
    g.shadowColor='#a85b6c32';g.shadowOffsetY=12;g.shadowBlur=20;
    g.fillStyle='#fffaf0';g.fill(path);
    g.restore();
    oval(x,y,rx+5,ry+5,'#fffaf0');
    for(let i=0;i<count;i++){
      const a=i*tau/count;
      disk(x+(rx+21)*Math.cos(a),y+(ry+21)*Math.sin(a),6.3,pink+'6a');
    }
  }
  function cream(g,photo,date,pose,friend,placement) {
    const h=paperHeight, month=date.getMonth()+1;
    const [milk,pink,rim]=accents[month-1], rand=rng(62+month);
    const {shape,pen,place,line,oval,disk,twinkle,wash}=flowers.brush(g);
    g.fillStyle=line(33,32,932,h,milk,'#fff4e9',milk);
    g.fillRect(0,0,1000,h);
    // 表纸上的细格、双行点线、手缝花边。
    g.fillStyle=pink+'1c';
    for(let t=-45;t<2220;t+=86) {
      g.fillRect(t,0,38,h);
      g.fillRect(0,t,1000,38);
    }
    g.fillStyle=wash(490,311,893,milk+'e0',milk+'35',milk+'00');
    g.fillRect(0,0,1000,h);
    for(const x of [0,1000]) {
      g.save();g.translate(x,0);g.scale(x?-1:1,1);
      g.fillStyle='#fff9edb5';g.fillRect(0,0,20,h);
      for(let y=0;y<h+44;y+=44)disk(20,y,14,'#fff9edb5');
      g.setLineDash([10,12]);pen('M10 0V2200',pink+'c2',3);
      g.restore();
    }
    lace(g,500,1225,391,480,46,pink);
    oval(500,1225,385,474,line(0,808,0,1690,'#fffeef',milk,'#fff6e9'),pink+'b4',4);
    g.save();g.setLineDash([10,12]);oval(500,1225,364,454,null,rim+'a1',3);g.restore();
    for (let i=0;i<41;i++) {
      const x=500+(rand()-.5)*650,y=824+rand()*687;
      if((x-500)**2/320**2+(y-1225)**2/401**2<1)disk(x,y,5+rand()*7,'#fffef49e');
    }
    for(const [x,y,r,a] of [[187,738,37,-18],[792,748,24,16],[826,908,21,16],[173,1159,22,-21],[736,1713,29,10],[319,1832,19,-20]]) {
      heart(g,x,y,r,a,pink,rim);
    }
    for(const [x,y,r] of [[112,782,18],[223,954,11],[734,1017,19],[250,1686,16],[865,1596,22],[728,1850,10],[883,711,16],[315,634,12]])twinkle(x,y,r,'#f9d075');
    // 柔软绗缝坐垫，压线只在小兔脚下露出。
    shadow(g,501,1587,316,48,rim+'59');
    oval(500,1542,299,59,line(0,1486,0,1602,'#fff5e5',milk,pink),rim,3);
    oval(500,1528,296,53,line(0,1471,0,1581,'#fff6ee',milk,pink),rim,2.5);
    g.save();g.setLineDash([9,9]);oval(500,1537,293,51,null,'#fff9e9',4);g.restore();
    ribbon(g,500,699,.82,-5,month);
    together(g,photo,placement,month,pose,friend);
    for(const side of [-1,1]) {
      place(500,1680,0,side,1,()=>{
        for(const [x,y,r,t] of [[98,38,.70,56],[198,-18,.89,59],[248,14,.77,28]])sprig(g,month,x,y,r,t);
      });
    }
    for(const [x,y,m,a] of [[205,1649,1,0],[342,1722,.87,8],[521,1750,1.12,-7],[682,1725,.8,6],[764,1630,.91,16]]) {
      flowers.drawHead(g,month,0,x,y,m*44,a);
    }
    ribbon(g,492,1734,.68,2,month);
  }

  // 温室的拱窗、木地板和花架；相片四周只保留纸边和胶带，不印日期和笔记。
  function room(g,photo,date,pose,friend,gift,pot) {
    const m=date.getMonth()+1,rand=rng(483+m);
    const [milk,pink,rim]=accents[m-1];
    const {shape,pen,place,line,wash,oval,disk,twinkle,leaf}=flowers.brush(g);
    g.fillStyle='#fffaf0';g.fillRect(0,0,1000,1250);
    g.save();
    g.beginPath();g.roundRect(39,50,922,1099,20);g.clip();
    g.fillStyle=line(0,31,810,860,milk,'#fff2da',milk);
    g.fillRect(0,0,1000,1250);
    for(let x=34;x<996;x+=67){
      g.fillStyle='#fffef657';
      g.fillRect(x,0,18,1010);
    }
    // 拱窗玻璃上映出公园的颜色。
    const arch='M104 831L104 503C104 6 896 6 896 503L896 831Z';
    shape(arch,'#fffdf4','#be856046',46);
    shape(arch,line(0,137,0,886,'#bfdbe9','#fff3da','#f5e0b9'),'#fffbef',28);
    g.save();
    g.clip(new Path2D(arch));
    oval(651,435,385,392,wash(641,396,343,'#fffff5','#fff9dc7a','#fffefa00'));
    for (let i=0;i<64;i++){
      const x=rand()*1000,y=615+rand()*279;
      const r=rand()*104+35;
      disk(x,y,r,[milk+'eb','#98b9924e','#fff9d49a','#ffecd1c3','#a1c5bca1'][i%5]);
    }
    for(let i=0;i<49;i++){
      const x=rand()*1000;
      const y=210+rand()*671;
      disk(x,y,4+rand()*22,'#fffcf480');
    }
    shape('M690 74H849L378 982H105Z','#fffef04b');
    shape('M859 74H909L448 982H395Z','#fffef064');
    const panes='M50 516H986M498 108V829M498 516L206 198M498 516L831 190M272 516V830M733 516V830';
    pen(panes,'#bc97713b',27);
    pen(panes,'#fffcef',20);
    g.restore();
    pen('M86 837H914','#b9764644',47);
    pen('M75 822H925','#fffdf4',45);
    pen('M77 828H923','#edcfac',5);
    // 两枝藤沿窗框垂下。
    for(const s of [0,1]) {
      place(s?984:42,s?117:345,s?4:-2,s?-.87:1,s?.85:1,()=>{
        pen('M-25 0Q176 -10 135 182Q123 238 160 279','#649377',6);
        for(let i=0;i<8;i++){
          const t=i/7,x=143*Math.sin(t*1.45),y=17+t*t*217;
          leaf(x,y,i%2?132:-128,109-5*i,60-4*i,i%2?'fern':'lilypad',i%2?1:-1);
        }
        flowers.drawHead(g,m,1,161,275,41,-8);
      });
    }
    g.fillStyle=line(0,907,0,1178,'#e5ba99','#ffebc9','#efbe9b');
    g.fillRect(0,905,1000,375);
    pen('M0 891H1000','#fff9e8',30);
    pen('M0 913H1000','#b774504d',6);
    for(let i=0;i<9;i++){
      const y=920+Math.pow(i,1.38)*15;
      pen('M0 '+y+'H1000','#b8795044',2);
      pen('M0 '+(y+4)+'H1000','#fff2dfae',3);
    }
    shape('M492 915H755L339 1225H28Z','#fff9d960');
    shape('M823 915H975L662 1225H412Z','#fff9ec4f');
    shadow(g,537,1085,434,77,'#ab654848');
    // 低矮花凳与花瓶。
    g.save();g.translate(19,0);
    shadow(g,237,1029,170,32,'#91443054');
    for(const i of [-1,1]){
      place(236+98*i,924,0,i,1,()=>{
        shape('M-9 0Q-16 57 1 105H26L20 11Z',line(-13,13,25,6,'#cc8365','#fff1c7','#bb7550'),'#a1614b',3);
        pen('M-1 99H22','#f4c288',5);
      });
    }
    shape('M85 901H386V927C385 953 89 955 85 929Z',line(84,910,387,916,'#b3694c','#fff3cf','#e5ae7d','#ba6c45'),'#b27358',3);
    oval(236,904,151,26,line(207,880,235,932,'#fff7e7','#f9ce92'),'#b27358',3);
    const vase=sheet(896,728);
    flowers.postcard(vase,m,[7,7,16,9,9,5,7,13,15,9,9,16][m-1],true,pot);
    g.drawImage(vase,236-249,521,498,405);
    free(vase);
    g.restore();
    for(const [x,y,r] of [[208,352,14],[171,182,9],[778,293,13],[103,697,8],[903,851,14],[438,459,8]])twinkle(x,y,r);
    // 手捧花时留出花瓶最外侧的叶尖。
    together(g,photo,layout('room',friend),m,pose,friend,0,gift?22:0);
    g.restore();
    const frame=new Path2D();
    frame.roundRect(38,49,924,1100,21);
    pen(frame,rim+'58',2);
    g.save();g.setLineDash([8,12]);pen('M80 1194H435M565 1194H920',pink,4);g.restore();
    heart(g,500,1194,30,-6,pink,rim);
    place(492,53,-4,1,1,()=>{
      g.beginPath();g.rect(-124,-32,248,64);g.clip();
      g.fillStyle=milk+'e8';g.fillRect(-124,-32,248,64);
      g.fillStyle=pink+'9f';
      for(let i=-127;i<130;i+=22)g.fillRect(i,-32,10,64);
      for(let i=-32;i<34;i+=22)g.fillRect(-124,i,248,10);
    });
  }

  function grain(g,width,height,seed) {
    const rand=rng(seed);
    const film=sheet(96);
    const c=film.getContext('2d');
    const pixels=c.createImageData(96,96);
    for(let i=0;i<pixels.data.length;i+=4) {
      if (rand()>.115)continue;
      const l=rand()>.5?255:82;
      pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=l;
      pixels.data[i+3]=3+rand()*5;
    }
    c.putImageData(pixels,0,0);
    g.resetTransform();
    g.fillStyle=g.createPattern(film,'repeat');
    g.fillRect(0,0,width,height);
    free(film);
  }
  async function draw(out,{item,date,pose,act=null,style,friend='bird',scene='season',bouquet=0,cut=0,border=0,gift=false,tall=false,series,pot},width,alive=()=>true) {
    if(style==='sticker')return rabbitDecals.draw(out,{item,date,pose,friend,cut,border},width||1200,{sheet,free,alive});
    const card=(style==='room'||style==='calendar')&&!tall||style==='seasons';
    const w=width || (card?1440:1179);
    out.width=w;out.height=Math.round(w*(card?1.25:paperHeight/1000));
    const g=out.getContext('2d',{alpha:false});
    g.setTransform(w/1000,0,0,w/1000,0,0);
    g.imageSmoothingQuality='high';
    if(style==='seasons'){
      await rabbitSeasonsArt.draw(g,{item,pose,friend,scene,bouquet,series},{sheet,free,figure,companion,ribbon,alive});
      if(alive())grain(g,w,out.height,52+bouquet);
      return;
    }
    const photo=sheet(Math.max(646,Math.min(1254,Math.round(w*.93))));
    try {
      const month=date.getMonth()+1;
      const frame=style==='room'&&gift?rabbitSprig.freeze(month):
        act!=null&&(style==='park'||style==='cream')?
          (gesture,id,n,prop)=>rabbitDecals.freeze(gesture,id,act,prop,month):null;
      await bunnyLife.portrait(photo,item,pose,frame);
      if(style==='room'&&tall)rabbitSunroom.draw(g,photo,date.getMonth()+1,pose,friend,{
        sheet,free,accent:accents[date.getMonth()],rng,figure,companion,vessel:pot
      });
      else if(style==='room')room(g,photo,date,pose,friend,gift,pot);
      else if(style==='cream')cream(g,photo,date,pose,friend,layout('cream',friend,item.id,act));
      else if(style==='calendar')await rabbitCalendarArt.draw(g,photo,date,pose,friend,scene,{
        accent:accents[date.getMonth()],sheet,free,figure,companion,ribbon,heart,tall,paperHeight,rgb,rng
      });
      else await park(g,photo,date,pose,friend,scene,layout('park',friend,item.id,act));
      grain(g,w,out.height,date.getMonth()+1);
    } finally { free(photo); }
  }
  // 放映室里的小相片。沿用手帐当天的光线和衣片，前景用当月的花。
  async function keepsake(out,{item,date,pose,guest}) {
    const month=date.getMonth()+1;
    const w=960,h=786;
    out.width=w;
    out.height=h;
    const g=out.getContext('2d');
    const light=await parkPainting.picture(out,date);
    const photo=sheet(770);
    try {
      await bunnyLife.portrait(photo,item,pose);
      g.imageSmoothingQuality='high';
      const {place,line,oval,leaf,twinkle}=flowers.brush(g);
      const [milk,pink,rim]=accents[month-1];
      // 沿用当日选择。旧相簿仍在原位画团雀，独自出门时小兔靠近正中。
      figure(g,photo,guest==='none'?480:449,680,701,light.night);
      if(!guest||guest==='bird')companion(g,'bird',month,pose,705,697,125);
      else if(guest!=='none')companion(g,guest,month,pose,729,696,145);
      g.save();
      if ('filter' in g && light.night>.33)g.filter='brightness(.91) saturate(.86)';
      for(const side of [0,1]){
        place(side?w:0,h,0,side?-1:1,1,()=>{
          oval(60,20,191,64,line(30,-35,40,32,'#aabc84','#6c9a74'));
          for(const [x,y,degrees] of [[16,-13,6],[129,6,-29],[167,-8,54],[184,2,27],[62,2,-24]])
            leaf(x,y,degrees,78,34,'fern',side?1:-1);
          sprig(g,month,65,-22,.98,side?12:-9);
          sprig(g,month,149,15,.70,18);
          flowers.drawHead(g,month,0,42,-41,61,side?18:-7);
          flowers.drawHead(g,month,2,112,-31,40,14);
          flowers.drawHead(g,month,1,218,-13,27,6);
          for(const [x,y,r] of [[22,-104,4],[86,-66,6],[180,-35,5],[119,-15,3],[155,-94,4]])oval(x,y,r,r,'#ffefbc','#cd805867',1.8);
        });
      }
      g.restore();
      ribbon(g,108,48,.39,-12,month);
      heart(g,108,48,16,7,pink,rim);
      twinkle(725,167,14,'#fff8db');
      twinkle(764,140,7,milk);
      twinkle(207,342,10,'#fff7d0');
      grain(g,w,h,month);
      return light;
    } finally { free(photo); }
  }

  return {draw,layout,keepsake};
})();
