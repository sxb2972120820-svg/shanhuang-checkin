/* 透明贴纸。沿用动画里的关节、衣片和道具，在本机定格，不画地面阴影。 */
const rabbitDecals=(()=>{
  'use strict';
  const titles=['招招手','穿搭彩蛋','吹吹风','暖暖爪','好开心','打个盹',...bunnyCheers.names,'闻闻花'];
  const giftPose=titles.length-1;
  titles.push('春日粉蝶','银杏飘落','喝口水','春樱灯','夏萤灯','秋叶灯','冬雪灯');
  function freeze(g,id,pose,prop,month){
    return pose===giftPose?rabbitSprig.sticker(g,id,prop,month,.45):frameAt(g,id,pose);
  }
  function still(g,id,pose,prop,month){
    const p=freeze(g,id,pose,prop,month);
    p.noGround=true;
    return p;
  }
  function frameAt(g,id,pose) {
    if(pose>=20&&pose<=23)return g('recess',-1,5.51,id,bunnyRecess.lamplight[pose-20]);
    if(pose===17)return g('recess',-1,5.83,id,'butterfly');
    if(pose===18)return g('recess',-1,7.14,id,'ginkgo');
    if(pose===19)return g('recess',-1,6.01,id,'water');
    if(pose>=6)return bunnyCheers.still(g,id,pose);
    if(pose===1)return id==='original'?g('weight',1,.71,id):g('special',1,1.38,id);
    if(pose===2)return g('recess',-1,5.87,id,'fan');
    if(pose===3)return g('warm',1,1.61,id);
    if(pose===4)return g('done',1,.55,id);
    if(pose===5)return g('recess',-1,7.46,id,'nap');
    const p=g('hello',1,.73,id);
    p.tilt-=4.26;
    p.blush+=.39;
    return p;
  }

  // 量出每一行的边缘。薄纱、小物和长尾巴也占位置。
  function measure(canvas){
    const w=canvas.width,h=canvas.height;
    const data=canvas.getContext('2d').getImageData(0,0,w,h).data;
    const left=new Int16Array(h),right=new Int16Array(h);
    let x0=w,y0=h,x1=0,y1=0;
    for(let y=0;y<h;y++){
      let a=0,b=w-1;
      const line=y*w*4+3;
      while(a<w&&data[line+a*4]<10)a++;
      if(a===w)b=-1;
      else while(b>a&&data[line+b*4]<10)b--;
      left[y]=a;
      right[y]=b;
      if(b<a)continue;
      if(y<y0)y0=y;
      if(y>y1)y1=y;
      if(a<x0)x0=a;
      if(b>x1)x1=b;
    }
    if(y0>y1)throw new Error('图层还没准备好');
    return {canvas,left,right,x0,x1,y0,y1,w:x1+1-x0,h:y1+1-y0};
  }
  function drawLayer(g,a,x,y,k){
    g.drawImage(a.canvas,x,y,a.canvas.width*k,a.canvas.height*k);
  }
  // 让两只小动物的轮廓靠近，保留一条窄缝，外沿的纸仍然连在一起。
  function sideBySide(a,b){
    const ka=862/a.h;
    const kb=b?Math.min(209/b.h,243/b.w):0;
    let x=0,y=0;
    if(b){
      y=(a.y1+1)*ka-(b.y1+1)*kb-6;
      const gap=18;
      x=Infinity;
      for(let i=b.y0;i<=b.y1;i++){
        if(b.left[i]>b.right[i])continue;
        const by=y+kb*i;
        const e=Math.min(a.y1,Math.ceil((by+gap)/ka));
        for(let j=Math.max(a.y0,Math.floor((by-gap)/ka));j<=e;j++){
          if(a.left[j]>a.right[j])continue;
          const dy=Math.abs(by-j*ka);
          if(dy>gap)continue;
          x=Math.min(x,a.left[j]*ka-(b.right[i]+1)*kb-Math.sqrt(gap*gap-dy*dy));
        }
      }
      if(!Number.isFinite(x))x=a.x0*ka-(b.x1+1)*kb-gap;
    }
    const left=b?Math.min(a.x0*ka,x+b.x0*kb):a.x0*ka;
    const right=(a.x1+1)*ka;
    const k=Math.min(1,876/(right-left));
    const ax=500-k*(left+right)/2,ay=500-k*(a.y0*ka+431);
    return {ax,ay,ka:ka*k,bx:ax+x*k,by:ay+y*k,kb:kb*k};
  }
  function full(g,a,b,layout=sideBySide(a,b)){
    const {ax,ay,ka,bx,by,kb}=layout;
    drawLayer(g,a,ax,ay,ka);
    if(b)drawLayer(g,b,bx,by,kb);
  }

  // 特写是一枚布纹胸章，留出上方给长耳朵。底边截在腰间。
  const fabrics=[
    ['#ffe8e4','#ffbdc6','#da778d'],['#fff2cc','#ffd298','#d58a57'],
    ['#ddf7f0','#9ee0dc','#5caaaa'],['#ffe8e3','#f7b2a9','#d87e76'],
    ['#f2e8ff','#d8bfff','#a68ad1'],['#e7f0ff','#b5cdf7','#738ec4'],
    ...bunnyCheers.fabric,['#e0f7e8','#acdfc6','#70ac95'],
    ['#e5efff','#d4c8fa','#9983cc'],
    ['#fff6db','#ffdb99','#db9150'],
    ['#d8fcf6','#a6e3ee','#599abd'],
    ['#ffe3f3','#eba0bb','#ac6389'],['#d9fff4','#83d6cf','#458e91'],
    ['#ffefd3','#f4c482','#b67140'],['#e5e4ff','#b2caff','#786aaa']
  ];
  const cx=500,cy=565,r=355;
  function fit(canvas,a=measure(canvas),zoom=1460){
    const k=Math.min(zoom/canvas.width,866/a.w);
    const x=Math.max(64-a.x0*k,Math.min(936-(a.x1+1)*k,504-canvas.width*.493*k));
    const y=67-a.y0*k;
    const matte=new Path2D();
    matte.arc((cx-x)/k,(cy-y)/k,r/k,0,Math.PI*2);
    matte.rect(-x/k,-y/k,1000/k,cy/k);
    return {canvas,k,x,y,matte};
  }
  // 两只都探出画框。沿小兔两侧找落脚处，优先露出伙伴的脸和小兔挥动的爪子。
  function corner(a,b,outline=measure(a.canvas)){
    const {left,right,x1,y1}=outline;
    const maxX=new Float32Array(952),mirror=new Float32Array(952);
    for(let j=96;j<maxX.length;j++){
      let bound=500,other=500;
      const start=Math.max(0,Math.floor((j-a.y-8)/a.k));
      const end=Math.min(y1,Math.ceil((j-a.y+8)/a.k));
      for(let n=start;n<=end;n++){
        if(left[n]>x1)continue;
        bound=Math.min(bound,a.x+left[n]*a.k);
        other=Math.min(other,1000-a.x-(1+right[n])*a.k);
      }
      maxX[j]=bound-8;
      mirror[j]=other-8;
    }
    // 大侧帽和上扬的尾巴可能占住常用位置，最后再沿圆周细找一遍。
    const usual=[891,915,935,502,456,549,401,616,370,683];
    const fine=Array.from({length:64},(_,i)=>939-i*10);
    for(const size of [226,210,194,178,162,152,140,128]){
      const m=Math.min(size/b.h,(size+10)/b.w);
      for(const side of [maxX,mirror])for(const floor of (size>162?usual:fine)){
        const y=floor-(b.y1+1)*m;
        let x=208-(b.x0+b.w/2)*m;
        for(let i=b.y0;i<=b.y1;i++){
          if(b.right[i]<b.left[i])continue;
          x=Math.min(x,side[Math.round(y+i*m)]-(b.right[i]+1)*m);
        }
        if(x+b.x0*m<(size>162?64:50))continue;
        // 伙伴也要搭在圆框上。左爪正抱着东西时，换到另一片留白。
        for(let i=b.y0;i<=b.y1;i++){
          const dx=cx-x-b.right[i]*m,dy=cy-y-i*m;
          if(b.right[i]>=b.left[i]&&dx*dx+dy*dy<356*356)return {x,y,m,flip:side===mirror};
        }
      }
    }
    const m=154/Math.max(b.w,b.h);
    return {x:80-b.x0*m,y:472-(b.y1+1)*m,m};
  }
  function closeup(g,a,b,pose,layout) {
    const {line,disk,twinkle}=rabbitFlowers.brush(g);
    const [light,dark,rim]=fabrics[pose];
    const hoop=new Path2D();
    hoop.arc(cx,cy,r,0,Math.PI*2);
    disk(cx,cy,r+11,'#fffaf1',rim,3.2);
    g.save();
    g.clip(hoop);
    g.fillStyle=line(110,195,791,934,light,dark);
    g.fillRect(112,190,776,756);
    g.fillStyle='#fffdf442';
    g.translate(cx,cy);
    g.rotate(-.13);
    for(let n=-8;n<=8;n++){
      g.fillRect(n*54-11,-411,22,822);
      g.fillRect(-411,n*54-11,822,22);
    }
    g.restore();
    g.save();
    g.lineWidth=3;
    g.strokeStyle=rim+'bf';
    g.stroke(hoop);
    g.setLineDash([12,10]);
    disk(cx,cy,r-14,null,'#fffdf4',4);
    g.restore();
    for(const [x,y,z] of [[255,435,23],[707,384,15],[768,470,22],[217,501,10],[356,758,9]])
      twinkle(x,y,z,'#fff7bc');
    drawLayer(g,a,a.x,a.y,a.k);
    if(b){
      const {x,y,m,flip}=layout||corner(a,b);
      g.save();
      if(flip){g.translate(1000,0);g.scale(-1,1);}
      drawLayer(g,b,x,y,m);
      g.restore();
    }
  }

  // 求到最近实色像素的欧氏距离。先沿每行找最近点，再按列取各个抛物线的下包络。
  // 纸边压在原图底下，不依赖浏览器的滤镜，也不会让小兔原本的笔触变粗。
  function paperPixels(data,w,h,border,merge=false){
    const radius=20*w/1000,band=(border===1?4.6:1.9)*w/1000;
    const limit=Math.ceil(radius+2);
    const dist=new Uint16Array(w*h);
    const site=new Int32Array(h),cut=new Float64Array(h+1);
    for(let y=0;y<h;y++){
      const start=y*w,end=start+w;
      let d=limit;
      for(let i=start;i<end;i++){
        if(data[i*4+3]>42)d=0;
        else if(d<limit)d++;
        dist[i]=d*d;
      }
      d=limit;
      for(let i=end-1;i>=start;i--){
        if(dist[i]===0)d=0;
        else if(d<limit)d++;
        if(dist[i]>d*d)dist[i]=d*d;
      }
    }
    if(!merge)data.fill(0);
    const fill=border===1?[255,175,189]:[255,255,252];
    const rim=border===1?[210,88,116]:[231,190,181];
    for(let x=0;x<w;x++){
      let m=-1;
      for(let y=0;y<h;y++){
        const f=dist[y*w+x];
        if(f>=limit*limit)continue;
        let cross;
        while(m>=0){
          const j=site[m];
          cross=(f+y*y-dist[j*w+x]-j*j)/(2*(y-j));
          if(cross>cut[m])break;
          m--;
        }
        site[++m]=y;
        cut[m]=m?cross:-Infinity;
      }
      if(m<0)continue;
      cut[m+1]=Infinity;
      let j=0;
      for(let y=0;y<h;y++){
        while(cut[j+1]<y)j++;
        const v=site[j];
        const d2=dist[v*w+x]+(y-v)*(y-v);
        if(d2>=limit*limit)continue;
        const coverage=radius+.5-Math.sqrt(d2);
        if(coverage<=0)continue;
        const a=Math.max(0,Math.min(1,coverage-band));
        const i=(y*w+x)*4;
        // 动图直接在小帧的像素里垫入纸边，透明区域不用往返画布。
        if(merge&&data[i+3]){
          if(data[i+3]!==255){
            const top=data[i+3]/255,below=(1-top)*Math.min(1,coverage);
            const alpha=top+below;
            for(let c=0;c<3;c++)data[i+c]=(top*data[i+c]+below*(rim[c]+(fill[c]-rim[c])*a))/alpha;
            data[i+3]=alpha*255;
          }
          continue;
        }
        data[i]=rim[0]+(fill[0]-rim[0])*a;
        data[i+1]=rim[1]+(fill[1]-rim[1])*a;
        data[i+2]=rim[2]+(fill[2]-rim[2])*a;
        data[i+3]=255*coverage;
      }
    }
  }
  function paper(g,border,under){
    const w=g.canvas.width,h=g.canvas.height;
    const image=g.getImageData(0,0,w,h);
    paperPixels(image.data,w,h,border);
    under.getContext('2d').putImageData(image,0,0);
    g.save();
    g.resetTransform();
    g.globalCompositeOperation='destination-over';
    g.drawImage(under,0,0);
    g.restore();
  }
  // 动作册的小样不画伙伴和纸边。按同一取景框排齐耳尖和脚底，省去逐张读取像素。
  // 256 方格中，站姿的上、下界为 13 和 240，坐姿为 34 和 235，提灯最左到 41。
  function sample(g,canvas,pose){
    const lamp=pose>=20&&pose<=23;
    const seated=lamp||pose===2||pose===5||pose===17||pose===18||pose===19;
    if(seated)g.drawImage(canvas,lamp?6:13,24,224,224,0,0,1000,1000);
    else g.drawImage(canvas,0,0,1000,1000);
  }
  async function draw(out,{item,date,pose,friend,cut,border},width,{sheet,free,alive}){
    out.width=out.height=width;
    const g=out.getContext('2d',{willReadFrequently:true});
    const rabbit=sheet(width<=196?256:Math.max(720,Math.min(1600,Math.round(width*(cut?1.34:1.05)))));
    let guest,edge;
    try {
      g.setTransform(width/1000,0,0,width/1000,0,0);
      g.imageSmoothingQuality='high';
      let a,b;
      const matte=canvas=>{a=fit(canvas,undefined,bunnyCheers.zoom(item.id,pose));return a.matte;};
      const portrait=(g,id,n,hasProp)=>{
        const p=still(g,id,n,hasProp,date.getMonth()+1);
        if(!hasProp&&cut&&n<6)p.raise=Math.max(p.raise,n===2?.68:.47);
        return p;
      };
      await bunnyLife.portrait(rabbit,item,pose,portrait,cut?matte:null);
      if(!alive())return;
      if(width<=196&&!cut&&friend==='none'&&border===2&&pose>=0&&pose<titles.length){
        sample(g,rabbit,pose);
        return;
      }
      if(!cut)a=measure(rabbit);
      if(friend!=='none'){
        guest=sheet(544);
        const t=[1.09,1.48,.66,1.32,.48,.21][pose]??.74;
        rabbitFauna.draw(guest.getContext('2d'),friend,date.getMonth()+1,t,272,488,328,true,false);
        b=measure(guest);
      }
      if(cut)closeup(g,a,b,pose);
      else full(g,a,b);
      if(border!==2&&alive()){
        edge=sheet(width);
        paper(g,border,edge);
      }
    } finally {
      free(rabbit);
      if(guest)free(guest);
      if(edge)free(edge);
    }
  }
  return {draw,titles,giftPose,freeze,motion:{measure,fit,corner,sideBySide,full,closeup,paperPixels}};
})();
