// 手持小物与衣片一起绘入图集。运动装保留小哑铃。
const bunnyProps = (() => {
  'use strict';
  const {
    path, patch, line, oval, spot, at, repeat, pair, glow, edge,
    bow, heart, flower, star, leaf, sprig, strawberry, cherries, butterfly
  } = tailor;

  // 小物以爪心上方为原点。左下角留给搭在最前面的爪尖。
  function bouquet(kind, top = false) {
    const rose = kind === 'rose', lily = kind === 'lily';
    const paper = rose ? 'blush' : lily ? 'pearl' : 'butter';
    const ribbon = rose ? 'red' : lily ? 'mint' : 'sage';
    const bloom = rose ? spot(0,0,19,'red','#922c50',3) +
      path('M-14 1C-5 13 9 16 13-5C9 4 1 8-8 1Q-9-12 6-11C-8-18-16-9-14 1Z','berry','#962840',2) +
      line('M-5-4Q0-10 7-6Q10 2 1 2L-1-3','#ffccc9',2.6)
      : lily ? path('M-14 11Q-17-9-2-13Q14-12 16 9L9 6L2 13L-6 7Z','ivory','#a5846e',2.5) +
        oval(1,10,10,4,'butter','#b78756',2) + spot(3,12,3.1,'gold')
      : at(0,0,flower('ivory','sun'),.73);
    if (top) return at(-3,0,at(0,-41,bloom,lily ? 1.01 : .9,-14),1,22);
    return at(-3,0,
      path('M-37-19L-25-42L-12-34L3-55L21-36L36-42L44-21L14 13L11 36L-9 39Z',paper) +
      at(-7,0,leaf('pine'),1.42,-41) + at(5,-3,leaf('sage'),1.25,41) +
      at(0,-2,leaf('sage'),1.6,-13) +
      at(-22,-21,bloom,.94,-25) + at(23,-23,bloom,1,24) + at(1,-10,bloom,1.06,3) +
      at(-6,2,leaf('mint'),.66,-63) + at(12,2,leaf('sage'),.66,55) +
      path('M-7 31L-40-12Q-24 2 24 7L10 33Z',paper) +
      path('M39-13Q24 5-12 14L-9 36L13 32Z','ivory','#b78a7d',2.8) +
      at(0,19,bow(ribbon,'gold',true),.57,-9),1,22);
  }

  function drink(kind) {
    const peach = kind === 'peach', soda = kind === 'soda';
    const base = soda ? 'orange' : peach ? 'peach' : 'sage';
    const fruit = soda
      ? spot(0,0,16,'orange','#b26632') + spot(0,0,12,'sun','#fff9e6',2.7) +
        repeat(6,i=>at(0,0,line('M0 0V-12','#fff7df',2.1),1,60*i))
      : peach
        ? path('M0 14C-25 5-16-18-1-11C17-18 23 8 0 14Z','pink','#bb5a5d',2.5) +
          at(0,-10,leaf(),.44,60) + line('M-1-9Q5-7 2-1','#c36c58',2)
        : at(-2,11,leaf(),.7,28) + at(1,10,leaf('mint'),.62,-38);
    if (!peach && !soda) {
      return at(1,-2,
        path('M26-13C67-24 56 25 25 22L22 10C39 13 51-9 27-3Z','ivory','#8a6647',3) +
        path('M-36-16Q-36 14-20 28Q0 36 20 28Q35 17 35-16Z','mint','#4d806e',3.5) +
        oval(0,-16,36,13,'ivory','#8f8062',3) + oval(0,-15,31,9,'sage','#588157',2) +
        line('M-22-17Q-13-11-1-17Q11-24 23-16M-14-13Q0-10 13-16','#fff9ed',3.6) +
        at(0,10,flower('pearl','sun'),.44),1.04,-4);
    }
    return at(-2,-1,
      path('M-30-24L-23 30Q0 37 23 30L31-24Z','pearl','#94636c',3.4) +
      patch('M-26-12Q0-18 27-13L21 27Q2 33-20 28Z',base) +
      (soda ? repeat(8,i=>spot((i*13)%33-17,(i*7)%25-2,i%2?2:3,'#ffefb8')) : '') +
      path('M-34-31Q-14-36 33-31L34-22Q0-18-34-22Z','ivory','#976765',3) +
      line('M-22-17L-20 1','#fff6e4',3.5) +
      at(soda?12:0,soda?-22:1,fruit,1.1,12) +
      (soda ? at(-5,-36,leaf('sage'),.53,-52) : ''),1.04,4);
  }

  function wand(pumpkin) {
    const top = pumpkin ?
      at(1,-12,leaf(),.65,28) + oval(-11,0,15,21,'orange',edge('orange')) +
      oval(11,0,15,21,'orange',edge('orange')) + oval(0,0,13,22,'orange',edge('orange')) +
      patch('M-17-2L-10-9L-5-1ZM5-1L10-9L17-2ZM-14 5Q0 10 14 5Q0 22-14 5Z','#5b3251') :
      at(0,0,star(),1.22) + at(0,0,heart('pink'),.43);
    return at(0,0,line('M0 35V-25','#925561',10) + line('M0 35V-25','#ffd17b',5) +
      at(0,-6,bow(pumpkin?'plum':'lilac','gold',true),.61) +
      at(0,-34,top) + glow(-37,-34,.65) + glow(35,-23,.5),1.08,29);
  }

  function cream() {
    return path('M-28-6Q-38-18-23-24Q-27-34-13-37Q-4-36 0-52Q21-45 20-33Q32-30 27-21Q36-17 29-7Q1 6-28-6Z','ivory','#b27a69',3) +
      line('M-22-25Q-7-18 20-29M-13-36Q1-32 12-40','#edb493',2.6);
  }

  const designs = {
    rose: () => bouquet('rose'),
    daisy: () => bouquet('daisy'),
    lily: () => bouquet('lily'),
    lilac: () => wand(false),
    spell: () => wand(true),
    peach: () => drink('peach'),
    matcha: () => drink('matcha'),
    soda: () => drink('soda'),
    berry: () => at(-4,1,
      path('M-27-10L-7 32Q0 42 6 32L27-10Z','cream','#aa593b',3.4) +
      line('M-22-5L6 27M-9-6L13 13M9-6L-12 16M23-5L-3 29','#fbdfac',3) +
      path('M-29-8C-42-29-22-45 0-37C18-45 38-30 30-8Q24 4 14-3C5-1 8 14-3 9C-9 7-7-2-14-4Q-25 5-29-8Z','pink','#b05565',3) +
      line('M-21-16L-17-13M-4-20L-8-17M15-14L20-17','#fff7d5',3.5),1.05,23),
    cherry: () => at(-3,2,
      path('M-32-8L-23 25Q0 34 23 25L33-8Z','red','#97394d',3) +
      line('M-21-3L-17 22M-8-3L-6 24M7-3L5 24M21-3L16 22','#ffac98',4) +
      cream() + at(-2,13,heart('ivory'),.38),1.07,9),
    cloud: () => at(1,0,
      path('M-31 27C-60 23-55-12-35-12C-32-39-3-45 10-25C25-41 45-25 41-8C63 2 51 30 30 27Z','pearl','#9977ae',3.4) +
      line('M-22 2Q-17 9-11 2M9 2Q15 9 21 2M-4 10Q0 13 4 10','#725372',3.4) +
      oval(-27,10,6,3.6,'blush') + oval(24,10,6,3.6,'blush'),1,-7),
    teddy: () => at(0,-6,
      oval(0,12,23,28,'cream',edge('cream')) + oval(-21,8,9,16,'caramel',edge('cream')) + pair(
        oval(19,31,13,11,'caramel',edge('cream')) +
        spot(20,30,5,'butter') + spot(21,-32,12,'caramel',edge('cream')) + spot(21,-33,5.4,'blush')) +
      oval(0,-17,30,24,'cream',edge('caramel')) + oval(0,-10,14,10,'ivory',edge('cream'),1.7) +
      pair(spot(13,-20,3.5,'#713b32')) + oval(0,-14,5,3.7,'cocoa') +
      line('M0-12V-8Q4-5 6-8M0-8Q-4-5-6-8','#8d5550',2.2) + at(0,10,bow('red'),.52),1.14,14),
    rain: () => at(0,-1,
      path('M-35 3C-55-18-27-45-6-31Q10-23 5-6Q27 4 40-13C51 9 35 33 6 31Q-26 33-35 3Z','sun','#c57a30',3.5) +
      path('M-32-4Q-58 2-49-13L-33-15Z','orange',edge('orange'),3) +
      spot(-22,-19,4.6,'#613f35') + spot(-23,-21,1.8) + oval(-13,-9,6,3,'peach') +
      at(6,-24,flower(),.35),.99,-7),
    honey: () => at(-2,0,
      path('M-24-24C-41-10-41 21-21 30Q0 38 21 30C40 21 43-10 24-24Z','gold','#965031',3.6) +
      patch('M-33-4Q0 4 33-4L32 15Q0 25-32 15Z','ivory') + at(0,8,flower('ivory','sun'),.42) +
      path('M-30-28H31L31-16Q25-22 21-14Q19 0 9-8Q7-20-3-15Q-12 1-17-13Q-20-18-31-14Z','orange','#c77a34',2.8),1,8),
    ocean: () => at(0,1,
      line('M-2 7V-53','#914a41',6) +
      path('M-8-41L-36 0H-8Z','ivory',edge('ivory'),2.6) +
      path('M4-36L33 0H4Z','aqua',edge('aqua'),2.8) +
      path('M-43 6H44L29 28H-24Z','cobalt',edge('cobalt'),3.2) +
      line('M-34 13H35','#ffffed',4) + at(0,-2,star(),.45),1,-8),
    cocoa: () => at(-3,0,
      path('M-32-36Q-32-40-23-40H27V31H-21Q-32 31-32 22Z','ivory',edge('cocoa'),3.6) +
      path('M-32-29Q-25-37 30-33V33H-23Q-32 34-32 27Z','ivory',edge('cream'),3.3) +
      line('M-19-21H15M-19-12H12M-19-3H15M-19 6H2','#cc9b76',2.5) + at(8,16,heart('pink'),.37),1.05,12),

    denim: () => at(1,0,
      path('M-41-20H-17L-12-33H11L18-20H40Q45-20 45-14V24Q45 31 38 31H-36Q-44 31-44 23V-14Q-44-20-41-20Z','ivory',edge('denim'),3.5) +
      path('M-44-3H45V20H-44Z','denim',edge('denim'),2) +
      line('M-33-24H-25','#d75376',7) + oval(31,-11,6,4,'sun','#97654f',2) +
      spot(3,6,20,'pearl',edge('denim'),3) + spot(3,6,15,'navy','#3b364f',2) +
      spot(3,6,8,'#514765') + spot(-3,0,4) + spot(9,13,2.3,'#ffdacc') +
      at(-30,6,heart('red'),.28),1,6),
    artist: () => at(0,-1,
      path('M-3 32C-18 39-50 20-39-9C-26-37 21-34 36-11C47 6 36 27 19 21C6 17-3 10-7 16Q-9 21-3 24Q2 29-3 32Z','butter','#b57449',3) +
      ['berry','orange','mint','cobalt','lilac'].map((c,i)=>spot([-27,-15,1,17,28][i],[6,-10,-17,-13,2][i],6.3,c,edge(c),1.7)).join('') +
      line('M-9 6Q-1-5 11 2','#fcfff8',5),1,2),
    violet: () => at(-13,24,
      line('M-2 8Q3-12 22-27','#5e975e',4.6) + at(6,-8,leaf('sage'),.76,-50) +
      at(10,-13,leaf('mint'),.69,72)),
    lagoon: () => at(-2,3,
      pair(path('M-2 28Q-63-12-37-24Q-30-26-25-23C-23-41-5-47 1-35L4 24Z','blush',edge('pink'),2.8) +
        line('M-1 21L-25-23M-7 19L-32-10','#ffefeb',3)) +
      path('M-42 4Q0-8 42 4Q13 44-25 25Z','opal','#9a658d',3) +
      oval(0,5,41,11,'lilac','#a27aaa',2.6) +
      glow(23,-25,.94,'#fff8b6') + glow(-22,-11,.57),1.04,11),
    moon: () => at(-1,-2,
      path('M11-44C-13-22 4 12 37 1C37 29-8 47-31 16C-52-11-31-50 11-44Z','gold',edge('gold'),3.2) +
      line('M-31-7Q-31-21-20-29','#fffadd',4) + at(-16,21,bow('navy','sun'),.45,33) + glow(5,18,.49),1.04,-8),
    rock: () => at(-4,0,
      path('M-7 43L-12-16H12L7 43Z','ink',edge('ink'),3.4) +
      line('M-9 27H9M-8 34H8','#ed7596',3.6) + oval(0,-30,23,26,'lilac',edge('plum'),3) +
      line('M-17-39H17M-22-31H22M-19-23H19M-10-50V-14M0-54V-13M10-50V-14','#7c568e',2.6) +
      line('M-19-16H19','#f2b76a',6) + at(0,-6,bow('berry','gold'),.58,3),1.07,29),
    holly: () => at(0,1,
      path('M-32-14H34V29H-32Z','red',edge('red'),3) +
      line('M-28 1H30M-28 20H30','#fff4d4',3,'1 8') +
      path('M-7-14H7V29H-7Z','gold',edge('gold'),2),1.08,-8),
    mail: () => at(0, 2, path('M-39-25H39Q44-25 44-20V25Q44 30 39 30H-39Q-44 30-44 25V-20Q-44-25-39-25Z','ivory') +
      line('M-43 26L-5-3H6L42 26','#d39289',2.5),1,-10)
  };

  // 和小物主体分别绘制的活动部件。可绕各自的铰点转动，也可以移出原来的图框。
  const moving = {
    berry: () => at(-4,1,at(4,-41,strawberry(),.76,7),1.05,23),
    ocean: () => at(0,1,path('M-3-56L22-49L-3-41Z','red','#9d3d47',2.5),1,-8),
    artist: () => at(0,-1,at(12,0,path('M-4 28L-3-42H5L4 28Z','peach') +
        path('M-9-40Q-14-54 2-70Q5-54 10-50Q13-39 7-37Z','cocoa') +
        line('M-6-34H6','#f9d587',7),1,29),1,2),
    violet: () => at(-13,24,at(15,-34,butterfly('lilac','mint'),.91,-13)),
    lagoon: () => at(-2,3,spot(0,-3,18,'pearl','#946595',2.5) + spot(-6,-8,5),1.04,11),
    moon: () => at(-1,-2,at(23,-21,star('butter'),.7,14),1.04,-8),
    holly: () => at(0,1,path('M-38-25H38V-10H-38Z','pine',edge('pine'),3) +
      at(-1,-26,bow('gold','red'),.78,-6) + at(20,-15,leaf('sage'),.49,52),1.08,-8),
    honey: () => at(-2,0,path('M-30-22Q-38-32-24-41Q0-47 23-41Q39-34 30-22Z','ivory','#994531',3) +
      line('M-31-24H31','#ad5b31',5) + at(18,-24,bow('sage'),.47,-5),1,8),
    mail: () => at(0,2,path('M-43-21Q-42-25-36-25H36Q44-25 43-21L5 6Q0 10-5 6Z','ivory','#ca8672',2.7),1,-10),
    cocoa: () => at(-3,0,path('M-32-29Q-32-35-23-35H30V36H-23Q-32 35-32 27Z','caramel',edge('cocoa'),3.5) +
      line('M-23-31V31M-17-28H24V28H-17Z','#ffcf7a',2.2) +
      at(4,-1,leaf('butter'),.63,55) + line('M-4 12L10-7','#ffc26f',3) +
      path('M10-37V-17L16-23L21-17V-37Z','red',edge('red'),2),1.05,12),
    teddy: () => at(0,-6,oval(21,8,9,16,'caramel',edge('cream')) + spot(22,15,4.6,'butter'),1.14,14),
    rain: () => at(0,-1,path('M-8 8Q-4-1 27 6Q18 25-1 21Q-11 18-8 8Z','butter',edge('butter'),3),.99,-7),
    cherry: () => at(-3,2,at(9,-40,cherries(),.65,-11),1.07,9),
    cloud: () => at(1,0,at(24,-22,star(),.68,9),1,-7),
    soda: () => at(-2,-1,line('M9-27L19-58L34-62','#9b5361',11) + line('M9-27L19-58L34-62','#ffacc4',6),1.04,4),
    peach: () => at(-2,-1,repeat(6,i=>spot(-15+i*6.2,22-(i%2)*5,3.9,'cocoa','#74473c',1.15)),1.04,4),
    rose: () => bouquet('rose',true),
    daisy: () => bouquet('daisy',true),
    lily: () => bouquet('lily',true)
  };
  const detail = {
    mail: () => at(0,2,at(0,5,heart('red'),.59),1,-10),
    cocoa: () => at(-3,0,
      path('M-28-32Q-9-38 26-32V32Q-11 26-28 31Z','ivory','#b98769',2) +
      line('M-19-15H15M-19-6H12M-19 3H17M-19 12H7','#c09b7f',2.6),1.05,12)
  };

  function layers(id) {
    const sprite = draw => draw ? at(449, 316, draw()) : '';
    return { prop: sprite(designs[id]), moving: sprite(moving[id]), detail: sprite(detail[id]) };
  }

  return { layers };
})();
