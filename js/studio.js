/* 小兔照相馆 · 本次试穿用独立的临时状态。只有本人点下载或系统保存时才交出图片。 */
const rabbitStudio = (() => {
  'use strict';
  const get=id=>document.getElementById(id);
  const $=key=>get('studio-'+key);
  const dialog=get('studio'), large=get('lightbox');
  const labels={park:'公园壁纸',cream:'奶油壁纸',room:'花房合照',calendar:'月历卡',seasons:'四季拍贴',sticker:'透明贴纸'};
  const scenery=['season','rain','balloon','stars'];
  const names=['原景','彩虹','气球','星灯'];
  const edges=['白边','桃粉边','无边'];
  const cuts=['全身','特写'];
  let crown,sky=0,bouquet=0,border=0,cut=0;
  const hours=['晨光','白天','夕阳','夜晚'];
  let app, preset, list=[], tones, style, pose, index, date, light,friend;
  let photoUrl, file, pending, timer, revision=0, drawing=false;

  function outfit() {
    const item=list[index];
    const style=tones.has(item.id)?{...item,tone:1}:item;
    return crown?{...style,crown}:style;
  }
  function timePreset(d) {
    const sky=parkPainting.lightAt(d);
    if (sky.night>.55) return 3;
    if (sky.altitude<1.65) return sky.morning?0:2;
    return 1;
  }
  function timeOfDay() {
    const midday=new Date(date);
    midday.setHours(12,0,0,0);
    const radius=parkPainting.lightAt(midday).altitude;
    const h=[12-radius+.65,14,12.3+radius-.07,21.5][light];
    date.setHours(0,Math.round(h*60),0,0);
  }

  // 离线时有的浏览器能画图，却不能再次读取临时文件地址。原图可以直接从画布解码。
  function inPage(canvas){
    const url=canvas.toDataURL('image/png');
    if(!url.startsWith('data:image/png;base64,'))throw new Error('没有生成照片');
    return url;
  }
  function drop(url){
    if(url?.startsWith('blob:'))URL.revokeObjectURL(url);
  }
  function fileFromImage(url,name){
    const png=atob(url.slice(url.indexOf(',')+1));
    const bytes=new Uint8Array(png.length);
    for(let i=0;i<png.length;i++)bytes[i]=png.charCodeAt(i);
    return new File([bytes],name,{type:'image/png'});
  }

  function disableSave() {
    $('file').removeAttribute('href');
    $('file').setAttribute('aria-disabled','true');
    $('file').textContent='准备原图…';
    $('system').disabled=$('zoom').disabled=true;
    file=null;
  }
  function release() {
    if (large.open) large.close();
    get('lightbox-photo').removeAttribute('src');
    drop(photoUrl);
    photoUrl=null;
  }
  function reset() {
    if(chooser.open)chooser.close();
    clearTimeout(timer);
    revision++;
    pending=null;
    disableSave();
    release();
    $('photo').removeAttribute('src');
    $('zoom').querySelector('canvas')?.remove();
    $('photo').hidden=false;
    $('system').hidden=true;
    list=[];
    preset=tones=crown=null;
  }

  // 快速换姿势时合并请求，始终只解码最后一张，离开即释放预览图。
  async function next() {
    if (drawing) return;
    drawing=true;
    while (pending && dialog.open) {
      const task=pending;
      pending=null;
      const alive=()=>task.rev===revision && dialog.open;
      const canvas=document.createElement('canvas');
      let temp;
      try {
        await rabbitPrint.draw(canvas,task,undefined,alive);
        if (!alive()) continue;
        // 不必等编码完成就能看到新造型。预览画布即将编码的原图。
        canvas.setAttribute('aria-hidden','true');
        $('photo').hidden=true;
        $('zoom').append(canvas);
        $('loading').hidden=true;
        let blob;
        if(navigator.onLine===false) {
          temp=inPage(canvas);
        } else {
          blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
          if(!blob)throw new Error('没有生成照片');
          if(!alive()) continue;
          try { temp=URL.createObjectURL(blob); } catch { temp=inPage(canvas); }
        }
        const image=new Image();
        image.src=temp;
        try { await image.decode(); } catch(err) {
          if(!alive()) continue;
          if(!temp.startsWith('blob:')) throw err;
          drop(temp);
          temp=inPage(canvas);
          image.src=temp;
          await image.decode();
        }
        if (!alive()) continue;
        image.id='studio-photo';
        image.alt=labels[task.style]+' · '+task.caption;
        image.draggable=false;
        image.dataset.outfit=task.item.id;
        image.dataset.tone=String(task.item.tone||0);
        image.dataset.crown=task.item.crown||'gold';
        image.dataset.pose=String(task.pose);
        image.dataset.month=String(task.date.getMonth()+1);
        image.dataset.year=String(task.date.getFullYear());
        image.dataset.scene=task.scene;
        if(task.style==='calendar')image.alt=task.date.getFullYear()+'年'+image.dataset.month+'月 · '+image.alt;
        if(task.style==='seasons'){
          image.dataset.bouquet=String(task.bouquet);
          image.alt+=' · 春夏秋冬';
        }
        if(task.style==='sticker'){
          image.dataset.border=String(task.border);
          image.dataset.cut=String(task.cut);
          image.alt+=' · '+cuts[task.cut]+' · '+edges[task.border]+' · '+rabbitDecals.titles[task.pose];
        }
        image.dataset.print=task.style;
        image.dataset.friend=task.friend;
        if (task.friend!=='none') image.alt+='和'+rabbitFauna.names[task.friend];
        $('photo').replaceWith(image);
        release();
        photoUrl=temp;
        temp=null;
        const when=task.style==='calendar'?'-'+image.dataset.year+'-'+image.dataset.month.padStart(2,'0'):'';
        const name='小兔'+labels[task.style]+when+'.png';
        $('file').href=photoUrl;
        $('file').textContent='下载原图';
        $('file').download=name;
        $('file').setAttribute('aria-disabled','false');
        $('zoom').disabled=false;
        $('system').hidden=true;
        try {
          if(navigator.share&&navigator.canShare){
            const output=blob?new File([blob],name,{type:'image/png'}):fileFromImage(photoUrl,name);
            if(navigator.canShare({files:[output]})){
              $('system').hidden=$('system').disabled=false;
              file=output;
            }
          }
        } catch { /* 下载和原图预览仍然可用。 */ }
      } catch {
        if (alive()) {
          release();
          $('photo').removeAttribute('src');
          $('file').textContent='下载原图';
          $('retry').hidden=false;
          $('error').textContent='照片暂时没画好，稍后再试一次。';
        }
      } finally {
        drop(temp);
        canvas.remove();
        $('photo').hidden=false;
        canvas.width=canvas.height=0;
        if (alive()) {
          $('loading').hidden=true;
          $('frame').setAttribute('aria-busy','false');
        }
      }
    }
    drawing=false;
  }

  function compose() {
    if (!dialog.open || !list.length) return;
    disableSave();
    const item=outfit();
    const caption=rabbitPalette.title(item.id,item.tone)||item.name;
    const month=date.getMonth()+1;
    dialog.dataset.print=style;
    dialog.dataset.edge=String(border);
    for (const btn of dialog.querySelectorAll('[data-print]')) {
      btn.setAttribute('aria-pressed',String(btn.dataset.print===style));
    }
    const isCard=style==='calendar',seasons=style==='seasons',sticker=style==='sticker';
    $('month').querySelector('span').textContent=seasons?'换花':month+' 月';
    $('month').setAttribute('aria-label',isCard?date.getFullYear()+' 年 '+month+' 月，选择年月':month+' 月'+rabbitFlowers.names[month-1]+'，切换到下个月');
    if(seasons){
      const names=rabbitSeasonsArt.bouquets[bouquet].map(m=>rabbitFlowers.names[m-1]);
      $('month').setAttribute('aria-label',names.join('、')+'，换一组花');
    }
    if(isCard)$('month').setAttribute('aria-haspopup','dialog');
    else $('month').removeAttribute('aria-haspopup');
    $('light').hidden=style!=='park'&&!isCard;
    $('scene').hidden=$('light').hidden&&!seasons&&!sticker;
    $('scene').querySelector('span').textContent=names[sky];
    $('scene').setAttribute('aria-label',names[sky]+'，切换到'+names[(sky+1)%names.length]);
    if(sticker){
      $('month').querySelector('span').textContent=edges[border];
      $('month').setAttribute('aria-label',edges[border]+'，切换到'+edges[(border+1)%edges.length]);
      $('scene').querySelector('span').textContent=cuts[cut];
      $('scene').setAttribute('aria-label',cuts[cut]+'，切换到'+cuts[1-cut]);
      $('pose').setAttribute('aria-label',rabbitDecals.titles[pose]+'，换姿势');
    }else $('pose').removeAttribute('aria-label');
    $('light').querySelector('span').textContent=hours[light];
    $('light').setAttribute('aria-label',hours[light]+'，切换到'+hours[(light+1)%4]);
    $('tone').hidden=item.id==='original';
    $('tone').setAttribute('aria-pressed',String(item.tone===1));
    $('prev').hidden=$('next').hidden=list.length<2;
    $('caption').textContent=caption;
    $('guide').textContent=sticker?'点'+edges[border]+'换边框，点'+cuts[cut]+'换构图。透明底 PNG。':seasons?'春夏秋冬各一张，点换花可以换一组花。':isCard?'点月份选择年月，图片只含插画和月历。':labels[style]+' · '+(list.length<2?'点图放大，长按存图。':'左右滑试穿，点图放大，长按存图。');
    $('loading').hidden=!!photoUrl;
    $('retry').hidden=true;
    $('error').textContent='';
    $('frame').setAttribute('aria-busy','true');
    pending={item,date:new Date(date),pose,style,friend,caption,bouquet,border,cut,scene:sticker||$('scene').hidden?'season':scenery[sky],rev:++revision};
    clearTimeout(timer);
    timer=setTimeout(next,56);
  }
  function turn(delta) {
    if (list.length<2||!dialog.open)return;
    index=(index+delta+list.length)%list.length;
    compose();
  }

  function open() {
    reset();
    preset=app.scene();
    const closet=app.state.wardrobe;
    const remembered=preset?.item;
    crown=remembered?remembered.crown:closet.crown;
    list=app.collection.filter(s=>s.id==='original'||closet.owned.includes(s.id));
    tones=new Set(closet.tones||[]);
    if (remembered) {
      if (remembered.tone===1) tones.add(remembered.id);
      else tones.delete(remembered.id);
    }
    index=Math.max(0,list.findIndex(s=>s.id===(remembered?.id||closet.wearing)));
    date=new Date(preset?.date||Date.now());
    border=cut=0;
    bouquet=(date.getMonth()+1)%3;
    light=timePreset(date);
    sky=remembered?0:Math.max(0,scenery.indexOf(rabbitScenes.scene));
    pose=preset?.position??0;
    style=preset?.garden?'room':'park';
    partner(rabbitFriends.selected());
    dialog.showModal();
    dialog.querySelector('.studio-body').scrollTop=0;
    compose();
  }
  function partner(id) {
    friend=id;
    rabbitFriends.paint($('friend').querySelector('canvas'),id);
    $('friend').setAttribute('aria-label','换伙伴，当前'+rabbitFauna.names[id]);
  }
  let pickYear;
  const chooser=get('choose-month');
  function showYear(){
    get('choose-label').textContent=pickYear+' 年';
    get('choose-earlier').disabled=pickYear<=1000;
    get('choose-later').disabled=pickYear>=9999;
    const active=pickYear===date.getFullYear()?date.getMonth()+1:0;
    for(const button of get('choose-grid').children){
      button.setAttribute('aria-pressed',String(active===Number(button.dataset.month)));
    }
  }
  function openYear(){
    const grid=get('choose-grid');
    if(!grid.childElementCount){
      for(let i=1;i<=12;i++){
        const btn=document.createElement('button');
        btn.type='button';
        btn.dataset.month=i;
        const icon=document.createElement('canvas');
        icon.width=icon.height=104;
        icon.setAttribute('aria-hidden','true');
        rabbitFlowers.stamp(icon,i);
        btn.append(icon,i+' 月');
        btn.setAttribute('aria-label',i+' 月，'+rabbitFlowers.names[i-1]);
        grid.append(btn);
      }
    }
    pickYear=date.getFullYear();
    showYear();
    chooser.showModal();
    chooser.scrollTop=0;
  }
  function pick(year,month){
    if(!chooser.open||!dialog.open)return;
    chooser.close();
    date.setFullYear(year,month-1,15);
    timeOfDay();
    compose();
  }
  function bindYear(){
    get('choose-close').onclick=()=>chooser.close();
    get('choose-now').onclick=()=>{
      const now=new Date();
      pick(now.getFullYear(),now.getMonth()+1);
    };
    get('choose-grid').onclick=e=>{
      const target=e.target.closest('button[data-month]');
      if(target)pick(pickYear,Number(target.dataset.month));
    };
    get('choose-earlier').onclick=()=>{pickYear--;showYear();};
    get('choose-later').onclick=()=>{pickYear++;showYear();};
    chooser.addEventListener('keydown',e=>{
      if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
      e.preventDefault();
      get(e.key==='ArrowLeft'?'choose-earlier':'choose-later').click();
    });
    chooser.addEventListener('click',e=>{
      if(e.target!==chooser)return;
      const r=chooser.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)chooser.close();
    });
    new MutationObserver(()=>{
      if(!chooser.open)get('choose-grid').replaceChildren();
    }).observe(chooser,{attributes:true,attributeFilter:['open']});
  }
  function bind(options) {
    app=options;
    get('open-studio').onclick=open;
    $('close').onclick=()=>dialog.close();
    $('friend').onclick=()=>rabbitFriends.open('photo',friend,id=>{partner(id);compose();});
    $('prev').onclick=()=>turn(-1);
    $('next').onclick=()=>turn(1);
    $('retry').onclick=compose;
    bindYear();
    $('scene').onclick=()=>{
      if(style==='sticker')cut=1-cut;
      else sky=(sky+1)%names.length;
      compose();
    };
    $('month').onclick=()=>{
      if(style==='sticker'){border=(border+1)%edges.length;compose();return;}
      if(style==='calendar'){openYear();return;}
      if(style==='seasons'){bouquet=(bouquet+1)%3;compose();return;}
      date.setDate(15);
      date.setMonth((date.getMonth()+1)%12);
      timeOfDay();
      compose();
    };
    $('light').onclick=()=>{ light=(light+1)%4;timeOfDay();compose(); };
    $('pose').onclick=()=>{ pose=(pose+1)%6;compose(); };
    $('tone').onclick=()=>{
      const id=list[index].id;
      if (id==='original')return;
      if(tones.has(id))tones.delete(id); else tones.add(id);
      compose();
    };
    for (const b of dialog.querySelectorAll('[data-print]')) b.onclick=()=>{
      if (style===b.dataset.print) return;
      style=b.dataset.print;
      compose();
    };
    $('zoom').onclick=()=>{
      if (!photoUrl || $('zoom').disabled)return;
      get('lightbox-photo').src=photoUrl;
      get('lightbox-photo').alt=$('photo').alt;
      large.showModal();
    };
    get('lightbox-close').onclick=()=>large.close();
    large.onclick=e=>{if(e.target===large)large.close();};
    large.addEventListener('close',()=>{if(!large.open)get('lightbox-photo').removeAttribute('src');});
    $('system').onclick=async()=>{
      if(!file) return;
      const current=revision;
      try {await navigator.share({files:[file]});}
      catch (err) {
        if (current===revision && err.name!=='AbortError') $('error').textContent='请点照片放大，长按保存原图。';
      }
    };
    rabbitDiary.swipe($('frame'),turn);
    dialog.addEventListener('keydown',e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight') {
        e.preventDefault();turn(e.key==='ArrowLeft'?-1:1);
      }
    });
    dialog.addEventListener('close',()=>{ if(!dialog.open)reset(); });
    window.addEventListener('pagehide',()=>{ if(dialog.open){dialog.close();reset();} });
  }
  return {bind};
})();
