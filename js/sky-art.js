/* 公园的小景 · 与底稿共用 400 × 400 坐标。纸灯和气球都在本机绘制。 */
const rabbitSky=(()=>{
  'use strict';
  const tau=Math.PI*2;
  function ramp(c,x,y,w,h,colors){
    const g=c.createLinearGradient(x,y,x+w,y+h);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  function path(c,shape,fill,stroke,width=1){
    const p=new Path2D(shape);
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}
  }
  function oval(c,x,y,a,b,color,angle=0){
    c.beginPath();c.ellipse(x,y,a,b,angle,0,tau);c.fillStyle=color;c.fill();
  }
  function glow(c,x,y,r,color,alpha){
    c.save();
    c.globalAlpha*=alpha;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);
    g.addColorStop(1,color+'00');
    oval(c,x,y,r,r,g);
    c.restore();
  }
  function glint(c,x,y,s,color){
    c.save();c.translate(x,y);c.scale(s,s);
    path(c,'M0 -6 Q.6 -.6 4 0 Q.5 .6 0 6 Q-.6 .6 -4 0 Q-.6 -.6 0 -6',color);
    c.restore();
  }
  function mist(c,night,x,y,s,opacity){
    c.save();
    c.translate(x,y);c.scale(s,s);
    c.globalAlpha*=opacity*(1-.6*night);
    path(c,'M-49 5 Q-42 -2 -32 1 Q-28 -11 -16 -8 C-8 -23 13 -21 19 -6 Q29 -8 34 0 Q47 0 56 5 Q-1 8 -49 5',
      ramp(c,0,-17,0,25,['#fffef2','#fff9f5ad','#fff8f105']));
    path(c,'M-32 0 Q-28 -10 -17 -8 M-12 -13 Q-3 -22 9 -15',null,'#fffef2ac',1.1);
    oval(c,12,7,41,1.1,'#fffae987');
    c.restore();
  }
  // 两层很淡的拱形，夜间让出右侧的月亮。
  function rainbow(c,{night},ground){
    c.save();
    const veil=ramp(c,0,50,0,285,['#95aad102','#8facca28','#94bbbd11','#accaca03']);
    c.fillStyle=veil;c.fillRect(0,0,400,335);
    c.globalAlpha*=.58-night*.4;
    const colors=['#ffaaa6','#ffd3a1','#fff0aa','#c6f1c6','#b1e9f1','#ceccff'];
    for(const [i,hue] of colors.entries()){
      const color=ramp(c,0,86,0,141,[hue+'75',hue+'df',hue+'00']);
      c.beginPath();
      c.ellipse(195,231,182-i*4.5,145-i*4.5,0,Math.PI,Math.PI*2);
      c.strokeStyle=color;
      c.lineWidth=4.8;c.stroke();
    }
    c.beginPath();c.ellipse(195,231,186,149,0,Math.PI,tau);
    c.lineWidth=1.6;c.strokeStyle='#fff9ec99';c.stroke();
    c.restore();
    mist(c,night,59,162,.86,.88);
    mist(c,night,356,178,.96,.85);
    mist(c,night,100,141,.36,.72);
    for(const [x,y,s] of [[44,132,1.15],[69,155,.72],[98,111,.94],[292,113,.79],[358,157,1.18]]){
      glow(c,x,y,9,'#fff7bc',.55);
      glint(c,x,y,s,'#fffef2');
    }
    if(!ground)return;
    c.save();c.globalAlpha=.74;
    for(const [x,y,s] of [[104,296,.59],[293,300,.62],[139,327,.77],[322,316,.41],[68,307,.35]]){
      c.beginPath();c.ellipse(x,y,10*s,2*s,0,0,tau);
      c.strokeStyle='#fffbeeab';c.lineWidth=.7;c.stroke();
      oval(c,x-.6*s,y-3.8*s,1.2*s,1.7*s,'#fffef1d6');
    }
    c.restore();
  }

  function balloon(c,x,y,size,night,main){
    c.save();
    c.translate(x,y);c.scale(size,size);
    c.rotate(main?-.064:.085);
    c.lineJoin=c.lineCap='round';
    const outline=main?'#ba6671':'#698eae';
    const mid=main?['#fff5d3','#fff0d5','#ffc192']:['#fff7d8','#fff7ea','#ffddb3'];
    const side=main?['#ffadb1','#ff8796','#ce667c']:['#b5eeec','#7fc8d9','#778dc0'];
    const dark=main?'#9f5365':'#5d769e';
    if(night>.01)glow(c,1,-2,53,'#ffe4af',.33*night);
    path(c,'M-12 27 L-7 49 M12 27 L7 49 M-5 30 L-3 48 M5 30 L3 48',null,'#985d56',1.15);
    glow(c,0,41,9,'#ffcb74',night*.96);
    path(c,'M-8 35 L-10 30 C-17 21 -32 7 -31 -9 C-30 -26 -17 -37 0 -37 C17 -37 30 -26 31 -9 C32 7 17 21 10 30 L8 35Z',
      ramp(c,-8,-34,10,67,side),outline,1.6);
    path(c,'M-7 32 C-13 16 -20 4 -19 -10 Q-18 -33 -1 -37 Q18 -34 19 -10 C20 4 13 16 7 32Z',
      ramp(c,-9,-30,10,61,mid),outline,.86);
    path(c,'M-3 32 Q-10 -16 0 -37 Q10 -16 3 32Z',ramp(c,0,-35,1,63,side),outline,.74);
    path(c,'M-30 -3 Q-20 12 -14 3 Q0 19 14 3 Q21 12 30 -3 L27 4 Q20 14 14 8 Q1 23 -14 8 Q-22 14 -27 4Z',
      '#ffc17f','#be735e',.85);
    path(c,'M-29 -2 Q-21 13 -14 3 Q0 19 14 3 Q21 12 29 -2',null,'#fff5dd',1.25);
    for(const tx of [-14,14]){
      oval(c,tx,4,2.5,2.45,dark);
      oval(c,tx,3.6,1.92,1.8,'#ffdf79');
      oval(c,tx-.6,3.2,.75,.67,'#fffbd2');
    }
    if(main){
      path(c,'M0 0 C-16 -9 -7 -20 0 -12 C7 -20 16 -9 0 0Z','#fffcde',dark,1);
      path(c,'M-5 -11 Q-4 -13 -2 -12',null,'#fff',1.5);
    }
    oval(c,-20,-24,5,1.8,'#fff8e7cb',-.75);
    oval(c,-24,-17,1.15,1.47,'#fff9e9db');
    path(c,'M-9 31 Q0 29 9 31 L8 36 Q0 38 -8 36Z','#eb9b5c',dark,1.2);
    path(c,'M-7 32 Q0 31 6 32',null,'#ffe5a3',1);
    path(c,'M-9 47 L-7 57 Q0 60 7 57 L9 47Z',ramp(c,-5,46,1,12,['#ffdf97','#d68552']),'#995b51',1.32);
    path(c,'M-3 50 L-3 56 M3 50 L3 56 M-6 53 L6 53',null,'#b37250',.82);
    path(c,'M-9 46 H9 Q11 46 10 49 Q0 51 -10 49 Q-11 46 -9 46Z','#ffdb80','#9c5f4a',1.1);
    if(night>.02){
      glow(c,-4,5,25,'#fff5bd',night*.32);
      glow(c,0,43,5,'#fff095',night);
    }
    c.restore();
  }
  // 大气球单独绘制，网页只需要移动这一小块画布。
  const box={x:31,y:81,w:80,h:103};
  function floatLayer(c,night){
    balloon(c,70,119,.8,night,true);
  }
  function clouds(c,{night},floating){
    mist(c,night,53,156,1.13,.79);
    mist(c,night,293,173,1.12,.74);
    mist(c,night,360,116,.64,.63);
    c.save();c.globalAlpha=.79;
    balloon(c,343,94,.32,night,false);
    c.restore();
    if(!floating)floatLayer(c,night);
    for(const [x,y,s] of [[41,120,.72],[102,125,.95],[313,106,.68],[336,164,.74]]){
      glint(c,x,y,s,'#fffbe2');
    }
  }

  function star(c,x,y,r,angle,index,night){
    c.save();
    c.translate(x,y);
    c.rotate(angle);
    c.scale(r/12,r/12);
    const colors=[
      ['#fffcc4','#ffc364','#cc7e54'],['#fff1ea','#ff9db1','#c76e88'],
      ['#e9fff6','#79d8cf','#598fa2']
    ][index];
    const d='M-1.6 -10.9 Q0 -14 1.6 -10.9 L4.3 -5 L10.7 -4 Q14 -3.6 11.6 -.9 L6.7 3.5 L7.7 9.6 Q8 13 5 11.4 L0 8.4 L-5.6 11.4 Q-8 12.4 -7.6 9.6 L-6.7 3.4 L-11.6 -.9 Q-14 -3.6 -10.8 -4 L-4.4 -5 Z';
    glow(c,0,1,28,'#ffda82',.26+night*.41);
    path(c,d,ramp(c,-3,-11,5,23,colors.slice(0,2)),colors[2],1.15);
    c.save();c.setLineDash([1.3,2.4]);c.scale(.79,.79);
    path(c,d,null,'#fff9e2c4',1.23);c.restore();
    path(c,'M-2 -6 L-.4 -9.6',null,'#fffdeb',1.5);
    if(night>.01)glow(c,-1,-2,10,'#fffae8',.48*night);
    c.restore();
  }
  function wishes(c,{night}){
    // 星线分挂在两棵树之间，给中间的问候、右边的月亮都留白。
    c.save();
    path(c,'M141 75 Q198 99 254 75',null,'#ba8c7999',1.24);
    path(c,'M141 75 Q198 99 254 75',null,'#ffecafa8',.66);
    for(let i=1;i<12;i++){
      const t=i/12,x=141+113*t,y=75+48*t*(1-t);
      glow(c,x,y,6,'#fff3ad',.34+.49*night);
      oval(c,x,y,1.55,1.55,'#fff1b4');
    }
    path(c,'M197.5 87v10',null,'#c58c79b8',.89);
    star(c,197.5,101,5.8,-.09,0,night);
    for(const [a,b,high,low,arch,beads] of [
      [-5,141,84,75,88,[[.16,16,5,0],[.33,28,9,2],[.57,13,7,0],[.79,19,6,1]]],
      [254,405,75,81,88,[[.17,16,5,1],[.38,10,6,0],[.67,19,8,0],[.88,12,6,2]]]
    ]){
      const point=t=>[a+(b-a)*t,high*(1-t)+low*t+arch*t*(1-t)];
      const arc='M'+a+' '+high+'Q'+((a+b)*.5)+' '+((high+low+arch)*.5)+' '+b+' '+low;
      path(c,arc,null,'#b5807099',1.35);
      path(c,arc,null,'#ffecafa8',.65);
      for(let i=1;i<=16;i++){
        const [x,y]=point(i/17),d=i%3===0?2.15:1.45;
        glow(c,x,y,d*4,'#fff3ad',.31+night*.36);
        oval(c,x,y,d,d,i%3?'#fff5bf':'#ffd5ab');
      }
      for(const [t,h,r,i] of beads){
        const [x,y]=point(t);
        path(c,'M'+x+' '+y+'v'+h,null,'#c68e75a8',.75);
        oval(c,x,y+5,1.25,1.25,'#fff8d6');
        star(c,x,y+h+r-1,r+.45,(t-.5)*.91,i,night);
      }
    }
    for(const [x,y,s] of [[78,158,.74],[107,145,.94],[52,99,.73],[328,158,1.06],[383,147,.82],[266,105,.87]]){
      glow(c,x,y,10,'#ffefbb',.36+night*.19);glint(c,x,y,s,'#fffbe5');
    }
    c.restore();
  }
  const country=rabbitLandscape({ramp,path,oval,glow,glint,mist});
  function paint(c,scene,light,floating=false,ground=true){
    c.save();
    c.lineCap=c.lineJoin='round';
    if(land(scene))country[scene].still(c,light,floating);
    if(scene==='rain')rainbow(c,light,ground);
    if(scene==='balloon')clouds(c,light,floating);
    if(scene==='stars')wishes(c,light);
    c.restore();
  }
  function land(scene){return scene==='mill'||scene==='lake';}
  function bounds(scene){
    return scene==='balloon'?box:land(scene)?country[scene].box:null;
  }
  function fillFloat(canvas,light,scene){
    const spot=bounds(scene);
    if(!spot)return false;
    const {x,y,w,h}=spot;
    if(canvas.width!==w*3||canvas.height!==h*3||canvas.dataset.layer!==scene){
      canvas.width=w*3;canvas.height=h*3;
      const style=canvas.style;
      style.left=x/4+'%';style.top=y/4+'%';
      style.width=w/4+'%';style.height=h/4+'%';
      canvas.dataset.layer=scene;
    }
    const c=canvas.getContext('2d');
    if(!c)return false;
    c.setTransform(3,0,0,3,-x*3,-y*3);
    c.clearRect(x,y,w,h);
    c.save();
    c.lineJoin=c.lineCap='round';
    if(land(scene))country[scene].move(c,light);
    else floatLayer(c,light.night);
    c.restore();
    return true;
  }
  return {paint,fillFloat,box,bounds,land};
})();
