/* 花房的小陶器。瓶口在 y=325，桌面在 y=493。先画后沿，再插花，最后盖上瓶身。
   收集进度沿用扭蛋次数。没有选择时总是旧版的兔耳花瓶。 */
const rabbitPots=(()=>{
  'use strict';
  const all=[
    ['bunny','兔耳奶瓶'],['kitten','蜜桃小猫'],['berry','草莓牛乳'],
    ['bear','蜂蜜小熊'],['shell','海盐贝壳'],['can','薄荷水壶'],
    ['cloud','云朵绵羊'],['apple','苹果茶壶'],['night','月光星盏'],
    ['basket','雏菊藤篮'],['capy','橘子水豚'],['cake','樱桃蛋糕'],
    ['cabin','初雪小屋'],['sailor','水手企鹅'],['parcel','玫瑰礼盒']
  ].map(([id,name])=>({id,name}));
  const free=3,paid=all.slice(free);
  const find=id=>all.find(item=>item.id===id);
  const starts=()=>outfits.styles.length+2*rabbitFauna.ids.length+rabbitCrowns.paid.length;
  const full=w=>!!w&&rabbitCrowns.count(w)===rabbitCrowns.paid.length;
  const count=w=>full(w)?Math.max(0,Math.min(paid.length,w.spent-starts())):0;
  const owns=(w,id)=>all.slice(0,free+count(w)).some(item=>item.id===id);
  const next=w=>full(w)?paid[count(w)]||null:null;

  // 颜色依次是边线、背光面、釉色、受光面与高光。
  const glazes={
    rose:['#99475d','#c95169','#f47a92','#ffc0c1','#fff1dd'],
    cream:['#a46057','#dba379','#f2d1a2','#fff1ce','#fffdf2'],
    snow:['#9f6469','#e1a5a4','#ffe5db','#fff9eb','#ffffff'],
    honey:['#8d483b','#b96943','#e5984e','#ffc778','#fff0bb'],
    mint:['#397374','#51a9a2','#7cd2be','#b7efcf','#f6ffe0'],
    lilac:['#655188','#8d7bb9','#b49bdc','#ecc6ef','#fff5ef'],
    blue:['#465784','#527cb6','#7eace1','#abe0f0','#fff4fa'],
    twilight:['#493b69','#514580','#685baa','#a3a1e4','#e4dfff'],
    coral:['#9f3e4a','#c84c50','#e75658','#ff9487','#ffe2c7']
  };
  function atelier(g,back,id,month,small=false){
    const {shape,pen,line,wash,disk,oval,leaf,twinkle,place}=rabbitFlowers.brush(g);
    const gold=line(-117,348,108,391,'#be7544','#ffdc81','#fff1c1','#ffce65','#bc6745');
    const light='#fffaf0',coffee='#653839';
    const enamel=(kind,r=201,x=-46,y=352)=>{
      const [,low,mid,high,white]=glazes[kind];
      return wash(x,y,r,white,high,mid,mid,low);
    };
    const paint=(path,kind,w=3.6)=>shape(path,enamel(kind),glazes[kind][0],w);
    const flip=(fn,x=0,y=0)=>{for(const side of [-1,1])place(x,y,0,side,1,()=>fn(side))};
    const dot=(x,y,r,c='cream')=>{
      const [edge,low,mid,high,white]=glazes[c];
      disk(x,y,r,wash(x-r*.34,y-r*.36,r*1.55,white,high,mid,low),edge,Math.max(1.4,r*.073));
      oval(x-r*.31,y-r*.43,r*.23,r*.11,'#fffef4bc',null,0,-27);
    };
    function bow(x,y,s,turn=0,kind='rose'){
      const [edge,low,mid,high]=glazes[kind];
      place(x,y,turn,s,s,()=>{
        flip(()=>{
          shape('M2 2Q15 16 17 44L26 33L39 36Q34 16 8 -3Z',line(11,0,22,40,low,high,mid),edge,2.8);
          shape('M2 -6Q45 -42 46 -19Q52 13 42 16Q35 23 3 8Z',line(0,-24,0,20,mid,high,mid,low),edge,2.8);
          pen('M7 0L25 -8M6 3L20 7',low,3.3);
          pen('M27 -16Q32 -20 37 -19',light,3.4);
        });
        dot(0,0,11,kind==='blue'?'rose':'honey');
      });
    }
    function face(y,x=0,span=47,scale=1,kind='soft'){
      place(x,y,0,scale,scale,()=>{
        flip(()=>{
          if(kind==='rest')pen('M'+(span-10)+' -1q10 14 21 -2l4 -3',coffee,4);
          else{
            oval(span,0,9,11.8,line(0,-12,0,11,'#422936','#835047'),coffee,1.8);
            disk(span-2.6,-3.6,3.3,'white');disk(span+2,5,1.7,'#ffc280');
          }
          const q=span+17;
          oval(q,14,24,15,wash(q,13,24,'#ff8888cc','#ffa29966','#ffbeac00'));
          pen('M'+(q-14)+' 16l3 -6m6 6l3 -5m5 5l3 -5','#ee7f70',2.35);
          oval(q+6,9,3.4,1.9,'#fff5d6d6');
        });
        if(kind==='beak'){
          shape('M-19 7Q-1 -9 19 7Q3 23 -14 14Z',line(0,2,0,18,'#fff69b','#ffa65d'),'#a45947',2.4);
          pen('M-8 5L2 3',light,3.2);
        }else{
          pen('M0 10Q-4 22 -15 15M0 10Q4 22 15 15',coffee,3.2);
          shape('M0 4C-9 -1 -13 6 0 12C13 6 9 -1 0 4Z',kind==='tabby'?'#fe8f82':coffee,coffee,1.55);
          oval(-2,5,2.4,1.2,'#ffd3b3');
        }
      });
    }
    function blossom(x,y,scale=1,petal='#fff8df',turn=0){
      place(x,y,turn,scale,scale,()=>{
        for(let i=0;i<6;i++)place(0,0,60*i,1,1,()=>oval(0,-12,7,11,petal,'#be7957',1.45));
        dot(0,0,7,'honey');
      });
    }
    function mouth(w,kind){
      const [edge,low,mid,high,white]=glazes[kind];
      oval(0,325,w,23,line(0,305,0,339,white,high,mid),edge,3.5);
      oval(0,326,w-11,15,line(0,311,0,340,'#613e46',edge,low),edge,2.1);
      pen('M'+(-w+20)+' 318q18 -8 51 -8',light,2.8);
    }
    function rim(w,kind){
      const [edge,,mid,high]=glazes[kind];
      shape('M'+(-w)+' 324C'+(-w+6)+' 355 '+(w-6)+' 355 '+w+' 324L'+w+' 337C'+(w-6)+' 369 '+(-w+6)+' 369 '+(-w)+' 337Z',
        line(-w,324,w,330,mid,high,light,high,mid),edge,2.55);
      pen('M'+(-w+13)+' 339q'+(w-13)+' 28 '+(2*w-26)+' 0',gold,3.6);
    }
    function foot(w=79,kind='cream'){
      const [edge,low,mid,high]=glazes[kind];
      oval(0,478,w,18,line(-w,474,w,476,low,mid,high,mid,low),edge,3.1);
      oval(0,479,w-3,12,gold,edge,1.6);
    }
    function trim(path,r=8){pen(path,'#fffef0b5',r)}
    const rounded='M-94 325C-83 346 84 346 94 325C94 356 129 367 122 425C119 470 64 488 0 488C-70 488 -122 466 -123 420C-128 371 -95 355 -94 325Z';
    const sides='M-103 325C-91 352 91 352 103 325L112 446Q112 491 0 489Q-113 491 -112 446Z';
    if(back){
      oval(7,493,190,18,line(-184,0,200,0,'#aa755200','#bb815f3d','#8549296b','#bb815f38','#aa755200'));
      oval(0,492,112,12,'#8b3f3829');
    }
    switch(id){
      case 'kitten':{
        if(back){foot(72,'rose');mouth(94,'snow');return;}
        flip(()=>{
          paint('M48 348Q92 273 111 279Q119 298 111 393L69 377Z','snow');
          shape('M65 344L102 300Q109 309 101 356Z','#ffa19d','#bb6866',2.8);
        });
        paint(rounded,'snow');
        const p=new Path2D(rounded);
        g.save();g.clip(p);
        shape('M-135 444Q-103 408 -76 398T-33 313H-174Z',enamel('honey'));
        shape('M114 387Q93 406 54 370Q24 352 36 310H178Z',line(36,327,123,390,'#9b7370','#573b47'));
        pen('M-91 355Q-78 377 -67 376M-106 372L-84 389','#d57945',6);
        g.restore();
        trim('M-105 396Q-116 414 -105 429',7);
        face(415,0,45,1.02,'tabby');
        flip(()=>pen('M89 411L133 401M91 424L129 431',coffee,3.1));
        bow(86,347,.68,17);
        break;
      }
      case 'berry':{
        if(back){foot(71,'mint');mouth(89,'mint');return;}
        paint('M-88 326Q0 359 88 326Q126 350 120 398Q101 470 24 488Q0 494 -24 488Q-98 473 -118 398Q-127 350 -88 326Z','rose');
        for(const [y,n] of [[375,6],[408,5],[442,4],[471,2]]){
          for(let i=0;i<n;i++) {
            const x=(i-(n-1)/2)*38;
            oval(x,y-x*x*.0012,4.4,8,'#ffe5a2','#af5146',1.2,x*-.28);
            disk(x-1,y-x*x*.0012-2,1.9,'#fffcee');
          }
        }
        shape('M-119 366Q-102 391 -84 375Q-64 352 -47 386Q-30 405 -18 386Q-6 365 17 385Q51 420 54 378Q64 358 80 374Q107 402 119 366L95 328Q20 359 -95 328Z',
          line(0,339,0,391,'#fffef8','#fff2cd','#ffe4bc'),'#ad5a53',2.6);
        flip(()=>{leaf(2,345,98,100,35,'lilypad');leaf(0,345,138,58,37,'green')});
        blossom(0,344,.96);trim('M-98 382Q-105 391 -94 409');
        break;
      }
      case 'bear':{
        if(back){foot(69,'honey');mouth(94,'cream');return;}
        flip(()=>{dot(90,343,36,'honey');dot(90,343,22,'cream')});
        paint(rounded,'honey');oval(0,430,46,34,enamel('cream',66,-2,405),'#c58050',2.2);
        face(409,0,52,1.04);trim('M-99 382Q-113 401 -109 414',7);
        // 蜂蜜勺和一只停在耳边的小蜜蜂。
        place(82,351,24,1,1,()=>{
          flip(()=>oval(9,-17,9,15,'#fff8dee5','#a8694d',2.1,28));
          oval(0,0,25,17,'#ffd761','#663b2f',3);
          pen('M-3 -15L-3 15M10 -12L10 13',coffee,6.5);
          disk(-17,-1,3.1,coffee);oval(-11,7,5,3,'#f48472');pen('M25 0L35 -4',coffee,2.8);
        });
        blossom(-83,348,.78);
        break;
      }
      case 'shell':{
        if(back){foot(75,'lilac');mouth(95,'blue');return;}
        for(const deg of [-47,47,-25,25,0])place(0,479,deg,1,1,()=>{
          const dark=Math.abs(deg)===47,mid=Math.abs(deg)===25;
          const h=dark?163:mid?166:147;
          const w=dark?46:51;
          const hue=dark?'blue':mid?'lilac':'rose';
          const [edge,,m,bright,white]=glazes[hue];
          shape('M-8 1Q-'+w+' -53 -'+w+' -119Q-'+w+' -'+h+' 0 -'+h+'Q'+w+' -'+h+' '+w+' -119Q'+w+' -47 8 1Z',
            line(-w,-90,w,-116,m,bright,white,bright,m),edge,3.6);
          trim('M-12 -23Q-22 -60 -29 -103',4);
          pen('M14 -23Q29 -82 27 -112',edge+'66',3);
          oval(-20,-h+19,12,5,light,null,0,-19);
        });
        flip(()=>{
          for(let i=1;i<=4;i++)dot(12+i*18,481-i*i*1.25,10-i,'snow');
        });
        dot(0,468,23,'snow');twinkle(-13,444,12,light);
        break;
      }
      case 'can':{
        if(back){
          foot(88,'mint');
          pen('M87 358C189 285 202 447 74 446','#367575',29);
          pen('M87 358C189 285 202 447 74 446','#83d4be',22);
          pen('M106 346Q148 327 155 365','#fffdea',5);
          paint('M-80 468Q-124 453 -180 352L-169 343Q-130 388 -74 392Z','mint');
          place(-179,346,-32,1,1,()=>{
            paint('M-9 16L-39 -11Q0 -26 38 -11L10 16Z','honey');
            oval(0,-12,39,11,light,'#a65f4b',3);
            for(let i=-2;i<=2;i++)disk(i*11,-12,2.4,coffee);
          });
          mouth(91,'mint');return;
        }
        paint('M-91 324Q0 362 91 324L103 456Q101 487 0 487Q-103 487 -103 456Z','mint');
        rim(92,'mint');pen('M-101 448Q0 490 101 448',gold,7);
        trim('M-75 365L-81 431',8);
        for(const side of [-1,1])leaf(0,426,side*74,60,26,'green',side);
        blossom(0,400,1.46);blossom(51,417,.68);blossom(-49,417,.68);
        bow(76,353,.62,11,'honey');
        break;
      }
      case 'cloud':{
        if(back){foot(71,'snow');mouth(92,'snow');return;}
        flip(()=>{oval(103,384,29,52,enamel('cream',77,87,372),'#996254',3.7,-33);oval(110,382,16,33,'#faa5a0',null,0,-35)});
        paint('M-104 372Q-131 349 -107 326Q-89 316 -66 336Q0 351 73 333Q118 314 116 365Q143 386 119 421Q136 456 93 464Q70 493 36 480Q0 505 -36 480Q-77 493 -94 464Q-137 455 -119 422Q-146 385 -104 372Z','snow');
        oval(0,409,87,61,wash(-12,380,106,'#fff6dc','#ffd3af','#eeac91'),'#b36859',3.2);
        face(408,0,42,1,'rest');
        for(let i=-2;i<=2;i++)dot(i*32,354-2*i*i,25,'snow');
        bow(-69,361,.73,-18,'blue');
        break;
      }
      case 'apple':{
        if(back){
          foot(69,'coral');
          pen('M85 374C162 289 212 433 91 438','#963a46',30);
          pen('M85 374C162 289 212 433 91 438','#f17065',23);
          pen('M115 352Q147 337 160 373','#fff4d7',5);
          paint('M-96 443C-170 429 -132 372 -204 346L-177 329C-155 345 -145 341 -126 365Q-112 382 -65 380Z','coral');
          oval(-193,337,24,8,'#722e36','#a95b44',3.7,-26);
          pen('M-208 346Q-190 349 -170 331',gold,6);
          mouth(88,'cream');return;
        }
        paint('M-88 324Q-6 353 90 324C162 351 122 510 17 484Q0 478 -22 485C-131 510 -154 344 -88 324Z','coral');
        rim(89,'cream');leaf(16,348,115,82,43,'green');leaf(21,345,-128,68,26,'lilypad',-1);
        trim('M-99 364Q-118 392 -105 417',10);
        oval(0,418,51,43,line(0,369,0,465,'#ffd698','#fff6c9','#ffdb90'),'#953040',3.7);
        for(const side of [-1,1])oval(15*side,422,5.4,11,coffee,null,0,side*-21);
        pen('M0 388Q-3 373 12 368',coffee,6);leaf(0,387,-61,29,20,'green');
        break;
      }
      case 'night':{
        if(back){
          foot(67,'twilight');mouth(93,'twilight');
          // 半月环绕瓶盖，两颗金星悬在月牙下面。
          shape('M-90 447C-195 422 -189 309 -98 292C-181 356 -73 464 -21 372Q-4 460 -90 447Z',
            line(-162,320,-71,429,'#fff4bb','#ffd78d','#c87557'),'#995044',3.2);
          break;
        }
        paint('M-94 325Q0 356 94 325C93 367 134 391 107 444Q86 491 0 487Q-86 491 -107 444C-134 391 -93 367 -94 325Z','twilight');
        rim(93,'twilight');
        for(const [x,y,r] of [[-78,398,7],[86,413,9],[62,430,4],[-53,448,7],[51,384,5],[-3,467,5],[-60,365,5]])twinkle(x,y,r,'#ffdfa2');
        shape('M13 367C-50 397 -4 458 47 421C22 481 -64 447 -41 395Q-24 360 13 367Z',
          line(-40,381,30,434,'#ffdf86','#ffedbb','#f5af65'),'#ffdf9e',2);
        twinkle(20,397,18,light);pen('M74 349Q98 386 127 394',gold,3.2);
        twinkle(128,395,17,'#ffe3a2');dot(103,378,6,'honey');
        trim('M-87 373L-96 388',6);
        break;
      }
      case 'basket':{
        if(back){
          const handle=small?'M-107 398C-185 159 185 159 107 398':'M-107 398C-202 56 202 56 107 398';
          pen(handle,'#975445',23);pen(handle,'#e6a86d',16);pen(handle,'#ffdf9c',6);
          mouth(111,'honey');return;
        }
        const body='M-111 326Q-1 364 111 326L101 452Q89 493 0 492Q-89 493 -101 452Z';
        paint(body,'honey');
        g.save();g.clip(new Path2D(body));
        for(let x=-105;x<130;x+=24){
          pen('M'+x+' 348l'+(-x*.18)+' 147','#955141',10);
          pen('M'+x+' 348l'+(-x*.18)+' 147','#ffce81',6);
        }
        for(let i=0;i<=8;i++){
          const y=347+i*15,thread='M-119 '+y+'q119 43 238 0';
          pen(thread,'#ac684b',13);
          pen(thread,line(-114,y,111,y,'#bd7545','#ffce8e','#ffe59d','#f3c484','#c68651'),9);
          g.save();g.setLineDash([12,12]);g.lineDashOffset=(i%2)*12;
          pen(thread,'#99553250',8);g.restore();
        }
        g.restore();
        rim(111,'cream');bow(0,355,1.02,4,'mint');
        flip(()=>{leaf(66,387,49,46,25,'green');leaf(23,415,108,57,25,'lilypad',-1);blossom(75,386,.84);blossom(46,427,.61)});
        break;
      }
      case 'capy':{
        if(back){foot(73,'honey');mouth(94,'honey');return;}
        flip(()=>{oval(82,347,24,33,'#bc7753','#7e4436',3.7,42);oval(82,347,12,22,'#794335',null,0,42)});
        paint('M-95 325Q0 354 95 325C86 351 140 367 113 450C90 507 -98 507 -114 450C-139 365 -83 351 -95 325Z','honey');
        oval(0,432,44,30,line(-33,411,36,456,'#c18464','#995744'),'#844438',2.7);
        flip(()=>{pen('M40 400Q54 396 66 400M7 426L13 421',coffee,4);oval(71,418,16,9,'#ffab89ad')});
        pen('M0 424L0 440M-14 445Q-3 444 0 440Q7 445 14 445',coffee,3.4);
        dot(2,335,34,'honey');oval(3,334,32,26,wash(-8,322,51,'#ffe181','#ffac4d','#ec7633'));
        leaf(9,308,59,41,20,'green');pen('M0 310L11 305','#587742',3);
        trim('M-15 320L-9 315',5);trim('M-99 399L-101 411',6);
        break;
      }
      case 'cake':{
        if(back){foot(103,'rose');mouth(103,'cream');return;}
        paint(sides,'cream');
        for(const y of [390,433]){
          const band='M-108 '+y+'Q0 '+(y+46)+' 108 '+y;
          pen(band,'#c36f55',21);pen(band,'#fff0cf',16);pen(band,'#f5777d',8);
        }
        shape('M-109 322Q0 362 109 322L119 355Q117 391 89 374Q69 365 62 393C58 412 37 408 35 390Q32 376 10 387Q-8 397 -22 381Q-46 369 -52 403Q-71 440 -81 383Q-85 364 -103 385Q-124 390 -119 350Z',
          line(0,336,0,413,'#fffdf3','#fff4d8','#ffd49a'),'#b7705a',3.1);
        for(const [x,y] of [[-79,331],[-40,338],[1,339],[42,338],[81,331]])dot(x,y,24,'snow');
        pen('M51 354Q46 316 91 301Q80 332 84 350','#526c48',3);leaf(91,303,55,46,24,'green');
        dot(49,355,18,'coral');dot(86,351,19,'coral');
        bow(-19,436,.74,-13);
        break;
      }
      case 'cabin':{
        if(back){foot(105,'cream');mouth(89,'rose');return;}
        paint('M-106 374H106V467Q101 491 0 491Q-101 491 -106 467Z','cream');
        for(let row=0;row<4;row++)pen('M-103 '+(398+row*20)+'q110 12 206 0','#b25b3840',2.8);
        paint('M-87 323Q0 356 87 323L136 392Q0 417 -136 392Z','coral');
        for(let i=-3;i<=3;i++)pen('M'+(23*i)+' 344l'+(i*8)+' 50','#be4559',2.5);
        shape('M-96 318Q-83 335 0 336Q80 336 96 318Q133 350 137 381Q131 404 111 387Q93 377 86 395Q72 427 56 397Q44 378 24 398Q-1 416 -20 397Q-41 374 -50 398Q-69 416 -79 392Q-90 373 -106 390Q-148 409 -130 370Q-111 322 -96 318Z',
          line(0,339,0,404,'#ffffff','#fffcf0','#cae4fc'),'#826586',3);
        shape('M-24 489V451C-24 413 24 413 24 451V489Z',enamel('mint',65,0,440),'#744742',3.5);
        dot(11,465,4,'honey');
        flip(()=>{
          shape('M43 425H86V460H43Z',line(0,425,0,461,'#fff397','#ffb453'),'#974e45',4);
          pen('M64 426V459M44 441H85','#a05b51',3.1);
          pen('M40 463H89','#ba6367',6);
        });
        twinkle(0,398,15,'#ffcc6c');
        break;
      }
      case 'sailor':{
        if(back){flip(()=>dot(53,480,21,'honey'));mouth(94,'blue');return;}
        paint(rounded,'blue');
        shape('M-90 401C-79 361 -34 352 0 383C38 350 76 363 88 397C122 477 45 487 0 487C-71 487 -117 466 -90 401Z',
          enamel('snow',139,-14,377),'#655384',3.2);
        face(409,0,44,1,'beak');
        flip(()=>{paint('M101 401Q131 452 104 463Q73 449 78 411Q87 397 101 401Z','blue');pen('M98 408Q115 438 107 454','#fff2cc',4.6)});
        rim(94,'snow');bow(57,348,.73,17);
        break;
      }
      case 'parcel':{
        if(back){mouth(106,'lilac');return;}
        paint('M-110 336Q0 364 110 336V464Q110 479 101 481Q0 497 -101 481Q-110 479 -110 464Z','lilac');
        g.save();g.clip(new Path2D('M-106 363H106V471H-106Z'));
        for(let x=-90;x<=90;x+=23)for(let y=379;y<474;y+=23)disk(x,y,3.2,'#fff7d8a8');
        g.restore();
        paint('M-121 324Q0 351 121 324V366Q5 397 -121 366Z','rose');
        pen('M-117 357Q0 386 117 357',gold,5);
        shape('M-21 339H21V487H-21Z',line(-21,367,22,387,'#de6379','#ffc9c3','#ff9ba9','#ea7589'),'#a04663',2.9);
        pen('M-13 358V483M13 351V482','#ffefcc',2.8);
        bow(0,365,1.3);
        flip(()=>{leaf(42,446,74,45,23,'green');blossom(61,434,.61,'#ffdcdd')});
        break;
      }
    }
  }
  function thumbnail(canvas,id,month){
    const g=canvas.getContext('2d'),unit=canvas.width/430;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,canvas.width,canvas.height);
    g.setTransform(unit,0,0,unit,220*unit,-198*unit);
    for(const back of [true,false]){
      if(id==='bunny'||!find(id))rabbitFlowers.pot(g,back,month);
      else atelier(g,back,id,month,true);
    }
  }
  return {all,free,paid,find,starts,count,owns,next,atelier,thumbnail};
})();
