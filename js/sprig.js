/* 花园里的小礼物。拿花的爪子和换装、抬手共用袖口、肘点与爪形。 */
const rabbitSprig=(()=>{
  'use strict';
  const flower=rabbitFlowers;
  const rad=Math.PI/180,duration=4.32;
  const ramp=(t,a,b)=>{
    const u=Math.min(1,Math.max(0,(t-a)/(b-a)));
    return u*u*u*(10+u*(6*u-15));
  };
  function pose(gesture,id,t,hasProp,month,loop=false){
    const p=gesture('warm',-1,-1,id);
    const wave=(a,b,c,d)=>ramp(t,a,b)-ramp(t,c,d);
    // 动图的头尾共用捧花站姿。主动送花时才从刚接到花的姿势开始。
    const ready=loop?1:ramp(t,.02,.87),look=wave(.12,.67,2.66,3.37);
    const lean=wave(.45,1.62,2.44,3.68);
    const lift=wave(0.76,1.67,2.4,3.35);
    const turn=wave(0.7,1.54,2.61,3.49);
    const inhale=wave(1.4,1.94,2.14,2.9);
    const settle=ramp(t,2.72,3.94)+(loop?1-ramp(t,0,.85):0);
    const lag=wave(.77,1.87,2.7,4.22);
    const ear=wave(2.97,3.23,3.27,3.77)-.21*wave(3.44,3.83,3.85,4.3);
    const ease=wave(1.29,1.8,2.82,3.41);
    const sniff=wave(1.59,1.81,1.92,2.12)+.61*wave(2.02,2.21,2.28,2.54);
    p.recess=1;
    p.front=1;
    p.fist=.91;
    p.leftArm=-59-3*ready-14*lift+4.5*settle;
    p.elbow=6+14*ready+62*lift+1.28*sniff+12*settle;
    p.wave=10-2*ready-15*turn+3*settle;
    p.rightArm=(hasProp?1.6:2.4)*lean-.96*settle;
    p.fold=hasProp?-2.8*lag:0;
    p.roll=(id==='matcha'||id==='peach'||id==='soda'?1.7:-1.1)*lean;
    p.rise=.91*look-2.28*inhale+.77*settle;
    p.sway=-1.12*lean+.26*settle;
    p.torso=-2.36*lean+.66*settle;
    p.nod=1.84*look+3.61*lean-1.47*sniff-1.06*settle;
    p.tilt=-1.66*look-3.62*lean+2.81*settle;
    p.leftEar=-4.12*lag-4.7*ear;
    p.rightEar=3.82*lag+1.2*ear;
    p.crown=.81*lag;
    p.lookX=-2.25*look;
    p.lookY=1.8*look;
    p.blink=wave(1.39,1.75,2.32,2.69);
    p.smile=.84*ease+.38*settle;
    p.hum=wave(.84,1.39,2.74,3.43);
    p.blush=.32*ready+.48*ease+.22*settle;
    p.hem=-1.23*lag+.66*settle;
    p.trail=-2.16*lag+1.07*settle;
    p.flutter=1.22*lag-.4*ear;
    p.sprig={month,turn,lean,sniff,ready,settle};
    return p;
  }

  // 花茎穿过握点，花头从掌前靠近鼻尖。保持花朵朝上，手腕转动时花瓣略微落后。
  function hand(g,p,angle){
    const {month,turn,lean,sniff,ready,settle}=p.sprig;
    const {line,place,leaf,shape,pen}=flower.brush(g);
    const a=angle*rad;
    g.save();
    g.lineCap=g.lineJoin='round';
    g.translate(184+23*Math.sin(a),279-23*Math.cos(a));
    const m=g.getTransform();
    g.rotate(-Math.atan2(m.b,m.a));
    // 手腕先翻、肘部稍后抬高。放下时反过来，让长花瓣在眼睛下方经过。
    const rest=-14+13*ready+16*settle;
    const swing=(rest+(70+1.35*sniff)*turn)*rad;
    const length=74-2*turn;
    const dx=Math.sin(swing)*length,dy=-Math.cos(swing)*length;
    const tilt=swing/rad;
    const rx=month===1||month===5?37:month===7||month===6?33:35.5;
    place(0,0,tilt,1,1,()=>{
      const stem=new Path2D();
      stem.moveTo(-5,27);
      stem.quadraticCurveTo(8,-28,0,-length);
      pen(stem,'#507960',7.8);
      pen(stem,'#add788',4);
      leaf(1,-15,-56-3*lean,38,25,'lilypad',-1);
      leaf(2,-23,48+5*turn,34,21,month>10?'spruce':'green');
      if(month!==1&&month!==5)leaf(1,-37,-27,26,16,'fern',-1);
    });
    const head=month===1||month===5?-7:5;
    flower.drawHead(g,month,0,dx,dy,rx,head+6*lean+2*sniff);
    // 爪尖压在花茎前，丝带的两个结留在掌心的外侧。
    shape('M-17 -7Q-13 -16 -4 -12L4 -7Q11 -4 6 4Q1 9 -10 6Q-21 4 -17 -7Z',
      line(-3,-13,-6,8,'#fffdfa','#fff6ec','#f8dfd7'),'#b47360',2);
    place(-4,11,tilt*.38+.5*sniff,1,1,()=>{
      const rose=line(-12,-5,7,8,'#ff9baf','#ffdedb','#f7809f');
      shape('M-2 0Q-8 13 -18 16L-11 19L-9 24Q0 18 1 3M2 3Q1 17 8 23L10 16L16 14Q7 11 5 1Z',rose,'#b65f67',1.3);
      shape('M0 1C-16 -12 -20 -3 -15 5Q-11 9 0 3Q14 8 15 1Q17 -10 0 1Z',rose,'#b65f67',1.4);
      shape('M-3 -1Q2 -5 4 0L4 4Q-3 8 -3 -1Z','#ffe8ae','#b56159',1.4);
    });
    g.restore();
  }
  const freeze=(month,t=duration)=>(gesture,id,_,prop)=>pose(gesture,id,t,prop,month);

  const sticker=(g,id,prop,month,u)=>pose(g,id,duration*u,prop,month,true);

  // 花瓶保留整月枝数。兔子和伙伴各有一块落脚的位置，花朵不遮住它们。
  function backdrop(canvas,m,count,pot){
    const g=canvas.getContext('2d'),s=canvas.width/640;
    g.setTransform(s,0,0,s,320*s,0);
    flower.windowLight(g,m);
    g.translate(-320,0);
    const {pen,shape,place,line,wash,oval,twinkle,disk}=flower.brush(g);
    shape('M0 416H174L56 520H0ZM207 413H267L154 520H83Z','#fffbe871');
    // 一只小小的玻璃铃铛，沿用花房窗上的日光。
    place(103,73,-5,1,1,()=>{
      pen('M0 -86V-24M1 6L2 35','#bf8054b0',2.2);
      disk(0,-26,6,'#ffeabc','#be8663',1.6);
      shape('M-27 12C-20 5-32 -22 0 -22S20 5 27 12Q0 18-27 12Z',
        line(-24,0,20,-5,'#fae791aa','#fffef9ec','#ffc4d47f'),'#ac7865c2',1.7);
      oval(0,12,27,4,'#fff2cd82','#b67c62a1',1.5);
      pen('M-15 -3Q-16 -12 -6 -14','#fff',4.3);
      shape('M-10 26Q-23 10 1 18Q20 12 13 25Q5 29 1 24Z','#ffacb0','#ba7364',1.7);
      disk(1,22,4,'#ffe8ae','#c5795d',1.7);
      shape('M2 36C-4 30 -19 42 2 55C23 42 8 30 2 36Z','#ffabbf','#c47761',1.6);
      disk(-2,40,2,'#fff8e3');
    });
    for(const [x,y,r]of [[60,225,7],[177,149,9],[547,80,8],[586,209,6],[480,139,5]])twinkle(x,y,r);
    // 花器下面的薄荷色杯垫与白色花边。
    oval(102,465,84,12,'#a4614540');
    oval(102,461,86,13,'#fafff1','#82b3a4',1.6);
    oval(102,461,78,10,'#c6e7dc','#a1c5ac',1.6);
    const vase=document.createElement('canvas');
    vase.width=480;vase.height=390;
    flower.postcard(vase,m,count,true,pot);
    g.drawImage(vase,-4,303,212,172.25);
    vase.width=vase.height=0;
    place(337,476,0,1,.14,()=>oval(0,0,157,157,wash(0,0,157,'#995c4a75','#c7765300')));
    place(337,475,0,1,.12,()=>oval(0,0,95,95,wash(0,0,95,'#7a403a63','#b2644400')));
  }
  function compose(out,wall,figure,friend,month,t){
    const g=out.getContext('2d'),s=out.width/640;
    g.setTransform(s,0,0,s,0,0);
    g.drawImage(wall,0,0,640,520);
    const size=510;
    g.drawImage(figure,337-size*.5,472-size*.916,size,size);
    const at=Math.min(2.7,Math.max(0,t-.65));
    rabbitFauna.draw(g,friend,month,at,555,472,friend==='bird'?88:100);
  }

  let current=null;
  function release(action){
    if(!action||action.disposed)return;
    action.disposed=true;
    if(action.frame)cancelAnimationFrame(action.frame);
    action.wall.width=action.wall.height=0;
    action.figure.width=action.figure.height=0;
  }
  function cancel(){
    const action=current;
    current=null;
    if(action&&!action.drawing)release(action);
  }
  function finish(){
    const action=current;
    if(!action)return;
    action.stop=true;
    if(action.frame)cancelAnimationFrame(action.frame);
    action.frame=0;
    if(!action.drawing)action.tick(performance.now());
  }
  function play(out,item,month,count,friend,moving,still,fail,pot){
    cancel();
    const wall=document.createElement('canvas'),figure=document.createElement('canvas');
    wall.width=out.width;wall.height=out.height;
    figure.width=figure.height=Math.round(out.width*510/640);
    const action={wall,figure,frame:0,drawing:false,tick,stop:!moving};
    current=action;
    out.dataset.phase='loading';
    let start,last;
    const stopMotion=()=>action.stop||document.hidden||rabbitScenes.motion.matches||
      !!document.querySelector('dialog[open]:not(#journal)');
    async function tick(now){
      action.frame=0;
      if(action!==current){release(action);return;}
      const stop=stopMotion();
      if(!stop&&last!=null&&now-last<36){action.frame=requestAnimationFrame(tick);return;}
      const t=stop?(still??duration):Math.min(duration,start==null?0:(now-start)/1000);
      last=now;
      action.drawing=true;
      try{
        await bunnyLife.portrait(figure,item,0,freeze(month,t));
        if(action!==current)return;
        if(!stop&&stopMotion()&&t<duration)return;
        compose(out,wall,figure,friend,month,t);
        if(start==null)start=performance.now();
        out.hidden=false;
        const done=stop||t>=duration;
        out.dataset.phase=done?'still':'moving';
        if(done)current=null;
      }catch{
        if(action===current){current=null;fail();}
      }finally{
        action.drawing=false;
        if(action!==current)release(action);
        else if(stopMotion())tick(performance.now());
        else action.frame=requestAnimationFrame(tick);
      }
    }
    try{backdrop(wall,month,count,pot);tick(performance.now());}
    catch{cancel();fail();}
  }
  return {play,finish,cancel,hand,freeze,sticker};
})();
