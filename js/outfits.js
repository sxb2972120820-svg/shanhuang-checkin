// id 为已发布的衣橱编号，保留顺序、中文名和获得状态。
const outfits = (() => {
  'use strict';

  const {path,patch,line,spot,oval,at,repeat,pair,glow,edge,colors,
    bow,heart,flower,star,leaf,sprig,strawberry,cherries,butterfly,
    cloth,littleButton,arms,top,collar,placket,belt,skirt,shorts,pants,socks,shoes,catalog}=tailor;
  const styles=[];
  const regular='-20 326 896 784', long='-130 313 1120 980', gown='-378 300 1616 1414';
  function design(id,name,draw,frame=regular) { styles.push({id,name,draw,frame}); }

  const clip=(shape,k=.9,tilt=24)=>at(502,209,shape,k,tilt);
  const tie=(color,trim='gold',extra='')=>at(403,535,bow(color,trim,true)+extra,.89,12);
  const pin=(shape,k=.85)=>at(534,532,shape,k,11);
  const badge=(shape,x=443,y=730,k=.9)=>at(x,y,shape,k,5);
  const beltBow=(color,trim,motif='')=>badge(bow(color,trim,true)+at(0,0,motif,.6),452,728,1.42);
  const lace=(x,y,w,n=12)=>repeat(n,i=>oval(x+(i+.5)*w/n,y+Math.sin((i+.5)*Math.PI/n)*12,w/n*.56,9,'milk','#c59591',1.4));
  const number=path('M419 521L509 524L508 545L460 628L424 626L474 551L420 550Z','pearl','#216571',3)+
    line('M426 531L496 533L447 616','#377886',3);
  const trainers=(color,high=false)=>socks('milk',color,high)+shoes('milk',color,'sport');
  const mary=(color,high=false)=>socks('milk',color,high)+shoes(color,'milk')+at(346,1629,bow(color),.67)+at(613,1620,bow(color),.69,-9);

  // 01–06  果园和球场
  design('berry','莓莓甜心',()=>({
    body:top('petal','milk','puff','dots')+collar('milk','berry')+placket('berry')+
      pin(strawberry(),1.05)+at(473,478,bow('berry','gold',true),.89),
    waist:skirt('petal','milk','flare','',strawberry())+belt('berry')+beltBow('berry','milk',heart('gold')),
    head:clip(bow('berry','gold',true)+at(0,-4,strawberry(),.73),1.08),
    braid:tie('berry','milk'),feet:mary('berry')
  }));
  design('mint','薄荷球衣',()=>({
    body:top('mint','navy','short','pin')+collar('milk','navy','sport')+
      line('M299 452L315 425M560 458Q592 466 605 496','#27597d',10)+number+pin(star('sun'),.67),
    waist:shorts('navy','mint')+belt('navy','mint')+badge(bow('milk','mint',true),442,734,.65)+at(510,940,star('mint'),.84),
    head:clip(star('mint')+at(25,22,star('milk'),.58)),braid:tie('navy','mint'),feet:trainers('mint',true)
  }));
  design('daisy','柠檬雏菊',()=>({
    body:top('milk','butter','puff')+collar('milk','sun')+
      cloth('M332 425L366 409L399 520L513 529L538 437L565 448L539 693L336 703L343 585L357 539Z','butter')+
      littleButton(376,542,'caramel',10)+littleButton(525,548,'caramel',10)+pin(flower('milk','sun'),.88)+
      path('M418 591Q450 604 494 593L483 641Q436 674 408 635Z','butter')+at(447,622,flower(),1.12),
    waist:skirt('butter','milk','bell','',flower())+belt('sun','milk')+badge(flower(),448,736,1.32),
    feet:mary('cream'),head:clip(sprig()+at(-28,-9,flower(),.69)+at(25,14,flower(),.7)+flower('milk','sun')),
    braid:tie('sun','cream',flower('milk','sun'))
  }),long);
  design('ocean','海盐水手',()=>({
    body:top('pearl','navy')+collar('navy','milk','sailor')+
      line('M438 498L470 530L500 495','#f4fafc',5)+at(469,517,bow('red','gold',true),1.18,7)+pin(star('gold'),.67),
    waist:skirt('navy','milk','pleat')+belt('navy','pearl')+littleButton(372,720,'gold',9)+littleButton(508,736,'gold',9),
    feet:mary('navy',true),head:clip(bow('navy','gold',true)+at(0,0,star(),.58),1.03),braid:tie('navy','milk')
  }));

  const wrap=(color,trim,detail='')=>cloth('M340 496Q381 516 460 571Q516 529 576 506L566 610L539 679L535 733L342 725L351 655Z',color)+
    line('M349 512Q403 544 451 583L565 517',colors[trim][2],6)+
    patch('M420 605L350 647L428 620L373 674L463 616L543 632L485 611L562 569',edge(color),.22)+detail;
  const ankle=(color)=>shoes(color,'milk')+
    line('M317 1519L373 1566L322 1600M364 1510L320 1565L370 1598M568 1512L627 1541L581 1602M611 1498L570 1552L623 1591',colors[color][2],7)+
    at(340,1595,bow(color,'milk',true),.68,12)+at(601,1593,bow(color,'milk',true),.72,-18);
  const stars=(color='milk')=>repeat(5,i=>at(340+i*49,869+i%3*41,star(color),.38+i%2*.28,13*i));

  design('lilac','星光芭蕾',()=>({
    body:top('pearl','lilac','puff')+wrap('lilac','pearl',badge(star('gold'),454,566,1.06))+
      line('M428 478L510 610M515 474L416 604','#fff7eacc',4),
    waist:skirt('lilac','pearl','flare')+skirt('silk','pearl','tutu')+stars('gold')+
      belt('violet','lilac')+badge(bow('lilac','gold',true),384,718,1.33),
    feet:socks('pearl','lilac')+ankle('lilac'),
    head:clip(star('gold')+at(-32,1,glow(0,0,1.3))+at(25,29,star('lilac'),.71)),braid:tie('lilac','milk',star())
  }));

  function straps(color,trim,cut='normal') {
    const over='M330 419L360 409L386 537L509 551L541 440L567 451L541 566L530 730L339 714L351 620L344 553L356 542Z';
    return cloth(over,color,cut==='denim'?'weave':'')+
      line('M341 422L370 554Q411 540 522 560L554 449','#fff7ebb3',3,'6 4')+
      littleButton(372,553,trim,10)+littleButton(519,566,trim,10)+
      path('M397 582Q441 592 487 587L484 647L441 662L399 642Z',color,edge(color),2)+
      line('M405 595L407 634L442 654L477 642L480 595',colors[trim][2],3,'6 4');
  }
  design('peach','蜜桃背带',()=>({
    body:top('milk','peach','short','pin')+straps('peach','butter')+badge(heart('pink'),445,620,.91),
    waist:shorts('peach','milk','denim')+belt('peach','butter')+badge(heart('milk'),509,828,1.45)+
      line('M407 731L394 893Q460 906 465 839','#fff8d9',3,'8 5'),
    head:clip(bow('peach','milk',true)+at(0,0,heart('milk'),.7)),
    braid:tie('peach','milk'),feet:trainers('peach')
  }));

  // 07–12  学院、街舞和晨跑
  function beret(color,extra='') {
    return at(452,144,path('M-109-5Q-90-61-23-52Q42-59 82-41Q121-20 108 38Q99 61 64 44Q-7 12-104 19Z',color)+
      patch('M-103-4Q14-54 94-25Q34-51-25-45Q-68-46-103-4','#fff8ec',.35)+
      path('M-89 3Q34-12 96 38L86 58Q26 12-94 19Z',color)+
      line('M-2-50Q-4-60 4-65',edge(color),9)+at(74,21,extra,.88),1,14);
  }
  const vest=(color,trim)=>cloth('M345 417L389 404L461 537L516 423L562 452Q539 499 575 572L539 684L542 733L338 714L348 652L332 584Q366 506 345 417Z',color,'knit',.12)+
    line('M384 419L459 551L525 433M347 671Q438 701 532 686',colors[trim][2],8)+
    line('M378 432L458 565L532 448','#ffffff99',4);
  design('cocoa','可可学院',()=>({
    ...arms('milk','cream'),
    body:top('milk','cream','long')+collar('milk','cream')+vest('cocoa','butter')+at(469,481,bow('wine','gold',true),1.03,8)+
      at(523,571,star('gold'),.65),
    waist:skirt('cream','butter','pleat','plaid')+belt('cocoa','butter')+
      path('M411 701L468 704L466 745L408 741Z','gold')+path('M421 713L455 716L454 734L420 732Z','cocoa'),
    head:beret('cream',bow('wine','gold',true)),braid:tie('wine'),feet:mary('cocoa',true)
  }));
  design('cherry','樱桃格裙',()=>({
    body:top('milk','red','puff')+straps('red','milk')+collar('milk','red')+badge(cherries(),445,613,1.14),
    waist:skirt('milk','milk','flare','gingham')+belt('red')+
      beltBow('milk','berry',cherries())+at(512,918,cherries(),1.05,14),
    feet:mary('red'),head:clip(bow('red','berry')+at(15,25,cherries(),.92),1.08),
    braid:tie('red','milk')
  }));
  const tennis=spot(0,0,26,'sun','#aa7832',2.5)+line('M-22-10Q-2-9 1-25M-5 25Q1 3 24 5','#fffaf2',5)+spot(-6,-8,3);
  const visor=(color,trim)=>at(407,182,path('M-120 4Q-45-71 93-19L120 29Q25 12-100 56Z',color)+
    path('M-100 36Q-24 5 107 15Q179 28 138 43Q80 21 1 36L-44 51Z',trim)+
    line('M-87 38Q42 1 136 36','#fffcf4',3.4)+at(70,-3,tennis,.67),.95,-11);
  design('tennis','蓝莓网球',()=>({
    body:top('mist','blue','short')+collar('pearl','cobalt','sport')+
      line('M501 475L483 561M528 464L507 568','#5268a6',5)+
      line('M347 624Q441 651 548 635','#fff8ee',9)+pin(tennis,.74),
    waist:skirt('pearl','cobalt','tennis')+belt('cobalt','milk')+badge(tennis,488,737,.78),
    head:visor('pearl','cobalt'),braid:tie('blue','pearl'),feet:trainers('cobalt')
  }));
  function jacket(color,trim,inner='milk') {
    return top(inner,trim,'long','',color)+
      cloth('M403 389L426 514L412 747Q373 750 312 722L337 676L321 564L347 423Z',color)+
      cloth('M502 405L560 443Q598 508 572 605L543 667L558 745Q510 757 478 751L481 606L510 490Z',color)+
      line('M403 400L426 514L412 742M504 421L510 490L481 606L479 747',colors[trim][2],8)+
      path('M320 703L415 723L409 758L308 730ZM478 721L552 715L555 751L477 757Z',trim)+
      line('M331 631L376 671M542 635L508 677','#fffaf595',7);
  }
  function phones(color,trim) {
    return line('M303 336Q218 184 369 138Q519 107 532 294',edge(color),15)+
      line('M304 335Q222 188 367 143Q515 111 532 294',colors[color][2],9)+
      [[311,339,-14],[519,295,18]].map(([x,y,a])=>at(x,y,oval(0,0,30,44,trim,edge(trim))+
        oval(-4,0,24,33,color,edge(color))+at(-6,1,star('milk'),.67),1,a)).join('');
  }
  const bolt=path('M-16-30L13-28L-3-5L22-6L-14 32L-4 6L-23 8Z','sun','#915329',2);
  const cargo = (color,trim) =>
    path('M265 970L359 980L354 1074L270 1065ZM495 995L601 982L600 1058L517 1071Z',color)+
    path('M264 962L365 970L358 1002L265 994ZM494 988L600 975L604 1000L503 1017Z',trim)+
    littleButton(321,988,'gold')+littleButton(543,998,'gold');
  design('dance','香芋街舞',()=>({
    ...arms('lilac','plum'),body:jacket('lilac','plum')+pin(heart('violet'))+at(460,505,star('plum'),.82),
    legs:pants('plum','lilac')+cargo('violet','lilac'),
    waist:at(437,725,bow('violet','pearl',true),.78),
    feet:shoes('milk','lilac','sport'),head:phones('lilac','plum'),braid:tie('violet','pearl')
  }),gown);
  const snowflake=repeat(6,i=>at(0,0,line('M0 0V-32M-10-24L0-13L10-24','#5086a7',8)+
    line('M0 0V-32M-10-24L0-13L10-24','#fffffa',5),1,i*60));
  const muff=(color,trim)=>cloth('M376 379Q448 403 493 379L517 430L500 459Q467 484 391 443Z',color,'knit')+
    path('M491 453L528 432Q538 514 563 580L507 595L493 505Z',color)+
    line('M503 564L556 551M505 575L559 562',colors[trim][2],6);
  design('snow','初雪滑行',()=>({
    ...arms('aqua','pearl'),
    body:jacket('aqua','pearl','blue')+line('M357 522L391 557M513 561L571 508','#fff',20)+muff('pearl','blue')+
      at(535,529,snowflake,.67),legs:pants('blue','pearl','jog')+cargo('aqua','pearl'),
    head:beret('aqua',snowflake)+spot(454,80,32,'pearl','#7592b0',2),
    feet:shoes('pearl','aqua','boot'),braid:tie('aqua','pearl')
  }),gown);
  design('sprint','珊瑚晨跑',()=>({
    body:top('sunset','milk','short','pin','peach')+collar('milk','peach','sport')+
      patch('M350 575L425 617L564 536L554 586L417 662L342 610','#fffbef',.85)+
      pin(bolt,.78)+badge(heart('red'),453,513,.62),
    waist:shorts('midnight','peach')+belt('peach','milk')+at(507,911,bolt,1.13,13),
    head:clip(bow('red','gold')+at(2,0,bolt,.68)),braid:tie('peach'),feet:trainers('peach')
  }));

  // 13–18  午后出门
  const wing=path('M0 11Q16-41 68-42Q70-25 53-20Q71-17 45-4Q60 6 35 10Q28 24 0 11Z','pearl','#8462b0',3)+
    line('M16 0L51-24M23 5L48-9','#ae83d9',3);
  design('skate','虹彩轮滑',()=>({
    ...arms('opal','lilac'),body:jacket('opal','lilac','violet')+pin(star('pearl'))+
      line('M328 600L409 650M487 648L561 621','#fff8f7',14),
    waist:skirt('violet','aqua','pleat')+belt('opal','milk')+badge(star('milk'),467,730,.93),
    feet:socks('lilac','mint',true)+shoes('violet','aqua','skate'),
    head:clip(wing+at(6,0,heart('pink'),.91),.97,0),braid:tie('lilac','aqua')
  }));
  design('denim','晴天牛仔',()=>({
    body:top('milk','sun','short')+straps('denim','butter','denim')+badge(flower('sun','cocoa'),443,617,.98),
    waist:shorts('denim','butter','denim')+belt('denim','butter')+littleButton(437,732,'gold',10)+
      line('M438 766L426 898L463 863M282 843L302 810M510 845L542 823','#fff3b3',3,'6 5'),
    feet:trainers('blue'),head:clip(bow('sun','cocoa')+at(0,0,flower('sun','cocoa'),.85)),
    braid:tie('denim','gold')
  }));

  const duck=oval(0,9,27,20,'sun','#aa6b2f')+spot(6,-9,21,'butter','#ad772b')+
    spot(12,-12,3.4,'#553627')+oval(23,-4,12,6,'orange','#aa6625')+oval(-13,7,15,10,'butter');
  const hood=(color)=>cloth('M334 411Q271 414 252 373Q215 244 283 160Q317 117 393 118Q559 112 584 268Q601 354 548 458Z',color);
  const pocket=(x,y,color,detail)=>at(x,y,path('M-32-29H32L35 13Q29 38-3 35Q-34 34-34 10Z',color)+
    line('M-27-14L-27 11Q-20 29 5 27L29 14V-12','#fff9ecc4',2,'4 5')+at(-1,2,detail,.7),1,9);
  design('rain','小鸭雨衣',()=>({
    ...arms('sun','orange'),back:hood('butter'),
    body:top('sun','orange','long')+collar('butter','orange')+placket('cream')+pin(duck),
    waist:skirt('sun','orange','coat')+path('M342 677Q423 699 540 687L554 741Q424 742 327 716Z','sun')+
      line('M461 701L452 1005','#fff2ac',5)+pocket(325,854,'butter',duck)+pocket(511,880,'butter',heart('orange'))+
      repeat(5,i=>littleButton(457-2*i,722+62*i,'orange',9)),
    head:clip(duck,1.05,12),braid:tie('orange','milk'),feet:shoes('sun','orange','boot')
  }));
  const teacup=path('M14-4Q38-9 27 9Q23 17 6 13Z','gold')+
    path('M-23-8H20Q21 24 0 23Q-23 22-23-8Z','milk')+oval(-2,-7,21,6,'cocoa','#996036')+
    line('M-9-20Q-21-29-7-38M6-16Q17-28 7-33','#f6e5bf',4);
  design('matcha','抹茶茶会',()=>({
    body:top('moss','milk','puff','weave')+vest('pine','butter')+collar('milk','pine')+
      at(467,499,bow('moss','gold',true),1.14)+pin(teacup,.68),
    waist:skirt('pine','milk','tea','',flower('milk','butter'))+
      cloth('M359 731Q461 747 515 740L543 988Q496 1041 396 1021Q274 1019 296 949Z','milk','pin')+
      line('M314 974Q418 1044 536 987','#97ae88',7)+at(420,936,teacup,1.52)+
      belt('moss','butter')+badge(bow('milk','gold',true),502,741,1.36),
    head:clip(sprig()+bow('pine','gold',true)+at(0,-17,teacup,.76)),braid:tie('pine'),feet:mary('pine')
  }),long);
  const envelope=path('M-32-22H32V20H-32Z','milk','#975b4a')+
    line('M-30 18L-8 0M10 0L30 18M-30-18L0 3L31-18','#b5815c',3)+at(0,3,heart('red'),.47);
  const bag=(color,mark)=>line('M359 432Q392 559 516 700L542 742','#6a3e39',20)+
    line('M359 432Q392 559 516 700L542 742',colors[color][2],14)+
    at(530,731,path('M-75-45Q-74-59-52-51H56Q75-57 77-30L72 56Q7 70-80 50Z',color)+
      path('M-76-50Q0-62 79-48L75 6Q-8 22-78 6Z',color)+
      line('M-63-35Q4-43 62-35','#ffecbc',3,'6 4')+at(0,4,mark,1.13),1,-12);
  design('mail','森林邮差',()=>({
    ...arms('pine','cream'),body:top('pine','cream','long')+collar('butter','cocoa')+placket('gold'),
    waist:skirt('cocoa','cream','pleat')+belt('cocoa','cream')+littleButton(409,718,'gold',15),
    bag:bag('caramel',envelope),head:beret('pine',envelope),feet:shoes('cocoa','cream','boot'),braid:tie('cream','cocoa')
  }));
  const palette=path('M-33-13C-3-53 43-14 31 8Q22 23 16 16Q-7 1-1 23Q-4 40-28 20Q-44 2-33-13Z','butter','#a87042')+
    ['#db5171','#fd9a4c','#69b482','#68a6eb','#b995d1'].map((c,i)=>spot(24*Math.cos(i*.74+2.84),22*Math.sin(i*.74+2.84),6,c)).join('')+
    line('M-14 19L18-13','#a06441',5)+path('M14-11Q16-28 35-34Q29-13 14-11Z','pink');
  design('artist','调色盘',()=>({
    foreL:arms('pearl','blue').foreL,body:top('pearl','blue','long','pin')+straps('denim','butter','denim')+
      at(437,612,palette,1.1),
    waist:skirt('denim','butter','tea','weave')+belt('denim','butter')+pocket(343,923,'denim',flower())+
      repeat(12,i=>spot(320+i*18,1001+Math.cos(i*2.43)*66,5+4*Math.sin(i*1.71),['#f39790','#fffac0','#a6d5e4','#feefe6'][i%4])),
    foreR:arms('pearl','blue').foreR+spot(588,736,11,'sun')+spot(626,815,9,'violet')+spot(615,790,6,'mint'),
    head:beret('red',star()),braid:tie('red'),feet:trainers('denim')
  }),long);
  const bear=pair(spot(22,-17,13,'caramel','#894434')+spot(22,-17,6,'blush'))+
    oval(0,0,28,26,'cream','#99573c')+pair(spot(11,-3,3,'#572f34'))+
    oval(0,9,13,9,'ivory')+oval(0,5,5,4,'cocoa');
  design('teddy','焦糖小熊',()=>({
    ...arms('cream','cocoa'),back:hood('cream'),body:jacket('cream','cocoa','butter')+
      at(456,557,bear,1.15)+pin(heart('butter'),.62),
    waist:shorts('cocoa','cream','denim')+pocket(327,874,'cream',bear),
    feet:shoes('caramel','butter','boot'),head:clip(bow('cocoa','gold',true)+at(4,0,bear,.84)),
    braid:tie('cream','cocoa',at(1,2,bear,.67))
  }));

  // 20–24  舞会和花园
  const rose=(color='red')=>repeat(6,i=>at(0,0,oval(0,-14,14,18,color,edge(color),2),1,i*60))+
    spot(0,0,20,color,edge(color),2)+line('M-12-9Q11-22 14 3Q5 20-9 7Q-16-3-2-5Q10-7 2 4','#fff5e6b0',3);
  const roses=sprig()+at(-30,8,rose('blush'),.68)+at(31,3,rose('wine'),.73)+rose();
  const festoon=(color='gold',y=796)=>repeat(4,i=>at(280+89*i,y+36*Math.sin((i+.5)*Math.PI/4),
    line('M-44-25Q0 54 45-23',colors[color][1],4)+repeat(9,j=>spot(-39+10*j,14-.02*(j*10-40)**2,4.5,'milk',edge(color),1.2))+
    at(0,23,heart(color),.48),1,13-i*8));
  design('rose','玫瑰舞会',()=>({
    body:top('wine','gold','puff','','red')+wrap('bloom','gold')+
      at(481,472,roses,.97,11)+line('M429 612Q450 641 500 626M391 638Q451 668 514 645','#ffdb8e',4),
    waist:skirt('bloom','gold','gown','',rose('blush'))+skirt('wine','red','tea')+
      festoon('gold',930)+belt('wine','gold')+at(355,729,roses,1.4,-9),
    feet:shoes('wine','gold'),head:clip(roses,.94),braid:tie('wine','gold',at(0,0,rose(),.7))
  }),gown);


  function wings(color,lower) {
    const art=path('M-68 43C-206-263-381-307-328-135Q-315-23-184 23C-415 23-274 258-188 192Q-93 155-68 43Z',color,edge(lower),4)+
      path('M-130 65Q-293-4-266 126Q-204 209-130 65Z',lower)+
      line('M-108 41Q-203-127-313-192M-157 14Q-258-107-303-77M-122 60L-242 147','#fff8eeaa',6)+
      spot(-275,-124,20,'#fffdf392')+spot(-304,-164,8,'#fffdf387');
    return at(429,554,'<g opacity=".76">'+pair(art)+'</g>',.98);
  }
  const butterflyPin=butterfly('lilac','aqua');
  design('violet','蝶舞花园',()=>({
    back:wings('lilac','aqua'),body:top('lilac','aqua','puff')+
      wrap('opal','pearl')+at(455,557,butterflyPin,1.32)+pin(glow(0,0,1.2)),
    waist:skirt('lilac','aqua','tea','',butterflyPin)+skirt('silk','lilac','tutu')+
      belt('lilac','pearl')+badge(butterflyPin,464,726,1.47),feet:ankle('lilac'),
    head:clip(butterflyPin,1.1),braid:tie('mint','pearl',at(0,0,butterflyPin,.64))
  }),long);
  const bee=pair(oval(12,-12,14,18,'milk','#bd9237'))+
    oval(0,8,24,17,'sun','#924417')+line('M-10-7Q-1 10-9 23M5-7Q14 8 5 23','#734437',6)+spot(16,6,3,'#3b2022');
  design('honey','蜂蜜花房',()=>({
    back:wings('pearl','butter'),
    body:top('butter','cocoa','puff','dots')+wrap('sun','milk')+collar('milk','sun')+
      line('M350 602Q440 635 557 614M346 655Q431 672 542 652','#915037',17)+pin(bee,.92),
    waist:skirt('sun','cream','bell','',flower('milk','sun'))+belt('cocoa','butter')+
      badge(flower('ivory','sun'),492,736,1.54),head:clip(flower('milk')+at(35,-10,bee,.81)),
    feet:mary('cream',true),braid:tie('sun','milk',at(0,0,bee,.81))
  }),long);
  const shell=path('M-11 19C-57-6-31-34-18-21Q-7-47 5-25Q24-39 27-15Q50-12 12 21Z','blush','#ab7085')+
    line('M-19-16L0 15M-5-22L3 13M21-18L6 17','#fff9ef',3)+spot(2,14,9,'pearl','#cb9396');
  design('lagoon','浅海珍珠',()=>({
    body:top('pearl','aqua','puff')+wrap('lagoon','pearl')+
      line('M410 440Q463 560 518 456','#e2c193',7)+at(477,501,shell,.84),
    waist:skirt('lagoon','pearl','long','',shell)+skirt('aqua','pearl','flare')+festoon('gold',918)+
      belt('mint','pearl')+badge(shell,475,725,1.47),
    feet:ankle('aqua'),head:clip(shell+line('M1 23Q37 53 45 13','#fff8de',4)+spot(46,9,9,'pearl','#bc92bb')),
    braid:tie('aqua','milk',at(0,1,shell,.67))
  }),gown);
  const moon=path('M10-31A32 32 0 1 0 27 17Q-13 17 10-31Z','gold','#bf7b34')+
    at(19,-6,star('butter'),.51,-13);
  design('moon','月光晚宴',()=>({
    back:cloth('M321 427Q244 807 154 1579Q349 1631 517 1583L777 1508Q543 839 544 471Z','sky','dots',.24),
    body:top('navy','gold','puff')+wrap('midnight','gold')+at(464,555,moon,1.06)+
      line('M425 439Q484 500 508 442','#ffdf8e',5),
    waist:skirt('sky','gold','gown')+belt('midnight','gold')+festoon('gold',975)+
      stars()+badge(star(),455,730,1.15)+at(534,1314,moon,1.9)+
      repeat(13,i=>glow(278+i*23,1100+(i*73)%339,.47+i%3*.32)),
    feet:shoes('navy','gold'),head:clip(bow('navy','gold',true)+at(0,-10,moon,.86)),braid:tie('midnight','gold')
  }),gown);

  // 25–30  汽水、乐队和节日
  const citrus=spot(0,0,29,'orange','#b76835')+spot(0,0,24,'sun','#fffce4',4)+
    repeat(8,i=>at(0,0,line('M0 0V-21','#fffce4',3),1,45*i))+at(6,-20,leaf('mint'),.86,62);
  design('soda','橙子汽水',()=>({
    body:top('mint','butter','short')+collar('milk','mint','sport')+
      line('M344 642L560 548M347 667L557 577','#fff6dd',12)+at(471,562,citrus,1.32,13)+spot(537,508,12,'milk'),
    waist:skirt('milk','mint','pleat','',citrus)+belt('orange','milk')+badge(citrus,430,723),
    head:clip(bow('mint','gold')+at(0,-6,citrus,.73)),braid:tie('orange','mint'),feet:trainers('orange')
  }));
  design('rock','黑莓摇滚',()=>({
    ...arms('ink','pink'),body:jacket('ink','pink','slate')+at(454,524,star('pink'),1.26,-6)+
      path('M514 429L559 461L539 528L556 530L485 601Z','ink')+littleButton(531,500,'pearl',8)+pin(bolt,.72),
    waist:skirt('plum','ink','pleat','plaid')+belt('ink','pink')+
      repeat(6,i=>littleButton(365+i*28,721+i*3,'pearl',6))+
      line('M360 734Q380 897 520 743','#ddd4ed',5,'6 5')+badge(star('pink'),487,740,1.1),
    head:clip(bow('ink','pink',true)+at(4,1,star('pink'),.75)),braid:tie('ink','pink'),
    feet:socks('ink','pink',true)+shoes('ink','pink','boot')
  }));
  const cloud=path('M-23 15C-48 13-46-12-25-9Q-10-39 8-18Q31-25 30-6Q51 5 29 16Z','pearl','#9982ad',2.5)+
    pair(spot(-11,2,2.4,'#6f558e'))+line('M-5 5Q-2 11 6 5','#a36378',2.7);
  design('cloud','云朵晚安',()=>({
    ...arms('lilac','milk'),body:top('lilac','milk','long','dots')+
      collar('milk','lilac')+placket('milk')+pin(cloud,.81),
    legs:pants('lilac','milk')+at(332,1059,cloud,1.14)+at(505,862,star('butter'),.89)+
      at(540,1179,cloud,.89)+at(350,1360,moon,.92),
    feet:shoes('lilac','milk'),head:clip(cloud+at(30,-16,star(),.65)),braid:tie('lilac','pearl')
  }),gown);
  const holly=at(-3,0,leaf('pine'),1.1,-54)+at(5,0,leaf('moss'),1.24,53)+
    spot(-12,4,12,'red','#883140')+spot(10,0,13,'berry','#883140')+spot(1,18,10,'red','#883140');
  const plush=n=>repeat(n,i=>spot((i-(n-1)/2)*22,0,15,'milk','#b88982',1.1));
  design('holly','冬日颂歌',()=>({
    ...arms('red','milk'),body:top('red','milk','long','knit')+muff('milk','pine')+pin(holly)+placket('milk'),
    waist:skirt('red','milk','flare','',snowflake)+belt('pine','gold')+badge(holly,459,730,1.1),
    head:at(481,124,path('M-62 42Q-61-45 24-75Q15-22 67 23Z','red')+spot(24,-75,24,'milk','#bc958e')+
      at(0,28,plush(6))+at(40,31,holly,.92),1,18),braid:tie('pine','gold'),feet:shoes('red','milk','boot')
  }));
  const pumpkin=oval(0,4,35,25,'orange','#a53e24')+oval(0,4,20,26,'sun','#ad4d23')+
    line('M-1-20Q-4-31 9-32','#428369',7)+patch('M-23 4L-12-6L-8 4ZM6 4L13-6L24 4ZM-14 10Q0 22 15 10Q0 29-14 10','#643048');
  design('spell','南瓜魔法',()=>({
    body:top('violet','orange','puff')+wrap('plum','gold')+collar('ink','orange')+
      at(470,495,pumpkin)+line('M418 598L495 613L418 636L488 661','#f5a047',6),
    waist:skirt('orange','ink','bell','',star('butter'))+skirt('plum','violet','tutu')+
      belt('ink','orange')+badge(pumpkin,447,727,1.05),
    head:at(501,161,path('M-59 7Q-17-149 53-106Q27-103 48-4Z','plum')+
      path('M-55-20Q-11-7 40-28L50-3L-61 7Z','orange')+oval(0,8,91,18,'violet','#663988')+at(12,-20,star(),.86),1,23),
    braid:tie('violet','gold'),feet:socks('violet','orange',true)+shoes('plum','gold','boot')
  }),long);
  const bell=path('M-21 14Q-15 13-15 2C-16-21 17-21 17 0Q17 12 23 14L8 18L0 11L-9 19Z','milk','#769370',2.1)+
    spot(2,16,4,'sun');
  const lily=at(0,5,leaf('moss'),1.52,-42)+at(4,-3,leaf('pine'),1.11,61)+line('M-4 22Q-10-63 32-28','#86aa72',4)+
    at(28,-17,bell,.82,-18)+at(-12,2,bell,.98,8)+at(19,16,bell,.9,-22);
  design('lily','铃兰花语',()=>({
    back:cloth('M365 231Q184 224 202 485L141 1008Q408 1095 695 992Q573 693 581 373Q558 252 483 228Z','lilies','dots',.52),
    body:top('lilies','moss','puff')+wrap('silk','milk')+at(476,497,lily,1.2)+
      line('M427 468Q490 526 518 442','#d0b982',3),
    waist:skirt('lilies','sage','gown','',lily)+skirt('silk','pearl','tea','',bell)+belt('moss','milk')+
      badge(lily,469,725,1.33)+festoon('butter',955),
    feet:ankle('sage'),head:clip(lily,1.14,20),braid:tie('moss','milk',at(0,0,bell,.74))
  }),gown);

  return catalog(styles);
})();
