/* 年记的四季花环。每月只取最后一篇的衣片，照片、手帐和衣橱都只读。 */
const rabbitWreath=(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const paper=$('wreath'),album=$('journal'),openButton=$('open-wreath');
  const field=$('wreath-scene'),art=$('wreath-art'),choices=$('wreath-pick'),pet=$('wreath-bunny');
  const card=$('wreath-print'),zoom=$('lightbox'),image=$('wreath-image'),file=$('wreath-file');
  const save=$('wreath-save'),system=$('wreath-system'),flowers=rabbitFlowers;
  const version=new URL(document.currentScript?.src||location.href).searchParams.get('v');
  // 坐标是藤环原稿的相对位置。六月的绣球略往上，留出缎带。
  const slots=[
    [834,167,84,12],[1004,327,70,8],[1074,553,72,9],[1016,777,73,16],
    [842,927,77,-5],[600,960,60,4],[353,923,71,-7],[190,774,72,-8],
    [129,548,67,3],[192,327,70,-11],[369,164,64,-12],[600,108,83,3]
  ];
  const all=slots.map((_,i)=>i+1),size=1200;
  const figure={x:184,y:120,w:832};
  const percent=n=>n*100/size+'%';
  const nightSafe=()=>rabbitScenes.motion.matches||document.hidden;
  let app,book,active,canvasSet,lastFlower,still=false;
  let drawId=0,next,busy=false,animation=0,playing=false,flip=0;
  let exportId=0,source,large=false,saved,url,saving=false,queued;
  const sheet=(w,h=w)=>{
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    return c;
  };
  function release(...items){
    for(const c of items)if(c)c.width=c.height=0;
  }

  // 图片只在第一次看花环时解码。离线的 WebKit 如不能直接打开路径，使用本版缓存。
  let branch;
  async function frame(){
    if(!branch){
      branch=(async()=>{
        const src='./icons/wreath.webp',img=new Image();
        img.src=src;
        try{await img.decode();}
        catch(error){
          if(!version||!globalThis.caches)throw error;
          const cached=await caches.match(src,{cacheName:'shanhuang-cute-v'+version});
          if(!cached?.ok)throw error;
          const blob=await cached.blob();
          const embedded=await new Promise((resolve,reject)=>{
            const reader=new FileReader();
            reader.onload=()=>resolve(reader.result);
            reader.onerror=()=>reject(error);
            reader.readAsDataURL(blob);
          });
          img.src=embedded;
          await img.decode();
        }
        return img;
      })().catch(error=>{branch=null;throw error;});
    }
    return branch;
  }
  function blossom(g,m,lit){
    const [x,y,r,angle]=slots[m-1];
    const {disk,twinkle,wash}=flowers.brush(g);
    if(lit){
      disk(x,y,94,wash(x,y,94,'#fffcdbd1','#ffebb85c','#ffe9aa00'));
      disk(x,y,87,'#fff5c444','#f2bf6178',5);
      twinkle(x+(x>920?-77:77),y-75,14,'#ffb841');
      twinkle(x+(x>920?-98:98),y-56,7,'#ffd66c');
    }
    flowers.drawHead(g,m,0,x,y,r,angle);
  }

  async function background(out,month,months,print,valid){
    const vine=await frame();
    if(!valid())return;
    const scenery=sheet(Math.ceil(out.width*.87));
    const g=out.getContext('2d');
    if(!g)throw Error('没有相纸');
    // 取同一季的柔光。在保存的版本中不会使用打卡时刻、年份或打卡频率。
    const date=new Date(2024,month-1,15,10,20);
    try{
      await parkPainting.picture(scenery,date,{field:'season'});
      if(!valid())return;
      const unit=out.width/size;
      g.setTransform(unit,0,0,unit,0,0);
      g.imageSmoothingQuality='high';
      g.drawImage(scenery,60,20,1080,985);
    }finally{release(scenery);}
    const veil=g.createRadialGradient(600,533,296,600,533,481);
    for(const [n,a]of [[0,1],[.53,.98],[.79,.71],[.9,.31],[1,0]])veil.addColorStop(n,'rgba(255,255,255,'+a+')');
    g.globalCompositeOperation='destination-in';
    g.fillStyle=veil;g.fillRect(0,0,size,size);g.globalCompositeOperation='source-over';
    const {oval,wash,disk}=flowers.brush(g);
    // 足下的双层接触阴影不跟随耳朵的晃动。
    g.save();
    g.translate(600,885);g.scale(1,.144);
    oval(0,0,163,156,wash(0,0,165,'#68434441','#85534c1e','#86514c00'));
    for(const x of [-65,55])oval(x,0,61,45,wash(x,0,61,'#935a484e','#92554700'));
    g.restore();
    if(month===12||month<=2){
      for(let i=1;i<=98;i++){
        const a=i*2.4,rad=392*Math.sqrt(i/98);
        disk(600+Math.cos(a)*rad,536+Math.sin(a)*rad,1.4+i%5*.78,i%3?'#fff9':'#fff7eebe');
      }
    }
    g.drawImage(vine,37,37,1126,1172);
    if(!months.includes(12)){
      // 没有冬青果时，让两段藤梢自然接到小小的线结。
      const {pen}=flowers.brush(g);
      pen('M537 115Q606 105 663 114','#bba869',4.5);
      pen('M591 113Q597 108 593 105M598 112Q604 107 600 105M605 112Q611 107 607 105','#db9d68',5);
    }
    for(const m of months)blossom(g,m,!print&&m===month);
    g.resetTransform();
  }

  // 汇总有效日期，不拿现在的换装覆盖旧照片。日期只留在本次打开的手帐里。
  function snapshot(year,keys){
    const rows=new Map();
    for(const k of keys){
      const m=Number(k.slice(5,7));
      const count=1+(rows.get(m)?.count||0);
      rows.set(m,{m,count,key:k});
    }
    for(const row of rows.values()){
      const rec=app.state.records[row.key];
      const look=app.collection.find(o=>o.id===rec.look)||app.collection[0];
      const tone=look.id!=='original'&&rec.tone===1?1:0;
      row.item={...look,tone,crown:rec.crown||'gold'};
      row.title=rabbitPalette.title(look.id,tone)||look.name;
    }
    const signature=[year,...[...rows.values()].map(r=>[r.key,r.count,r.item.id,r.item.tone,r.item.crown].join('/'))].join(';');
    return {year,rows,signature,months:[...rows.keys()]};
  }

  function offer(year,keys){
    if(!album.open)lastFlower=null;
    let value=year;
    if(year&&!keys?.length&&year===app.getTodayKey().slice(0,4)){
      const dates=app.checkinDays().sort();
      value=dates.at(-1)?.slice(0,4);
      if(value)keys=dates.filter(k=>k.startsWith(value+'-'));
    }
    if(!value||!keys?.length||!getComputedStyle(paper).getPropertyValue('--wreath-ready')){
      openButton.hidden=true;
      book=null;
      if(paper.open)close();
      return;
    }
    openButton.hidden=false;
    openButton.querySelector('span').textContent=value===year?'花环':value+' 花环';
    openButton.setAttribute('aria-label','看 '+value+' 年的花环');
    const updated=snapshot(value,keys);
    if(book?.signature===updated.signature)return;
    book=updated;
    if(paper.open){
      closePrint();
      discard();
      updateChoices();
      choose(book.rows.has(active?.m)?active.m:book.months.at(-1),false);
    }
  }
  function updateChoices(){
    $('wreath-title').textContent=book.year+' 年的花环';
    const one=book.months.length===1;
    $('wreath-prev').disabled=$('wreath-next').disabled=one;
    $('wreath-tip').textContent=one?'点小兔，看它闻花':'点花看当月的小兔';
    const buttons=[];
    for(const {m,count} of book.rows.values()){
      const [x,y]=slots[m-1],button=document.createElement('button');
      button.type='button';
      button.style.left=percent(x);button.style.top=percent(y);
      button.dataset.flower=m;
      button.setAttribute('aria-label',m+' 月'+flowers.names[m-1]+'，打卡 '+count+' 天');
      button.onclick=()=>choose(m);
      buttons.push(button);
    }
    choices.replaceChildren(...buttons);
  }
  function previewValid(job){
    return paper.open&&job.id===drawId&&active===job.entry;
  }
  function stop(){
    flip++;
    if(animation)cancelAnimationFrame(animation);
    animation=0;playing=false;
  }
  function discard(){
    stop();
    art.replaceChildren();
    if(canvasSet)release(canvasSet.sky,canvasSet.actor);
    canvasSet=null;
  }
  function failed(){
    discard();
    save.disabled=true;pet.hidden=true;
    art.dataset.phase='retry';
    art.setAttribute('aria-label','花环还没画好');
    art.setAttribute('aria-busy','false');
    $('wreath-loading').hidden=true;
    $('wreath-retry').hidden=false;
  }
  function pose(s,t){
    return bunnyLife.portrait(s.actor,s.entry.item,0,rabbitSprig.freeze(s.entry.m,t));
  }
  // 复用花园的 4.32 秒接花动作，袖口、花茎和爪子跟随同一套关节。
  function move(manual=false){
    if(!canvasSet||!paper.open||card.open||playing)return;
    if(canvasSet.entry!==active||save.disabled)return;
    const s=canvasSet,id=++flip;
    const current=()=>s===canvasSet&&flip===id&&paper.open;
    const quiet=nightSafe();
    still=quiet&&manual&&!still;
    const length=4.32;
    let start,last=0;
    playing=true;
    async function tick(now){
      animation=0;
      if(!current())return;
      const rest=quiet||nightSafe()||card.open;
      if(!rest&&last&&now-last<39){animation=requestAnimationFrame(tick);return;}
      last=now;
      start??=now;
      const t=rest?(still?1.98:length):Math.min(length,(now-start)/1000);
      try{
        await pose(s,t);
        if(!current())return;
        const done=rest||t>=length;
        art.dataset.phase=done?'still':'moving';
        if(done)playing=false;
        else animation=requestAnimationFrame(tick);
      }catch{if(current())failed();}
    }
    tick(performance.now());
  }

  async function drain(){
    if(busy)return;
    busy=true;
    try{
      while(next){
        const task=next;next=null;
        const valid=()=>previewValid(task);
        if(!valid())continue;
        const w=Math.min(1200,Math.max(660,Math.round(field.clientWidth*(window.devicePixelRatio||1))));
        const actor=sheet(Math.round(figure.w*w/size)),sky=sheet(w);
        const set={actor,sky,entry:task.entry};
        let mounted=false;
        try{
          await background(sky,task.entry.m,task.months,false,valid);
          if(!valid())continue;
          const go=task.play&&!nightSafe()&&!card.open;
          await pose(set,go?0:4.32);
          if(!valid())continue;
          discard();
          const box=actor.style;
          box.left=percent(figure.x);box.top=percent(figure.y);
          box.width=box.height=percent(figure.w);
          art.replaceChildren(sky,actor);
          canvasSet=set;mounted=true;
          art.dataset.phase='still';
          art.setAttribute('aria-busy','false');
          $('wreath-loading').hidden=true;
          save.disabled=false;pet.hidden=false;
          if(go)move();
        }catch{if(valid())failed();}
        finally{if(!mounted)release(sky,actor);}
      }
    }finally{busy=false;}
  }
  function choose(m,play=true){
    if(!paper.open||!book?.rows.has(m)||card.open)return;
    const row=book.rows.get(m);
    if(active===row&&canvasSet?.entry===row&&!save.disabled){move(true);return;}
    active=row;still=false;
    lastFlower={year:book.year,m};
    // 横滑时留着上一帧，待花、衣服和公园全部画好再一起换上。
    stop();
    $('wreath-current').textContent=m+' 月 · '+flowers.names[m-1];
    $('wreath-days').textContent='打卡 '+row.count+' 天';
    $('wreath-month').setAttribute('aria-label','去看 '+book.year+' 年 '+m+' 月的月记');
    for(const button of choices.children)button.setAttribute('aria-pressed',String(+button.dataset.flower===m));
    const wearing=row.item.id==='original'?'原装小兔':'穿着「'+row.title+'」的小兔';
    art.setAttribute('aria-label',wearing+'拿着'+flowers.names[m-1]+'，花环上开了 '+book.months.length+' 朵月花');
    art.setAttribute('aria-busy','true');
    art.dataset.phase='loading';
    pet.hidden=true;save.disabled=true;
    $('wreath-retry').hidden=true;
    $('wreath-loading').hidden=!!canvasSet;
    next={entry:row,months:book.months,id:++drawId,play};
    drain();
  }
  function turn(direction){
    if(!paper.open||!book||!active||book.months.length<2||card.open)return;
    const list=book.months;
    const target=list[(list.indexOf(active.m)+direction+list.length)%list.length];
    const focused=choices.contains(document.activeElement);
    choose(target,false);
    if(focused)choices.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  }
  // 对外的相纸只接收月花、造型和版式。十二朵都开，图像、文件名不写哪几个月来过。
  // 两种尺寸共用同一张透明插画。只在预览开着时保留一张，切换画幅无需重绘衣服和花冠。
  async function illustration(design){
    if(design.art)return design.art;
    const {entry}=design;
    const valid=()=>card.open&&design===source;
    const edge=1376,sky=sheet(edge),actor=sheet(Math.round(figure.w*edge/size));
    try{
      await background(sky,entry.m,all,true,valid);
      if(!valid())return;
      await pose({entry,actor},design.sniff?1.98:4.32);
      if(!valid())return;
      const g=sky.getContext('2d');
      g.drawImage(actor,Math.round(figure.x*edge/size),Math.round(figure.y*edge/size));
      return design.art=sky;
    }finally{
      release(actor);
      if(!design.art)release(sky);
    }
  }
  async function printArt(out,task,valid){
    const {design,tall}=task,{entry}=design;
    const drawing=await illustration(design);
    if(!valid()||!drawing)return;
    const w=out.width=tall?1179:1440,h=out.height=tall?2556:1440;
    // 锁屏采用奇数边长，左右各留出 32 像素。
    const d=tall?1115:drawing.width,y=tall?848:32,x=(w-d)/2;
    const g=out.getContext('2d');
    const season=Math.floor(entry.m/3)%4;
    const ink=['#e5e5fa','#ffe1e9','#d5efeb','#f9dfc9'][season];
    const paper=g.createLinearGradient(0,0,0,h);
    paper.addColorStop(0,tall?ink:'#fff9f2');
    paper.addColorStop(tall?.34:.18,'#fffbf6');
    paper.addColorStop(tall?.75:.86,'#fffbf6');
    paper.addColorStop(1,tall?ink:'#fffbf6');
    g.fillStyle=paper;g.fillRect(0,0,w,h);
    if(tall){
      // 时钟和主屏幕指示条处留白，点缀与丝带相同的淡金小星。
      const {twinkle}=flowers.brush(g);
      for(const [u,v,r] of [[207,774,21],[256,743,8],[954,685,17],[878,2100,14],[270,1968,13],[920,2064,8]]){
        twinkle(u,v,r,'#e6a43f8c');
      }
    }
    g.imageSmoothingQuality='high';
    g.drawImage(drawing,x,y,d,d);
  }
  function releaseURL(value){
    if(value?.startsWith('blob:'))URL.revokeObjectURL(value);
  }
  function clearImage(){
    if(url&&zoom.open&&$('lightbox-photo').getAttribute('src')===url){
      zoom.close();
      $('lightbox-photo').removeAttribute('src');
    }
    file.removeAttribute('href');file.removeAttribute('download');
    file.setAttribute('aria-disabled','true');
    image.hidden=true;image.alt='';image.removeAttribute('src');
    $('wreath-zoom').disabled=true;
    $('wreath-making').hidden=$('wreath-redraw').hidden=true;
    $('wreath-error').textContent='';
    system.hidden=system.disabled=true;
    releaseURL(url);
    url=saved=null;
  }
  function closePrint(){
    if(card.open)card.close();
    ++exportId;
    clearImage();
    release(source?.art);
    queued=source=null;
    $('wreath-preview').setAttribute('aria-busy','false');
  }
  function inline(canvas){
    const address=canvas.toDataURL('image/png');
    if(!address.startsWith('data:image/png;base64,'))throw Error('相纸不可用');
    return address;
  }
  async function exportPhoto(task){
    const valid=()=>card.open&&task.id===exportId;
    const out=sheet(1);
    let address,blob;
    try{
      await printArt(out,task,valid);
      if(!valid())return;
      if(navigator.onLine!==false&&out.toBlob){
        try{
          blob=await new Promise(resolve=>out.toBlob(resolve,'image/png'));
          if(blob&&valid())address=URL.createObjectURL(blob);
        }catch{/* 离线和内存较小时用内嵌的 PNG。 */}
      }
      if(!valid())return;
      address||=inline(out);
      const probe=new Image();
      probe.src=address;
      try{await probe.decode();}
      catch(err){
        if(!valid()||!address.startsWith('blob:'))throw err;
        releaseURL(address);address=inline(out);probe.src=address;
        await probe.decode();
      }
      if(!valid())return;
      if(probe.naturalWidth!==out.width||probe.naturalHeight!==out.height)throw Error('画幅有变');
      const sniff=task.design.sniff;
      const name='小兔的四季花环'+(sniff?'·闻花':'')+(task.tall?'·锁屏':'')+'.png';
      image.alt='十二朵月花围着'+(sniff?'闭眼闻花':'捧花')+'的小白兔';
      image.src=url=address;address=null;
      await image.decode();
      if(!valid())return;
      file.href=url;file.download=name;
      file.setAttribute('aria-disabled','false');
      image.hidden=false;
      $('wreath-zoom').disabled=false;
      if(navigator.canShare&&navigator.share){
        try{
          const data=blob||Uint8Array.from(atob(url.split(',')[1]),c=>c.charCodeAt(0));
          const photo=new File([data],name,{type:'image/png'});
          if(navigator.canShare({files:[photo]})){
            saved=photo;system.hidden=system.disabled=false;
          }
        }catch{/* 原图始终能长按或下载。 */}
      }
    }catch{
      if(valid()){
        clearImage();
        $('wreath-error').textContent='原图还没画好，请再试一次。';
        $('wreath-redraw').hidden=false;
      }
    }finally{
      releaseURL(address);
      release(out);
      if(valid()){
        $('wreath-making').hidden=true;
        $('wreath-preview').setAttribute('aria-busy','false');
      }
    }
  }
  async function printQueue(){
    if(saving)return;
    saving=true;
    try{
      while(queued){
        const task=queued;queued=null;
        await exportPhoto(task);
      }
    }finally{saving=false;}
  }
  function requestPhoto(){
    if(!source||!card.open)return;
    clearImage();
    $('wreath-size').textContent=large?'换成方图':'换成锁屏';
    $('wreath-pose').setAttribute('aria-label',source.sniff?'换姿势，换成睁眼捧花':'换姿势，换成闭眼闻花');
    $('wreath-making').hidden=false;
    $('wreath-preview').setAttribute('aria-busy','true');
    queued={id:++exportId,design:source,tall:large};
    printQueue();
  }
  function openPrint(){
    if(!paper.open||!canvasSet||card.open||!active||save.disabled)return;
    source={entry:{m:active.m,item:active.item},art:null,sniff:still};large=false;
    card.showModal();card.scrollTop=0;
    rest();requestPhoto();
  }
  function rest(){
    if(canvasSet&&playing){
      stop();still=false;
      const s=canvasSet,id=flip;
      art.dataset.phase='still';
      pose(s,4.32).catch(()=>{if(id===flip&&s===canvasSet)failed();});
    }
  }
  function close(){
    closePrint();
    if(paper.open)paper.close();
    ++drawId;
    discard();
    active=next=null;
    branch=null;
    choices.replaceChildren();
    $('wreath-current').textContent=$('wreath-days').textContent='';
    $('wreath-title').textContent='四季花环';
    art.setAttribute('aria-busy','false');
    art.setAttribute('aria-label','花环里的小兔');
    delete art.dataset.phase;
  }
  function open(){
    if(!book||!album.open||album.dataset.span!=='year'||paper.open)return;
    updateChoices();
    paper.showModal();paper.scrollTop=0;
    const again=lastFlower?.year===book.year&&book.rows.has(lastFlower.m);
    choose(again?lastFlower.m:book.months.at(-1));
  }
  function backdrop(dialog,fn){
    dialog.addEventListener('click',event=>{
      if(event.target!==dialog)return;
      const r=dialog.getBoundingClientRect();
      if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)fn();
    });
  }
  function bind(options){
    app=options;
    openButton.onclick=open;
    $('wreath-close').onclick=close;
    $('wreath-prev').onclick=()=>turn(-1);
    $('wreath-next').onclick=()=>turn(1);
    $('wreath-month').onclick=()=>{
      const key=active?.key;
      if(!key||!paper.open||card.open||!album.open)return;
      close();
      app.go('month',key);
      $('journal-turn').querySelector('[data-span=month]').focus({preventScroll:true});
    };
    $('wreath-retry').onclick=()=>{if(active)choose(active.m,false);};
    pet.onclick=()=>move(true);
    save.onclick=openPrint;
    $('wreath-pose').onclick=()=>{
      if(!source||!card.open||zoom.open)return;
      release(source.art);
      source={entry:source.entry,sniff:!source.sniff,art:null};
      requestPhoto();
    };
    $('wreath-size').onclick=()=>{if(card.open&&!zoom.open){large=!large;requestPhoto();}};
    $('wreath-print-close').onclick=closePrint;
    $('wreath-redraw').onclick=requestPhoto;
    $('wreath-zoom').onclick=()=>{
      if(!url||image.hidden||zoom.open)return;
      $('lightbox-photo').src=url;
      $('lightbox-photo').alt=image.alt;
      zoom.showModal();
    };
    system.onclick=async()=>{
      if(!saved||!card.open||system.disabled)return;
      const photo=saved;
      system.disabled=true;
      try{await navigator.share({files:[photo]});}
      catch(error){
        if(photo===saved&&error.name!=='AbortError')$('wreath-error').textContent='也可以长按原图保存。';
      }finally{if(photo===saved)system.disabled=false;}
    };
    paper.addEventListener('close',()=>{if(!paper.open&&active)close();});
    card.addEventListener('close',()=>{if(!card.open&&source)closePrint();});
    backdrop(card,closePrint);backdrop(paper,close);
    paper.addEventListener('keydown',e=>{
      if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();
        turn(e.key==='ArrowLeft'?-1:1);
      }
    });
    rabbitDiary.swipe(field,turn);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)rest();});
    rabbitScenes.motion.addEventListener('change',()=>{if(nightSafe())rest();});
  }
  return {bind,offer};
})();
