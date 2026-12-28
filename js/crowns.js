/* 小兔的皇冠盒。所有轮廓都用同一处耳根和发际线定位，沿用整理皇冠时的转轴。 */
const rabbitCrowns=(()=>{
  'use strict';
  const catalogue=[
    ['gold','爱心小金冠','#ffd579','#fff3d8'],
    ['berry','草莓奶油','#ff8398','#ffe4e5'],
    ['sea','海盐星光','#6ed3d2','#def9f5'],
    ['moon','月牙摇篮','#8986db','#e9e7ff'],
    ['sakura','樱花泡泡','#ffb4ca','#ffe6ef'],
    ['bear','蜂蜜小熊','#ffc768','#fff1c9'],
    ['wing','薄荷蝴蝶','#5acaba','#dbf8ed'],
    ['bow','莓果丝绒','#d3577b','#ffe1ea'],
    ['frost','初雪冰晶','#9bbbfd','#e4f3ff'],
    ['sprout','抹茶新芽','#abcd62','#edf7d6'],
    ['candy','彩虹软糖','#ff91ac','#ffe5e7'],
    ['cloud','绵羊云朵','#ae96df','#eee4ff'],
    ['shell','海边珍珠','#ffa88d','#ffeadf'],
    ['holly','冬青果果','#40af88','#e0f5ea'],
    ['aurora','紫晶极光','#ad7dde','#f4e4ff']
  ];
  const all=catalogue.map(([id,name,color,paper])=>({id,name,color,paper}));
  const find=id=>all.find(x=>x.id===id);
  const free=3,paid=all.slice(free);
  // 先集齐 30 套、12 位伙伴和 12 枚印章。只按已有进度解锁，不再写第二套抽取记录。
  function count(w){
    if(w?.owned?.length!==outfits.styles.length||w.friends?.length!==rabbitFauna.ids.length||
       w.stamps?.length!==rabbitFauna.ids.length)return 0;
    return Math.min(paid.length,Math.max(0,w.spent-outfits.styles.length-2*rabbitFauna.ids.length));
  }
  const owns=(w,id)=>all.slice(0,free+count(w)).some(x=>x.id===id);
  function next(w){
    const i=count(w);
    if(!w||w.owned.length!==outfits.styles.length||w.friends?.length!==rabbitFauna.ids.length||
       w.stamps?.length!==rabbitFauna.ids.length||w.spent<outfits.styles.length+2*rabbitFauna.ids.length)return null;
    return paid[i]||null;
  }
  const honey='#aa5731',wine='#9b3650',jade='#327979',sky='#516bbb',lilac='#76519c';
  function draw(g,id){
    g.lineCap='round';g.lineJoin='round';
    function wash(y,b,...colors){
      const paint=g.createLinearGradient(0,y,0,b);
      colors.forEach((c,i)=>paint.addColorStop(i/(colors.length-1),c));
      return paint;
    }
    const metal=wash(9,70,'#fff8c9','#ffd05e','#ffac3d','#ffe897');
    const pink=wash(19,67,'#fff3dd','#ffa6a9','#eb5d81');
    const cream=wash(15,70,'#ffffff','#fff4db','#ffd28d');
    function fill(p,c,line,width=2.8){
      if(c){g.fillStyle=c;g.fill(p);}
      if(line){g.lineWidth=width;g.strokeStyle=line;g.stroke(p);}
    }
    const art=(d,...args)=>fill(new Path2D(d),...args);
    const pen=(d,c,w=2.5)=>art(d,null,c,w);
    function ellipse(x,y,rx,ry,c,edge,width=2.6,angle=0){
      const p=new Path2D();
      p.ellipse(x,y,rx,ry,angle,0,Math.PI*2);
      fill(p,c,edge,width);
    }
    function place(x,y,turn,s,fn){
      g.save();g.translate(x,y);g.rotate(turn);g.scale(s,s);fn();g.restore();
    }
    function both(fn){
      fn();
      g.save();g.translate(104,0);g.scale(-1,1);fn();g.restore();
    }
    function drop(x,y,r,c,line){
      ellipse(x,y,r,r,c,line,Math.min(2.65,r*.48));
      ellipse(x-r*.28,y-r*.34,r*.33,r*.25,'#fffef7ef');
    }
    function sparkle(x,y,s,c='#fff'){
      place(x,y,0,s,()=>art('M0-7Q.6-1 6 0Q.6 1 0 7Q-.7 1-6 0Q-.7-1 0-7Z',c));
    }
    function heart(x,y,s,c,l){
      place(x,y,0,s,()=>{
        art('M0 13C-5 10-15 3-15-4C-15-12-7-16 0-8C7-16 15-12 15-4C15 3 5 10 0 13Z',c,l,2.7/s);
        pen('M-10-3Q-10-7-6-7','#fff9f4',3);
      });
    }
    function star(x,y,s,c,l,a=0){
      place(x,y,a,s,()=>{
        art('M-2-15Q0-19 2-15L6-7L15-6Q19-5 16-2L9 4L11 13Q11 17 7 15L0 11L-7 15Q-11 17-11 13L-9 4L-16-2Q-19-5-15-6L-6-7Z',c,l,2.4/s);
        pen('M-10-3L-4-4L0-11','#fff9e6d9',2.75);
      });
    }
    function band(c,l,sheen='#fff4c0'){
      art('M17 53Q52 59 87 53L84 67Q52 74 20 67Z',c,l);
      pen('M22 57Q52 63 82 57',sheen,2.7);
      both(()=>{drop(28,62,3.5,'#ffffe8',l);drop(37,63.4,2.8,'#fff4d7',l);});
    }
    function base(c,line,tips='#fff1a3'){
      art('M11 26L33 39L52 13L71 39L93 26L84 61Q52 70 20 61Z',c,line,3.2);
      pen('M17 35L33 45L52 21L70 45L87 35','#fff8dfbf',3.25);
      both(()=>drop(12.7,25,5.6,tips,line));
      drop(52,12,6,tips,line);
    }
    function petal(x,y,r,c,line){
      place(x,y,-.22,r,()=>{
        for(let i=0;i<5;i++){
          g.rotate(Math.PI*.4);
          art('M-3 1C-13-8-10-18-5-18Q-2-18 0-15Q2-18 5-18C10-18 13-8 3 1Z',c,line,2.15/r);
        }
        for(let i=0;i<5;i++){
          g.rotate(Math.PI*.4);pen('M0-3L0-10','#ffffff98',2.5);
        }
        drop(0,0,6.9,'#ffca52','#be682a');
      });
    }
    function leaf(x,y,a,s,c='#84c765',l='#497641'){
      place(x,y,a,s,()=>{
        art('M0 0Q-19-13-5-29Q0-35 0-35Q19-18 0 0Z',c,l,2.4/s);
        pen('M0-4Q-3-14 0-25','#fffbcbaf',2.8);
      });
    }
    function gem(c,l,flash){
      art('M52 43L63 56L52 71L41 56Z',c,l,2.5);
      art('M52 47L52 57L44 56Z',flash);
      art('M52 57L60 56L52 68Z','#ffffff73');
    }
    // 下沿的细绒垫与白兔头发相接。
    ellipse(52,69,31,4,'#b455422d');
    switch(id){
      case 'gold':
        base(metal,honey,'#ffcf46');band(metal,honey);
        heart(52,52,.78,'#fa5179','#ab4045');
        break;
      case 'berry':
        base(pink,wine,'#fff0c2');
        both(()=>{
          ellipse(28,47,13,13,'#fff9ed','#ba6957');
          pen('M22 48Q23 41 29 40','#ffcbba',2.7);
        });
        band(cream,honey);
        art('M52 57C44 57 31 42 33 32C34 23 41 20 52 22C63 20 70 23 71 32C73 42 60 57 52 57Z',wash(26,54,'#ff9395','#ff345b','#cf174b'),wine,3.3);
        both(()=>{ellipse(43,34,1.9,2.8,'#ffe392');ellipse(47,44,1.5,2.1,'#ffe392');});
        art('M52 30L46 24L34 26Q35 18 44 18L40 10Q48 9 52 16Q56 9 64 10L60 18Q69 18 70 26L58 24Z','#7ec967','#467245',2.6);
        drop(52,64,4.9,'#ee567a',wine);sparkle(64,31,.89);
        break;
      case 'sea':
        base(wash(16,62,'#e9ffff','#5fe2d4','#48b4bc'),jade,'#fff8ec');
        both(()=>{drop(27,43,7,'#ecfff9',jade);drop(34,30,3.5,'#92e4fd',jade);});
        star(52,33,1.28,metal,honey,.13);
        band(wash(53,72,'#f7fbf2','#6adfc2'),jade,'#edffff');
        gem('#17bab9',jade,'#ccfffc');break;
      case 'moon':
        base(wash(27,65,'#b8b6fb','#6252ad','#352951'),lilac,'#fbbf4b');
        art('M62 7C33 1 23 37 44 49C58 57 78 47 79 31C63 47 39 23 62 7Z',metal,honey,3);
        pen('M45 14Q37 20 37 29','#fffbea',3.2);
        star(65,22,.59,'#fff4be',honey,.23);
        band(metal,honey);
        heart(52,59,.66,'#ad95f5','#654090');
        break;
      case 'sakura':
        base(wash(19,64,'#ffefcb','#ffa5ab','#f586b6'),'#b45169','#fff1c2');
        band(pink,wine);
        both(()=>{
          leaf(35,55,-.82,.82);
          petal(24,44,.74,'#fff4d7','#ba7650');
          drop(35,59,4.2,'#fdf7c7','#c17342');
        });
        petal(52,35,1.43,wash(-18,18,'#fff2fa','#ffb7ca','#fa6a94'),'#bc456a');
        drop(52,64,4.8,'#fff3d2',honey);
        break;
      case 'bear':
        base(metal,honey,'#fff1b0');
        both(()=>{
          drop(35,20,11,'#db8738','#824023');
          ellipse(35,20,6,6,'#ffcf96');
        });
        ellipse(52,37,26,22,wash(16,56,'#ffdf97','#f6ad51','#db7139'),'#814129',3.3);
        both(()=>{
          ellipse(42,36,2.8,3.8,'#653119');
          ellipse(36,42,4.6,2.7,'#fe8b6b');
        });
        ellipse(52,44,10,8,'#ffe8cb');
        ellipse(52,41,4,2.7,'#6e361e');
        pen('M52 42v3M46 46q3 4 6-1q3 5 6 1','#66341c',1.85);
        band(wash(54,69,'#fff9bd','#ffac4b'),honey);
        heart(52,61,.58,'#f9774b',honey);break;
      case 'wing':
        base(wash(20,65,'#f1ffe0','#7fd2a4','#25ac99'),jade,'#ffed93');
        both(()=>{
          art('M50 37C31 23 21 47 35 54Q46 59 51 43Z','#9ad6ff','#4e70a4');
          art('M51 43C31 44 23 34 24 18Q23 6 33 10Q51 16 51 43Z',wash(10,44,'#f2ffdd','#7de0c5','#24a6a4'),jade,3.1);
          pen('M32 18Q33 29 42 33','#ffffddd9',4);
          drop(36,47,3,'#fff8b3');
          pen('M52 30Q53 24 45 17',jade,2);
        });
        ellipse(52,37,5,13,metal,honey);
        drop(52,31,6,'#ffdb59',honey);
        band(cream,honey);gem('#54d9bd',jade,'#ebfff3');break;
      case 'bow':
        base(wash(24,60,'#ff98a0','#c82454','#821434'),wine,'#ffdf8a');
        both(()=>{
          art('M52 33L38 50L23 54L29 32Z','#8d1338','#681630');
          art('M52 27Q26 4 18 18Q12 30 18 44Q24 53 52 36Z',wash(13,47,'#ff94ac','#ea315f','#b81954'),'#871136',3);
          pen('M27 29Q39 28 47 34','#931337',3);
          pen('M22 24Q23 17 32 21','#ffd8c9',3.5);
        });
        heart(52,31,.92,'#ffdc65',honey);drop(52,30,5,'#ed3467',wine);
        band(metal,honey);
        heart(52,59,.60,'#be123d','#86102e');break;
      case 'frost':
        base(wash(22,68,'#ebffff','#7ac3ff','#9680ed'),sky,'#e7feff');
        both(()=>{
          art('M20 47L26 18L43 47L38 53Z','#daffff','#647dd4');
          art('M26 22L37 48L31 50Z','#99cdf5');
          drop(21,43,4,'#fff');
        });
        art('M52 6L69 32L52 56L35 32Z',wash(12,50,'#fff','#9de2ff','#8f96ed'),sky,3.2);
        art('M52 11L52 32H39Z','#e8fbff');
        art('M52 32H65L52 51Z','#5f97df');
        sparkle(52,31,2.08);
        band(wash(54,70,'#fff','#d2f5ff'),sky,'#fff');
        star(52,58,.66,'#edfefd',sky);break;
      case 'sprout':
        base(wash(23,64,'#eeffc4','#98d660','#448447'),'#497543','#ffe971');
        both(()=>leaf(52,40,-.84,1.12,'#a6dc52'));
        pen('M52 53Q55 38 52 30','#497741',3);
        petal(52,42,1.02,'#fffef1','#ab7535');
        band(wash(56,72,'#fffddb','#d9f192'),'#598441','#fcfff6');
        drop(52,62,6,'#ffdb49',honey);break;
      case 'candy':
        base(metal,honey,'#fff7e8');
        for(const [i,c] of ['#b24c59','#ff839a','#ffda62','#68d4bd','#6480cf'].entries()){
          g.beginPath();g.arc(52,43,30-4.2*i,Math.PI,2*Math.PI);
          g.lineWidth=i===0?6:5.9;g.strokeStyle=c;g.stroke();
        }
        both(()=>{
          art('M21 53C13 53 14 42 20 42C20 29 36 28 38 40C49 39 50 53 42 54Z','#fffcf5','#b56671',2.5);
          ellipse(25,43,3.4,4.1,'#ffe5d7');
        });
        band(wash(55,70,'#fff7b0','#ffc28f'),honey);
        heart(52,53,.82,'#ff6182',wine);break;
      case 'cloud':
        base(wash(20,67,'#ece8ff','#af99eb','#8779bc'),lilac);
        both(()=>{
          art('M31 24Q11 12 16 32Q18 41 35 41Z','#ffc1ca','#985366');
          drop(29,41,10.5,'#fff0d6','#a07563');
        });
        ellipse(52,37,21,20,'#ffdaaf','#a07563');
        both(()=>{
          ellipse(44,38,2.1,3.5,'#6e463e');
          ellipse(38,43,4.4,2.4,'#ff9b8f');
        });
        pen('M48 45Q52 50 56 45','#814132',2.15);
        art('M34 32C22 33 22 16 34 16Q36 6 46 11Q54 3 62 13Q75 11 75 21Q85 32 67 34Q60 36 57 31Q51 37 43 31Q37 34 34 32Z','#fffff2','#a07563',2.65);
        pen('M44 22Q42 16 48 17Q54 17 51 21','#fbd3ad',3.3);
        band(wash(54,70,'#efdaff','#b48edc'),lilac);
        star(52,59,.63,metal,honey);break;
      case 'shell':
        base(wash(14,65,'#e6fff4','#84dacf','#6fbccc'),jade,'#fff9ef');
        art('M45 59C17 52 10 32 23 29C20 19 27 13 37 17Q43 8 52 8Q61 8 67 17C77 13 84 19 81 29C94 32 87 52 59 59Z',wash(12,56,'#ffe6d3','#ffa995','#f07586'),'#b9564f',3.1);
        both(()=>{
          pen('M37 19Q38 32 49 47M24 30Q27 40 48 51','#d97477',2.7);
          pen('M32 21Q33 33 39 37','#fff3dc',3.3);
        });
        pen('M52 16V40','#fff4db',4.6);
        band(metal,honey);drop(52,51,15.6,wash(36,66,'white','#fff9f2','#b0c8ed'),'#975d76');
        pen('M44 46Q46 41 52 41','#fff',4.2);sparkle(63,43,1.08);break;
      case 'holly':
        base(wash(16,63,'#70dfac','#22966e','#177355'),'#295d53','#f6b33d');
        both(()=>{
          art('M51 38Q31 41 21 32L26 27L16 13L33 16L36 9Q53 18 51 38Z',wash(12,37,'#94da79','#29966a'),'#286053',3);
          pen('M46 31L27 18','#fff6a3',2.4);
          drop(40,44,11,'#f8345c','#9f284a');
        });
        drop(52,31,10.6,'#ff495d','#9f284a');
        band(wash(54,70,'#fff1bb','#efae45'),honey);
        star(52,58,.72,'#ffe96e',honey);break;
      case 'aurora':
        base(wash(16,66,'#edceff','#ac75da','#794199'),lilac,'#ffd875');
        both(()=>{
          art('M34 51L21 24L37 12L42 44Z','#b5a1fe',lilac);
          art('M34 44L25 25L34 18Z','#ffe9ff');
          star(22,42,.51,'#ffe483',honey,-.15);
        });
        art('M52 6L70 26L52 60L34 26Z',wash(8,57,'#f8c3fc','#b273ec','#6640cc'),'#623476',3.1);
        art('M52 10L52 25L38 26Z','#f8e8ff');
        art('M52 26L65 26L52 53Z','#d5b0ff');
        art('M38 27L47 28L52 54Z','#8f54d7');
        sparkle(56,25,1.31);sparkle(47,34,.62);
        band(metal,honey);gem('#a95fe5',lilac,'#fff6ff');break;
    }
  }

  // 菜单和照片共享轮廓，实时动画只贴一次缓存好的小片。
  const cache=new Map();
  function paint(canvas,id){
    const g=canvas.getContext('2d');
    g.save();
    g.setTransform(canvas.width/104,0,0,canvas.height/78,0,0);
    g.clearRect(0,0,104,78);
    draw(g,id);g.restore();
  }
  // 大侧帽往耳梢移几像素。钉点固定在耳朵的局部坐标上，随耳朵旋转，不滑动。
  const left=new Set(['mint','daisy','peach','cocoa','sprint','mail','teddy','violet','moon','soda','rock','holly']);
  const right=new Set(['berry','ocean','cherry','tennis','snow','denim','matcha','artist','lagoon','cloud','spell']);
  const room={mint:6,daisy:3,tennis:2,snow:10,matcha:3,mail:7,teddy:2,moon:2,rock:2,artist:2,cloud:7,holly:8,spell:14};
  function dressed(rabbit,id,outfit){
    if(!id||id==='gold'||!find(id))return rabbit;
    if(!cache.has(id)){
      const image=document.createElement('canvas');
      image.width=160; image.height=120;
      paint(image,id);
      cache.set(id,{image,x:270,y:101,w:80,h:60});
    }
    const side=left.has(outfit)?1:right.has(outfit)?-1:0;
    const tiara={...cache.get(id),x:270+side*(room[outfit]>=6?6:4)};
    return {...rabbit,decorated:true,tiara,space:-(room[outfit]||0)*side};
  }
  return {all,paid,free,find,count,owns,next,paint,dressed};
})();
