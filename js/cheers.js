/* 运动日的一个小回应。首页、相纸和动图用同一套骨架与时间线。 */
const bunnyCheers=(()=>{
  'use strict';
  // 0～5 留给通用贴纸。画图只用姿势编号，和日期、备注、时长分开。
  const types=[
    ['walk','轻轻两步',.54],['run','小跑收步',.98],
    ['strength','稳稳举起',1.13],['yoga','单脚平衡',1.22],
    ['bike','转转脚尖',1.24],['stretch','伸伸懒腰',1.14],
    ['swim','划过水面',1.09],['ball','伸掌接球',1.04],
    ['dance','左右摇摆',1.41],['other','鞠个小躬',.87]
  ];
  const first=6;
  const index=id=>types.findIndex(line=>line[0]===id);
  const sticker=id=>{const n=index(id);return n===-1?null:n+first;};
  function still(g,outfit,pose) {
    const [id,,time]=types[pose-first];
    return g('done',1,time,outfit,id);
  }
  function motion(g,outfit,pose,u){
    return g('done',1,3*u,outfit,types[pose-first][0]);
  }
  const fabric=[
    ['#ffefda','#ffc795','#dc945c'],['#def5f5','#a4d7e1','#558fac'],
    ['#ffe5ee','#ffb4c9','#ce688c'],['#f4eaff','#cabffd','#9580cd'],
    ['#dff9ef','#abe8ce','#5aaf99'],['#fff4ce','#ffdaa6','#d68b66'],
    ['#e4f7ff','#a3d9ff','#609ac5'],['#edfae1','#bedf94','#7bad6b'],
    ['#ffe6f6','#f7b8e7','#c478b6'],['#ffeae0','#f9c5c0','#dc8783']
  ];
  const heavy=new Set(['lily','rose','moon','violet','spell','holly']);
  const steady=new Set(['matcha','peach','soda','cherry','cocoa','teddy','holly','cloud','honey']);
  const weight=new Set(['original','mint','tennis','dance','sprint','snow','skate']);
  const glide=x=>x<=0?0:x>=1?1:x*x*x*(10+x*(6*x-15));
  // 一枚绒面网球。最低点对准手掌，在接住的一刻略微压扁，再按抛物线弹开。
  function ball(g,p,palm) {
    const t=p.ballTime-1.04;
    const contact=1-glide((Math.abs(t)-.014)/.12);
    const x=166+(t<0?117:-92)*t+((palm?.[0]??166)-166)*contact;
    const y=209+(t<0?303:-282)*t+326*t*t+((palm?.[1]??229)-229)*contact;
    const squeeze=.105*(1-glide(Math.abs(t)/.082));
    g.save();
    g.translate(x,y+18*squeeze);
    g.globalAlpha*=p.toss;
    g.scale(1+squeeze,1-squeeze);
    g.rotate(2.2*t-.43);
    const velvet=g.createRadialGradient(-6,-9,2,-1,0,22);
    velvet.addColorStop(0,'#fffcd7');
    velvet.addColorStop(.37,'#ebf694');
    velvet.addColorStop(.81,'#c5dd66');
    velvet.addColorStop(1,'#97bb62');
    g.beginPath();g.arc(0,0,20,0,2*Math.PI);
    g.fillStyle=velvet;g.fill();
    g.lineWidth=1.93;g.strokeStyle='#8a9354';g.stroke();
    g.beginPath();
    g.moveTo(-10,-16);g.bezierCurveTo(1,-10,1,10,-10,16);
    g.moveTo(13,-13);g.bezierCurveTo(6,-6,6,6,13,13);
    g.lineWidth=2.6;g.strokeStyle='#fffef1';g.lineCap='round';g.stroke();
    g.restore();
  }
  function perform(p,sport,outfit,t) {
    if(!sport||index(sport)<0)return false;
    if(t<=0||t>=3)return true;
    const move=(a,b)=>glide((t-a)/(b-a));
    const beat=(a,b,c,d)=>move(a,b)*(1-move(c,d));
    const soft=heavy.has(outfit) ? .63 : 1;
    const held=steady.has(outfit) ? .56 : 1;
    const dumbbell=weight.has(outfit);
    function eyes(a,b,c,d) {
      p.blink=Math.max(p.blink,beat(a,b,c,d));
      p.smile=p.blink;
    }
    // 脚下换重心早于提脚，足尖和耳朵分别略晚落回。
    function foot(side,rise,tip,knee) {
      const leg=side<0?'left':'right';
      p[leg+'Step']-=side*rise*soft;
      p[leg+'Toe']-=side*tip*soft;
      p[leg+'Knee']+=knee*(.65+.35*soft);
    }
    function ears(lean,open) {
      p.leftEar+=lean-open;
      p.rightEar+=lean+open;
    }
    function pace(side,start,span,energy) {
      const take=(a,b,c,d)=>beat(start+a*span,start+b*span,start+c*span,start+d*span);
      const over=take(.01,.34,.64,1.02),knee=take(.18,.48,.56,.86);
      const land=take(.64,.89,.93,1.2),swing=take(.11,.45,.61,.98);
      const late=take(.2,.53,.68,1.14);
      foot(side,2.9*knee*energy,5.6*take(.25,.53,.64,.94)*energy,(sport==='run' ? .61 : .44)*knee*energy);
      p.sway+=1.48*side*over;
      p.torso-=1.97*side*over;
      p.tilt-=2.41*side*late;
      p.rise+=(2.2*land-4.6*knee)*energy;
      p.nod+=2.13*land-1.58*late;
      p.leftArm+=side*11.3*energy*swing;
      p.rightArm+=side*7.4*energy*swing;
      p.wave+=side*4.1*late;
      ears(-2.65*side*late,2.56*land-1.17*swing);
      p.flutter+=2.75*(land-knee);
      p.trail+=side*1.73*late;
    }

    // 动作只发生在打卡这一刻，最长三秒。静止时所有通道归零。
    p.day=beat(0,.24,2.32,2.86);
    p.blush=.43*beat(.15,.61,1.74,2.58);
    switch(sport){
      case 'walk':{
        pace(-1,.02,1,.96);
        pace(1,1.04,.94,.85);
        const look=beat(.04,.45,.92,1.6);
        p.lookX=1.76*look;
        p.lookY=-.66*look;
        p.wave-=6*beat(1.65,1.99,2.1,2.53);
        eyes(1.86,2.05,2.17,2.42);
        break;
      }
      case 'run':{
        pace(1,.02,.59,1.16);
        pace(-1,.62,.65,1.26);
        pace(1,1.28,.86,.76);
        const run=beat(0,.28,1.35,2.13),stop=beat(1.68,2.09,2.16,2.55);
        p.leftArm-=7.5*run;
        p.nod+=2.8*run+3.14*stop;
        p.torso-=2.24*run;
        p.tilt+=2.13*run;
        p.rise+=1.5*stop;
        p.lookX=1.94*run;
        p.blush+=.29*stop;
        ears(-3.38*beat(.07,.4,1.61,2.33),3.78*beat(1.82,2.17,2.29,2.71));
        eyes(1.83,2.02,2.22,2.51);
        break;
      }
      case 'strength':{
        const ready=beat(0,.3,.37,.78),up=beat(.26,.94,1.43,2.24);
        const lock=beat(.63,1.06,1.31,1.73),put=beat(1.69,2.12,2.19,2.63);
        p.rise=4.4*ready-5.6*up+2.9*put;
        p.nod=2.66*ready-1.54*lock+1.79*put;
        p.sway=-1.2*up;
        p.torso=2.38*up;
        p.tilt=2.3*beat(.12,.61,1.26,2.05)-3.26*put;
        p.leftArm=9.3*up-7.4*ready-3.35*put;
        p.wave=6.25*lock;
        if(dumbbell)p.raise=.94*up+.07*lock;
        else {p.rightArm=-9.7*up;p.fold=-14.51*lock;}
        p.lookX=2.36*beat(.03,.51,1.07,1.62);
        p.lookY=1.23*ready-1.2*up;
        p.wink=beat(1.22,1.48,1.61,1.91);
        ears(1.33*up,3.8*ready-3.92*up+4*beat(1.8,2.2,2.27,2.75));
        p.flutter=2.47*(up-put);
        break;
      }
      case 'yoga':{
        const shift=beat(.04,.7,1.78,2.48);
        const hold=beat(.42,.95,1.6,2.16);
        const reach=beat(.1,.96,1.63,2.41);
        const breathe=beat(.44,1.19,1.54,2.35);
        foot(-1,4.27*hold,7.2*beat(.47,1.1,1.62,2.29),hold);
        p.sway=-2.15*shift;
        p.rise=-5.6*reach+1.42*beat(1.92,2.23,2.3,2.65);
        p.torso=4.3*hold;
        p.tilt=-6.85*breathe;
        p.nod=-3.3*breathe;
        p.leftArm=15.8*reach;
        p.rightArm=-5.22*hold;
        p.wave=9.5*reach;
        ears(2.82*breathe,-3.1*beat(.24,1,1.5,2.44));
        p.trail=-2.23*hold;
        eyes(.48,.88,1.69,2.12);
        break;
      }
      case 'bike':{
        // 像坐在矮车座上蹬一个来回，脚尖先落下，鞋与裤脚仍绕同一髋点。
        const ride=beat(.01,.48,1.76,2.5);
        const pedal=(side,start)=>{
          const high=beat(start,start+.34,start+.43,start+.67);
          const front=beat(start+.11,start+.47,start+.58,start+.91);
          const down=beat(start+.37,start+.68,start+.76,start+1.02);
          foot(side,3.54*high,5.2*front-2.1*down,.77*high);
          p.sway+=side*1.29*high;
          p.torso-=side*2.84*front;
          p.tilt+=side*2.16*down;
          p.nod-=2.32*high;
          p.rise+=2.36*down-1.4*high;
          p.leftArm-=side*4.72*front;
          p.rightArm-=side*3.95*front;
          p.flutter+=1.96*(down-front);
          ears(side*2.76*front,1.78*down);
        };
        pedal(-1,.14);pedal(1,.81);pedal(-1,1.49);
        p.rise+=4.51*ride;
        p.leftArm-=15.65*ride;
        p.wave+=7.5*ride;
        p.nod+=2.26*ride;
        p.lookX=1.25*ride;
        p.lookY=1.15*beat(.21,.6,1.25,1.68);
        p.trail=2.9*ride;
        eyes(2.02,2.2,2.31,2.49);
        break;
      }
      case 'stretch':{
        const ready=beat(.03,.32,.38,.8);
        const reach=beat(.28,1,1.29,2.16),lean=beat(.51,1.18,1.4,2.25);
        const down=beat(1.65,2.13,2.19,2.64);
        p.rise=3.48*ready-6.41*reach+2.66*down;
        p.leftArm=18.16*reach-6.86*ready-6.3*down;
        p.wave=12.73*lean;
        p.rightArm=6.9*lean;
        p.sway=.96*lean;
        p.torso=4.35*lean;
        p.tilt=3.19*lean-2.86*down;
        p.nod=1.82*ready-3.85*reach+1.88*down;
        p.lookX=1.08*lean;
        p.trail=-2.86*lean;
        ears(-4.45*beat(.74,1.36,1.51,2.27),2.78*ready-2.93*reach+4*beat(1.86,2.25,2.33,2.78));
        eyes(.57,.94,1.39,1.96);
        break;
      }
      case 'swim':{
        // 眼睛先跟着伸出的爪尖，肩、肘、腕错开，划出一条弧线。
        const out=beat(.01,.46,.59,1.16);
        const inwards=beat(.42,1.08,1.24,2.09);
        const trail=beat(.68,1.34,1.53,2.46);
        const surface=beat(1.21,1.79,1.9,2.49);
        p.leftArm=7.3*out-26.8*inwards+4.35*surface;
        p.wave=-16.9*out+14.52*trail;
        p.rightArm=7.36*out-9.82*trail;
        p.fold=-4.15*trail;
        p.sway=-1.29*inwards+.84*surface;
        p.torso=-3.65*inwards+2.44*surface;
        p.tilt=-3.31*trail+1.6*surface;
        p.rise=5.65*inwards-5.34*surface;
        p.nod=3.46*trail-2.55*surface;
        p.lookX=-2.05*beat(0,.36,.83,1.34);
        p.lookY=1.39*inwards;
        p.flutter=2.21*(inwards-surface);
        p.trail=2.1*trail;
        ears(3.05*trail,4.13*beat(.68,1.2,1.38,2.3)-3.25*surface);
        eyes(.88,1.14,1.43,1.83);
        break;
      }
      case 'ball':{
        // 视线追到左上方，再伸掌迎击，脚掌着地后才把耳朵弹回。
        p.toss=beat(.12,.4,1.78,2.14);
        p.ballTime=t*(1-move(2.15,2.89));
        const watch=beat(0,.44,.75,1.31);
        const wait=beat(.18,.64,.71,1.1);
        const tap=beat(.61,1.02,1.11,1.54);
        const press=beat(1.11,1.47,1.55,2.04);
        const ready=beat(1.38,1.84,1.96,2.47);
        p.lookX=-2.71*watch+1.36*press;
        p.lookY=-2.08*watch-1.2*tap+1.6*press;
        p.sway=1.26*wait-1.57*tap;
        p.torso=3.04*wait-4.2*tap+1.46*press;
        p.tilt=-7.51*watch+4.09*press-2.34*ready;
        p.nod=2.6*wait-3.24*tap+3.72*press;
        p.rise=4.14*wait-6.45*tap+4.79*press;
        p.leftArm=-14.95*wait+15.23*tap-8.82*press+4.13*ready;
        p.wave=-13.85*wait+16.51*beat(.76,1.09,1.21,1.56);
        p.rightArm=5.83*tap-4.6*press;
        foot(1,2.5*tap,5.3*beat(.79,1.11,1.24,1.53),.48*tap);
        ears(3.15*watch-3.75*press,4.55*wait-3.82*tap+5.2*beat(1.25,1.58,1.66,2.26));
        p.flutter=4.14*(tap-press);p.trail=-3.12*tap;
        eyes(1.39,1.6,1.74,2.01);
        break;
      }
      case 'dance':{
        const figure=(side,start,strength)=>{
          const turn=beat(start,start+.41,start+.58,start+1.13)*strength;
          const leg=beat(start+.21,start+.53,start+.66,start+.99)*strength;
          const beatBack=beat(start+.54,start+.86,start+.91,start+1.24)*strength;
          p.sway+=side*1.88*turn;
          p.torso-=side*4.85*turn;
          p.tilt-=side*4.13*leg;
          p.leftArm+=side*14.9*turn;
          p.rightArm+=side*8.2*leg;
          p.wave-=side*15.7*leg;
          p.rise-=4.35*leg-2.85*beatBack;
          p.nod+=1.87*beatBack;
          p.flutter+=3.85*(leg-beatBack);
          p.trail+=side*4.35*leg;
          ears(side*4.16*leg,2.68*beatBack-1.5*turn);
          foot(side,3.86*leg,7.63*leg-1.8*beatBack,.63*leg);
        };
        figure(-1,0,.91);figure(1,.9,1);figure(-1,1.68,.48);
        p.wink=beat(1.14,1.32,1.53,1.81);
        p.blush+=.23*beat(.74,1.28,1.76,2.25);
        break;
      }
      case 'other':{
        const bow=beat(.08,.69,.92,1.58),head=beat(.22,.79,1.03,1.78);
        const thanks=beat(1.21,1.89,2.02,2.65);
        p.leftArm=-20.72*bow+7.28*thanks;
        p.rightArm=6.76*bow;
        p.wave=6.88*head+10.4*thanks;
        p.rise=5.13*bow-2.89*thanks;p.nod=5.02*head-1.43*thanks;
        p.torso=1.26*bow;p.tilt=3.2*head-5.48*thanks;
        p.flutter=-1.83*bow;
        ears(2.33*head,6.91*beat(.29,.93,1.21,1.88)-3.72*thanks);
        eyes(.25,.56,1.05,1.57);
        break;
      }
    }
    if(!dumbbell){
      // 拿茶杯或托着蛋糕时收小抬臂幅度，用手腕抵消身体侧倾，保留一点惯性。
      p.rightArm*=held;
      p.fold*=held;
      p.roll-=((1-held)*1.9+.08)*(p.torso+.3*p.rightArm);
    }
    return true;
  }
  // 特写里手臂和道具可以越过圆框。银杏会落到脚边，吸管瓶从膝上举起，
  // 这几段要先给整条运动轨迹和跟拍的小伙伴留位置，再取固定焦距。
  function zoom(outfit,pose){
    if(pose===17)return 1312;
    if(pose===18)return 1224;
    if(pose===19)return 1280;
    if(pose>=20&&pose<=23)return 1224;
    return pose>=6&&weight.has(outfit)?1380:1460;
  }
  return {sticker,still,motion,perform,ball,zoom,names:types.map(x=>x[1]),fabric};
})();
