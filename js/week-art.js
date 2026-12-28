/* 七天的小花圃。用同一套公园花冠、衣片与伙伴原稿，花盆中心正对下面的日期。 */
const rabbitWeekArt=(()=>{
  'use strict';
  const plants=rabbitFlowers;
  const palettes=[
    ['#fbe2e3','#fff8dd','#f8c1b9','#d5888d','#b4cf84'],
    ['#c2ebfa','#fff7de','#a6d4bb','#59a097','#74be96'],
    ['#ffe5b8','#fff3cc','#ffca98','#db9071','#d49d66'],
    ['#c6d8f1','#ffebdc','#bdcbe7','#8895c0','#95bfbe']
  ];
  function glasshouse(g,month,night){
    const {shape,pen,oval,disk,line,wash,place,leaf,twinkle}=plants.brush(g);
    const quarter=month===12||month<3?3:Math.floor((month-3)/3);
    const [air,haze,rim,wood,foliage]=palettes[quarter];
    const frame=night?'#b6a5c9':'#cf956f';
    const wall=night?'#e8e0f5':'#ffebd3';
    const shadow=night?'#75659352':'#a8574742';
    g.fillStyle=line(200,0,215,355,night?'#fff3ee':'#fff9ec',wall);
    g.fillRect(0,0,980,580);
    for(let x=10;x<980;x+=30){
      pen('M'+x+' 0v321','#fffdf594',3);
      pen('M'+(x+3)+' 0v321','#deb68818',2);
    }
    // 圆拱窗后只留几笔远树。晨光、晚灯都避开左侧的数字。
    const arch=new Path2D('M359 325V169C359-22 492-68 664-69S970-22 970 169V325Z');
    g.save();g.clip(arch);
    g.fillStyle=line(0,0,0,325,night?'#5b5e92':air,night?'#9998c6':haze,night?'#fac5ce':'#fff5d9');
    g.fillRect(345,0,640,336);
    if(night){
      disk(474,95,84,wash(474,95,84,'#fff4c06b','#efefdb00'));
      shape('M476 57C442 70 448 120 497 111C463 145 412 83 476 57Z','#fff8ce');
      for(const [x,y,r] of [[551,77,6],[424,117,4],[511,174,5],[866,140,6],[906,86,4]])twinkle(x,y,r);
    } else {
      disk(469,88,140,wash(469,88,140,'#fffdf4','#fff6c800'));
      disk(469,88,38,'#fff9db');
      shape('M365 139Q378 117 410 128Q438 104 461 144Q491 133 503 147H373Z','#ffffffac');
      shape('M812 108Q817 87 840 93Q863 54 892 86Q927 77 938 104Z','#ffffffbb');
    }
    for(let row=0;row<2;row++) {
      const tint=night?(row?'#696d9c':'#a39dbe'):(row?foliage:rim);
      for(let i=0;i<15;i++){
        const x=354+i*47+(row?22:0),y=242+row*41+24*Math.sin(i*.89+row);
        oval(x,y+31,54+(i%3)*6,85+(i%4)*6,tint+(row?'9c':'72'));
        if(quarter===3)oval(x,y-46,34,12,'#fffdf8c7',null,0,-12);
      }
    }
    pen('M356 174H969M573 0V309M822 0V309',shadow,24);
    pen('M356 169H969M569 0V309M817 0V309','#fff8ebce',16);
    g.restore();
    pen(arch,frame,26);pen(arch,'#fff9ec',17);
    g.fillStyle=line(235,0,485,0,night?'#eee7fa':'#ffefdc',night?'#eee7fa00':'#ffefdc00');
    g.fillRect(218,0,294,310);
    if(!night)shape('M110 0H163L337 304H219Z','#ffffff56');
    const hanging=(x,side,count)=>{
      place(x,-10,-side*7,side,1,()=>{
        pen('M0 0Q15 37 4 79T7 174','#738d68',3);
        for(let i=0;i<count;i++){
          const d=i%2?-1:1;
          leaf(6+Math.sin(i)*6,17+i*24,130*d,41-i*1.4,23-i*.7,i%3?'lilypad':'fern',d);
        }
      });
    };
    hanging(8,1,5);hanging(971,-1,7);hanging(915,-1,4);
    for (let i=0;i<12;i++){
      place(44+i*81,-1,0,1,1,()=>{
        shape('M-43 -3H43V13Q39 41 0 42Q-36 42 -43 13Z',shadow);
        shape('M-41 -4H41V9Q37 33 0 34Q-36 32 -41 9Z',
          i%2?'#fffdf1':line(0,0,0,36,rim,night?'#ffdfdf':'#fff1e1'),wood+'99',2);
        pen('M-32 12Q0 39 32 12','#ffffffaa',3);
      });
    }
    shape('M0 307H980V580H0Z',line(0,305,0,580,night?'#cab7c8':'#ffdba9',night?'#f2d6cf':'#fbe4c9',night?'#dbaebb':'#f6c69e'));
    pen('M0 307H980','#b97862',5);pen('M0 311H980','#fffcecc4',7);
    for(let i=0;i<7;i++) {
      const y=333+i*43;
      pen('M0 '+y+'H980',shadow,2);pen('M0 '+(y+2)+'H980','#fff6ecc2',2);
      for(let j=0;j<6;j++)oval(172*j+66*Math.sin(i+j),y+18+8*Math.sin(j),31+j*4,2,'#9f645013');
    }
    if(!night)shape('M420 316H499L350 580H188Z','#fff9df4f');
    twinkle(317,93,10,'#ffe194');twinkle(340,76,5,'#fff7da');
    twinkle(922,218,9,'#ffdb8f');
    // 右边的一角小水壶。
    place(917,326,-8,.73,.73,()=>{
      shape('M-37 -20L-115 -53L-133 -72L-139 -41L-116 -41L-29 0Z','#9bc1b7','#688a85',4);
      oval(39,-28,35,27,null,'#688a85',16);oval(39,-28,35,27,null,'#9bc1b7',10);
      shape('M-43 -51H38L43 2Q4 19 -47 1Z',line(-42,0,42,0,'#7cb5ae','#d0ebd9','#79afaa'),'#58867e',4);
      oval(-2,-50,40,7,'#6e9991','#58867e',4);oval(0,-18,14,14,'#fff2db');disk(0,-18,6,'#f5ad7d');
    });
  }

  function planter(g,day,i,tilt=0) {
    const {shape,pen,oval,disk,line,place,leaf,twinkle}=plants.brush(g);
    const x=70+140*i;
    const {done,future,month}=day;
    const earth='#9c6950',ink='#a36859';
    place(x,465,0,1,1,()=>{
      const buds=['green','lilypad','spruce'];
      const glaze=[
        ['#f4a795','#ffefe1','#dd8984'],['#8ac7ba','#e3fae2','#77aeac'],
        ['#ffcc7c','#fff5d6','#e9a258'],['#a5b5e8','#f3f0ff','#9691d2']
      ][(month+i)%4];
      const [clay,gloss,shade]=done?glaze:future?['#ddd5c4','#fffdf0','#c9bba8']:['#eac1a9','#fff0d7','#d3a083'];
      oval(4,85,59,10,'#8c514335');
      oval(0,82,45,7,'#8c514339');
      shape('M-49 13L-39 72C-34 92 34 92 39 72L49 13Z',line(-48,15,47,5,clay,gloss,clay,shade),ink,3.2);
      shape('M-48 20L-45 31Q0 46 44 31L48 18Z','#99473328');
      pen('M-32 34L-27 63','#fff5e998',4);
      shape('M-55 0V18Q-51 34 0 34Q51 34 55 18V0Z',line(-56,10,50,7,clay,gloss,clay),ink,3);
      oval(0,1,55,15,gloss,ink,3);
      oval(0,3,47,11,earth);
      for(let j=0;j<8;j++)disk(-40+j*11,3+3*Math.sin(i+j),1.9,j%2?'#cf8d62':'#704536');
      const turn=[-14,8,-5,16,4,-9,12][i];
      if(done) {
        g.save();g.rotate(tilt);
        // 周四留给伙伴的脚尖，周六留给小兔的轮滑鞋，花冠轻摆时也能留出一点空隙。
        const h=[83,98,76,84,79,86,76][i];
        const stem='M-2 3Q'+(-turn)+' -39 '+turn+' -'+h;
        pen(stem,'#648359',8);
        pen(stem,'#a3bd76',4);
        leaf(-2,-4,-68,54,27,buds[i%3],-1);
        leaf(-1,-9,56,50,24,buds[(i+1)%3]);
        leaf(-1,-31,turn>0?-48:46,47,17,'fern',turn>0?-1:1);
        plants.drawHead(g,month,i,turn,-h,44,turn*1.1+tilt*20);
        g.restore();
        place(0,55,0,1,1,()=>{
          shape('M0 10C-22 -3 -9 -17 0 -6C9 -17 22 -3 0 10Z','#fff9e8',ink+'a6',2);
        });
        if(day.today) {twinkle(-40,-h-13,10);twinkle(37,-h-25,7);}
      } else if(!future){
        g.save();g.rotate(tilt*1.4);
        pen('M0 3Q2 -23 -7 -27','#6e9559',5);
        leaf(0,-8,-49,42,20,'lilypad',-1);
        leaf(1,-14,47,44,20,'fern');
        g.restore();
        oval(0,55,6,5,gloss,ink+'7d',2);
      } else {
        oval(0,-1,10,5,'#f0c382','#744731',2,-9);
        pen('M-7 56H7','#fff5da',4);
      }
    });
  }

  function paint(canvas,days,sidekick,picture,night) {
    const g=canvas.getContext('2d');
    if(!g)return;
    g.setTransform(canvas.width/980,0,0,canvas.height/580,0,0);
    g.clearRect(0,0,980,580);
    const month=days[3].month;
    glasshouse(g,month,night);
    const {oval}=plants.brush(g);
    if(picture?.width&&picture.height){
      const size=340;
      oval(714,317,99,13,'#874c3940');
      g.drawImage(picture,714-size/2,318-size*.916,size,size);
    }
    rabbitFauna.draw(g,sidekick,month,1.16,491,318,148,true);
  }
  function pots(canvas,still,days,which=-1,tilt=0) {
    const g=canvas.getContext('2d');
    if(!g||!still.width||!still.height)return;
    g.setTransform(1,0,0,1,0,0);
    g.drawImage(still,0,0,canvas.width,canvas.height);
    g.setTransform(canvas.width/980,0,0,canvas.height/580,0,0);
    days.forEach((d,i)=>planter(g,d,i,i===which?tilt:0));
  }

  function strip(canvas,days) {
    const g=canvas.getContext('2d');
    if(!g)return;
    g.setTransform(canvas.width/280,0,0,canvas.height/48,0,0);
    g.clearRect(0,0,280,48);
    const {disk,leaf}=plants.brush(g);
    days.forEach(({month,future,done},i)=>{
      const x=20+i*40;
      if(done){
        leaf(x,40,-60,18,10,'lilypad',-1);leaf(x,40,56,18,10,'fern');
        plants.drawHead(g,month,i,x,18,16,i%2?7:-11);
      } else if(future)disk(x,26,5,'#cfab9766');
      else {
        leaf(x,34,-45,17,8,'lilypad',-1);leaf(x,34,37,19,10,'fern');
      }
    });
  }
  // 釉面小花章。大图悬在遮阳篷下，约定旁边的小图保留同一朵花。
  function ribbon(canvas,month,hanging=false){
    const g=canvas.getContext('2d');
    if(!g||typeof Path2D!=='function')return false;
    const h=hanging?208:176;
    g.setTransform(canvas.width/160,0,0,canvas.height/h,0,0);
    g.clearRect(0,0,160,h);
    const {shape,line,wash,pen,disk,oval,place,leaf,twinkle}=plants.brush(g);
    const colors=[
      ['9c5065','d85379','fc9bb3','ffe1d2'],['426d6a','459489','8dd6bd','efffc2'],
      ['a4533e','e87e56','ffb976','fff3bf'],['5b5897','8077ba','b3b7f7','ffe6fe']
    ][month<3||month===12?3:Math.floor((month-3)/3)].map(c=>'#'+c);
    const [rim,fold,satin,light]=colors;
    const gold='#ab653d';
    if(hanging){
      pen('M80 0V55','#b17241',4);
      pen('M79 1V55','#ffe9ac',1.9);
      disk(80,10,6,'#fff8d8',gold,2.3);
      disk(80,24,4,'#f9cf77',gold,2.1);
      oval(80,41,10,12,null,gold,6);
      oval(80,41,10,12,null,'#ffe0a3',3);
    }
    place(80,hanging?98:65,0,1,1,()=>{
      for(const dir of [-1,1]){
        place(0,0,0,dir,1,()=>{
          shape('M1 37Q6 66 27 101L37 82L59 85Q33 48 30 18Z',
            line(4,45,44,94,fold,satin,light,satin,fold),rim,3);
          pen('M12 53Q16 68 27 88M27 45Q35 63 48 79',light+'de',3.3);
          shape('M6 49Q14 76 33 64L38 53Z','#a5484340');
        });
      }
      disk(1,4,60,'#ac604638');
      // 珐琅外沿，十二道圆润的小褶。
      const edge=new Path2D();
      for(let i=0;i<=12;i++){
        const r=i*Math.PI/6;
        if(i===0)edge.moveTo(55,0);
        else edge.quadraticCurveTo(72*Math.cos(r-Math.PI/12),72*Math.sin(r-Math.PI/12),55*Math.cos(r),55*Math.sin(r));
      }
      edge.closePath();
      shape(edge,line(-32,-54,31,55,satin,light,satin,fold),rim,3.4);
      for(let i=0;i<12;i++)place(0,0,i*30+15,1,1,()=>disk(0,-56,2.4,'#fff4d7'));
      disk(0,0,51,line(-39,-43,42,43,'#dfa059','#fff8c9','#efae58','#ffdf8b'),gold,3);
      disk(0,0,44,wash(-8,-12,62,'#fffefa','#fff6d8','#f2c17c'),'#df9446',2);
      pen('M-41 -23A47 47 0 0 1 19 -43','#fffde0',3);
      leaf(-2,33,-57,33,15,'lilypad',-1);
      leaf(2,33,55,33,15,'fern');
      plants.drawHead(g,month,0,0,-4,34,month===1?1:-6);
      twinkle(28,-25,7,'#ffe39d');
      disk(-33,12,3.2,'#fffde4');
      oval(-23,-30,7,2.6,'#ffffffaa',null,0,-44);
    });
    return true;
  }
  return {strip,paint,pots,ribbon};
})();
