/* 在首页轻轻横摸额头。沿用小兔关节，眼神先到，耳饰跟着耳尖慢一点回位。 */
const bunnyNuzzle=(()=>{
  'use strict';
  const unit=n=>Math.min(1,Math.max(0,n));
  const signed=n=>Math.min(1,Math.max(-1,n));
  const ease=x=>{const u=unit(x);return u*u*(3-2*u);};
  function start(now,prior) {
    return {begin:now,last:now,touched:now,up:null,x:0,y:0,
      face:prior?.face||0,ear:prior?.ear||0,pressure:prior?.pressure||0,
      from:prior?.level,level:{}};
  }
  function move(state,x,y,now){
    state.x=signed(x);
    state.y=signed(y);
    state.touched=now;
  }
  function end(state,now){
    if(state&&state.up===null)state.up=Math.max(state.begin+228,now);
  }
  function apply(state,p,now){
    // 极短的一划也留出轻闭眼睛的时间。手指停住一会儿就自然放松。
    if(state.up===null&&now-state.touched>1150)end(state,state.touched+1150);
    const age=now-state.begin;
    const out=state.up===null?0:Math.max(0,now-state.up);
    if(out>=735)return false;
    const dt=Math.min(86,Math.max(0,now-state.last));
    state.last=Math.max(now,state.last);
    const follow=(a,b,ms)=>a+(b-a)*(1-Math.exp(-dt/ms));
    state.face=follow(state.face,state.x,98);
    state.ear=follow(state.ear,state.face,146);
    state.pressure=follow(state.pressure,state.y,124);
    // 多次来回摸，下一次从上一帧的表情接上。
    const mix=state.from?ease(age/184):1;
    const level=(key,value)=>{
      const old=state.from?.[key]||0;
      state.level[key]=value*mix+old*(1-mix);
      return state.level[key];
    };
    const nest=level('nest',ease(age/268)*(1-ease(out/554)));
    const drift=level('drift',ease((age-48)/322)*(1-ease((out-32)/541)));
    const warm=level('warm',ease(age/287)*(1-ease((out-81)/654)));
    const eyes=level('eyes',ease((age-69)/158)*(1-ease((out-38)/228)));
    const recoil=level('recoil',ease((out-306)/200)*(1-ease((out-514)/221)));
    // 杯口碰到嘴边或毛巾擦过颊边时不改变头和手的相对位置。
    const contact=unit(Math.max(p.sip,p.wipe,p.drink,p.fan||0,p.purse||0));
    const weight=nest*(1-.56*p.seat)*(1-contact);
    const side=state.face;
    const lag=state.ear-side;
    p.lookX+=2*side*weight*(1-eyes);
    p.lookY-=1.26*weight*(1-eyes);
    p.blink=Math.max(p.blink,eyes);
    p.smile=Math.max(p.smile,eyes);
    p.blush=Math.max(p.blush,.81*warm);
    p.hum=Math.max(p.hum,.58*warm*(1-contact)*(1-p.yawn));
    p.nod+=(2.28+1.18*state.pressure)*weight;
    p.tilt+=4.85*side*weight;
    const tip=drift*(1-p.seat*.38);
    p.leftEar+=tip*(-5.7+2.24*lag-1.7*side)+.83*recoil;
    p.rightEar+=tip*(5.2+2.47*lag-1.55*side)-.71*recoil;
    const lean=weight*(1-p.recess);
    p.sway+=.58*side*lean;
    p.torso+=.53*side*lean;
    p.leftArm+=2.33*lean;
    p.rightArm-=1.91*lean;
    p.trail+=.79*lean*lag;
    p.flutter+=1.24*lean*lag;
    return true;
  }

  function bind(root,portrait,locate,begin,invite){
    let touch=null,pose=null,ignore=false,restKey=false;
    const watch={capture:true,passive:true};
    function stop(hard=false){
      const finger=touch;
      touch=null;
      if(finger?.active)ignore=true;
      if(hard)pose=null;
      else end(pose,performance.now());
      try {
        if(finger&&root.hasPointerCapture(finger.id))root.releasePointerCapture(finger.id);
      }catch{/* 系统可能已因滚动或切页释放触点。 */}
    }
    function down(e){
      if(touch){stop();return;}
      ignore=false;
      if(!root.contains(e.target)||e.button!==0||e.isPrimary===false||e.ctrlKey||e.altKey)return;
      const bounds=portrait.getBoundingClientRect();
      if(!bounds.width||!bounds.height)return;
      const x=(e.clientX-bounds.left)/bounds.width,y=(e.clientY-bounds.top)/bounds.height;
      const center=locate(x,y);
      if(!center)return;
      touch={id:e.pointerId,since:e.timeStamp,active:false,x:e.clientX,y:e.clientY,
        cx:bounds.left+center.x*bounds.width,cy:bounds.top+center.y*bounds.height,
        size:bounds.width,min:Math.max(7,Math.min(11,bounds.width*.04))};
    }
    function drag(e){
      if(!touch||e.pointerId!==touch.id)return;
      if(e.pointerType==='mouse'&&!(e.buttons&1)){stop();return;}
      const f=touch;
      const dx=Math.abs(e.clientX-f.x),dy=Math.abs(e.clientY-f.y);
      const now=performance.now();
      if(Math.hypot(dx,dy)>=f.min)f.drift=true;
      if(!f.active){
        if(dy>=f.min&&dy>=dx){touch=null;ignore=true;return;}
        if(dx<f.min||dx<dy*1.2)return;
        if(!begin(now)){touch=null;ignore=true;return;}
        try {root.setPointerCapture(f.id);}catch{/* 窗口仍会观察手指松开。 */}
        f.active=true;
        pose=start(now,pose);
      }
      const x=(e.clientX-f.cx)/f.size,y=(e.clientY-f.cy)/f.size;
      if(Math.abs(y)>.235||Math.abs(x)>.4){stop();return;}
      if(f.lastX!==undefined&&Math.hypot(e.clientX-f.lastX,e.clientY-f.lastY)<1.25)return;
      f.lastX=e.clientX;
      f.lastY=e.clientY;
      if(!pose||pose.up!==null){
        if(!begin(now)){stop();return;}
        pose=start(now,pose);
      }
      move(pose,x/.147,y/.135,now);
    }
    function leave(e){
      if(!touch||touch.id!==e.pointerId)return;
      const held=e.type==='pointerup'&&!touch.active&&!touch.drift&&root.contains(e.target)&&
        e.timeStamp-touch.since>=500&&Math.hypot(e.clientX-touch.x,e.clientY-touch.y)<touch.min;
      stop();
      if(held&&invite?.())ignore=true;
    }
    window.addEventListener('pointerdown',down,watch);
    window.addEventListener('pointermove',drag,watch);
    for(const event of ['pointerup','pointercancel'])window.addEventListener(event,leave,watch);
    root.addEventListener('lostpointercapture',e=>{if(e.target===root)leave(e);},watch);
    root.addEventListener('keyup',e=>{if(e.key==='ArrowDown')restKey=false;});
    root.addEventListener('blur',()=>{restKey=false;});
    root.addEventListener('keydown',e=>{
      if(touch||e.altKey||e.metaKey||e.shiftKey||e.ctrlKey||e.isComposing)return;
      if(e.key==='ArrowDown'){
        if(!e.repeat)restKey=!!invite?.();
        if(restKey)e.preventDefault();
        return;
      }
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      const now=performance.now();
      if(e.repeat||!begin(now))return;
      e.preventDefault();
      pose=start(now,pose);
      move(pose,e.key==='ArrowLeft'?-.86:.86,0,now);
      end(pose,now+670);
    });
    // 滑动结束后浏览器可能再合成一次轻点。键盘激活和下一次触摸仍要正常回应。
    root.addEventListener('click',event=>{
      if(ignore&&event.detail>0){
        event.stopImmediatePropagation();
        event.preventDefault();
      }
      ignore=false;
    },true);
    return {
      get moving(){return !!pose;},
      frame(p,now){if(pose&&!apply(pose,p,now))pose=null;},
      reset(){stop(true);}
    };
  }
  return {bind};
})();
