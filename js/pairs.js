/* 小兔搭配册。卡片由本机已拥有的衣服、配色、皇冠与伙伴生成。 */
const rabbitPairs=(()=>{
  'use strict';
  // 每张卡只保存四个已经拥有的选项。道具由衣服决定，不保存图片或个人内容。
  const keyOf=w=>[w.wearing,w.tones?.includes(w.wearing)?1:0,w.crown||'gold',w.guest||'bird'].join('.');
  function allowed(code,w) {
    if(typeof code!=='string'||!w)return false;
    const parts=code.split('.');
    if(parts.length!==4)return false;
    const [id,tone,crown,friend]=parts;
    return (id==='original'?tone==='0':w.owned.includes(id)&&(tone==='0'||tone==='1'))&&
      rabbitCrowns.owns(w,crown)&&(friend==='none'||friend==='bird'||!!w.friends?.includes(friend));
  }
  const valid=(list,w)=>Array.isArray(list)&&list.every(k=>allowed(k,w))&&new Set(list).size===list.length;
  function wear(code,w) {
    if(!allowed(code,w))return;
    const [id,tone,crown,friend]=code.split('.');
    const next={...w,wearing:id};
    if(crown!=='gold'||w.crown)next.crown=crown;
    if(friend!=='bird'||w.guest)next.guest=friend;
    const colors=w.tones||[];
    if(tone==='1'&&!colors.includes(id))next.tones=[...colors,id];
    if(tone==='0'&&colors.includes(id)){
      next.tones=colors.filter(x=>x!==id);
      if(!next.tones.length)delete next.tones;
    }
    return next;
  }
  function spec(code) {
    const [id,variant,crown,friend]=code.split('.');
    const tone=Number(variant);
    const style=app.collection.find(o=>o.id===id);
    const title=rabbitPalette.title(id,tone)||style.name;
    const jewel=rabbitCrowns.find(crown).name;
    const name=friend==='none'?'只要小兔':rabbitFauna.names[friend];
    return {item:{...style,tone,crown},friend,title,jewel,name,description:[title,jewel,name].join('，')};
  }

  const box=document.getElementById('pairs');
  const opener=document.getElementById('open-pairs');
  const $=key=>document.getElementById('pair-'+key);
  const body=box.querySelector('.pair-body'),cards=$('cards');
  const pageSize=6;
  let app,page=0,before=null,shown,stored,writing=false;
  let ticket=0,running=false,batch,frame=0;
  const papers=['#ffdadc','#d8efe4','#f9e5c0','#dce8fb','#ebe0ff','#ffe3ce'];

  // 试搭完全留在搭配册里。换一组或拍照都不写入衣橱。
  let fitting=null,changedAt=-Infinity;
  function readyToTry(){
    const key=fitting?.code;
    const ready=!!key&&$('picture').dataset.key===key;
    $('apply').disabled=!ready;
    $('shot').disabled=!!fitting&&!ready;
  }
  function trial(){
    if(!fitting||!box.open||!fresh()||!allowed(fitting.code,shown))return null;
    return spec(fitting.code);
  }
  function style(){
    if(!box.open||$('style').disabled)return;
    if(!fresh()){update();return;}
    const draw=fitting?.draw||rabbitStylist(shown,keyOf(shown));
    const options=draw();
    if(!valid(options,shown)||options.length!==3)return;
    fitting={draw,options,code:options[0]};
    render();
    body.scrollTop=0;
  }
  function cancel(){
    if(!box.open||!fitting)return;
    fitting=null;
    render();
    $('style').focus({preventScroll:true});
    body.scrollTop=0;
  }
  function apply(){
    if(!fresh()){update();return;}
    if(!trial()||$('apply').disabled||$('picture').dataset.key!==fitting.code)return;
    keep(wear(fitting.code,shown),stored||[],'穿好啦');
    if(!fitting){
      changedAt=performance.now();
      $('style').focus({preventScroll:true});
    }
  }
  function fittingControls(safe){
    const trying=!!fitting;
    box.toggleAttribute('data-fitting',trying);
    $('style').disabled=!safe;
    $('style').querySelector('span').textContent=trying?'换一组':'帮我搭';
    $('style').setAttribute('aria-label',trying?'换一组三身试搭':'用已有的衣服帮我搭三身');
    $('shot').setAttribute('aria-label',trying?'拍下试搭的造型':'拍下当前搭配');
    $('crown').disabled=$('pal').disabled=trying;
    $('save').hidden=trying;
    $('actions').hidden=!trying;
    cards.setAttribute('aria-label',trying?'选择试搭的造型':'已收好的搭配');
    readyToTry();
  }

  function dispose(rendering=false){
    ++ticket;
    cancelAnimationFrame(frame);frame=0;
    batch=null;
    for(const node of [$('picture'),...cards.querySelectorAll('canvas')]){
      if(rendering&&node===$('picture'))continue;
      node.width=node.height=1;
      delete node.dataset.key;
    }
    cards.replaceChildren();
  }

  // 一次只画一张，翻页、关窗或更换穿搭后，旧图不能盖到下一页上。
  async function paint(){
    frame=0;
    if(running)return;
    running=true;
    try{
      while(batch?.length&&box.open){
        const target=batch.shift();
        const {node,code,side}=target,rev=ticket;
        const alive=()=>rev===ticket&&box.open;
        const out=document.createElement('canvas');
        try{
          const {item,friend}=spec(code);
          await rabbitPrint.draw(out,{
            item,date:new Date(),friend,pose:0,style:'sticker',border:2
          },side,alive);
          if(!alive())continue;
          node.width=node.height=side;
          node.getContext('2d').drawImage(out,0,0);
          node.dataset.key=code;
          if(node===$('picture'))readyToTry();
        }catch{
          if(alive()){
            $('retry').hidden=false;
            $('error').textContent='有一张小卡暂时没画好，点重试再看。';
          }
        }finally{
          out.width=out.height=0;
        }
        if(alive()&&batch.length)await new Promise(done=>setTimeout(done,12));
      }
    }finally{
      running=false;
      if(box.open&&!batch?.length)cards.setAttribute('aria-busy','false');
    }
  }
  function print(node,code,side){
    const [id,tone]=code.split('.');
    const i=app.collection.findIndex(x=>x.id===id);
    node.parentElement.style.setProperty('--sheet',papers[(i+Number(tone)*3)%papers.length]);
    if(node.dataset.key===code)return;
    node.width=node.height=1;
    delete node.dataset.key;
    batch.push({node,code,side});
  }

  function card(code,active,reuse,visible){
    const entry=spec(code),el=document.createElement('button');
    el.type='button';
    el.dataset.pair=code;
    el.setAttribute('aria-pressed',String(active));
    const verb=fitting?(active?'试搭中，':'试穿，'):(active?'正在穿，':'换上，');
    el.setAttribute('aria-label',verb+entry.description);
    const art=document.createElement('span');
    art.className='pair-card-picture';
    const canvas=reuse||document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');
    art.append(canvas);
    const label=document.createElement('span');
    label.className='pair-card-label';
    const suit=code.split('.').slice(0,2).join('.')+'.';
    const similar=visible.filter(key=>key!==code&&key.startsWith(suit));
    if(similar.length){
      const sameHat=similar.some(key=>key.startsWith(suit+entry.item.crown+'.'));
      const icon=document.createElement('canvas');
      icon.width=68;icon.height=sameHat?61:51;
      icon.setAttribute('aria-hidden','true');
      if(sameHat)rabbitFriends.paint(icon,entry.friend);
      else rabbitCrowns.paint(icon,entry.item.crown);
      label.classList.add('alternative');
      label.append(icon,sameHat?entry.name:entry.jewel);
    }else label.textContent=entry.title;
    el.append(art,label);
    print(canvas,code,280);
    el.onclick=()=>use(code);
    return el;
  }
  function render(message=''){
    if(!box.open)return;
    const previousScroll=body.scrollTop;
    const focused=document.activeElement?.dataset.pair;
    // 同一页换装或撤销时保留已画好的小卡，避免整页闪白。
    const ready=new Map();
    for(const node of cards.querySelectorAll('.pair-card-picture canvas[data-key]')){
      ready.set(node.dataset.key,node);
      node.remove();
    }
    dispose(true);
    batch=[];
    shown=app.state.wardrobe;
    stored=app.read();
    const safe=stored===undefined||valid(stored,shown);
    if(!safe)fitting=null;
    const list=fitting?.options||safe&&stored||[];
    const code=fitting?.code||keyOf(shown),entry=spec(code);
    const current=list.includes(code);
    $('error').textContent=safe?'':'搭配册里有暂时读不出的款式，已原样保留。';
    $('save').disabled=!safe;
    $('retry').hidden=true;
    $('name').textContent=entry.title;
    $('picture').setAttribute('aria-label',entry.description);
    $('crown').querySelector('span').textContent=entry.jewel;
    $('pal').querySelector('span').textContent=entry.name;
    $('crown').setAttribute('aria-label',(fitting?'试戴':'更换皇冠，当前是')+entry.jewel);
    $('pal').setAttribute('aria-label',(fitting?'试搭，':'更换伙伴，当前是')+entry.name);
    rabbitCrowns.paint($('crown').querySelector('canvas'),entry.item.crown);
    rabbitFriends.paint($('pal').querySelector('canvas'),entry.friend);
    print($('picture'),code,430);
    fittingControls(safe);
    $('save').setAttribute('aria-pressed',String(current));
    $('save').querySelector('span').textContent=current?'从搭配册移出':'收好这身搭配';
    $('empty').hidden=!safe||!!list.length;
    $('info').textContent=fitting?'点小卡试穿 · 不消耗扭蛋':message||(list.length?'我的搭配 · '+list.length+' 身':'');
    $('undo').hidden=!!fitting||!before;
    const pages=Math.ceil(list.length/pageSize);
    if(!fitting)page=Math.min(page,Math.max(0,pages-1));
    $('pager').hidden=pages<=1;
    $('prev').disabled=page===0;
    $('next').disabled=page+1>=pages;
    $('page').textContent=pages?(page+1)+' / '+pages:'';
    cards.setAttribute('aria-busy','true');
    const first=fitting?0:page*pageSize;
    const visible=list.slice(first,first+pageSize);
    for(const key of visible){
      cards.append(card(key,key===code,ready.get(key),visible));
      ready.delete(key);
    }
    for(const node of ready.values())node.width=node.height=1;
    body.scrollTop=previousScroll;
    if(focused){
      const next=[...cards.children].find(el=>el.dataset.pair===focused);
      (next||$(fitting?'style':'save')).focus({preventScroll:true});
    }
    if(!batch.length)cards.setAttribute('aria-busy','false');
    else frame=requestAnimationFrame(paint);
  }
  function fresh(){
    return app.state.wardrobe===shown&&app.read()===stored;
  }
  function update(){
    if(!app||!box.open||writing||fresh())return;
    before=null;
    fitting=null;
    render();
  }
  function keep(w,keys,feedback,undo=false){
    if(!box.open||!w||!valid(keys,w))return;
    if(!fresh()){update();return;}
    const back={wardrobe:shown,keys:stored||[],page};
    writing=true;
    try{
      if(!app.write(w,keys)){
        const error=$('error').textContent;
        if(!fresh()){before=fitting=null;render();}
        $('error').textContent=error||'没有保存成功，请再试一次。';
        return;
      }
      page=undo?before.page:keys.length>back.keys.length?0:page;
      fitting=null;
      before=undo?null:back;
      render(feedback);
      if(undo)$('save').focus({preventScroll:true});
      if(undo||w!==back.wardrobe)body.scrollTop=0;
    }finally{writing=false;}
  }
  function toggle(event){
    if(!box.open||fitting||$('save').disabled||event?.detail&&performance.now()-changedAt<340)return;
    const key=keyOf(shown),list=stored||[];
    if(list.includes(key))keep(shown,list.filter(x=>x!==key),'已移出，衣服还在衣橱里');
    else keep(shown,[key,...list],'已收进搭配册');
  }
  function use(code){
    if(box.open&&fitting){
      if(!fresh()){update();return;}
      if(!fitting.options.includes(code)||fitting.code===code)return;
      fitting.code=code;
      render();
      // 小屏幕上把试穿后的照片带回可视区域。
      if($('picture').getBoundingClientRect().top<body.getBoundingClientRect().top)body.scrollTop=0;
      return;
    }
    if(!box.open||!stored?.includes(code)||code===keyOf(shown))return;
    keep(wear(code,shown),stored,'换好啦');
  }
  function move(delta){
    if(!box.open||fitting)return;
    const n=page+delta;
    if(n<0||n*pageSize>=(stored?.length||0))return;
    page=n;
    render();
    const first=cards.firstElementChild;
    first?.focus({preventScroll:true});
    first?.scrollIntoView({block:'nearest',behavior:'instant'});
  }
  // 相机取打开时的搭配册快照。只在真正需要这一格时组合图案，不复制整套衣橱。
  function forStudio(){
    const keys=app.read(),w=app.state.wardrobe;
    if(!keys||keys.length<2||!valid(keys,w))return null;
    const shots=keys.slice();
    return {
      count:shots.length,
      first:(item,friend)=>Math.max(0,shots.indexOf([item.id,item.tone||0,item.crown||'gold',friend].join('.'))),
      frames:start=>Array.from({length:4},(_,i)=>spec(shots[(start+i)%shots.length]))
    };
  }

  function clear(){
    dispose();
    page=0;
    before=stored=shown=undefined;
    fitting=null;changedAt=-Infinity;
    fittingControls(true);
    $('undo').hidden=true;
    $('retry').hidden=true;
    $('error').textContent=$('info').textContent='';
  }
  function bind(options){
    app=options;
    opener.onclick=()=>{
      const parent=document.getElementById('boutique');
      if(!parent.open||parent.dataset.panel!=='closet'||box.open)return;
      clear();
      box.showModal();
      render();
      body.scrollTop=0;
    };
    $('save').onclick=toggle;
    $('style').onclick=style;
    $('cancel').onclick=cancel;
    $('apply').onclick=apply;
    box.addEventListener('cancel',event=>{
      if(fitting){event.preventDefault();cancel();}
    });
    $('close').onclick=()=>box.close();
    $('retry').onclick=()=>render();
    $('crown').onclick=()=>rabbitKeepsake.open();
    $('pal').onclick=()=>rabbitFriends.open();
    $('prev').onclick=()=>move(-1);
    $('next').onclick=()=>move(1);
    $('undo').onclick=()=>{
      if(!fitting&&before)keep(before.wardrobe,before.keys,'已撤销',true);
    };
    box.addEventListener('close',()=>{if(!box.open)clear();});
    box.addEventListener('click',e=>{
      if(e.target!==box)return;
      const rect=box.getBoundingClientRect();
      if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)box.close();
    });
    document.getElementById('boutique').addEventListener('close',()=>{if(box.open)box.close();});
  }
  return {bind,update,valid,forStudio,trial};
})();
