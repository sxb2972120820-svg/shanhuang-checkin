/* 跟小伙伴打招呼 · 第一个眼神和耳尖的回弹错开，左右臂和道具仍用原来的关节。 */
const bunnyDuet=(()=>{
  'use strict';
  const ease=(t,a,b)=>{
    const u=Math.min(1,Math.max(0,(t-a)/(b-a)));
    return u*u*(3-2*u);
  };
  const arc=(t,a,b,c,d)=>ease(t,a,b)-ease(t,c,d);
  function pose(p,id,t,outfit){
    if(t<=0||t>=3.16)return;
    const at=(a,b,c,d)=>arc(t,a,b,c,d);
    const wave=(start,period)=>Math.sin(2*Math.PI*(t-start)/period);
    const look=at(.07,.4,1.95,2.6);
    const lean=at(.12,.65,1.78,2.66);
    const lag=at(.21,.83,1.98,2.88);
    const long=['lily','moon','rose','lagoon'].includes(outfit);
    const prop=!['original','mint','tennis','dance','snow','sprint','skate'].includes(outfit);
    const close=(a,b,c,d)=>{
      const smile=at(a,b,c,d);
      p.blink=Math.max(p.blink,smile);
      p.smile=Math.max(p.smile,smile*.93);
    };
    const paw=(u,shoulder,bend,hand)=>{
      p.leftArm=shoulder*u;
      p.elbow=bend*u;
      p.wave=hand*u;
      p.fist=.92*u;
      p.front=ease(u,.005,.32);
    };
    const toes=(u,left)=>{
      const foot=(long?1.28:2.22)*u;
      const toe=(long?2.5:4.2)*u;
      if(left){p.leftStep=foot;p.leftToe=toe;}
      else {p.rightStep=-foot;p.rightToe=-toe;}
    };
    p.day=at(.01,.38,2.23,3.12);
    p.lookX=-2.86*look;
    p.lookY=2.16*look;
    p.tilt=-3.8*lean;
    p.sway=-.79*lean;
    p.torso=-1.56*lean;
    p.nod=2.6*lean;
    p.leftEar=-3.7*lag+1.35*at(.08,.26,.28,.53);
    p.rightEar=1.35*lag;
    p.rightArm=2.3*lag;
    p.leftArm=-5.1*lean;
    p.blush=.55*at(.38,.82,1.88,2.62);
    switch(id){
      case 'bird': {
        // 团雀先跳近，爪子跟着落一下；跳回花丛时再轻轻挥别。
        const hop=at(.34,.57,.61,.87),land=at(.58,.78,.8,1.09);
        const hello=at(1.57,1.89,2.26,2.72);
        p.nod+=-3.4*hop+2*land;
        p.lookY-=1.27*hop;
        p.leftArm+=-9*land+9.7*hello;
        p.wave=10*wave(1.64,.68)*hello;
        p.leftEar+=4.3*at(.46,.67,.75,1.22);
        close(1.01,1.22,1.46,1.72);
        break;
      }
      case 'cat': {
        const touch=at(.3,.95,1.74,2.45);
        const rub=wave(.82,.59)*at(.8,1.01,1.58,1.93);
        paw(touch,7.1,91,4);
        p.elbow+=7.3*rub;
        p.tilt+=-2.65*touch+1.24*rub;
        p.nod+=1.63*rub;
        p.hum=.76*touch;
        close(.83,1,1.59,1.86);
        break;
      }
      case 'shiba': {
        const wag=wave(.32,.72)*at(.25,.57,1.59,2.08);
        p.wave=11.2*wag;
        p.leftArm+=12.1*lean+1.6*wag;
        p.tilt+=1.5*wag;
        p.leftEar+=3.6*wave(.43,.72)*at(.4,.71,1.66,2.21);
        p.wink=at(1.32,1.5,1.64,1.87);
        break;
      }
      case 'panda': {
        const nibble=at(.59,.77,.84,1.11)+.71*at(1.1,1.29,1.37,1.68);
        p.hum=.91*nibble;
        p.nod+=2.96*nibble;
        p.rise+=1.74*nibble;
        p.leftArm-=7.5*lean;
        p.rightEar+=4.16*at(.62,1.04,1.37,1.98);
        close(1.49,1.64,1.81,2.03);
        break;
      }
      case 'duck': {
        const flap=at(.34,.66,.74,1.11)+.71*at(1.11,1.39,1.49,1.92);
        p.leftArm+=12*flap-5.7*lean;
        p.wave=-8*flap;
        p.rightArm-=7.45*flap;
        p.fold=prop?-3.83*flap:0;
        p.rise-=2.34*flap;
        p.nod-=1.9*flap;
        p.leftEar+=5.56*flap;
        p.rightEar-=5.56*flap;
        close(1.38,1.49,1.63,1.88);
        break;
      }
      case 'squirrel': {
        const curl=at(.37,.97,1.49,2.28);
        paw(curl,-15,136,6);
        p.nod+=4.1*curl;
        p.hum=.64*curl;
        p.rightArm+=2.7*curl;
        p.roll=-4*curl;
        p.tilt+=2.1*curl;
        p.leftEar-=4.3*curl;
        close(.99,1.19,1.47,1.71);
        break;
      }
      case 'fox': {
        const peek=at(.2,.76,1.37,2.13);
        paw(peek,9.8,94,10);
        p.nod+=3.5*peek;
        p.leftEar-=5.25*peek;
        p.wink=at(.92,1.26,1.46,1.77);
        p.hum=.75*peek;
        close(.61,.88,1.12,1.37);
        break;
      }
      case 'capy': {
        const steady=at(.42,.89,1.55,2.36),catchIt=at(1.1,1.37,1.47,1.95);
        p.sway+=.98*steady;
        p.nod-=4.93*steady;
        p.tilt+=6.1*steady-3.5*catchIt;
        p.crown=3.5*steady-5.23*catchIt;
        p.rightEar-=4*catchIt;
        p.lookY-=3.65*steady;
        p.leftArm+=4.71*steady;
        close(1.67,1.83,1.91,2.16);
        break;
      }
      case 'lamb': {
        const rock=wave(.21,1.45)*at(.13,.48,1.5,2.19);
        p.tilt+=3.7*rock;
        p.torso+=1.2*rock;
        p.sway+=1.15*rock;
        p.leftEar+=6.2*wave(.29,1.45)*at(.21,.56,1.78,2.39);
        p.rightEar+=4.67*wave(.42,1.45)*at(.32,.65,1.84,2.51);
        p.wave=7.3*rock;
        close(.74,.89,1.28,1.57);
        break;
      }
      case 'fawn': {
        const bow=at(.34,.96,1.23,1.96),up=at(1.71,2.08,2.15,2.53);
        p.nod+=6.05*bow-2.4*up;
        p.rise+=4.47*bow-1.7*up;
        p.tilt-=1.65*bow;
        p.leftArm-=11*bow;
        p.rightArm+=3.96*bow;
        p.leftEar-=6.6*at(.56,1.18,1.24,2.16);
        p.rightEar+=7.36*at(.62,1.22,1.33,2.19);
        close(.54,.8,1.37,1.72);
        break;
      }
      case 'otter': {
        const share=at(.39,.95,1.68,2.26);
        p.rightArm-=9.22*share;
        p.fold=prop?-9.5*share:0;
        p.roll=-4.38*share;
        p.raise=(prop ? .18 : .34)*share;
        p.leftArm+=4.35*share;
        p.lookX+=3.87*at(.88,1.28,1.5,1.87);
        p.lookY-=1.84*share;
        p.tilt+=3.96*share;
        close(1.66,1.83,2,2.2);
        break;
      }
      case 'penguin': {
        const one=at(.28,.54,.63,.95),two=at(1,1.34,1.44,1.77);
        const sway=one-two;
        toes(one,true);toes(two,false);
        p.sway-=1.11*sway;
        p.torso+=1.82*sway;
        p.tilt+=2.2*sway;
        p.rise-=2.56*(one+two);
        p.leftArm+=7.4*sway;
        p.rightArm-=5.65*sway;
        p.leftEar+=3.4*sway;p.rightEar-=2.6*sway;
        close(1.7,1.88,2.02,2.25);
        break;
      }
      case 'hedgehog': {
        const tuck=at(.34,.89,1.42,2.25);
        p.leftArm-=13.3*tuck;
        p.rightArm+=3.31*tuck;
        p.sway+=.65*tuck;
        p.rise+=3.89*tuck;
        p.tilt-=1.72*tuck;
        p.nod+=3.9*tuck;
        p.leftEar-=9.13*tuck;
        p.rightEar+=9.27*tuck;
        p.hum=.83*tuck;
        close(.68,.84,1.41,1.72);
        break;
      }
    }
    p.hem=.39*p.torso;
    p.trail=.43*p.sway;
    p.flutter=.58*p.tilt+1.45*lag;
  }
  // 休息时不打断坐下、晃脚和起身。手里有水杯或毛巾时继续保持接触点。
  function seated(p,id,t){
    if(t<=0||t>=2.88||!p.seat)return;
    const guard=p.seat*(1-Math.max(p.drink,p.sip,p.wipe,p.fan||0,p.purse||0))*(1-p.blink*.7);
    const lean=arc(t,.08,.62,1.53,2.66)*guard;
    const twitch=arc(t,.43,.76,.91,1.37)*guard;
    p.lookX+=(-2.8-p.lookX)*lean;
    p.lookY+=(2.1-p.lookY)*lean;
    p.tilt-=3.58*lean;
    p.nod+=1.87*lean+(id==='fawn'?3.16:id==='bird'?-2.32:1.08)*twitch;
    p.leftEar-=2.62*lean;
    p.rightEar+=(id==='lamb'?6.52:3.78)*twitch;
    p.blush+=(.78-p.blush)*lean;
    p.hum+=.36*(1-p.hum)*lean;
  }
  return {pose,seated};
})();
