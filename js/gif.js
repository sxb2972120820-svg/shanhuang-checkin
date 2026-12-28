/* 小兔动图用的 GIF89a 写入器。只处理 RGBA 正方形贴纸，0 号留给透明底。
   格式与压缩码宽按 https://www.w3.org/Graphics/GIF/spec-gif89a.txt 附录 F。 */
const rabbitGif=(()=>{
  'use strict';
  // 从几个代表帧收集颜色。整段共用一张表，保持眼睛、毛色和布料渐变稳定。
  function samples(){
    const count=new Uint32Array(32768),red=count.slice(),green=count.slice(),blue=count.slice();
    const indices=[];
    function take(data){
      for(let i=0;i<data.length;i+=4){
        if(data[i+3]<124)continue;
        const r=data[i],g=data[i+1],b=data[i+2];
        const key=(r>>3)<<10|(g>>3)<<5|(b>>3);
        if(!count[key]++)indices.push(key);
        red[key]+=r;
        green[key]+=g;
        blue[key]+=b;
      }
    }
    function palette(){
      if(!indices.length)throw new Error('没有可用的贴纸颜色');
      const points=indices.map(i=>{
        const n=count[i];
        return [red[i]/n,green[i]/n,blue[i]/n,Math.sqrt(n)];
      });
      // 沿色差最大的一维拆分。降低大片白色的权重，给小纽扣和宝石留出颜色。
      function box(list){
        const mean=[0,0,0],error=[0,0,0];
        let total=0;
        for(const p of list){
          total+=p[3];
          for(let j=0;j<3;j++){
            const q=p[3]*p[j];
            mean[j]+=q;
            error[j]+=q*p[j];
          }
        }
        for(let j=0;j<3;j++){
          mean[j]/=total;
          error[j]-=total*mean[j]*mean[j];
        }
        error[1]*=1.24;
        const score=Math.max(...error);
        return {list,mean,axis:error.indexOf(score),score:list.length>1?score:0};
      }
      const colors=[box(points)];
      while(colors.length<255){
        let k=0;
        for(let i=1;i<colors.length;i++)if(colors[i].score>colors[k].score)k=i;
        const {list,axis,mean,score}=colors[k];
        if(score<=0)break;
        const a=[],b=[];
        for(const p of list)(p[axis]<mean[axis]?a:b).push(p);
        if(!a.length||!b.length)break;
        colors[k]=box(a);colors.push(box(b));
      }
      const table=new Uint8Array(768);
      for(let i=0;i<colors.length;i++)table.set(colors[i].mean.map(Math.round),3*(i+1));
      return {table,size:colors.length};
    }
    return {take,palette};
  }

  function create(width,{table,size}){
    const lo=n=>n&255,hi=n=>n>>8;
    const ascii=s=>Array.from(s,c=>c.charCodeAt(0));
    const dim=[lo(width),hi(width),lo(width),hi(width)];
    const parts=[new Uint8Array([...ascii('GIF89a'),...dim,247,0,0]),table,
      new Uint8Array([33,255,11,...ascii('NETSCAPE2.0'),3,1,0,0,0])];
    const nearest=new Uint8Array(64*64*64);
    const pixels=new Uint8Array(width*width);
    function map(rgba){
      for(let i=0,p=0;i<pixels.length;i++,p+=4){
        if(rgba[p+3]<124){pixels[i]=0;continue;}
        const r=rgba[p]>>2,g=rgba[p+1]>>2,b=rgba[p+2]>>2;
        const key=r<<12|g<<6|b;
        let index=nearest[key];
        if(!index){
          const x=4*r+1.5,y=4*g+1.5,z=4*b+1.5;
          let distance=Infinity;
          for(let j=1;j<=size;j++){
            const dx=x-table[3*j],dy=y-table[3*j+1],dz=z-table[3*j+2];
            const d=dx*dx+dy*dy*1.24+dz*dz;
            if(d<distance){index=j;distance=d;}
          }
          nearest[key]=index;
        }
        pixels[i]=index;
      }
    }

    // 一帧一帧写入，只保留压缩后的小块。每幅结束后清除本帧，耳朵和衣边不会拖影。
    const out=new Uint8Array(pixels.length*2+1024);
    const keys=new Int32Array(8192),values=new Uint16Array(8192);
    function push(rgba,delay){
      if(rgba.length!==pixels.length*4)throw new Error('贴纸大小变了');
      map(rgba);
      out.set([33,249,4,9,lo(delay),hi(delay),0,0,44,0,0,0,0,...dim,0,8]);
      let cursor=19,block=cursor++,stash=0,used=0,bits=9,next=258;
      function byte(n){
        out[cursor++]=n;
        if(cursor-block===256){
          out[block]=255;
          block=cursor++;
        }
      }
      function write(code){
        stash|=code<<used;
        used+=bits;
        while(used>=8){byte(stash&255);stash>>>=8;used-=8;}
        // 解码器在读到当前码之后才补齐前一条词条。
        if(bits<12&&next===1<<bits)bits++;
      }
      function clear(){
        write(256);
        bits=9;next=258;
        keys.fill(-1);
      }
      clear();
      let prefix=pixels[0];
      for(let i=1;i<pixels.length;i++){
        const c=pixels[i],key=(prefix<<8)|c;
        let slot=Math.imul(key,0x9e3779b1)>>>19;
        while(keys[slot]!==-1&&keys[slot]!==key)slot=(slot+1)&8191;
        if(keys[slot]===key){prefix=values[slot];continue;}
        write(prefix);
        if(next<4096){keys[slot]=key;values[slot]=next++;}
        else clear();
        prefix=c;
      }
      write(prefix);write(257);
      if(used)byte(stash);
      out[block]=cursor-block-1;
      if(out[block])out[cursor++]=0;
      parts.push(out.slice(0,cursor));
    }
    function finish(){
      const bytes=new Uint8Array(parts.reduce((n,part)=>n+part.length,1));
      let at=0;
      for(const part of parts){bytes.set(part,at);at+=part.length;}
      bytes[at]=59;
      return bytes;
    }
    return {push,finish};
  }
  return {samples,create};
})();
