/* 小兔花房的竖版壁纸。上面给锁屏时间留白，地板下沿避开两侧的快捷键。 */
const rabbitSunroom=(()=>{
  'use strict';
  const F=rabbitFlowers;
  const tau=Math.PI*2;
  const arch='M62 1389V1036a438 438 0 0 1 876 0V1389Z';
  // 窗外远的树只留几层轮廓，玻璃上的薄雾隔开近处的枝叶。
  function vista(g,m,rand,milk){
    const winter=m===12||m<3,fall=m>=9&&m<12;
    const [blue,fog,far,near,petals]=winter?
      ['#aecde5','#e4f5fc','#abc4d8','#8ab7bd','#fafcff']:
      fall?['#bbd6dd','#fff0c8','#e5ab80','#d28f68','#ffdf92']:
      m<=5?['#b8deed','#fff1ec','#f2b6be','#da95ab','#fff4eb']:
        ['#94d6ea','#faffdf','#a2d4ad','#5ca88c','#fff2af'];
    const {oval,disk,pen,place,shape,wash,line}=F.brush(g);
    g.save();
    g.clip(new Path2D(arch));
    g.fillStyle=line(0,549,0,1398,blue,fog,'#ffefcf');
    g.fillRect(20,494,960,930);
    for(const [x,y,k] of [[672,766,1.28],[199,884,1],[856,918,.79]]){
      place(x,y,0,k,k,()=>shape('M-172 58Q-157 24 -110 37C-110 -16 -48 -32 -14 1C11 -69 113 -53 113 14Q181 -16 208 53Q71 66 -172 58Z',
        line(0,-27,0,63,'#fffef8d6','#fff9ef14')));
    }
    for(let j=0;j<3;j++){
      const y=1145+j*92;
      g.fillStyle=line(100,y-140,240,y+195,far+'58',near+'6a',milk);
      g.beginPath();
      g.moveTo(-22,1407);
      for(let x=-22;x<=1080;x+=46){
        const level=y-63*Math.cos(x/205+j*3.6)-38*rand();
        g.lineTo(x,level);
        g.quadraticCurveTo(x+10,level-24,x+42,level-8);
      }
      g.lineTo(1080,1407);g.fill();
    }
    for(const flip of [1,-1]){
      place(flip===1?0:1000,flip>0?1051:969,0,flip*.93,1,()=>{
        if(winter){
          for(let j=0;j<6;j++){
            place(35+64*j,45+rand()*112,0,.67+rand()*.49,.63+rand()*.46,()=>{
              shape('M-63 366L-26 301L-69 309L-29 237L-53 242L-20 189L-34 191L0 111L43 199L22 190L65 248L30 237L75 314L40 302L75 366Z',
                line(0,159,0,372,far,near));
              shape('M-33 191L0 111L42 198L18 185L2 194L-9 179ZM-53 242L-24 201Q6 232 39 208L63 247Q30 233 19 248L-22 225Z','#fffdf6cc');
            });
          }
        }
        pen('M7 267C51 212 104 109 122 17M89 160Q154 91 226 58M111 94L50 0',near+'9e',12);
        for(let i=0;i<75;i++){
          const x=rand()*277-4,y=(x-107)*.26+rand()*179-67;
          const size=rand()*53+14;
          disk(x,y,size,line(x,y-size,x+13,y+size,petals+'ba',i%3?far+'bb':near+'87'));
          disk(x+5,y+7,size*.28,petals+'69');
        }
      });
    }
    for(let i=0;i<68;i++){
      const x=rand()*1000,y=794+rand()*606,r=3+rand()*24;
      disk(x,y,r,wash(x,y,r,'#fffeecad','#fffaf283','#fffaea00'));
    }
    g.fillStyle=line(0,650,0,1420,'#fff6ec0b',milk+'2f','#fff6e481');
    g.fillRect(30,560,940,846);
    const rails='M50 1036H979M500 1036V586M500 1036L185 716M500 1036L817 715M243 1037V1412M757 1037V1412';
    pen(rails,'#9059313d',26);
    pen(rails,'#fffbef',21);
    pen(rails,'#fffefc',8);
    disk(500,1036,65,'#fffaf1','#edceaa',3);
    disk(500,1036,51,line(439,976,533,1090,'#fbfbe6',far),'#ffdba9',3);
    oval(771,763,453,445,wash(776,758,441,'#fffdeea8','#fff5ce5f','#fff8ea00'));
    shape('M662 573H793L317 1423H63ZM811 573H879L434 1423H360Z','#fffdef4d');
    g.restore();
  }

  function trailing(g,m,flip){
    const {place,pen,leaf}=F.brush(g);
    const cold=m===12||m<3,mix=cold?'spruce':m<6?'lilypad':'fern';
    place(flip?1012:-12,flip?721:928,flip?4:-2,flip?-.81:.79,.86,()=>{
      pen('M1 -69Q-21 35 71 52C179 76 135 129 201 178Q252 225 207 292','#476953d4',7.9);
      pen('M0 -69Q-19 33 72 49C177 71 136 130 202 175Q250 224 207 289','#a1bc74',4);
      pen('M83 58Q43 144 94 227','#709361',5);
      for(const [x,y,t,k] of [[51,49,139,108],[75,55,50,122],[110,65,147,124],[161,127,32,93],[179,153,-146,95],[205,186,85,113],[226,219,-122,108],[223,259,154,83],[68,152,-156,99],[81,198,169,71]]){
        leaf(x,y,t,k,k*.55,t>=100?mix:cold?'frost':'lilypad',t<0?-1:1);
      }
      F.drawHead(g,m,flip?1:0,222,309,54,flip?18:-13);
      F.drawHead(g,m,2,119,57,38,-13);
    });
  }

  function hanging(g,m,accent,tilt=0){
    const {place,shape,line,disk,oval,pen,twinkle}=F.brush(g);
    const [milk,pink,rim]=accent;
    place(135,608,tilt,.98,.98,()=>{
      pen('M0 -88V57','#b47b4b72',4.3);
      pen('M0 -88V57','#fff6cc',1.9);
      for(const y of [-73,-37,28])disk(0,y,6.7,y>0?'#ffc574':milk,'#bf8d66a3',1.65);
      place(0,0,0,.67,.67,()=>{
        shape('M0 -19Q5 -7 21 -6L10 5L15 20L0 13L-15 20L-11 5L-21 -6L-7 -7Z','#ffed9b','#dca36e',2.8);
      });
      disk(0,54,9,pink,rim,1.9);
      // 玻璃风铃，纸签用花房当月的颜色。
      pen('M0 91V177','#be8854',2.1);
      shape('M-48 119C-37 98-48 57 0 57S39 101 48 119Q0 128-48 119Z',
        line(-45,86,47,92,milk+'d3','#ffffff79','#fff7cac7',pink+'a3'),'#af7860bc',2.6);
      oval(0,119,48,6.2,'#fff4dc77','#bc8a63b3',2.1);
      pen('M-28 88Q-24 74-13 72','#fffdf9',6.6);
      disk(0,139,10,'#ffd476','#c99455',2.6);
      place(0,171,tilt*.68-6,1,1,()=>{
        shape('M-16 -3L16 -3Q12 26 23 77L-12 80Q-28 29-16-3Z',
          line(-18,0,13,80,'#fff6de',milk,pink),rim+'9c',2);
        disk(0,6,3.2,rim);
        F.drawHead(g,m,0,0,42,15,-13);
      });
      twinkle(49,78,10,'#fffae8');
    });
  }

  function carpet(g,rand,accent){
    const {place,disk,line,pen,shape,oval,wash}=F.brush(g);
    const [milk,pink,rim]=accent;
    // 地板条的间隔随距离放大。窗影落在地毯后边，给脚边的小动物留白。
    g.fillStyle=line(0,1448,0,2168,'#eccdb9','#fff3de','#ffe5d1','#fff2ed');
    g.fillRect(0,1448,1000,724);
    for(let i=-2;i<9;i++){
      const x=i*140+.5;
      pen('M'+x+' 1452L'+(x+(x-470)*.71)+' 2210','#c38a683e',2.4);
      pen('M'+(x+4)+' 1452L'+(x+4+(x-470)*.71)+' 2210','#fffdf489',3.1);
    }
    for(const y of [1480,1522,1581,1667,1787,1961]){
      pen('M0 '+y+'h1000','#b5856134',2);
      pen('M0 '+(y+4)+'h1000','#fffdf48c',3);
    }
    for(let i=0;i<52;i++){
      const x=rand()*1020-120,y=1455+rand()*750;
      pen('M'+x+' '+y+'q56 -2 122 1',i%3?'#ffd0b34b':'#fffdfa75',1.4+rand()*3);
    }
    shape('M69 1452H561L88 2032H-319ZM610 1452H910L438 2032H124Z','#fffbe689');
    shape('M215 1588H852L805 1636H163ZM39 1824H652L595 1898H0V1864Z','#f4ad8738');
    place(496,1679,0,1,.253,()=>{
      disk(0,0,500,wash(0,0,500,'#96564083','#aa593d56','#91574400'));
    });
    const edge=new Path2D();
    for(let j=0;j<60;j++){
      const t=tau*j/60,half=t+tau/120,v=t+tau/60;
      if(!j)edge.moveTo(966,1664);
      edge.quadraticCurveTo(500+488*Math.cos(half),1664+134*Math.sin(half),500+466*Math.cos(v),1664+116*Math.sin(v));
    }
    edge.closePath();
    shape(edge,'#fffef7','#bf8e7449',3.1);
    g.save();
    g.clip(edge);
    oval(500,1664,445,102,line(500,1546,512,1780,milk,pink,milk),rim+'ad',3);
    const cloth=new Path2D();
    cloth.ellipse(500,1664,442,99,0,0,tau);
    g.clip(cloth);
    g.fillStyle='#fffbe95f';
    for(let i=0;i<20;i++){
      g.fillRect(i*63+16,1520,25,285);
      g.fillRect(0,1492+i*17,1000,7.25);
    }
    g.setLineDash([11,8]);
    oval(500,1664,426,92,null,'#fffef2dc',3);
    g.restore();
  }

  function wall(g,m,{sheet,free,accent,rng,vessel}){
    const {line,pen,place,wash,shape,disk,oval}=F.brush(g);
    const rand=rng(8314+m);
    const [milk,pink,rim]=accent;
    const cold=m<3||m===12;
    g.fillStyle=line(0,0,0,1546,milk,'#fff8ec',milk,'#fff0dd');
    g.fillRect(0,0,1000,1570);
    // 浅色的亚麻墙面只在两侧露出条纹，中央留给锁屏上的日期和时间。
    for(let i=0;i<15;i++){
      g.fillStyle=line(0,42,0,1041,'#fffdf749','#fffdf736','#fffdf79b');
      g.fillRect(22+67*i,0,29,1492);
    }
    g.fillStyle=wash(535,211,547,'#fffdf2a7','#fffef673','#fffbf000');
    g.fillRect(0,0,1000,790);
    g.fillStyle=wash(486,754,740,pink+'2a','#fffcf947','#fff4fb00');
    g.fillRect(0,306,1000,1164);
    for(let i=0;i<38;i++){
      const x=i%2?rand()*172:1000-rand()*172;
      const y=rand()*682,r=rand()*16+4;
      disk(x,y,r,'#fffef47a');
    }
    pen('M0 1454H1000','#d8aa9475',41);
    pen('M0 1446H1000','#fffcf1',40);
    pen('M0 1459H1000','#e2b49494',4.4);
    g.save();g.translate(1,15);pen(arch,'#c78f664d',69);g.restore();
    pen(arch,line(92,614,955,1239,'#fffcef','#ffe5d0','#f6d7b9'),68);
    pen(arch,'#c9966f7a',42);
    pen(arch,'#fffdf6',38);
    vista(g,m,rand,milk);
    pen(arch,'#fffcf0',12);
    pen('M22 1394H982','#b9764644',62);
    pen('M20 1388H980','#fffdf4',60);
    pen('M20 1402H980','#edcfac',6);
    pen('M13 1430H987','#bb835827',18);
    trailing(g,m,false);trailing(g,m,true);
    carpet(g,rand,accent);
    // 风铃固定在小花钉上。
    place(135,504,0,1,1,()=>{
      oval(1,7,21,21,'#af805531');
      disk(0,0,21,'#fffef3',rim+'91',2);
      F.drawHead(g,m,1,0,0,19,10);
    });
    const pot=sheet(640,520);
    try{
      F.postcard(pot,m,[5,5,9,7,7,5,6,10,11,6,7,12][m-1],true,vessel);
      oval(146,1639,91,16,'#82594721');
      oval(146,1634,87,15,'#fff9ea','#c2836b8a',1.6);
      oval(146,1631,80,12,cold?'#d0ebdf':'#fee1c3');
      g.drawImage(pot,2,1420,288,234);
    }finally{free(pot);}
    // 几片落花，留出下方的操作位置。
    for(const [x,y,k,a] of [[267,1812,1,-22],[297,1837,.56,79],[820,1773,.85,24],[871,1795,.79,-91],[204,1737,.59,26],[84,1796,.47,-38]]){
      place(x,y,a,k,k,()=>{
        oval(-3,8,16,4,'#c886695c');
        shape('M-16 6Q-2 -17 18 -11Q22 10-16 6Z',line(-16,7,17,-7,pink,'#fff8ec'),rim+'70',1.7);
        pen('M-12 4Q3 5 9 -5','#fffbef',2);
      });
    }
    g.fillStyle=line(0,1804,0,2169,'#fff4ee00',milk+'56',milk+'b1');
    g.fillRect(0,1804,1000,374);
  }
  function glints(g,m,accent,t=0){
    const {disk,twinkle}=F.brush(g);
    hanging(g,m,accent,Math.sin(t*1.53-.76)*2.4+.57*Math.sin(t*3.1+.5));
    for(const [i,[x,y,r]] of [[192,926,12],[293,840,18],[174,1306,9],[693,745,12],[844,1185,21],[906,1313,9]].entries()){
      const a=t*2.04+i*1.74;
      twinkle(x+7*Math.sin(.47*a),y-6*Math.cos(.57*a),r*(.87+.13*Math.sin(a)),'#fff8ce');
    }
    for(let i=0;i<31;i++){
      const k=i*3.19+t*.58;
      const x=54+((i*383)%900)+12*Math.sin(k);
      const y=736+(i*611)%713+9*Math.cos(k);
      disk(x,y,1.5+2*Math.abs(Math.sin(k)),'#fffdf1ae');
    }
  }
  const layout={x:542,y:1660,size:907,guestX:878,guestY:1668,guestSize:154};
  function draw(g,photo,m,pose,friend,painters){
    wall(g,m,painters);
    glints(g,m,painters.accent);
    const q=layout;
    painters.figure(g,photo,q.x,q.y,q.size);
    painters.companion(g,friend,m,pose,q.guestX,q.guestY,friend==='bird'?133:q.guestSize);
  }
  return {draw};
})();
