/* 小兔照相馆 · 本次试穿用独立的临时状态。只有本人点下载或系统保存时才交出图片。 */
const rabbitStudio = (() => {
  'use strict';
  const get=id=>document.getElementById(id);
  const $=key=>get('studio-'+key);
  const dialog=get('studio'), large=get('lightbox');
  const labels={park:'公园壁纸',cream:'奶油壁纸',room:'花房合照',calendar:'月历卡',seasons:'四季拍贴',sticker:'透明贴纸'};
  const scenery=['season','rain','balloon','stars','mill','lake'];
  const names=['原景','彩虹','气球','星灯','风车','白帆'];
  const edges=['白边','桃粉边','无边'];
  const cuts=['全身','特写'];
  let crown,pot,sky=0,bouquet=0,border=0,cut=0;
  const hours=['晨光','白天','夕阳','夜晚'];
  let app, preset, list=[], tones, style, pose, index, date, light,friend;
  let stickerPose, photoPose, gift=false, tall=false, calendarTall=false;
  let album,firstFrame=-1;
  const mixed=()=>style==='seasons'&&album&&firstFrame>=0;
  const specialSticker=()=>preset?.gift?rabbitDecals.giftPose:preset?.cheer;
  let photoUrl, file, pending, timer, revision=0, drawing=false, animation=false;

  // 动作册只记录照相馆里的一次选择。原来的「换姿势」仍可直接切换。
  const acts=get('acts-box');
  const dayOrder=[0,1,4,19,5,17,2,18,3,16];
  const sportOrder=Array.from({length:10},(_,i)=>6+i);
  let picked=false,previewId=0,wallAct=null;
  const onWall=()=>style==='park'||style==='cream';
  const canPick=()=>style==='sticker'||onWall();
  const selected=()=>onWall()?wallAct:pose;
  function clearActs() {
    previewId++;
    for(const canvas of acts.querySelectorAll('canvas'))canvas.width=canvas.height=1;
    get('acts-day').replaceChildren();
    get('acts-sport').replaceChildren();
    get('acts-light').replaceChildren();
    acts.removeAttribute('aria-busy');
  }
  async function openActs() {
    if(!dialog.open||!canPick()||!list.length||acts.open)return;
    clearActs();
    const token=previewId,item=outfit(),day=new Date(date);
    const current=()=>dialog.open&&acts.open&&token===previewId;
    const tasks=[];
    for(const [id,group] of [['acts-day',dayOrder],['acts-sport',sportOrder],['acts-light',[20,21,22,23]]]){
      const nodes=document.createDocumentFragment();
      for(const code of group){
        const button=document.createElement('button'),art=document.createElement('canvas'),label=document.createElement('span');
        button.type='button';
        button.setAttribute('aria-pressed',String(selected()===code));
        button.dataset.act=String(code);
        label.textContent=rabbitDecals.titles[code];
        art.setAttribute('aria-hidden','true');
        art.width=art.height=1;
        button.append(art,label);
        nodes.append(button);
        tasks.push({art,code});
      }
      get(id).append(nodes);
    }
    acts.setAttribute('aria-busy','true');
    acts.showModal();
    acts.querySelector('.acts-body').scrollTop=0;
    // 每次只渲染一张同款试穿。收起就停止，避免小屏设备同时保留多张原图。
    let start=performance.now();
    for(const {art,code} of tasks){
      if(!current())return;
      try {
        await rabbitPrint.draw(art,{item,date:day,pose:code,style:'sticker',friend:'none',border:2},184,current);
      } catch {
        if(current())art.hidden=true;  // 文字按钮仍可选，回相纸后可以重试
      }
      if(!current()){art.width=art.height=1;return;}
      if(performance.now()-start>10){
        await new Promise(resolve=>requestAnimationFrame(resolve));
        start=performance.now();
      }
    }
    if(current())acts.setAttribute('aria-busy','false');
  }
  function bindActs(){
    $('acts').onclick=openActs;
    get('acts-close').onclick=()=>acts.close();
    acts.addEventListener('close',()=>{if(!acts.open)clearActs();});
    acts.addEventListener('click',event=>{
      if(!acts.open||!dialog.open||!canPick())return;
      if(event.target===acts){
        const r=acts.getBoundingClientRect();
        if(event.clientX<r.x||event.clientX>r.right||event.clientY<r.y||event.clientY>r.bottom)acts.close();
        return;
      }
      const btn=event.target.closest('[data-act]');
      if(!btn)return;
      const next=Number(btn.dataset.act);
      acts.close();
      if(selected()===next)return;
      // 两种壁纸共用一个试拍动作。它只覆盖取景，原照片和贴纸的姿势各自保留。
      if(onWall()){
        wallAct=next;
        compose();
        return;
      }
      if(!picked&&specialSticker()==null)photoPose=pose;
      picked=true;
      pose=stickerPose=next;
      compose();
    });
    acts.addEventListener('keydown',e=>{
      if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
      const dir={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key];
      if(!dir)return;
      e.preventDefault();
      const buttons=Array.from(acts.querySelectorAll('[data-act]'));
      const i=buttons.indexOf(e.target);
      if(i<0){(buttons.find(b=>b.getAttribute('aria-pressed')==='true')||buttons[0])?.focus();return;}
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        buttons[(i+buttons.length+dir)%buttons.length].focus();
        return;
      }
      // 横屏时两组并排，最末一排只有四盏灯。上下键跟着画面中最近的一列走。
      const center=el=>{
        const r=el.getBoundingClientRect();
        return {el,x:r.left+r.width/2,y:r.top+r.height/2};
      };
      const here=center(e.target),rows=buttons.map(center);
      const ahead=rows.filter(row=>dir*(row.y-here.y)>10);
      const pool=ahead.length?ahead:rows;
      const top=(dir>0?Math.min:Math.max)(...pool.map(row=>row.y));
      const near=pool.filter(row=>Math.abs(row.y-top)<10);
      near.sort((a,b)=>Math.abs(a.x-here.x)-Math.abs(b.x-here.x));
      near[0]?.el.focus();
    });
  }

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
  // 离线时，连本机的临时文件也可能读不回。直接用已编码的数据，不再读取文件。
  function inlineGif(bytes){
    const chunks=[];
    // 每块按 3 字节对齐，只有最后一块允许出现补位。
    for(let i=0;i<bytes.length;i+=12288){
      chunks.push(btoa(String.fromCharCode(...bytes.subarray(i,i+12288))));
    }
    return 'data:image/gif;base64,'+chunks.join('');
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
    $('photo').removeAttribute('src');
    drop(photoUrl);
    photoUrl=null;
  }
  function clearProof() {
    const paper=$('zoom').querySelector('canvas');
    if(!paper)return;
    paper.remove();
    paper.width=paper.height=0;
  }
  function reset() {
    if(acts.open)acts.close();
    clearActs();picked=false;wallAct=null;
    if(chooser.open)chooser.close();
    clearTimeout(timer);
    rabbitAnimated.cancel();
    revision++;
    pending=null;
    disableSave();
    release();
    clearProof();
    $('photo').hidden=false;
    $('system').hidden=true;
    list=[];
    animation=false;
    calendarTall=false;
    pot=preset=tones=crown=stickerPose=photoPose=album=null;
    firstFrame=-1;
    dialog.removeAttribute('data-mix');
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
        let blob,bytes;
        const inline=()=>task.moving?inlineGif(bytes):inPage(canvas);
        if(task.moving){
          let shown=0;
          bytes=await rabbitAnimated.render({...task,bytesOnly:true},alive,value=>{
            if(!alive()||value<shown+5)return;
            shown=value;
            $('loading').textContent='在画动图 '+value+'%';
            $('loading').setAttribute('aria-valuenow',String(value));
            $('loading').style.setProperty('--done',value+'%');
          });
          if(!alive())continue;
          if(!bytes?.length)throw new Error('没有生成动图');
          blob=new Blob([bytes],{type:'image/gif'});
        }else{
          await rabbitPrint.draw(canvas,task,undefined,alive);
          if(!alive())continue;
          // 不必等编码完成就能看到新造型。预览画布即将编码的原图。
          canvas.setAttribute('aria-hidden','true');
          clearProof();
          $('photo').hidden=true;
          $('zoom').append(canvas);
          // 画布已接住预览，先放掉上一张原图，再编码和解码新图。
          release();
          $('loading').hidden=true;
          if(navigator.onLine!==false){
            blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
            if(!blob)throw new Error('没有生成照片');
            if(!alive())continue;
          }
        }
        if(navigator.onLine===false||!blob)temp=await inline();
        else {
          try { temp=URL.createObjectURL(blob); } catch { temp=await inline(); }
        }
        if(!alive())continue;
        const image=new Image();
        image.src=temp;
        try { await image.decode(); } catch(err) {
          if(!alive()) continue;
          if(!temp.startsWith('blob:')) throw err;
          drop(temp);
          temp=await inline();
          if(!alive())continue;
          image.src=temp;
          await image.decode();
        }
        if (!alive()) continue;
        image.id='studio-photo';
        const subject=task.series?'四季混搭':task.tall?
          (task.style==='calendar'?'月历壁纸':'花房壁纸'):labels[task.style];
        image.alt=subject+' · '+task.caption;
        if(task.tall)image.dataset.tall='yes';
        if(task.style==='room'){
          image.dataset.vase=task.pot;
          if(task.pot!=='bunny')image.alt+=' · '+rabbitPots.find(task.pot).name;
        }
        image.draggable=false;
        image.dataset.outfit=task.item.id;
        image.dataset.tone=String(task.item.tone||0);
        image.dataset.crown=task.item.crown||'gold';
        image.dataset.pose=String(task.pose);
        if(task.act!=null){
          image.dataset.act=String(task.act);
          image.alt+=' · '+rabbitDecals.titles[task.act];
          if(task.act===rabbitDecals.giftPose)image.alt+=' · '+rabbitFlowers.names[task.date.getMonth()];
        }
        image.dataset.month=String(task.date.getMonth()+1);
        image.dataset.year=String(task.date.getFullYear());
        image.dataset.scene=task.scene;
        if(task.style==='calendar')image.alt=task.date.getFullYear()+'年'+image.dataset.month+'月 · '+image.alt;
        if(task.style==='seasons'){
          image.dataset.bouquet=String(task.bouquet);
          if(task.series){
            image.dataset.first=String(task.firstFrame);
            image.alt=subject+'。'+task.series.map((pick,i)=>'春夏秋冬'[i]+'天，'+pick.description).join('。');
          }else image.alt+=' · 春夏秋冬';
        }
        if(task.style==='sticker'){
          image.dataset.border=String(task.border);
          image.dataset.cut=String(task.cut);
          if(task.moving){
            image.dataset.animated='yes';
            image.alt='会动的'+image.alt;
            $('motion').querySelector('span').textContent='静图';
            $('motion').setAttribute('aria-label','返回静态贴纸');
            $('guide').textContent=rabbitDecals.titles[task.pose]+' · 透明 GIF，换造型会回到静图。';
          }
          image.alt+=' · '+cuts[task.cut]+' · '+edges[task.border]+' · '+rabbitDecals.titles[task.pose];
        }
        if(task.gift){
          image.dataset.gift='yes';
          image.alt+=' · 手捧'+rabbitFlowers.names[task.date.getMonth()];
        }
        image.dataset.print=task.style;
        image.dataset.friend=task.friend;
        if (!task.series&&task.friend!=='none') image.alt+='和'+rabbitFauna.names[task.friend];
        if(task.moving)release();
        $('photo').replaceWith(image);
        photoUrl=temp;
        temp=null;
        const when=task.style==='calendar'?'-'+image.dataset.year+'-'+image.dataset.month.padStart(2,'0'):'';
        const name=task.moving?'小兔贴纸-'+rabbitDecals.titles[task.pose]+'.gif':'小兔'+subject+when+'.png';
        $('file').href=photoUrl;
        $('file').textContent=task.moving?'下载动图':'下载原图';
        $('file').download=name;
        $('file').setAttribute('aria-disabled','false');
        $('zoom').disabled=false;
        $('system').hidden=true;
        try {
          if(navigator.share&&navigator.canShare){
            const output=blob?new File([blob],name,{type:task.moving?'image/gif':'image/png'}):fileFromImage(photoUrl,name);
            if(navigator.canShare({files:[output]})){
              $('system').hidden=$('system').disabled=false;
              file=output;
            }
          }
        } catch { /* 下载和原图预览仍然可用。 */ }
      } catch {
        if (alive()) {
          release();
          $('file').textContent='下载原图';
          $('retry').hidden=false;
          $('error').textContent=task.moving?'动图暂时没画好。可重试，或点静图。':'照片暂时没画好，稍后再试一次。';
          if(task.moving){
            $('motion').querySelector('span').textContent='静图';
            $('motion').setAttribute('aria-label','返回静态贴纸');
          }
        }
      } finally {
        drop(temp);
        // 快速滑动时只保留眼前这一帧，等下一张画好再换，避免中间闪白。
        if(!dialog.open||!pending||pending.moving){
          clearProof();
          $('photo').hidden=false;
        }
        if(!canvas.isConnected)canvas.width=canvas.height=0;
        if (alive()) {
          $('loading').hidden=true;
          $('frame').setAttribute('aria-busy','false');
        }
      }
    }
    drawing=false;
  }

  function compose(moving=false) {
    if (!dialog.open || !list.length) return;
    disableSave();
    rabbitAnimated.cancel();
    if(animation)release();
    animation=moving===true&&style==='sticker';
    const series=mixed()?album.frames(firstFrame):null;
    const item=series?series[0].item:outfit();
    const caption=rabbitPalette.title(item.id,item.tone)||item.name;
    const month=date.getMonth()+1;
    dialog.dataset.print=style;
    const wallpaper=style==='room'&&tall||style==='calendar'&&calendarTall;
    dialog.dataset.tall=wallpaper?'yes':'no';
    $('format').hidden=style!=='room';
    $('format').querySelector('span').textContent=tall?'合照':'壁纸';
    $('format').setAttribute('aria-label',tall?'换成花房合照':'换成花房壁纸');
    dialog.dataset.edge=String(border);
    for (const btn of dialog.querySelectorAll('[data-print]')) {
      btn.setAttribute('aria-pressed',String(btn.dataset.print===style));
    }
    const isCard=style==='calendar',seasons=style==='seasons',sticker=style==='sticker';
    $('length').hidden=!isCard;
    $('length').querySelector('span').textContent=calendarTall?'卡片':'壁纸';
    $('length').setAttribute('aria-label',calendarTall?'换成月历卡':'换成月历壁纸');
    $('month').querySelector('span').textContent=seasons?'换花':month+' 月';
    $('month').setAttribute('aria-label',isCard?date.getFullYear()+' 年 '+month+' 月，选择年月':month+' 月'+rabbitFlowers.names[month-1]+'，切换到下个月');
    if(seasons){
      const names=rabbitSeasonsArt.bouquets[bouquet].map(m=>rabbitFlowers.names[m-1]);
      $('month').setAttribute('aria-label',names.join('、')+'，换一组花');
    }
    if(isCard)$('month').setAttribute('aria-haspopup','dialog');
    else $('month').removeAttribute('aria-haspopup');
    const act=onWall()?wallAct:null;
    $('acts').hidden=!canPick();
    $('pose').querySelector('span').textContent=act==null?'换姿势':'还原';
    $('motion').hidden=!sticker;
    $('motion').setAttribute('aria-pressed',String(animation));
    $('motion').querySelector('span').textContent=animation?'取消':'动图';
    $('motion').setAttribute('aria-label',animation?'取消制作动图':'制作透明动图');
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
    dialog.toggleAttribute('data-mix',!!series);
    $('mix').hidden=!seasons||!album;
    $('mix').setAttribute('aria-pressed',String(!!series));
    $('friend').hidden=!!series;
    $('tone').hidden=!!series||item.id==='original';
    $('tone').setAttribute('aria-pressed',String(item.tone===1));
    $('prev').hidden=$('next').hidden=!series&&list.length<2;
    $('prev').setAttribute('aria-label',series?'春天从上一套开始':'试穿上一套');
    $('next').setAttribute('aria-label',series?'春天从下一套开始':'试穿下一套');
    $('caption').textContent=series?'春 · '+caption+'  '+(firstFrame+1)+' / '+album.count:caption;
    $('guide').textContent=sticker?rabbitDecals.titles[pose]+' · 透明 PNG，点纸边或构图可切换。':seasons?'春夏秋冬各一张，点换花可以换一组花。':isCard?'点月份选择年月，图片只含插画和月历。':labels[style]+' · '+(list.length<2?'点图放大，长按存图。':'左右滑试穿，点图放大，长按存图。');
    if(seasons&&album)$('guide').textContent=series?
      '左右滑轮换四格，再点「混搭」回到单套。':'点「混搭」，轮流穿搭配册里收好的造型。';
    if(wallpaper)$('guide').textContent=isCard?'月历壁纸 · 点月份换年月，上方留给时钟。':'花房壁纸 · 为时间留白，点月份换花。';
    const holding=style==='room'&&gift||sticker&&pose===rabbitDecals.giftPose;
    if(holding&&sticker){
      const name=rabbitFlowers.names[month-1];
      $('guide').textContent='闻闻花 · '+name+'，点「动图」看动作。';
      $('pose').setAttribute('aria-label','闻闻花，'+name+'，换姿势');
    }else if(holding){
      $('guide').textContent='手捧'+rabbitFlowers.names[month-1]+' · 点月份换花，点姿势换动作。';
      $('pose').setAttribute('aria-label','手捧'+rabbitFlowers.names[month-1]+'，换姿势');
    }
    if(act!=null){
      const action=rabbitDecals.titles[act];
      $('pose').setAttribute('aria-label',action+'，还原壁纸姿势');
      $('guide').textContent=action+' · '+(act===rabbitDecals.giftPose?
        rabbitFlowers.names[month-1]+'，点月份换花。':
        act>=20&&style==='park'&&light!==3?'切到夜晚，看看小灯的暖光。':'点「还原」回到原来的姿势。');
    }
    const progress=$('loading');
    progress.setAttribute('role',animation?'progressbar':'status');
    progress.style.removeProperty('--done');
    if(animation){
      progress.setAttribute('aria-label','在本机制作动图');
      progress.setAttribute('aria-valuenow','0');
    }else{
      progress.removeAttribute('aria-label');
      progress.removeAttribute('aria-valuenow');
    }
    progress.hidden=!animation&&!!photoUrl;
    progress.textContent=animation?'在画动图…':'正在画…';
    if(animation)$('guide').textContent='只在本机制作，点「取消」可回到静图。';
    $('retry').hidden=true;
    $('error').textContent='';
    $('frame').setAttribute('aria-busy','true');
    pending={moving:animation,pot,gift:holding,tall:wallpaper,item,date:new Date(date),pose:act??pose,act,style,friend:series?series[0].friend:friend,series,firstFrame,caption,bouquet,border,cut,scene:sticker||$('scene').hidden?'season':scenery[sky],rev:++revision};
    clearTimeout(timer);
    timer=setTimeout(next,56);
  }
  function turn(delta) {
    if(!dialog.open)return;
    if(mixed()){
      firstFrame=(firstFrame+delta+album.count)%album.count;
      compose();
      return;
    }
    if(list.length<2)return;
    index=(index+delta+list.length)%list.length;
    compose();
  }

  function open(fromPairs=false) {
    if(dialog.open)return;
    reset();
    preset=fromPairs?null:app.scene();
    const closet=app.state.wardrobe;
    pot=closet.vase||'bunny';
    album=rabbitPairs.forStudio();
    const fitting=fromPairs?rabbitPairs.trial():null;
    const remembered=fitting?.item||preset?.item;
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
    tall=calendarTall=false;
    bouquet=(date.getMonth()+1)%3;
    light=timePreset(date);
    sky=remembered&&!fromPairs?0:Math.max(0,scenery.indexOf(rabbitScenes.scene));
    pose=preset?.position??0;
    stickerPose=specialSticker();
    style=preset?.garden?'room':'park';
    gift=!!preset?.gift;
    partner(fitting?.friend||preset?.guest||rabbitFriends.selected());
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
    get('choose-title').textContent=calendarTall?'月历壁纸':'月历卡';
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
    get('open-studio').onclick=()=>open();
    get('pair-shot').onclick=()=>open(true);
    $('close').onclick=()=>dialog.close();
    $('friend').onclick=()=>{
      if(!mixed())rabbitFriends.open('photo',friend,id=>{partner(id);compose();});
    };
    $('mix').onclick=()=>{
      if(!dialog.open||style!=='seasons'||!album)return;
      firstFrame=mixed()?-1:album.first(outfit(),friend);
      compose();
    };
    $('prev').onclick=()=>turn(-1);
    $('next').onclick=()=>turn(1);
    $('retry').onclick=()=>compose(animation);
    $('motion').onclick=()=>{if(style==='sticker')compose(!animation);};
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden&&animation&&dialog.open&&$('frame').getAttribute('aria-busy')==='true')compose();
    });
    bindYear();
    bindActs();
    $('length').onclick=()=>{
      if(style!=='calendar')return;
      calendarTall=!calendarTall;
      compose();
    };
    $('format').onclick=()=>{
      if(style!=='room')return;
      tall=!tall;
      compose();
    };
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
    $('pose').onclick=()=>{
      if(onWall()&&wallAct!=null){wallAct=null;compose();return;}
      // 日记的运动和花园的捧花各带来一个专属贴纸。其他版式独立记住原姿势。
      if(style==='room'&&gift){gift=false;pose=0;compose();return;}
      if(style==='room'&&pose===5&&preset?.gift){gift=true;compose();return;}
      const special=style==='sticker' ? specialSticker() : null;
      pose=pose>=6 ? 0 : pose===5 ? (special??0) : pose+1;
      compose();
    };
    $('tone').onclick=()=>{
      if(mixed())return;
      const id=list[index].id;
      if (id==='original')return;
      if(tones.has(id))tones.delete(id); else tones.add(id);
      compose();
    };
    for (const b of dialog.querySelectorAll('[data-print]')) b.onclick=()=>{
      if (style===b.dataset.print) return;
      if(picked||specialSticker()!=null){
        if(b.dataset.print==='sticker') {photoPose=pose;pose=stickerPose;}
        else if(style==='sticker'){stickerPose=pose;pose=photoPose;}
      }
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
