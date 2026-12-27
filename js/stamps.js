/* 印章盒。小头像和留白章面共用同一副纸样，数字始终由日历按钮本身绘制。 */
const rabbitStamps=(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const free=['heart','bunny','petal'];
  const partners=rabbitFauna.ids;
  const styles=[...free,...partners];
  const names={...rabbitFauna.names,heart:'桃心',bunny:'小白兔',petal:'小雏菊'};
  const ink='#724844',ivory='#fffaf0',rose='#f696a0';
  const path=(d,fill,edge='none',w=2.6)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+edge+'" stroke-width="'+w+'"/>';
  const pen=(d,color,w=2.7)=>path(d,'none',color,w);
  const oval=(x,y,rx,ry,fill,edge='none',w=2.6)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" stroke="'+edge+'" stroke-width="'+w+'"/>';
  const dot=(x,y,r,fill,edge,w)=>oval(x,y,r,r,fill,edge,w);
  const mirror=piece=>piece+'<g transform="translate(72 0) scale(-1 1)">'+piece+'</g>';
  const round=(coat,rim)=>oval(36,39,30,25,coat,rim);
  const shine=(d)=>pen(d,'#fffefa',2.4);
  const center=id=>({bunny:42,petal:36,cat:39,shiba:40,panda:38,duck:37,squirrel:41,
    fox:37,capy:41,lamb:39,fawn:42,otter:38,penguin:38,hedgehog:40})[id]||36;
  function face(id){
    const y=center(id);
    if(id==='petal')return dot(31,35,1.9,ink)+dot(41,35,1.9,ink)+pen('M33 40q3 4 6 0',ink,2);
    const eye=mirror(dot(24,y-2,3.15,ink)+dot(23.35,y-3,.95,ivory)+oval(17,y+3,4,2.35,rose));
    if(id==='duck')return eye;
    if(id==='penguin')
      return eye+path('M30 40Q35 36 42 40Q44 43 36 47Q28 44 30 40Z','#ffad47','#b76630',1.9);
    const mouth='M31 '+(y+4)+'q2 4 5 0q3 4 5 0';
    return eye+oval(36,y+.65,2.8,id==='bunny'?1.76:2.2,id==='bunny'?'#e07486':ink)+pen('M36 '+(y+2)+'v2'+mouth,ink,1.85);
  }
  function art(id){
    switch(id){
      case 'bunny':
        return path('M14 28C0 2 19-9 28 20Q36 18 44 20C55-9 72 3 58 28C77 48 59 65 36 65C11 65-4 46 14 28Z','#fff4ed','#bd5269',3.2)
          +mirror(pen('M16 11q1 6 5 11','#ffa7b8',5.7))
          +mirror(oval(13,49,4.7,2.65,'#ffbbbd'))
          +path('M45 18q-10-9-12-1t10 6q10 10 12 1t-10-6Z','#ff7c98','#af3c64',2)
          +dot(44,20,3.2,'#ffcc69','#ae4d5d',1.6);
      case 'petal':{
        let petals='';
        for(let i=0;i<10;i++)petals+='<g transform="rotate('+(i*36)+' 36 36)">'+
          oval(36,16,10,13,i%2?'#ffedf1':'#fff6ea','#d96981',2.5)+'</g>';
        return petals+dot(36,36,22.9,'#ffdb75','#d77d54')+shine('M19 29Q21 22 28 20');
      }
      case 'cat':
        return path('M9 27C4-1 9 1 28 15Q36 13 44 15C65 0 68 1 63 27C83 78-11 78 9 27Z',ivory,ink,3.1)
          +path('M10 26Q7 10 10 6Q17 7 27 16Q24 25 10 29Z','#ffb763')
          +path('M45 16Q56 7 62 7L62 29Q49 29 45 16Z','#916042')
          +mirror(path('M13 12l9 6-8 5Z','#fa8892'))
          +mirror(pen('M12 42L3 40m10 9-8 2','#9c6251',2.45))
          +path('M28 15q9 1 12 6q2 4-6 3l-7-3Z','#ed9b55');
      case 'shiba':
        return path('M10 26C6 1 14-4 28 15Q37 12 44 15C59-3 66 2 62 26L67 43C68 70 4 70 5 43Z','#f2a557','#a3532d',3)
          +mirror(path('M14 20V10L22 17Z','#ffceba'))
          +path('M7 43C14 37 17 34 19 29C25 23 32 30 36 29C42 28 47 23 53 29C56 35 59 39 65 43C66 66 7 70 7 43Z','#fff1d2')
          +mirror(pen('M20 24l5-2',ivory,3.6))+path('M24 60q12 4 24 0l-12 8Z','#de6077','#b75340',1.8);
      case 'panda':
        return mirror(dot(15,16,11.2,'#493a44','#443440'))
          +path('M6 41Q6 12 36 12Q66 12 66 41C66 71 6 71 6 41Z','#fffdf3','#443440',3)
          +mirror(path('M16 29Q4 44 16 50Q21 50 18 41Q15 35 20 31Z','#51404a'))
          +path('M39 14Q37 2 48 4Q49 12 39 14Q50 4 56 12Q52 20 39 14Z','#8ac466','#537642',2)
          +mirror(oval(17,51,4,2.5,'#ffbfbe'));
      case 'duck':
        return path('M13 42C5 28 18 13 29 13Q19 3 32 6Q41 7 40 13Q52 5 50 16C65 21 65 39 61 45L67 46C63 68 9 70 5 46Z','#ffe080','#c57a32',3)
          +path('M26 55Q37 49 46 55Q45 62 36 62Q27 62 26 55Z','#ff9742','#c86732',1.8)
          +mirror(pen('M15 45l-4 5','#ef9f3e',3.6))+shine('M17 29q1-6 8-9');
      case 'squirrel':
        return mirror(path('M9 32Q0 5 12 5Q20 6 25 20Z','#d78053','#854529',2.8)+path('M12 14l6 7-6 3Z','#ffd9ab'))
          +path('M10 36C8 11 62 0 62 36Q76 57 48 63Q36 67 24 63Q-3 58 10 36Z','#efb276','#915235',3)
          +mirror(pen('M26 16l2 7','#a3603e',4.2))+pen('M36 14v8','#8e4a2d',4.6)
          +path('M8 44Q17 42 22 31Q38 26 50 31Q55 42 64 44C69 68 2 68 8 44Z','#fff2d4')
          +mirror(oval(13,50,4,2.1,'#ffb39f'));
      case 'fox':
        return path('M9 26L9 7Q10 1 16 6L29 15Q36 13 43 15L57 5Q64 1 63 10L62 27L69 41L62 42L66 49L39 63Q36 65 33 63L6 49L10 42L3 41Z','#f9f7ff','#876299',3)
          +mirror(path('M14 12l9 7-9 6Z','#f6b0c8')+path('M7 40l9-11-2 13 5 9-9-3 4-7Z','#ddd3ff'))
          +path('M19 56Q38 65 53 56Q55 64 38 66Q23 66 19 56Z','#98d5eb','#5582b5',2)
          +mirror(oval(13,43,3.4,2.3,'#f6b0c8'));
      case 'capy':
        return mirror(dot(14,24,8,'#b77b52','#78482d',2.8))
          +path('M10 41Q11 18 36 18Q61 18 62 41Q72 65 36 65Q-1 65 10 41Z','#edbc8b','#834c33',3)
          +oval(36,49,19,13,'#ffe2bc')
          +oval(36,13,12.5,10,'#ffad35','#c96c22',2.35)
          +path('M36 6Q44-1 49 5Q47 13 36 6Z','#7baa51','#607f38',1.7)
          +shine('M28 13q0-3 3-4');
      case 'lamb':
        return path('M14 20Q19 5 30 11Q40 1 48 12Q60 7 63 25Q71 30 64 43Q73 56 56 58Q49 69 38 63Q27 71 18 60Q2 62 6 45Q-1 34 8 26Q4 18 14 20Z',ivory,'#a96750',2.8)
          +mirror(oval(10,37,7,5.6,'#f7bda0','#9d654b',2.1))
          +oval(36,39,23.5,21.4,'#ffe1bd','#bf795e',1.9)
          +path('M20 20Q26 27 32 21Q39 28 44 21Q51 25 54 17L48 13L23 16Z',ivory)
          +pen('M20 20Q26 27 32 21Q39 28 44 21Q51 25 54 17','#bc8057',1.95)
          +dot(36,61,4.7,'#ffc454','#b8772c',1.6);
      case 'fawn':
        return mirror(pen('M26 24Q19 15 21 5M21 12l-6-3M22 17l6-6','#955539',4)
          +path('M18 34Q3 35 4 19Q19 17 23 27Z','#edaa69','#a96440')
          +pen('M10 24l6 4','#ffdec5',3))
          +path('M9 45Q10 17 36 17Q62 17 63 45Q68 65 36 65Q4 65 9 45Z','#ecb57a','#955539',2.8)
          +oval(36,45,22.3,17,'#ffebcb')
          +mirror(dot(27,24,2.25,ivory)+dot(20,28,1.65,ivory)+oval(12,49,3.5,2.4,'#ef9081'))
          +dot(36,22,2.4,ivory);
      case 'otter':
        return mirror(dot(11,27,7.7,'#cb926d','#844936',2.5)+dot(11,27,3.4,'#985d44'))
          +round('#d49b71','#87482e')+oval(36,39,24,18.8,'#fff1d6')
          +mirror(pen('M12 40L4 38m9 8-8 2','#784630',2.1))
          +path('M36 67Q15 58 25 54Q26 48 32 53Q36 46 40 53Q47 48 47 55Q56 58 36 67Z','#f7bfc6','#aa6379',1.9)
          +pen('M36 65l-4-10m4 10 4-10','#d9829d',1.6);
      case 'penguin':
        return path('M8 36Q10 8 36 8Q62 8 64 36L68 51L62 49Q63 64 36 64Q9 64 10 49L4 51Z','#43557b','#323b5d',2.6)
          +path('M13 42C13 15 24 14 36 22C48 14 59 15 59 42Q58 61 36 61Q14 61 13 42Z','#effbff')
          +mirror(oval(14,45,4,2.4,'#ffb9b8'))
          +path('M16 57Q36 64 56 57Q58 64 51 65Q36 70 21 65Q14 64 16 57Z','#eb5f73','#9e3650',1.75)
          +pen('M37 61v5m6-5v4','#ffeabe',2.4);
      case 'hedgehog':
        return path('M8 53L2 46L8 42L2 35L9 29L7 21L16 19L18 10L27 12L32 5L38 11L47 7L51 16L61 15L61 25L69 28L65 36L70 42L64 48L65 55L56 56L49 63L22 63L14 55Z','#b87652','#844535',2.8)
          +path('M11 44Q15 15 36 23Q57 15 61 44Q60 65 36 65Q12 65 11 44Z','#ffebd6','#864f39',2)
          +mirror(pen('M13 46l3-3M15 50l3-3','#ed9181',2))
          +path('M43 18Q41 7 51 10Q61 8 58 18L51 23Z','#f7747a','#a53d58',1.6)
          +path('M51 10Q51 3 60 5Q59 10 51 10Z','#79b76d','#557b45',1.6);
    }
  }
  function mountArt(){
    const defs=document.querySelector('svg.definitions > defs');
    let items='';
    for(const id of styles.slice(1)){
      const open='<symbol viewBox="0 0 72 72" stroke-linecap="round" stroke-linejoin="round" id="ink-';
      items+=open+id+'">'+art(id)+'</symbol>';
      items+=open+id+'-face">'+face(id)+'</symbol>';
    }
    defs.insertAdjacentHTML('beforeend',items);
  }
  function icon(id,withFace=true){
    if(id==='heart')return '<svg class="stamp-icon stamp-heart" aria-hidden="true"><use href="#heart"/></svg>';
    const art='<use href="#ink-'+id+'"/>';
    const features=withFace?'<use href="#ink-'+id+'-face"/>':'';
    return '<svg class="stamp-icon" aria-hidden="true" viewBox="0 0 72 72">'+art+features+'</svg>';
  }
  function stamp(id){
    return id==='heart'?'<svg class="date-heart" aria-hidden="true"><use href="#heart"/></svg>':icon(id,false);
  }
  // 衣服、伙伴都收齐后，每次随机换装同时随赠一枚。旧版用过的同类次数也算。
  function complete(owned,friends){
    return owned.length===outfits.styles.length&&friends?.length===partners.length;
  }
  function read(raw,owned,friends,spent){
    const saved=Array.isArray(raw?.stamps)?raw.stamps:[];
    const stamps=[];
    if(complete(owned,friends)){
      for(const id of saved)if(partners.includes(id)&&!stamps.includes(id))stamps.push(id);
      const past=Math.min(partners.length,spent-outfits.styles.length-partners.length);
      for(const id of partners){
        if(stamps.length>=past)break;
        if(!stamps.includes(id))stamps.push(id);
      }
    }
    const choice=raw?.stamp;
    return {...(stamps.length?{stamps}:{}),
      ...(free.includes(choice)||stamps.includes(choice)?{stamp:choice}:{})};
  }
  function reward(w){
    if(!complete(w.owned,w.friends))return null;
    const pool=partners.filter(id=>!w.stamps?.includes(id));
    return pool.length?pool[Math.floor(Math.random()*pool.length)]:null;
  }
  const add=(w,id)=>id?{stamps:[...(w.stamps||[]),id]}:{};
  const modal=$('stamp-book'), grid=$('stamp-grid'), home=$('open-stamps');
  const sample=$('stamp-sample'), prize=$('prize-stamp');
  let app, option, shown;
  const current=()=>app.state.wardrobe;
  const available=id=>free.includes(id)||current().stamps?.includes(id);
  const chosen=()=>current().stamp||'heart';
  function appear(el,id){
    el.dataset.stamp=id;
    el.style.setProperty('--number-y',id==='heart'?'0px':(center(id)-36)*.46+'px');
  }
  function preview(id){
    option=id;
    const usable=available(id), active=chosen()===id;
    const owned=current().stamps?.length||0;
    for(const btn of grid.children){
      const key=btn.dataset.id;
      const locked=!available(key);
      btn.classList.toggle('locked',locked);
      btn.setAttribute('aria-pressed',String(key===id));
      btn.setAttribute('aria-label',names[key]+'印章'+(locked?'，未收到，可以试盖':key===chosen()?'，正在用':''));
    }
    appear(sample,id);
    sample.innerHTML=Array.from({length:7},(_,i)=>{
      const mark=[0,1,3,5,6].includes(i);
      return '<span class="sample-day'+(mark?' marked':'')+'">'+(mark?stamp(id):'')+'<b>'+(i+22)+'</b></span>';
    }).join('');
    $('stamp-title').textContent=names[id]+' · 试盖';
    $('stamp-error').textContent='';
    $('stamp-guide').textContent=owned===partners.length?'伙伴印章已集齐，随时都能换。':
      complete(current().owned,current().friends)?'已收集 '+owned+' / '+partners.length+' 枚伙伴印章，扭蛋还会送新章。':
        '集齐衣服和伙伴后，每次扭蛋会送一枚新章。';
    $('stamp-use').disabled=!usable;
    $('stamp-use').textContent=!usable?'还没收到这枚':active?'正在用，收好啦':'换成'+names[id]+'印章';
  }
  function render(){
    const id=chosen();
    const calendar=$('cal-grid');
    appear(calendar,id);
    if(shown!==id){
      home.innerHTML=id==='heart'?'<svg width="27" height="27" aria-hidden="true"><use href="#berry"/></svg>':icon(id);
      home.setAttribute('aria-label','打卡印章，正在用'+names[id]+'，点开更换');
      shown=id;
    }
    if(modal.open)preview(option);
    return stamp(id);
  }
  function open(id){
    if(modal.open)return;
    const cards=document.createDocumentFragment();
    for(const key of styles){
      const btn=document.createElement('button');
      btn.type='button';
      btn.dataset.id=key;
      btn.innerHTML=icon(key)+'<span>'+names[key]+'</span><i aria-hidden="true"></i>';
      cards.append(btn);
    }
    grid.replaceChildren(cards);
    preview(id||chosen());
    modal.showModal();
    modal.scrollTop=0;
  }
  function reveal(id){
    prize.hidden=!id;
    prize.innerHTML=id?icon(id):'';
    if(id){
      prize.setAttribute('aria-label','试盖刚收到的'+names[id]+'印章');
      prize.onclick=()=>open(id);
    }else prize.onclick=null;
  }
  function bind(options){
    app=options;
    mountArt();
    home.onclick=()=>open();
    grid.onclick=e=>{
      const btn=e.target.closest('button[data-id]');
      if(btn)preview(btn.dataset.id);
    };
    $('stamp-close').onclick=()=>modal.close();
    $('stamp-use').onclick=()=>{
      if(!modal.open||!available(option))return;
      if(option===chosen()||app.select(option))modal.close();
    };
    modal.addEventListener('click',e=>{
      if(e.target!==modal)return;
      const r=modal.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
    });
    modal.addEventListener('close',()=>{
      if(modal.open)return;
      grid.replaceChildren();
      sample.replaceChildren();
      option=null;
    });
  }
  return {bind,read,reward,add,render,reveal,free};
})();
