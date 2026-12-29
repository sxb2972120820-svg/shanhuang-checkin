/* 试搭只读本次打开的衣橱。衣服、配色、皇冠、伙伴都已经在这台设备上。
   每个配色按顺序列出三顶合适的皇冠、三位伙伴。至少一顶为初始款。 */
function rabbitStylist(w,current) {
  'use strict';
  const random=Math.random;
  const styles={
    original:['gold berry sea bird lamb fox'],
    berry:['berry candy bow capy hedgehog lamb','wing sea holly fawn duck capy'],
    mint:['sea wing sprout shiba otter panda','gold bear shell shiba duck cat'],
    daisy:['gold sprout bear duck lamb fawn','sea frost cloud fox penguin bird'],
    ocean:['sea frost shell penguin otter duck','shell berry candy otter lamb cat'],
    lilac:['moon aurora sea lamb fox cat','sakura candy berry lamb fawn hedgehog'],
    peach:['shell sakura berry duck shiba lamb','sprout wing sea fawn hedgehog capy'],
    cocoa:['bear gold bow squirrel shiba hedgehog','moon frost sea cat penguin panda'],
    cherry:['bow berry candy cat lamb squirrel','sea bow wing otter penguin shiba'],
    tennis:['sea frost moon shiba penguin panda','berry bow sakura lamb capy cat'],
    dance:['aurora moon sea cat panda fox','sea wing sprout otter shiba duck'],
    snow:['frost sea cloud penguin fox lamb','berry frost holly fox lamb hedgehog'],
    sprint:['shell bow berry shiba squirrel cat','sprout wing gold duck fawn panda'],
    skate:['candy berry aurora cat duck shiba','wing frost sea penguin otter shiba'],
    denim:['sea gold frost shiba penguin cat','sakura wing berry lamb fox fawn'],
    rain:['gold bear sprout duck penguin shiba','sea cloud frost otter duck penguin'],
    matcha:['sprout wing gold panda hedgehog fawn','bow berry bear squirrel capy cat'],
    mail:['holly sprout gold fawn squirrel hedgehog','bear bow gold squirrel shiba fawn'],
    artist:['candy sea gold cat panda duck','shell bear berry shiba lamb capy'],
    teddy:['bear gold shell capy squirrel hedgehog','cloud bear gold lamb fawn fox'],
    rose:['bow berry gold cat fawn fox','moon bow sea fox panda cat'],
    violet:['aurora wing berry fawn fox lamb','wing sprout sea hedgehog fawn panda'],
    honey:['bear sprout gold duck hedgehog shiba','sakura shell berry lamb hedgehog cat'],
    lagoon:['shell sea wing otter penguin duck','shell sakura gold otter fox lamb'],
    moon:['moon cloud sea fox lamb fawn','aurora frost sea penguin fox cat'],
    soda:['shell gold candy duck capy shiba','candy shell berry cat capy otter'],
    rock:['bow aurora berry panda cat shiba','sea moon frost penguin panda cat'],
    cloud:['cloud moon sea lamb fox capy','bear cloud gold lamb capy hedgehog'],
    holly:['holly bow gold fawn squirrel panda','frost holly sea penguin fox fawn'],
    spell:['gold bow bear cat hedgehog squirrel','aurora moon sea fox cat panda'],
    lily:['sprout gold wing fawn lamb bird','wing sea frost fox fawn lamb']
  };
  const wardrobe=w.owned.filter(id=>Object.hasOwn(styles,id)&&id!=='original');
  const favorites=new Set(w.favorites||[]);
  const hats=rabbitCrowns.all.map(c=>c.id).filter(id=>rabbitCrowns.owns(w,id));
  const friends=['bird',...(w.friends||[]),'none'];
  const piece=key=>key.split('.')[0];
  const worn=piece(current);
  let deck=[],reverse=[],last=[];
  function refill(){
    if(reverse.length){deck=reverse;reverse=[];return;}
    // 所有已拥有的衣服先各试一遍，再轮到另一种配色。
    for(const id of wardrobe){
      const tone=random()<.5?0:1;
      deck.push(id+'.'+tone);
      reverse.push(id+'.'+(1-tone));
    }
    if(wardrobe.length<3)deck.push('original.0');
    if(wardrobe.length===2)reverse.push('original.0');
    if(wardrobe.length===1){deck.push(reverse[0]);reverse=[];}
  }
  function take(chosen) {
    if(!deck.length)refill();
    let index=0,high=-Infinity;
    for(const [i,key]of deck.entries()){
      const id=piece(key);
      // 一轮中尽量不重复款式，有收藏时为它们留一个位置。余下款式也能依次轮到。
      const score=random()+(wardrobe.length===2&&id==='original'?-20:0)+
        (chosen.some(v=>piece(v)===id)?-80:0)+(chosen.includes(key)?-80:0)+
        (last.some(v=>piece(v)===id)?-12:0)+(id===worn?-3:0)+
        (!chosen.length&&favorites.has(id)?5:0);
      if(score>high){high=score;index=i;}
    }
    return deck.splice(index,1)[0];
  }
  function coordinate(suit,chosen){
    const [id,tone]=suit.split('.');
    const rank=styles[id][+tone].split(' ');
    const bestHats=rank.slice(0,3).filter(x=>hats.includes(x));
    const pals=rank.slice(3).filter(x=>friends.includes(x));
    const used=chosen.map(x=>x.split('.'));
    let high=-Infinity,selection;
    // 先照顾衣服的颜色和小物。皇冠少时允许重用，让伙伴也有不同的组合。
    for(const gem of hats){
      const hat=bestHats.indexOf(gem);
      const color=hat<0?0:[15,13,11][hat];
      for(const pal of friends){
        const key=suit+'.'+gem+'.'+pal;
        if(key===current||chosen.includes(key))continue;
        const place=pals.indexOf(pal);
        let affinity=place<0?(pal==='bird'?5:pal==='none'?2:3):[11,9,8][place];
        if(pal==='none'&&w.guest==='none'&&!chosen.length)affinity=26;
        const score=color+affinity+random()*3-
          (last.includes(key)?41:0)-(used.some(x=>x[2]===gem)?4:0)-(used.some(x=>x[3]===pal)?5:0);
        if(score>high){high=score;selection=key;}
      }
    }
    return selection;
  }
  return ()=>{
    const picked=[],result=[];
    for(let i=0;i<3;i++){
      const suit=take(picked);
      picked.push(suit);
      result.push(coordinate(suit,result));
    }
    last=result.slice();
    return result;
  };
}
