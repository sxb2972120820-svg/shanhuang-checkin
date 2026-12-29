/* 放映室 · 小兔邮票册。只接收画面资料，逐张冲印，留影和月花共用一套齿孔。 */
const rabbitPost=(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const flowers=rabbitFlowers;
  const round=(g,x,y,w,h,r,fill,edge,size)=>{
    const path=new Path2D();
    path.moveTo(x+r,y);
    path.arcTo(x+w,y,x+w,y+h,r);path.arcTo(x+w,y+h,x,y+h,r);
    path.arcTo(x,y+h,x,y,r);path.arcTo(x,y,x+w,y,r);path.closePath();
    if(fill){g.fillStyle=fill;g.fill(path);}
    if(edge){g.strokeStyle=edge;g.lineWidth=size||1;g.stroke(path);}
    return path;
  };
  const tones=[
    {paper:'#fff9ed',ink:'#994754',thread:'#d28586',edge:'#e6bcb1',check:'#f59499',light:'#ffc8b5',wash:'#ffd0cf',knot:'#e96f7f',gold:'#e7a453'},
    {paper:'#f1f7ff',ink:'#475087',thread:'#8e96d0',edge:'#a8c7eb',check:'#80b7e9',light:'#dbd9ff',wash:'#c8dffd',knot:'#8689d9',gold:'#e1a157'}
  ];
  const tints=['#d7edf6','#ffe5ec','#ffe7eb','#ffe8d0','#ddf2e4','#e8e4ff','#ffedbf','#fff5d6','#ffe3bf','#ffdfd8','#efe5db','#ffe4e8'];
  function words(g,text,x,y,size,ink,limit,weight=750){
    g.save();g.textAlign='center';g.textBaseline='middle';
    g.font=weight+' '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';
    g.fillStyle=ink;g.fillText(text,x,y,limit);g.restore();
  }
  function edgePath(w,h) {
    const p=new Path2D(),points=[[0,0],[w,0],[w,h],[0,h]];
    for(let i=0;i<4;i++){
      const [x,y]=points[i],a=i*Math.PI/2;
      const u=Math.round(Math.cos(a)),v=Math.round(Math.sin(a)),len=i%2?h:w;
      const n=Math.round((len-20)/22),step=(len-20)/n;
      if(!i)p.moveTo(x+u*10,y+v*10);
      for(let k=0;k<n;k++){
        const s=10+step*(k+.5);
        p.arc(x+u*s,y+v*s,5.2,a+Math.PI,a,true);
      }
      const [nx,ny]=points[(i+1)%4];
      p.lineTo(nx-u*10,ny-v*10);
      p.quadraticCurveTo(nx,ny,nx-v*10,ny+u*10);
    }
    p.closePath();
    return p;
  }
  const border=edgePath(408,350);
  function letter(g,colors,x,y,d,scale) {
    const {place,line,pen,shape,oval}=flowers.brush(g);
    const {ink,thread,light,knot}=colors;
    place(x,y,d,scale,scale,()=>{
      for(const side of [-1,1])place(side*16,-35,side*19,1,1,()=>{
        oval(0,-9,12,34,'#fffcf4',ink,2.8);oval(0,-13,6,23,'#ffa9ac');
      });
      round(g,-68,-38,136,86,11,line(0,-27,0,48,'#fff','#fff1df'),ink,3.8);
      shape('M-65 41L-14 1Q1 -9 15 1L65 41Q65 46 55 46H-55Q-64 45 -65 41',line(0,9,0,45,'#fff9ef',light),thread,2.8);
      shape('M-65 -32Q-64 -37 -55 -37H55Q65 -37 66 -32L11 9Q0 18 -11 9Z',
        line(0,-28,0,12,'#fffdf6','#ffefdf'),ink,3.2);
      pen('M-64 32V0M64 32V0','#ffe7dc',2.4);
      shape('M0 23C-6 20 -25 6 -14 -4Q-7 -10 0 -2Q9 -11 16 -2C23 9 6 20 0 23Z',knot,ink,2.6);
      oval(-8,1,3.6,2.2,'#ffe8dc',null,0,-37);
    });
  }
  function bow(g,p,x,y,d=0,scale=1){
    const {place,shape,line,oval,pen}=flowers.brush(g);
    place(x,y,d,scale,scale,()=>{
      for(const side of [-1,1])place(0,0,0,side,1,()=>{
        shape('M0 1Q39 46 86 34L72 48L79 63Q17 61 0 6Z',line(36,29,65,76,p.knot,p.light),p.ink,2.8);
        shape('M3 -2C26 -17 74 -58 83 -31Q101 16 84 29C68 41 28 13 6 10Z',line(50,-36,68,35,p.light,p.knot),p.ink,2.9);
        shape('M14 5Q61 -4 86 16Q79 49 14 5Z',p.knot,p.ink,2.3);
        pen('M22 -1Q43 -18 57 -18M42 -17Q68 -35 73 -32','#fff8e5a6',3);
      });
      round(g,-17,-15,34,35,10,line(0,-15,0,19,p.light,p.knot),p.ink,2.8);
      oval(-6,-6,5,3,'#fff5e7');
    });
  }
  function sprout(g,month,x,y,size,angle){
    const {place,leaf,pen}=flowers.brush(g);
    place(x,y,angle,size,size,()=>{
      pen('M-2 -20Q14 19 -7 45','#7a9471',3.7);
      leaf(-1,38,-55,46,22,'lilypad',-1);leaf(3,30,57,45,20,'fern');
      flowers.drawHead(g,month,0,0,-13,37,-8);
    });
  }
  function flowersOnly(g,m,blue){
    const {line,wash,oval,disk,leaf,pen,twinkle}=flowers.brush(g);
    const accent=tints[m-1];
    g.fillStyle=line(0,20,120,326,blue?'#fafbff':'#fffaf2',accent);
    g.fillRect(0,0,408,350);
    for(let y=32;y<350;y+=20)for(let x=26+(y%40?8:0);x<390;x+=20)disk(x,y,1.8,'#ffffffd6');
    oval(204,180,111,129,'#fffdf9be','#ffffff',7);
    g.save();g.setLineDash([3,8]);oval(204,180,104,122,null,'#af705f50',2);g.restore();
    oval(204,178,104,110,wash(201,171,115,accent,'#fffef900'));
    pen('M202 250Q223 198 189 158M196 236Q168 208 149 200','#82a47c',4);
    leaf(202,244,55,70,30,'fern');leaf(201,239,-65,64,30,'lilypad',-1);
    leaf(207,207,45,74,30,'fern');leaf(176,211,-33,57,22,'lilypad');
    flowers.drawHead(g,m,0,195,155,73,-9);
    flowers.drawHead(g,m,1,257,196,37,12);
    for(const [x,y,r] of [[89,121,11],[294,226,9],[136,199,7],[264,88,9]])twinkle(x,y,r,'#e3ab55');
  }

  function perforate(g,p,photo,m,known,year,blue,caption){
    g.save();
    g.shadowColor=blue?'#2a4c7854':'#772e3442';
    g.shadowBlur=13;g.shadowOffsetY=7;
    g.fillStyle='#fffdf5';g.fill(border);g.restore();
    g.strokeStyle='#6c443318';g.lineWidth=1.5;g.stroke(border);
    const rect=round(g,16,21,376,308,8);
    g.save();g.clip(rect);
    if(known)g.drawImage(photo,16,21,376,308);
    else flowersOnly(g,m,blue);
    g.restore();
    g.strokeStyle=p.ink+'40';g.lineWidth=1.7;g.stroke(rect);
    const text=year?String(m).padStart(2,'0')+' 月':flowers.names[m-1];
    if(!year&&known&&!caption)return;
    const w=year?80:text.length*19+21;
    round(g,382-w,31,w,37,17,'#fffdf7ed',p.ink+'45',1.4);
    words(g,text,382-w/2,51,19,p.ink,w-13);
    if(!known)bow(g,p,199,247,-6,.35);
  }
  function stationery(g,p,year,blue){
    const {disk,place,line,twinkle,pen}=flowers.brush(g);
    g.fillStyle=p.paper;g.fillRect(0,0,1440,1800);
    g.fillStyle=p.check+'25';
    for(let i=0;i<1800;i+=60){g.fillRect(i,0,30,1800);g.fillRect(0,i,1440,30);}
    for(let i=42;i<1440;i+=60)for(let j=42;j<1800;j+=60)disk(i,j,2.8,'#fffef3ae');
    round(g,31,36,1378,1738,62,p.thread+'45');
    round(g,31,27,1378,1739,62,line(0,40,90,1766,p.paper,p.paper,p.wash+'8f'),'#fffdfa',5);
    g.save();g.setLineDash([12,12]);
    round(g,51,47,1338,1698,46,null,p.thread+'b5',2.7);
    g.restore();
    const y=year?143:176;
    for(let i=0;i<2;i++){
      const side=i?1:-1;
      place(720+side*495,y,i?-3:3,side,1,()=>{
        for(let j=0;j<3;j++){
          g.save();g.translate(0,(j-1)*14);
          pen('M-122 -2Q-86 -13 -50 -2T22 -2T94 -2',p.edge,3.1);g.restore();
        }
        twinkle(-136,-26,11,p.gold);twinkle(-152,-8,5,p.gold);
        disk(113,14,5,p.knot);disk(126,-12,3.8,p.thread);
      });
    }
    const title=year?year+' · 四季留影':'小 兔 留 影';
    words(g,title,720,y+4,year?65:76,p.ink,year?452:422);
    letter(g,p,year?390:431,y+6,-10,.86);
    sprout(g,blue?6:2,year?1052:1009,y-7,1.14,18);
    bow(g,p,year?1052:1009,y+29,10,.43);
    for(const x of [105,1335,150,1282]){
      const b=x<200?x:1440-x;
      twinkle(x,y*(b<128?.55:1.46),b<128?12:9,p.gold);
    }
    for(let i=0;i<2;i++){
      const side=i?1:-1;
      place(720,year?1718:1605,0,side,1,()=>{
        const n=year?15:11;
        for(let j=0;j<n;j++)disk((year?74:102)+j*(year?31:32),0,j%2?2.7:3.7,p.thread+'ac');
        twinkle(year?547:466,0,11,p.gold);
      });
    }
    bow(g,p,720,year?1715:1599,0,year ? .57 : 1.06);
    if(!year){
      for(const [x,m,angle] of [[170,3,-16],[271,6,13],[1169,9,-13],[1270,12,16]])sprout(g,m,x,1604,x<200||x>1200?1.4:.82,angle);
    }
  }
  async function paint(out,task,valid){
    const {cells,year,blue}=task;const p=tones[blue?1:0];
    out.width=1440;out.height=1800;
    const g=out.getContext('2d',{alpha:false});
    g.imageSmoothingQuality='high';
    stationery(g,p,year,blue);
    // 同月连拍留出天空，只在跨月的留影上题月花名。
    const caption=new Set(cells.filter(c=>c.photo).map(c=>c.m)).size>1;
    const temp=document.createElement('canvas');
    try{
      for(let i=0;i<cells.length;i++){
        if(!valid())return;
        const {m,photo}=cells[i];
        if(photo)await rabbitPrint.keepsake(temp,photo);
        if(!valid())return;
        const column=i%(year?3:2),row=Math.floor(i/(year?3:2));
        const ratio=year?1:1.53;
        const x=year?284+column*436:390+column*660;
        const y=year?409+row*365:595+row*577;
        g.save();
        g.translate(x,y);
        if(!year)g.rotate([-.024,.019,.015,-.021][i]);
        g.scale(ratio,ratio);g.translate(-204,-175);
        perforate(g,p,temp,m,!!photo,year,blue,caption);
        g.restore();
        if(photo)temp.width=temp.height=0;
        if(i+1<cells.length)await new Promise(resolve=>setTimeout(resolve,1));
      }
    }finally{temp.width=temp.height=0;}
  }

  const modal=$('post-box'),large=$('lightbox'),image=$('post-photo'),frame=$('post-frame');
  const zoom=$('post-zoom'),system=$('post-system'),link=$('post-file'),retry=$('post-retry');
  const tone=$('post-tone'),making=$('post-making'),issue=$('post-error');
  let source,page=0,blue=false,revision=0,next=null,busy=false,picture=null,output=null,waiting;
  const release=url=>{if(url?.startsWith('blob:'))URL.revokeObjectURL(url);};
  function clear(){
    clearTimeout(waiting);
    if(picture&&large.open&&$('lightbox-photo').getAttribute('src')===picture){
      large.close();$('lightbox-photo').removeAttribute('src');
    }
    image.hidden=true;
    image.removeAttribute('src');image.alt='';
    link.removeAttribute('href');link.removeAttribute('download');
    link.setAttribute('aria-disabled','true');
    system.hidden=system.disabled=zoom.disabled=true;
    making.hidden=retry.hidden=true;
    issue.textContent='';
    release(picture);picture=output=null;
    delete frame.dataset.filled;
    frame.setAttribute('aria-busy','false');
  }
  function stop(){
    ++revision;
    source=next=null;
    clear();
    $('post-page').textContent=$('post-help').textContent='';
  }
  function close(){
    if(modal.open)modal.close();
    if(source)stop();
  }
  function inline(out){
    const url=out.toDataURL('image/png');
    if(!url.startsWith('data:image/png;base64,'))throw Error('无法读取照片');
    return url;
  }
  function shareFile(blob,url,name){
    if(!navigator.share||!navigator.canShare)return;
    try {
      if(!blob){
        const text=atob(url.slice(url.indexOf(',')+1));
        const bytes=new Uint8Array(text.length);
        for(let i=0;i<bytes.length;i++)bytes[i]=text.charCodeAt(i);
        blob=bytes;
      }
      const file=new File([blob],name,{type:'image/png'});
      if(navigator.canShare({files:[file]})){
        output=file;
        system.hidden=system.disabled=false;
      }
    }catch{/* 可以直接放大长按，不要求系统支持文件分享。 */}
  }
  async function render(task){
    const valid=()=>task.id===revision&&modal.open;
    const out=document.createElement('canvas');
    let temp;
    try{
      await paint(out,task,valid);
      if(!valid())return;
      let blob;
      if(navigator.onLine!==false&&out.toBlob){
        try{
          blob=await new Promise(resolve=>out.toBlob(resolve,'image/png'));
          if(blob&&valid())temp=URL.createObjectURL(blob);
        }catch{/* 离线原图回退到内嵌 PNG。 */}
      }
      if(!valid())return;
      if(!temp)temp=inline(out);
      const test=new Image();
      test.src=temp;
      try{await test.decode();}
      catch(err){
        if(!valid()||!temp.startsWith('blob:'))throw err;
        release(temp);temp=inline(out);
        test.src=temp;await test.decode();
      }
      if(!valid())return;
      if(test.naturalWidth!==1440||test.naturalHeight!==1800)throw Error('照片尺寸有变');
      const filename='小兔邮票册-'+(task.year?task.year+'年':'第'+(task.page+1)+'页')+'-'+(task.blue?'晴蓝':'浅桃')+'.png';
      image.alt=task.alt;image.src=picture=temp;temp=null;
      if(image.decode)await image.decode();
      if(!valid())return;
      link.download=filename;link.href=picture;
      link.setAttribute('aria-disabled','false');
      image.hidden=zoom.disabled=false;
      frame.dataset.filled=String(task.cells.filter(item=>item.photo).length);
      shareFile(blob,picture,filename);
    }catch{
      if(valid()){
        clear();
        issue.textContent='这张照片暂时没拼好，请再试一次。';
        retry.hidden=false;
      }
    }finally{
      release(temp);
      out.width=out.height=0;
      if(valid()){
        making.hidden=true;
        frame.setAttribute('aria-busy','false');
      }
    }
  }
  async function drain(){
    if(busy)return;
    busy=true;
    try{
      while(next){
        const job=next;next=null;
        await render(job);
      }
    }finally{busy=false;}
  }
  function request(){
    if(!modal.open||!source)return;
    const {year,total,read}=source;
    clear();
    const id=++revision;
    tone.setAttribute('aria-pressed',String(blue));
    tone.setAttribute('aria-label','换纸色，当前是'+(blue?'晴蓝色':'浅桃色'));
    $('post-flip').hidden=!!year||total<=4;
    $('post-prev').disabled=page===0;
    $('post-next').disabled=(page+1)*4>=total;
    const offset=year?0:page*4;
    const last=year?total:Math.min(offset+4,total);
    const pages=Math.ceil(total/4);
    $('post-page').textContent=year?'':(page+1)+' / '+pages+' 页';
    const cells=Array.from({length:year?12:4},(_,i)=>({m:year?i+1:i*3+3}));
    for(let i=offset;i<last;i++){
      const photo=read(i);
      if(!photo){close();return;}
      const m=photo.date.getMonth()+1;
      cells[year?m-1:i-offset]={m,photo};
    }
    const missing=cells.length-(last-offset);
    const note=year?'每月最后一张留影':total===1?'这一张留影':('第 '+(offset+1)+(last===offset+1?'':'–'+last)+' 张留影');
    $('post-help').textContent=note+(missing?'，其余格子放月花。':'。')+'点图放大，长按保存。';
    const alt=(year?year+' 年四季留影':'小兔四格留影')+'，'+cells.map(({m,photo})=>
      (year?m+' 月':'')+(photo?photo.item.name:flowers.names[m-1])).join('、');
    making.hidden=false;
    frame.setAttribute('aria-busy','true');
    next={id,year,page,cells,blue,alt};
    waiting=setTimeout(drain,58);
  }

  function turn(step){
    if(!source||source.year||!modal.open||large.open)return;
    const target=page+step;
    if(target<0||target*4>=source.total)return;
    page=target;
    request();
  }
  function open(view){
    if(modal.open||!view?.total||!$('memory').open)return;
    source=view;
    page=view.year?0:Math.floor(view.index/4);
    blue=document.documentElement.dataset.sky==='dark';
    modal.showModal();
    modal.scrollTop=0;
    request();
  }
  $('post-close').onclick=close;
  $('post-prev').onclick=()=>turn(-1);
  $('post-next').onclick=()=>turn(1);
  retry.onclick=request;
  tone.onclick=()=>{if(modal.open&&!large.open){blue=!blue;request();}};
  zoom.onclick=()=>{
    if(!picture||zoom.disabled||large.open)return;
    $('lightbox-photo').src=picture;
    $('lightbox-photo').alt=image.alt;
    large.showModal();
  };
  link.onclick=e=>{if(!picture||!modal.open||!link.hasAttribute('href'))e.preventDefault();};
  system.onclick=async()=>{
    if(!output||!modal.open||system.disabled)return;
    const id=revision;
    system.disabled=true;
    try{await navigator.share({files:[output]});}
    catch(err){
      if(revision===id&&err.name!=='AbortError')issue.textContent='可以点开照片，长按保存原图。';
    }finally{if(revision===id)system.disabled=false;}
  };
  rabbitDiary.swipe(frame,turn);
  modal.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1);}
  });
  modal.addEventListener('click',e=>{
    if(e.target!==modal)return;
    const b=modal.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close();
  });
  modal.addEventListener('close',()=>{if(!modal.open&&source)stop();});
  window.addEventListener('pagehide',close);
  return {open,close};
})();
