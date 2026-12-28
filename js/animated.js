/* 会动的透明贴纸。单独借用小兔的骨架，预览和保存都不改变公园里的动作。 */
const rabbitAnimated=(()=>{
  'use strict';
  const background=typeof document==='undefined';
  const script=background?null:document.currentScript?.src;
  if(background){
    // 只复用同一路径、同一版号的画笔。离线时也能从已有缓存中读取。
    const names=['recess','daydream','tricks','cheers','bunny','botany','sprig','fauna','decals','gif'];
    importScripts(...names.map(k=>'./'+k+'.js'+self.location.search));
  }
  const art=rabbitDecals.motion;
  const side=320,delay=5;  // 每帧百分之五秒
  const counts=[48,66,66,66,46,72];
  counts[rabbitDecals.giftPose]=86;
  const tau=2*Math.PI;
  function ease(a,b,t){
    const x=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return x*x*(3-2*x);
  }

  // 坐姿在呼吸的同一个阶段接头。脚步按鞋子的重量衰减，风扇转完两圈再接下一段。
  function seated(g,id,u,sleep){
    const p=g('recess',-1,sleep?7.38:6.17,id,sleep?'nap':'fan');
    const feet=g('recess',-1,3.51+5.65*u,id,sleep?'nap':'fan');
    const change=feet.kickL-feet.kickR-p.kickL+p.kickR;
    p.kickL=feet.kickL;p.kickR=feet.kickR;
    p.sway+=.26*change;p.hem+=.47*change;p.trail-=1.36*change;p.flutter+=2.25*change;
    const a=u*tau,breathe=Math.sin(a),lag=Math.sin(a-.56);
    p.torso+=.79*breathe;p.rise+=1.84*breathe;
    p.roll+=.64*lag;p.toyY+=.72*breathe;
    if(sleep){
      const dip=ease(.12,.51,u)-ease(.6,.94,u);
      const follow=ease(.17,.55,u)-ease(.64,1,u);
      p.nod+=5.3*(dip-.6);
      p.tilt+=2.6*(dip-.5)+1.35*lag;
      p.leftEar+=4.6*(.52-follow);p.rightEar+=6.8*(follow-.52);
      p.flap+=3.9*(follow-.5);
      p.elbow-=1.58*lag;p.wave+=1.32*breathe;
    }else{
      const gust=Math.sin(2*a-.51),tip=Math.sin(3*a-.97);
      p.spin=2*u+.026*Math.sin(a);
      p.wind=.89+.11*gust;
      p.leftArm+=1.19*breathe;p.elbow-=2.16*lag;
      p.wave+=2.3*breathe;p.fanTilt+=2.68*lag+1.31*gust;
      p.leftEar+=3.32*lag+1.24*gust;p.rightEar+=2.38*lag+1.36*tip;
      p.tilt+=1.79*breathe;p.nod+=1.76*lag;
      p.hem+=.63*gust;p.trail+=1.34*tip;p.flutter+=1.83*tip;
      p.flap+=1.41*gust;
      p.blink=ease(.12,.27,u)-ease(.71,.88,u);
      p.smile=.77*p.blink;p.lookX=-1.45*(1-p.blink);
    }
    return p;
  }

  function frame(g,id,pose,hasProp,cut,u,month){
    let p;
    if(pose===rabbitDecals.giftPose)p=rabbitSprig.sticker(g,id,hasProp,month,u);
    else if(pose>=6)p=bunnyCheers.motion(g,id,pose,u);
    else if(pose===1)p=id==='original'?g('weight',1,u*2.21,id):g('special',1,u*3.3,id);
    else if(pose===2||pose===5)p=seated(g,id,u,pose===5);
    else if(pose===3)p=g('warm',1,u*3.3,id);
    else if(pose===4)p=g('done',1,u*1.83,id);
    else {
      p=g('hello',-1,u*1.98,id);
      const tip=ease(.03,.32,u)-ease(.46,.91,u);
      p.tilt-=3.72*tip;p.blush+=.35*tip;
    }
    if(!hasProp&&cut&&pose!==1&&pose<6)p.raise=Math.max(p.raise,pose===2?.68:.47);
    p.noGround=true;
    return p;
  }

  function layer(width,height=width){
    if(background)return new OffscreenCanvas(width,height);
    const canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=height;
    canvas.getContext('2d',{willReadFrequently:true});
    return canvas;
  }
  async function draw({item,month,pose,friend,cut,border},alive,report){
    const rabbit=layer(488),guest=friend==='none'?null:layer(236);
    const group=7,out=layer(side,side*group);
    const ctx=out.getContext('2d'),count=counts[pose]??60;
    let tick=performance.now();
    async function pause(value){
      if(!alive())return;
      if(performance.now()-tick>=10){
        report(Math.floor(value*100));
        if(!background)await new Promise(resolve=>setTimeout(resolve,0));
        tick=performance.now();
      }
    }
    function pets(u,trace=false){
      if(!guest)return;
      const g=guest.getContext('2d');
      if(!trace)g.clearRect(0,0,236,236);
      const t=Math.max(0,(u-.052)*3.1);
      rabbitFauna.draw(g,friend,month,t,118,209,144,true,false);
    }
    async function bunny(u,matte,trace=false){
      await bunnyLife.portrait(rabbit,item,pose,(g,id,n,prop)=>{
        const p=frame(g,id,n,prop,cut,u,month);
        p.trace=trace;
        return p;
      },matte);
    }
    try{
      // 把所有帧的轮廓叠画在同一张纸上，再量耳尖和小物扫过的范围。
      for(let i=0;i<count;i++){
        if(!alive())return;
        const u=i/count;
        await bunny(u,null,true);
        pets(u,true);
        await pause(.16*(i+1)/count);
      }
      // 翻书和抱小熊时手腕绕过膝头，滑雪时雪花在耳尖上方。给上下两端一起留白。
      const wide=pose===1&&['cocoa','teddy','snow'].includes(item.id);
      const a=cut?art.fit(rabbit,undefined,wide?1320:bunnyCheers.zoom(item.id,pose)):art.measure(rabbit);
      const pal=guest?art.measure(guest):null;
      let layout;
      if(cut&&guest){
        for(let i=0;i<count;i++){
          if(!alive())return;
          await bunny(i/count,a.matte,i>0);
          await pause(.16+.14*(i+1)/count);
        }
        layout=art.corner(a,pal);
      }else if(!cut)layout=art.sideBySide(a,pal);
      // 七帧一条胶片。每次只读取这一条，内存占用不随总帧数增长。
      async function strip(frames,accept,progress){
        ctx.resetTransform();ctx.clearRect(0,0,out.width,out.height);
        ctx.imageSmoothingQuality='high';
        for(let i=0;i<frames.length;i++){
          if(!alive())return;
          const u=frames[i]/count;
          await bunny(u,a.matte);
          pets(u);
          ctx.setTransform(side/1000,0,0,side/1000,0,i*side);
          if(cut)art.closeup(ctx,a,pal,pose,layout);
          else art.full(ctx,a,pal,layout);
          await pause(progress(0));
        }
        const pixels=ctx.getImageData(0,0,side,side*frames.length).data;
        const size=side*side*4;
        for(let i=0;i<frames.length;i++){
          if(!alive())return;
          const rgba=pixels.subarray(i*size,(i+1)*size);
          if(border!==2)art.paperPixels(rgba,side,side,border,true);
          accept(rgba);
          await pause(progress(i+1));
        }
      }
      const colors=rabbitGif.samples();
      const start=cut&&guest ? .3 : .16;
      await strip(Array.from({length:group},(_,i)=>Math.floor(count*i/group)),colors.take,n=>start+.1*n/group);
      if(!alive())return;
      const encoder=rabbitGif.create(side,colors.palette());
      for(let i=0;i<count;i+=group){
        if(!alive())return;
        const frames=Array.from({length:Math.min(group,count-i)},(_,j)=>i+j);
        await strip(frames,rgba=>encoder.push(rgba,delay),n=>start+.1+(.88-start)*(i+n)/count);
      }
      if(alive())return encoder.finish();
    }finally{
      for(const c of [rabbit,guest,out])if(c)c.width=c.height=0;
    }
  }
  // 支持离屏绘制时让出界面线程。传过去的只有画笔参数和贴图，不含手帐、昵称或日期。
  let stop=null;
  function cancel(){if(stop)stop();}
  function workshop(task,alive,report){
    return new Promise((resolve,reject)=>{
      const job=new Worker(script,{name:'小兔动图'});
      let ended=false,timeout;
      function end(result,error){
        if(ended)return;
        ended=true;stop=null;
        clearTimeout(timeout);job.terminate();
        if(error)reject(error);
        else resolve(result);
      }
      function watch(){
        clearTimeout(timeout);
        timeout=setTimeout(()=>end(null,new Error('动图等待超时')),20000);
      }
      stop=()=>end();
      watch();
      job.onerror=e=>{e.preventDefault();end(null,new Error('动图线程未能启动'));};
      job.onmessageerror=()=>end(null,new Error('动图未能送达'));
      job.onmessage=({data})=>{
        if(!alive()){end();return;}
        if(data.blob){end(data.blob);return;}
        if(data.failed){end(null,new Error('离屏绘制不可用'));return;}
        watch();
        report(data.percent);
      };
      const {item,pose,friend,cut,border,date}=task;
      bunnyLife.filmLayers(item).then(({art,copies})=>{
        const spec={item:{id:item.id},pose,friend,cut,border,month:date.getMonth()+1};
        if(!ended&&alive()){
          try {job.postMessage({art,spec},copies);return;}catch(error){end(null,error);}
        }
        copies.forEach(c=>c.close());
        end();
      },error=>end(null,error));
    });
  }
  async function render(task,alive,report){
    const result=bytes=>!bytes||task.bytesOnly?bytes:new Blob([bytes],{type:'image/gif'});
    if(script&&typeof Worker==='function'&&typeof OffscreenCanvas==='function'&&typeof createImageBitmap==='function'){
      try{return result(await workshop(task,alive,report));}
      catch{if(!alive())return;}
    }
    return result(await draw({...task,month:task.date.getMonth()+1},alive,report));
  }
  if(background){
    self.onmessage=async({data})=>{
      try{
        bunnyLife.prepare(data.art);
        const bytes=await draw(data.spec,()=>true,percent=>self.postMessage({percent}));
        self.postMessage({blob:bytes},[bytes.buffer]);
      }catch{self.postMessage({failed:true});}
    };
  }
  return {render,cancel};
})();
