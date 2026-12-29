/* 珊皇炼体阁 · 小兔下班后的生活
   在已打卡的首页或陪练的长休息里偶遇。凳面、衣摆和两条腿分别取样，坐稳才让脚尖离地。
   使用原画 627 × 627 坐标，不读写打卡或衣橱。 */
const bunnyRecess = (() => {
  'use strict';
  const duration = 13.2;
  const rad = Math.PI / 180;
  const clamp = x => Math.max(0, Math.min(1,x));
  const ease = x => (x = clamp(x), x*x*(3-2*x));
  const ramp = (x,a,b) => ease((x-a)/(b-a));
  const mix = (a,b,k) => a + (b-a)*k;
  const drop = 52;
  const sitY = p => drop * p.seat + p.press;
  // 版型、下摆、坐姿收省量、下摆放量、上臂、前臂、小物的角度、白天常做的事、摆幅与节奏（%）。
  // 运动装和原装的粉哑铃在原画手里，由整条手臂承重。
  const looks = {
    original: ['fur',   0,  0,  0, 19,  0,  0, 'water', 95, 100],
    berry:    ['frill',505, 34, 10, 42, 17,  5, 'rest', 87,  97],
    mint:     ['short',493, 35,  5, 22,  0,  0, 'water', 98, 100],
    daisy:    ['frill',505, 34,  9, 34, 22, 14, 'rest', 90,  99],
    ocean:    ['pleat',487, 31, 13, 46, 17, -3, 'rest', 83,  94],
    lilac:    ['frill',510, 34, 14, 42, 24, 16, 'towel', 99,  96],
    peach:    ['short',493, 34,  4, 41, 21,  1, 'tea', 81,  97],
    cocoa:    ['pleat',487, 30, 12, 49, 28,-11, 'rest', 75,  95],
    cherry:   ['frill',504, 33,  9, 31, 15, -1, 'rest', 85,  98],
    tennis:   ['pleat',487, 30, 13, 23,  0,  0, 'towel', 94, 100],
    dance:    ['pants',423,  0,  0, 18,  0,  0, 'water', 92,  98],
    snow:     ['pants',423,  0,  0, 18,  0,  0, 'water', 62,  86],
    sprint:   ['pants',423,  0,  0, 21,  0,  0, 'towel', 97, 101],
    skate:    ['pleat',487, 31, 11, 20,  0,  0, 'water', 68,  89],
    denim:    ['denim',489, 30,  9, 57, 38, -7, 'rest', 80,  93],
    rain:     ['coat', 501, 37, 12, 50, 25, -6, 'rest', 69,  90],
    matcha:   ['frill',505, 32, 10, 42, 15,  0, 'tea', 82,  96],
    mail:     ['pleat',489, 31, 10, 52, 33,-12, 'rest', 76,  94],
    artist:   ['apron',493, 32,  6, 44, 22, 11, 'towel', 84,  97],
    teddy:    ['short',493, 35,  6, 60, 36,-12, 'hug', 79,  95],
    rose:     ['gown', 571, 56, 16, 36, 22, 16, 'rest', 63,  91],
    violet:   ['petal',502, 32, 12, 42, 12,  7, 'rest', 91,  96],
    honey:    ['frill',505, 32, 10, 52, 24, -4, 'rest', 84,  98],
    lagoon:   ['shell',558, 51, 13, 41, 20,  3, 'rest', 64,  94],
    moon:     ['gown', 571, 54, 14, 43, 18, 10, 'rest', 60,  90],
    soda:     ['short',493, 34,  6, 41, 15,  1, 'tea', 88,  99],
    rock:     ['pleat',489, 32, 10, 54, 36, 17, 'towel', 80,  95],
    cloud:    ['pants',423,  0,  0, 60, 28,-12, 'nap', 74,  91],
    holly:    ['frill',513, 35, 11, 49, 25, -3, 'rest', 72,  93],
    spell:    ['frill',505, 33, 11, 47, 25, 20, 'rest', 78,  92],
    lily:     ['gown', 571, 55, 15, 35, 17, 11, 'rest', 61,  92]
  };
  const lamplight=['light-spring','light-summer','light-autumn','light-winter'];
  // 主动邀请时先看这个时段的公园。再邀请一次，做身上这套衣服的小习惯。
  function visit(id,hour,season,previous){
    const usual=looks[id]?.[7]||'rest';
    const night=hour>=19||hour<5;
    const scene=night?'light-'+season:
      ({spring:'butterfly',summer:'fan',autumn:'ginkgo',winter:'warm'})[season];
    if(!scene||night&&!lamplight.includes(scene))return usual;
    return previous===scene?usual:scene;
  }
  function choose(id, hour, random, season) {
    const usual = looks[id]?.[7] || 'rest';
    // 白天坐稳以后才有可能遇见小访客，不新增计时或触发点。
    if(hour>=6&&hour<19&&(season==='spring'||season==='autumn')){
      const chance=usual==='nap' ? .14 : (usual==='tea'||usual==='hug') ? .22 : .32;
      if(random()<chance)return season==='spring'?'butterfly':'ginkgo';
    }
    // 只有打过卡的首页会选用这组活动。夜深时先看看小兔是不是已经困了。
    if((hour<5||hour>=21)&&random()<.68)return 'nap';
    if(hour>=19||hour<5){
      const scene='light-'+season;
      const chance=usual==='nap' ? .12 : (usual==='tea'||usual==='hug') ? .18 : .24;
      if(lamplight.includes(scene)&&random()<chance)return scene;
    }
    if(usual==='nap')return 'nap';
    // 汽水、抹茶和奶茶都用自己手里的杯子。礼服、花束和玩具保留在手上。
    if (usual === 'tea' || usual === 'hug') return usual;
    // 只换掉部分原有的坐姿。夏天扇风，冬天暖爪，夜间先保留打盹的机会。
    if (season==='summer' && random()<.36) return 'fan';
    if (season==='winter' && random()<.29) return 'warm';
    if (usual === 'rest') return random() < .17 ? 'towel' : 'rest';
    return random() < .72 ? usual : (usual === 'water' ? 'towel' : 'water');
  }

  // 只跟随眼前这一组，不从已过去的计时里补动作。页面内共用间隔，收起再打开也不会催促播放。
  function intervals() {
    let previous, pending, allowed=0, shortCount=0, longCount=0;
    function clear() {
      previous=pending=null;
    }
    function watch(block,now) {
      if(block===previous)return;
      const was=previous;
      previous=block;
      if(!block||block.step!=='rest') {
        pending=null;
        return;
      }
      if(was?.round===block.round&&was.id===block.id&&was.step==='rest')return;
      pending=null;
      const length=block.length;
      if(was?.step!=='work'||was.id!==block.id||was.round!==block.round||
        length<8000||block.left<length-1400||now<allowed)return;
      const long=length>=20000;
      const gap=long?Math.min(5650,.12*length):1750;
      pending={long,due:now+gap};
    }
    function take(now,id,season) {
      if(!pending||now<pending.due)return null;
      const {due,long}=pending;
      pending=null;
      if(now>due+1750||previous.until-Date.now()<(long?duration*1000+2200:4370))return null;
      const snow=season==='winter';
      const hot=season==='summer'||season==='spring';
      const i=long?longCount++:shortCount++;
      let kind,activity;
      if(long) {
        kind='recess';
        const habit=looks[id]?.[7]||'rest';
        const favorite=habit==='nap'?'hug':habit;
        const weather=snow?'warm':hot?'fan':'rest';
        const choices=[...new Set(favorite==='rest'?[weather,'towel','rest']:[favorite,weather,'towel','rest'])];
        activity=choices[i%choices.length];
      } else {
        kind=snow?'warm':'cool';
      }
      // 让动作结束后至少安静四十五秒。连续几组短间歇只出现一次。
      allowed=now+(long?duration*1000:3300)+45000;
      return {kind,activity,side:i%2?-1:1,start:now,outfit:id,speed:1,idle:true,interval:true};
    }
    return {watch,take,clear};
  }

  // 三次缓入缓出连接各个支撑姿势，左右脚落地时间错开。
  function pose(id, t, p, activity, side = 1) {
    if (t <= 0 || t >= duration) return;
    const look = looks[id] || looks.original;
    const mode = activity || look[7];
    const at = (a,b,c,d) => ramp(t,a,b) * (1 - ramp(t,c,d));
    const close = (a,b,c,d,smile=.88) => {
      const amount = at(a,b,c,d);
      p.blink = Math.max(p.blink, amount);
      p.smile = Math.max(p.smile, smile*amount);
    };
    const glance = at(.12,.64,1.58,2.47);
    const lean = at(1.26,2.16,2.44,3.46) + at(9.51,10.43,10.74,11.81);
    const seat = at(1.64,3.02,10.45,11.85);
    const settle = at(2.62,3.05,3.12,3.64);
    const lap = at(1.78,3.21,10.57,12.01);
    const seated = at(2.95,4.03,9.03,10.25);
    const relax = at(2.97,4.09,8.82,10.13);
    const ready = at(.35,1.69,11.31,12.74);
    const slow = at(.56,2.93,9.62,12.57);
    const breathe = Math.sin(t*1.72 - 1.48);
    const sleepy = mode === 'nap';
    const cuddle = (mode === 'hug' || (sleepy && (id === 'teddy' || id === 'cloud')));
    const pause = at(3.65,4.98,7.82,9.13);
    const recover = at(10.06,10.61,10.72,11.31);
    const lag = at(2.81,3.26,3.34,3.87) - .68*at(11.27,11.89,12.05,12.66);

    p.recess = p.day = at(0,.37,12.77,13.18);
    p.stool = at(.49,1.71,11.69,12.91);
    p.seat = seat;
    p.press = 3.4*settle + 2.1*recover;
    p.lap = lap;
    p.rise = -1.8*at(.41,.85,1.04,1.83) - 1.72*at(11.23,11.88,12.02,12.56);
    p.sway = .97*glance - .54*lean + .4*seated*breathe;
    p.torso = 1.79*glance - 1.92*lean + .67*seated*breathe;
    p.tilt = -5.3*glance + 1.75*settle + 1.26*seated*breathe + 2.1*recover;
    p.nod = 3.2*glance + 5.25*lean + 1.86*lag - 2.5*relax;
    p.leftEar = -6.3*glance - 5.9*lag - 3.1*lean - 3.7*seated;
    p.rightEar = 2.85*glance + 6.3*lag + 4.6*lean + 4.7*seated;
    p.lookX = -2.65*at(.03,.37,1.26,1.98);
    p.lookY = 1.8*at(.18,.57,1.72,2.46) + 1.95*at(9.54,10.07,10.69,11.24);
    p.hum = Math.max(at(.2,.56,2.28,3.03),at(9.57,10.06,11.21,11.91));
    p.blush = .43*seat;
    close(1.63,1.78,1.85,2.04,.43);
    close(2.7,3.04,3.46,3.88);
    close(10.33,10.56,10.71,11.01,.43);
    close(11.67,11.95,12.17,12.46);

    // 双脚在重心落上软垫后才离地。轻摆两次，后一次的幅度自然减小。
    const lift = (lead) => at(2.89+lead,3.81+lead,9.23+lead,10.23+lead);
    // 雪靴和轮滑鞋有分量，趾尖回摆得慢些；困了以后动作再减半。
    const weight = look[8] / 100;
    const rate = look[9] / 100;
    const swing = (delay) => {
      const x = t-3.52-delay;
      if (x <= 0 || x >= 4.73) return 0;
      return ramp(x,0,.63) * (1-ramp(x,3.29,4.73)) *
        Math.exp(-.176*x) * Math.sin(x*3.53*rate) * weight * (sleepy ? .49 : 1);
    };
    p.hangL = lift(side < 0 ? .17 : 0);
    p.hangR = lift(side < 0 ? 0 : .17);
    p.kickL = swing(side < 0 ? .76 : 0);
    p.kickR = swing(side < 0 ? 0 : .76);
    const ripple = p.kickL - p.kickR;
    p.sway += .26*ripple;
    p.hem = .47*ripple + .89*lag;
    p.trail = -1.36*ripple - 2.15*lag + 1.66*lean;
    p.flutter = 2.25*ripple - 4.1*seat + 2*lag;
    // 左爪先扶凳沿，坐稳后再叠到膝头。手背、袖筒和袖口使用同一肘部。
    p.leftArm = -60*ready - 2.7*lean + 3.2*seated;
    p.elbow = -48*ready - 54*relax - 2.2*ripple;
    p.wave = 13*ready - 41*relax;
    p.front = ramp(ready,.005,.47);
    p.fist = ramp(ready,.03,.9);
    // 装着饮品的杯口保持接近水平，花束和魔杖略微向外倾。
    const sports = look[5] === 0;
    if (sports) {
      p.rightArm = look[4]*slow - 5*lean + 1.5*lag + .7*ripple;
    } else {
      const tilt = (look[6] + .9*breathe)*slow;
      const upper = 10 + (Math.min(look[4],39)-10)*slow - 6*lean;
      const lower = (look[5]+7)*slow + 10*(1-slow) - 5*lean + 1.3*lag;
      const hold = (a,b,r) => {
        p.rightArm = a-10;
        p.fold = b-a;
        p.pull = 12*ramp(-p.fold,27,105);
        p.roll = r - .3*p.rightArm;
      };
      hold(upper,lower,tilt);
      if (cuddle) {
        hold(mix(upper,53,pause),mix(lower,-121,pause),mix(tilt,-10,pause));
        p.toyY = -1.3*pause*breathe;
      } else if (mode === 'tea') {
        const sip = at(4.13,5.59,6.63,8.16);
        const drink = at(5.16,5.65,6.65,7.08);
        const target = id === 'peach' ? [37,-95,10] : id === 'soda' ? [45,-112,-5] : [76,-91,-14];
        hold(mix(upper,target[0],sip),mix(lower,target[1],sip),mix(tilt,target[2],sip));
        p.sip = drink;
        if (id === 'soda') p.drink = drink;
        if (id === 'matcha') {
          p.pull *= 1-.83*sip;
          p.nod += 5.6*sip;
        }
        p.detail = id === 'peach' ? sip : 0;
        p.lookX += 2.6*at(3.54,3.92,4.67,5.09);
        p.lookY += 1.1*at(3.63,4.05,4.67,5.07);
        p.tilt += 3.4*sip;
        p.nod += 3.8*sip - 2.35*at(5.86,6.21,6.36,6.75);
        close(5.01,5.51,6.71,7.23);
      }
    }

    if(lamplight.includes(mode)){
      // 视线先落到凳边。握住提环，抬手，灯身慢半拍摆回来，放稳以后再松爪。
      const reach=at(3.07,3.74,8.91,9.63);
      const pick=at(3.81,5.36,7.62,8.85);
      const near=at(4.85,5.78,6.92,8.2);
      const study=at(3.27,3.83,7.79,9.25);
      const awake=at(4.04,5.23,7.74,8.72);
      const wide=id==='lily'||id==='rain'||id==='teddy'||id==='dance';
      const soft=Math.sin((t-5.1)*2.86);
      const trail=time=>{
        const dt=Math.max(0,t-time);
        return Math.exp(-1.54*dt)*Math.sin(5.38*dt);
      };
      p.jarDock=p.stool;
      p.jar=at(3.58,3.92,8.86,9.18);
      if(p.jarDock)p.jarKind=lamplight.indexOf(mode);
      if(p.jar){
        p.jarGlow=(.995-.08*(1+soft))*awake;
        p.jarTilt=13*trail(3.87)-8*trail(5.04)-10*trail(7.64)+5.9*trail(8.62)+1.8*soft*near;
        p.jarDrift=Math.sin((t-4.4)*2.14)*p.jar;
      }
      p.leftArm=mix(p.leftArm,-62+(wide?24:28)*pick+.9*soft*near,reach);
      p.elbow=mix(p.elbow,-39+49*pick+5*near-1.49*soft*near,reach);
      p.wave=mix(p.wave,12-16*pick+2.6*near+.54*p.jarTilt,reach);
      p.lookX-=study*(2.31+.42*pick);
      p.lookY+=study*(2.65-.92*pick+.21*soft);
      p.nod+=4.12*study-1.88*pick+.4*near*soft;
      p.tilt-=3.15*study+1.65*near;
      p.leftEar-=4.16*study+1.1*near-.14*p.jarTilt;
      p.rightEar+=3.19*study+1.49*near;
      p.sway-=1.32*reach;
      p.torso-=.91*study;
      p.blush+=.31*awake;
      p.hum=Math.max(p.hum,.58*near);
      close(5.81,6.18,6.49,6.85,.89);
    }else if (mode === 'water') {
      const grab = at(3.02,4.16,7.66,8.87);
      const raise = at(4.16,5.61,6.58,7.99);
      const sip = at(5.22,5.64,6.62,7.16);
      const gulp = at(5.76,6.06,6.17,6.57);
      // 带吸管的小水壶，手肘收向胸前，水壶随腕移动。另一只手继续拿哑铃。
      p.leftArm = mix(p.leftArm, -67+26*raise, grab);
      p.elbow = mix(p.elbow, -43-129*raise, grab);
      p.wave = mix(p.wave, 12-63*raise, grab);
      p.flask = at(3.38,4.14,7.96,8.63);
      p.drink = raise;
      p.sip = sip;
      p.tilt -= 3.1*raise;
      p.nod += 2.74*raise - 2.2*gulp;
      p.lookX -= 2.45*at(3.41,3.87,4.68,5.2);
      p.lookY += 1.7*at(3.46,3.79,4.79,5.2);
      p.rightEar -= 4.2*gulp;
      close(5.21,5.62,6.68,7.09);
    } else if (mode === 'warm') {
      warm((t-3.82)*.72,side,p,true);
    } else if (mode === 'fan') {
      // 先垂下手去拿小风扇，靠到脸颊的外侧。耳尖和衣摆在风停后再落下。
      const hold = at(3.06,3.92,8.31,9.15);
      const raise = at(3.84,5.04,7.21,8.38);
      const breeze = at(4.82,5.67,7.27,8.12);
      const flutter = Math.sin((t-5.26)*6.08)*breeze;
      const float = Math.sin((t-5.41)*3.6)*breeze;
      const wrist = at(4.32,5.05,5.18,5.78) - .68*at(6.14,6.88,7.23,7.84);
      // 耳机、连帽和头纱比脸颊宽。肘部多伸一点，风扇和配饰之间留一条缝。
      const extra = (id==='lily'?1.24:['dance','rain','teddy'].includes(id)?1:.27)*raise;
      p.leftArm = mix(p.leftArm,-69+28*raise+12.8*extra+2.1*float,hold);
      p.elbow = mix(p.elbow,-28+66*raise-21*extra-3.4*float,hold);
      p.wave = mix(p.wave,6-17*raise-10*extra+6*wrist,hold);
      p.fan = at(3.47,4.11,8.06,8.59);
      p.spin = p.fan ? 1.69*ramp(t,4.67,7.92) : 0;
      p.wind = breeze;
      p.fanTilt = -46*hold+53*raise-(id==='lily'?22.5:15.2)*extra+3.5*wrist+2.1*float;
      p.lookX -= 2.51*at(3.45,4.07,4.93,5.56);
      p.lookY += 1.9*at(3.43,4.01,4.22,4.92);
      p.tilt += 2.82*breeze-2.31*raise+.61*float;
      p.nod += -3.13*breeze+2.1*at(7.44,7.84,8.19,8.62);
      p.leftEar += 7.33*at(5.17,5.97,7.34,8.34)+1.7*float;
      p.rightEar += 3.96*at(5.32,6.25,7.59,8.43)+.78*flutter;
      p.flap += 3.8*breeze+1.29*flutter;
      p.hem += .63*float;
      p.flutter += 5.74*breeze+1.1*flutter;
      p.trail += 3.52*breeze+1.27*float;
      p.blush += .23*breeze;
      close(5.21,5.86,7.16,7.67,.78);
    } else if (mode === 'butterfly' || mode === 'ginkgo') {
      // 先用余光看见，再抬手。翅膀歇稳时掌心跟着压一点，目光比指尖先离开。
      const leaf=mode==='ginkgo';
      const see=at(3.18,3.86,8.36,9.32);
      const raise=at(3.53,5.08,7.68,9.19);
      const land=at(5.09,5.76,7.02,7.77);
      const track=at(3.24,3.85,4.08,5.14);
      const go=at(7.36,7.98,8.3,9.28);
      const shift=at(5.28,5.57,5.65,6.21);
      const tip=at(6.78,7.42,7.69,8.26);
      const wide=id==='lily'||id==='rain'||id==='teddy'||id==='dance';
      const follow=.68*Math.sin((t-5.4)*3.5)*land;
      p.visit=at(3.11,3.74,8.09,8.74);
      p.visitingLeaf=p.visit&&leaf?1:0;
      p.visitAge=p.visit?t:0;
      p.leftArm=mix(p.leftArm,-32+(wide?-4:0)+1.24*follow-2.15*shift+2.5*tip,raise);
      p.elbow=mix(p.elbow,21+(wide?2.2:0)-1.28*follow+(leaf?-5.4:3.1)*tip,raise);
      p.wave=mix(p.wave,-6+1.6*follow-3.6*shift+(leaf?-9:5)*tip,raise);
      p.fist-=.46*raise;
      p.lookX-=2.67*see;
      p.lookY+=1.16*see-(leaf?3.4:2.2)*track+(leaf?1.08:-2.56)*go;
      p.nod+=2.83*land-2.55*track+(leaf?2.1:-2.3)*go;
      p.tilt+=-3.12*see-1.56*land+1.52*tip;
      p.leftEar+=-3.8*track-2.8*land+2.26*go;
      p.rightEar+=2.26*raise-2.32*go;
      p.flap+=1.85*go+1.24*follow;
      p.hem+=.63*tip;
      p.trail-=.88*raise;
      p.flutter+=1.4*tip;
      p.blush+=.24*land;
      p.hum=Math.max(p.hum,track*.74);
      close(6.13,6.4,6.7,7.14,.82);
    } else if (mode === 'towel') {
      const take = at(3.14,4.08,7.69,8.83);
      const dab = at(4,5.29,6.51,7.78);
      const wipe = at(5.21,5.67,5.85,6.27) - .44*at(6,6.4,6.47,6.93);
      p.leftArm = mix(p.leftArm, -64+65*dab + 1.8*wipe,take);
      p.elbow = mix(p.elbow, -23+100*dab + 6*wipe,take);
      p.wave = mix(p.wave, 13-25*dab + 5*wipe,take);
      p.towel = at(3.53,4.05,7.81,8.44);
      p.wipe = dab;
      p.tilt -= 4.78*dab;
      p.nod += 4.24*dab - 2.2*wipe;
      p.leftEar -= 3.8*wipe;
      p.hum = Math.max(p.hum,dab);
      p.blush += .34*dab;
      close(4.74,5.23,6.62,7.1);
    } else if (sleepy) {
      const tired = at(3.58,5.15,8.42,9.43);
      const nod = .56*at(4.68,5.54,5.71,6.37) + at(6.11,7.45,8.04,8.75);
      const perk = at(8.11,8.62,8.73,9.59);
      p.elbow -= 17*tired;
      p.hum = Math.max(p.hum,tired);
      p.tilt += 5.9*tired + 2.22*nod - 3.3*perk;
      p.nod += 4.6*tired + 6*nod - 4.6*perk;
      p.leftEar -= 7.1*nod - 6.6*perk;
      p.rightEar += 10.7*nod - 3.2*perk;
      p.rightEar += 5.2*at(8.66,9.09,9.26,9.86);
      p.blush += .28*perk;
      p.wave -= 8*tired;
      p.flap = 7*nod - 3.7*perk;
      close(3.74,4.73,5.75,6.31,.07);
      close(5.9,6.71,8.24,8.67,.04);
      close(8.96,9.1,9.18,9.41,.5);
    } else if (mode !== 'tea') {
      const peek = at(3.42,4.26,5.46,6.21);
      p.lookX += 2.34*peek;
      p.lookY += 1.77*peek;
      p.tilt += 4*peek - 3.7*at(5.86,7.16,7.66,8.89);
      p.nod += 3.12*peek;
      p.hum = Math.max(p.hum,at(3.79,4.45,5.42,6.38));
      p.elbow -= (cuddle ? 35 : 9)*pause;
      p.wave -= 9*pause;
      p.rightEar += 3.47*peek;
      if (id === 'violet') p.foldWing = .29*pause;
      if (id === 'peach' || id === 'lagoon') p.pearl = ripple*2.5;
      if (id === 'ocean' || id === 'daisy' || id === 'rose' || id === 'lily') p.flap = 3.1*ripple;
      close(5.63,6.27,7.66,8.19);
    }
    if (!sleepy) close(8.62,8.79,8.88,9.12,.48);
  }

  // 被摸到时只抬头一下。膝盖、杯子和凳子沿着原来的时间继续，避免瞬间弹回站姿。
  // 飞来时取公园里的弧线，落下后才切到掌心坐标。手腕、衣袖和小访客不会各走各的。
  function landing(p,palm) {
    const t=p.visitAge;
    const leaf=p.visitingLeaf>.5;
    const arrive=ramp(t,3.11,5.42),hold=ramp(t,4.5,5.34)*(1-ramp(t,7.18,7.77));
    const depart=ramp(t,7.18,8.79);
    const go=p.departure||0;
    const step=arrive*Math.PI;
    const x=mix(leaf?92:58,mix(150,palm[0],hold),arrive)
        +(leaf?29:14)*Math.sin(2*step)*(1-.45*arrive)
        -(leaf?70:86)*depart+Math.sin(depart*Math.PI)*(leaf?18:-9)-22*go;
    const y=mix(leaf?191:285,mix(360,palm[1],hold),arrive)
        -Math.sin(step)*(leaf?11:48)+Math.sin(4*step)*(leaf?3:12)
        +(leaf?116:-105)*depart-Math.sin(depart*Math.PI)*(leaf?27:9)+(leaf?21:-23)*go;
    const air=1-ramp(t,5.12,5.82)+ramp(t,6.98,7.59);
    const tilt=leaf ? -21 + 20*Math.cos(step*2.7)*(1-arrive) + 4*Math.sin(t*3.2)
        -73*depart+38*Math.sin(depart*Math.PI*2) : -9+3*Math.sin(t*3.4)-17*depart+8*Math.cos(step*4)*(1-arrive);
    return {x,y,leaf,tilt,air};
  }

  function visitor(ctx,p,palm){
    if(!(p.visit>.001)||!palm)return;
    const {x,y,leaf,tilt,air}=landing(p,palm);
    const t=p.visitAge;
    ctx.save();
    ctx.translate(x,y-3);
    ctx.globalAlpha*=p.visit;
    ctx.scale(.84+.16*p.visit,.84+.16*p.visit);
    ctx.rotate(tilt*rad);
    ctx.lineJoin=ctx.lineCap='round';
    const {shape,oval,stroke}=brush(ctx);
    if(leaf){
      const wobble=1-.25*air*(.5+.5*Math.cos(t*6.2));
      ctx.scale(wobble,1);
      stroke('M2 3Q-4 -7 -2 -20','#ab5d39',4.2);
      stroke('M2 2Q-4 -7 -2 -20','#ffd67c',1.87);
      shape('M-2 -14 Q-5 -20 -29 -23 C-34 -24 -33 -29 -29 -30 Q-33 -35 -26 -36 Q-27 -42 -19 -41 C-16 -47 -11 -42 -8 -44 Q-4 -44 -2 -30 Q0 -47 5 -46 Q8 -46 10 -44 Q18 -48 21 -42 Q27 -42 26 -37 Q34 -36 30 -30 Q35 -25 29 -24 Q11 -23 -2 -14Z',
        colors(ctx,1,-47,-4,-16,['#ffcd5c','#fff28a','#ffaf47']),'#a85c38',2.65);
      for(const [tx,ty] of [[-25,-29],[-22,-35],[-15,-38],[-9,-39],[6,-40],[13,-40],[20,-35],[25,-30]]){
        stroke('M-2 -16 Q'+(tx*.29-2)+' -27 '+tx+' '+ty,'#df8640',1.36);
      }
      stroke('M-29 -31Q-26 -35 -24 -34Q-25 -40 -19 -38M3 -41Q6 -45 10 -41Q15 -45 18 -40','#fffee0',2.54);
    }else{
      // 一对玫瑰色前翅盖在淡紫后翅上。停稳后合起一点，在爪尖慢慢扇一回。
      const phase=2*Math.PI*(t*3.33+.083*Math.sin(2.1*t));
      const pulse=.5+.5*Math.sin(phase);
      const fold=.5+.5*Math.sin((t-5.75)*3.72);
      const opening=mix(.67+.25*fold,.27+.72*pulse,air);
      for(const side of [-1,1]){
        ctx.save();
        ctx.translate(.3,-12);
        ctx.rotate((side<0?-.22:.15)+side*(.16-.17*opening));
        ctx.scale(side*(.16+.84*opening)*(side<0?1.03:.93),.91+.09*opening);
        shape('M1 -1C18 -14 30 -3 23 5C20 11 13 6 13 8Q6 10 1 -1Z',
          colors(ctx,6,-9,18,13,['#ffe4eb','#ddb4f6','#a3a6ed']),'#99527b',2.5);
        shape('M1 0 C0 -14 11 -31 25 -28 Q35 -26 31 -17 Q35 -7 23 -5 Q18 0 1 0Z',
          colors(ctx,0,-28,0,-1,['#fb8aa7','#ffc7cf','#ffefcf']),'#a5496a',2.64);
        stroke('M3 -3 Q13 -13 23 -15 M2 -3 Q8 -16 19 -21','#ec7da3',1.52);
        oval(23,-21,4.2,3.1,'#fff6df');
        oval(27,-14,2.2,2,'#fffaf2');
        oval(17,3,2.6,1.9,'#ffebec');
        ctx.restore();
      }
      stroke('M2 -19Q0 -27 -5 -29 M3 -19 Q7 -28 12 -27','#914f69',2);
      oval(-5,-29,1.86,1.86,'#914f69');oval(12,-27,1.86,1.86,'#914f69');
      ctx.rotate(.19);oval(-.9,-10,2.87,8.68,'#975271','#894b63',1.8);
      oval(-.9,-18,3.85,3.75,'#bd6e77','#884964',1.77);
      oval(-1.7,-19.2,1.06,1.08,'#fffbea');
    }
    ctx.restore();
  }

  function notice(p, t) {
    if (t < 0 || t > 1.94) return;
    const perk = ramp(t,0,.34) * (1-ramp(t,.83,1.89));
    p.blink *= 1 - perk;
    p.lookX *= 1 - perk;
    p.lookY *= 1 - perk;
    const contact = Math.max(p.purse||0,p.fan||0);
    p.nod = mix(p.nod, -2.1, perk*(1-Math.max(p.sip,contact)*.87));
    p.tilt *= 1 - .7*perk*(1-contact);
    p.leftEar = mix(p.leftEar,5.7,perk);
    p.rightEar = mix(p.rightEar,-5,perk);
    p.blush = mix(p.blush,.91,perk);
    p.hum = mix(p.hum,.86,perk*(1-p.sip));
  }

  function colors(ctx,x0,y0,x1,y1,stops) {
    const gradient = ctx.createLinearGradient(x0,y0,x1,y1);
    stops.forEach((value,i)=>gradient.addColorStop(i/(stops.length-1),value));
    return gradient;
  }
  function brush(ctx) {
    function shape(d, fill, outline = '#9d5a47', width = 2.9) {
      const path = typeof d === 'string' ? new Path2D(d) : d;
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill(path);
      }
      if (outline) {
        ctx.lineWidth = width;
        ctx.strokeStyle = outline;
        ctx.stroke(path);
      }
      return path;
    }
    function oval(x,y,a,b,fill,outline=null,width=2.2) {
      const d = new Path2D();
      d.ellipse(x,y,a,b,0,0,Math.PI*2);
      return shape(d,fill,outline,width);
    }
    const stroke = (d,color,w) => shape(d,null,color,w);
    return { shape, oval, stroke };
  }

  // 奶油色软凳。脚架的落点固定在草地上，凳垫只在承重的一刻压下去。
  function stool(ctx,p,shadow=true) {
    const open = p.stool;
    if (!open) return;
    ctx.save();
    const { shape, oval, stroke } = brush(ctx);
    ctx.globalAlpha *= ramp(open,.02,.76);
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.translate(308-66*(1-open),609-12*(1-open));
    ctx.scale(.8+.2*open,.83+.17*open);
    if(shadow){
      const shade = ctx.createRadialGradient(0,0,1,0,0,156);
      shade.addColorStop(0,'#6b39376e');
      shade.addColorStop(.7,'#88473f42');
      shade.addColorStop(1,'#78383800');
      ctx.save();
      ctx.scale(1,.128);
      oval(0,0,156,156,shade);
      ctx.restore();
    }
    for (const side of [-1,1]) {
      ctx.save();
      ctx.scale(side,1);
      // 后脚稍短，退入坐垫下的阴影。
      shape('M70-121L88-119L95-20Q85-14 77-19Z','#d89970','#9e5b44');
      ctx.restore();
    }
    shape('M-111-119H111L101-76Q1-94-101-76Z',
      colors(ctx,0,-116,0,-76,['#a9654b','#ecc094','#fcdcb6']),'#9e604d',3);
    for (const side of [-1,1]) {
      ctx.save();
      ctx.scale(side,1);
      if(shadow)oval(112,0,21,5.5,'#71333937');
      const wood = colors(ctx,87,-64,119,-57,['#c37f58','#f4bc88','#ffdfaf','#f4bb8d']);
      shape('M79-110Q90-118 108-112L124-4Q123 4 104 2Q100 0 99-6Z',wood,'#955641',3.2);
      stroke('M105-81Q108-60 111-47M113-33L115-17','#fff3cf',3.3);
      shape('M98-14Q112-11 122-15L124-4Q123 4 104 2Q100 0 99-6Z','#ef9b93','#a65b50',2.2);
      oval(97,-87,4.6,4.6,'#ffe3ad','#b06d49',2);
      ctx.restore();
    }
    shape('M-123-132Q0-155 123-132L122-111Q121-99 111-97Q0-84-111-97Q-122-98-123-111Z',
      colors(ctx,0,-123,0,-90,['#ca7955','#ffcb95','#ffdfa7']),'#94523f',3.2);
    stroke('M-111-104Q-2-92 109-104','#fff1ca',3.1);
    ctx.translate(0,.7*p.press);
    const cushion = colors(ctx,0,-152,0,-102,['#fff9e6','#fff3cd','#ffdeb4','#f2a686']);
    shape('M-131-130C-132-151-69-156 0-156C64-156 132-152 131-130L131-122Q131-107 113-106Q0-94-113-106Q-132-108-131-122Z',
      cushion,'#ac6152',3.6);
    oval(0,-132,127,20,colors(ctx,-105,-146,128,-116,['#fff5dc','#fffbea','#ffefce']),'#efc297',2.4);
    stroke('M-121-133Q-118-140-94-142M85-143Q108-141 116-136','#fff',4);
    // 兔子身下的接触阴影，随重心移动和衣摆沉降。
    oval(p.sway*3,-130,73+27*p.seat,11+5*p.seat,'rgba(131,65,57,'+(.07+.22*p.seat)+')');
    ctx.setLineDash([3,6]);
    stroke('M-125-119Q-112-106 0-106Q112-106 125-119','#fffce4',2.2);
    ctx.setLineDash([]);
    for (const side of [-1,1]) {
      ctx.save();
      ctx.translate(side*113,-121);
      shape('M0 7C-17-2-7-14 0-7C6-15 17-3 0 7Z','#ffb0b5','#b86663',1.9);
      oval(-3.2,-4.4,1.8,1.4,'#fff9ef');
      ctx.restore();
    }
    ctx.restore();
  }

  // 下班的小用品。坐下后从凳边拿起，抓握点取自左腕；方向不随翻腕倒置。
  // 灯盏沿提环转动。玻璃上的反光跟着灯，里面的一点花影有自己的微小摆动。
  function lantern(ctx,p,tools){
    const {shape,oval,stroke}=tools;
    const tint=Math.max(0,Math.min(3,Math.round(p.jarKind)));
    const [dark,edge,glaze,light]=[
      ['#994d68','#fa9bab','#ffe4df','#ffda9e'],
      ['#397e75','#71d3bc','#d6fbef','#fff392'],
      ['#a85532','#ffae53','#ffe5b2','#ffd468'],
      ['#6263a6','#9fa7fa','#e6eeff','#fff7a7']
    ][tint];
    ctx.save();
    ctx.globalAlpha*=ramp(p.jarDock,.02,.76);
    ctx.rotate(p.jarTilt*rad);
    ctx.translate(-3,5);
    const open=.82+.18*p.stool;
    ctx.scale(open,open);
    const glow=p.jarGlow;
    if(glow>.01){
      const halo=ctx.createRadialGradient(0,60,11,0,60,82);
      halo.addColorStop(0,light+'bd');
      halo.addColorStop(.51,light+'44');
      halo.addColorStop(1,light+'00');
      ctx.save();
      ctx.globalAlpha*=glow;
      ctx.fillStyle=halo;ctx.fillRect(-82,-22,164,164);
      ctx.restore();
    }
    const handle='M-22 40C-26 -9 26 -9 22 40';
    stroke(handle,'#995638',5.8);
    stroke(handle,'#ffd892',2.5);
    stroke('M-19 15Q-14 5-5 4','#fff5cb',1.55);
    // 让手指压住弧形提环，提环仍能在掌心下转动。
    if(p.jar<1){
      ctx.save();
      ctx.globalAlpha*=1-p.jar;
      oval(0,3,5.5,5,'#c7805c','#8f5745',2);
      oval(-1,2,2.8,2.6,'#ffe0a4');
      ctx.restore();
    }
    ctx.save();ctx.globalAlpha*=p.jar;
    shape('M-13 -2C-17 5-12 10-4 10C1 11 6 8 6 2Q5 -2 1 -3','#fff9f1','#bb7761',2.3);
    stroke('M-8 5Q-5 7-3 6','#ffe1d9',2.1);
    ctx.restore();
    const bulb='M-20 38Q-30 44-31 61C-32 81-24 89 0 89C24 89 32 81 31 61Q30 44 20 38Z';
    const glass=shape(bulb,colors(ctx,-26,38,30,80,[edge,glaze,'#fffce7',glaze,edge]),dark,2.8);
    ctx.save();ctx.clip(glass);
    const shine=ctx.createRadialGradient(-1,61,2,0,61,35);
    shine.addColorStop(0,'#fffff7');shine.addColorStop(.67,light);shine.addColorStop(1,edge+'65');
    ctx.globalAlpha*=.21+.68*glow;
    ctx.fillStyle=shine;ctx.fillRect(-35,35,70,60);
    ctx.restore();
    ctx.save();
    ctx.translate(.93*p.jarDrift,62-1.61*p.jarDrift);
    ctx.rotate(-.011*p.jarTilt);
    if(tint===0){
      for(let i=0;i<5;i++){
        shape('M0 2C-11-4-8-22 0-13C8-22 11-4 0 2','#fc97b6',dark,1.8);
        ctx.rotate(Math.PI*.4);
      }
      oval(0,0,4.5,4.5,'#ffe382','#b36835',1.8);
    }else if(tint===1){
      ctx.rotate(.14*p.jarDrift);
      for(const side of [-1,1]){
        ctx.save();ctx.scale(side,1);
        shape('M3 1C6 -18 21 -16 17 -6Q15 1 3 3Z','#f6fffc',dark,1.9);
        ctx.restore();
      }
      oval(0,6,6.6,9,'#ffdc4d','#8d643c',2);
      oval(-1,7,3.8,5,'#fffbd2');oval(0,-3,5.7,5.5,'#674735');
      oval(-1.6,-4,1.6,1.55,'#fff9e1');
    }else if(tint===2){
      ctx.rotate(.31+.13*p.jarDrift);
      shape('M0 11Q-5 4 -17 -4C-21-10-9-18-3-15L0-8L3-15C12-17 20-9 17-4Q5 4 0 11Z','#ffaf3e',dark,2.2);
      stroke('M0 16V5M-1 5L-9-7M1 5L9-7','#b6612d',1.9);
    }else{
      for(let i=0;i<6;i++){
        stroke('M0 0V-16M-5.6-11L0-6L5.6-11',dark,4.6);
        stroke('M0 0V-16M-5.6-11L0-6L5.6-11','#f6f8ff',2.34);
        ctx.rotate(Math.PI/3);
      }
      oval(0,0,4,4,'#fffceb',dark,1.6);
    }
    ctx.restore();
    oval(-22,73,2.5,2.6,'#fffef8');
    oval(21,53-p.jarDrift*2,2.9,2.9,'#fffef8');
    stroke('M-21 48Q-27 55-24 65','#fffffb',3.55);
    stroke('M23 68Q23 75 17 78','#fffdf1',2.75);
    shape('M-22 81Q0 87 22 81L25 87Q25 93 0 93Q-25 93-25 87Z',
      colors(ctx,-23,87,24,88,[edge,glaze,edge]),dark,2.52);
    shape('M-27 36Q-26 32-18 32L-15 26H15L18 32Q26 32 27 36L26 42Q21 46 14 42Q7 47 0 42Q-6 47-14 42Q-21 46-26 42Z',
      colors(ctx,0,28,0,47,[glaze,edge,edge]),dark,2.6);
    stroke('M-16 32H13','#fff9db',1.85);
    oval(0,25,6,4.2,'#ffe58f','#a76340',2.1);
    ctx.restore();
  }

  function hand(ctx,p,angle,targets,scale,pad) {
    if (!p.flask && !p.towel && !p.fan && !p.jarDock) return;
    ctx.save();
    ctx.lineCap = ctx.lineJoin = 'round';
    const { shape, oval, stroke } = brush(ctx);
    const a = angle*rad;
    ctx.translate(184+23*Math.sin(a),279-23*Math.cos(a));
    const m = ctx.getTransform();
    ctx.rotate(-Math.atan2(m.b,m.a));
    if(p.jarDock){
      // 提环先挂在凳边小木钉上。提起和放回各只切换一次受力点，始终只画一盏灯。
      if(p.jar<1){
        const open=p.stool;
        const x=308-66*(1-open)-118*(.8+.2*open);
        const y=609-12*(1-open)-131*(.83+.17*open);
        ctx.translate((x+pad-m.e/scale)*(1-p.jar),(y+pad-m.f/scale)*(1-p.jar));
      }
      lantern(ctx,p,{shape,oval,stroke});
    }
    if (p.flask) {
      ctx.globalAlpha *= ramp(p.flask,.04,.72);
      ctx.translate(-5,1);
      ctx.rotate((-8 + p.drink*11)*rad);
      ctx.scale(.8+.2*p.flask,.8+.2*p.flask);
      const inverse = ctx.getTransform().inverse();
      const x = (targets.mouth[0]+pad)*scale, y = (targets.mouth[1]+pad)*scale;
      const contact = ramp(p.sip,0,.96);
      const tipX = mix(21,inverse.a*x+inverse.c*y+inverse.e,contact);
      const tipY = mix(-68,inverse.b*x+inverse.d*y+inverse.f,contact);
      const straw = new Path2D();
      straw.moveTo(3,-42);
      straw.lineTo(3,-54);
      straw.quadraticCurveTo(3,-60,tipX,tipY);
      stroke(straw,'#975963',9);
      stroke(straw,'#ffb9bd',5.5);
      stroke('M20-24Q40-23 34-5Q33 4 22 8','#955663',8.2);
      stroke('M20-24Q40-23 34-5Q33 4 22 8','#ffbfc6',4.3);
      shape('M-23-32Q-25-24-26-12L-25 20Q-25 29-13 30H15Q26 30 26 18L25-16Q25-27 20-32Z',
        colors(ctx,-26,2,26,2,['#88cece','#d9fff0','#a5ebe5','#8cd4d5']),'#558c90',3);
      shape('M-23-43Q-22-48-12-48H15Q23-48 24-41L25-31Q1-27-25-31Z',
        colors(ctx,-24,-39,24,-39,['#f699ac','#ffdae0','#ff8ca5']),'#a45666',3);
      stroke('M-18-41H-9M-17-22L-17-8','#fff',3.8);
      oval(1,2,16,16,'#fff5d8','#fffae6',2.2);
      shape('M1 11C-18-1-6-13 1-5C9-14 19-1 1 11Z','#ff91a5','#c36071',2);
      oval(-2,-4,1.7,1.3,'#fff9df');
      // 手指压在水壶前面。
      shape('M-32-4Q-32-17-21-14Q-13-13-14-4Q-14 6-24 10Q-32 9-32-4Z','#fff9f2','#b47260',2.2);
    }
    if (p.fan) {
      // 薄荷色机身，前罩下是一朵旋转的小雏菊。手爪盖住握柄，风从脸颊一侧吹出。
      ctx.globalAlpha *= ramp(p.fan,.06,.74);
      ctx.rotate((p.fanTilt-4)*rad);
      ctx.scale(.87+.13*p.fan,.87+.13*p.fan);
      const rim='#51817f';
      shape('M-10-39Q-12-4-8 14Q-1 19 8 14Q12-16 11-38Z',
        colors(ctx,-10,0,11,0,['#69bdb5','#d6fff1','#9be3d1']),rim,2.6);
      shape('M-18-9Q-12-15 1-12Q10-10 6-1Q3 3-2 4L-12 6Q-19 6-18-9Z','#fff9f0','#b57259',2.2);
      oval(0,-19,3.8,3.8,'#ffb1aa','#ad705f',1.7);
      ctx.translate(0,-57);
      ctx.scale(.94-.13*p.wind,1);
      oval(-3,1,34.7,34.8,'#85cdbb',rim,3);
      oval(0,0,34,34,colors(ctx,0,-34,0,33,['#f6fff2','#aeefd9','#70c4b6']),rim,2.5);
      oval(0,0,28,28,colors(ctx,-18,-23,21,18,['#64b8ac','#a8ead4']),'#609889',2);
      ctx.save();
      ctx.rotate(p.spin*2*Math.PI);
      for(let i=0;i<5;i++){
        ctx.rotate(2*Math.PI/5);
        shape('M-5-5C-10-11-10-26 1-26C12-26 10-12 4-5Z','#fffbea','#f3d6a7',1.6);
      }
      ctx.restore();
      oval(0,0,9.3,9.3,'#ffcb76','#bf8356',2.1);
      oval(-2.7,-3.6,3,2.3,'#fff4c5');
      stroke('M-28-11Q-23-25-9-29M-2-30L1-30','#fffef3',3.4);
      if(p.wind){
        const u = p.spin*Math.PI*2;
        ctx.globalAlpha *= .91*p.wind;
        ctx.translate(40+3*Math.sin(u),-8+2*Math.cos(u));
        ctx.scale(.62+.38*p.wind,1);
        const air = 'M2-4Q12-5 20-11M4 6Q20 7 29 3';
        stroke(air,'#6da99399',5.2);
        stroke(air,'#efffff',3.2);
      }
    }
    if (p.towel) {
      ctx.globalAlpha *= ramp(p.towel,.02,.74);
      ctx.rotate((-16+34*p.wipe)*rad);
      const towel = colors(ctx,-22,-9,21,5,['#f5b39d','#fffde5','#fff4d3','#ffd7af']);
      shape('M-18-13Q-23 12-43 41Q-38 52-16 56Q-9 38 9 22L21 7Z',towel,'#ab6854',2.6);
      stroke('M-36 37Q-29 46-17 46','#ed9c97',4);
      shape('M-22-18Q-16-34 7-33Q25-34 28-15Q26-2 23 15Q18 24-1 20L-21 15Q-30 12-22-18Z',
        colors(ctx,0,-31,0,20,['#fffdf0','#fff7dd','#ffdac3']),'#b36a55',2.7);
      stroke('M-14-20Q-6-27 6-24','#fff',4.3);
      stroke('M-21 4Q2 14 21 7','#f59ca5',5);
      oval(-9,-9,4,4,'#ffabb1');
      for (const [x,y] of [[-14,-14],[-9,-17],[-4,-14]]) oval(x,y,1.9,2.5,'#ffabb1');
    }
    ctx.restore();
  }

  // 取衣片或毛发的局部。所有长度为原画像素，图集为两倍分辨率。
  function strip(ctx, part, a, b, side, top=a, bottom=b, width=1, offset=0) {
    if (!part || b <= a) return;
    const {x,y,w,h,image,sx=0,sy=0} = part;
    const ymin = Math.max(a,y), ymax = Math.min(b,y+h);
    if (ymax <= ymin) return;
    const xmin = side === 1 ? 308 : x;
    const xmax = side === -1 ? 308 : x+w;
    const dy = (bottom-top)/(b-a);
    ctx.drawImage(image,(sx+xmin-x)*2,(sy+ymin-y)*2,(xmax-xmin)*2,(ymax-ymin)*2,
      305+(xmin-305)*width+offset,top+(ymin-a)*dy,(xmax-xmin)*width,(ymax-ymin)*dy);
  }
  // 膝头从大腿前方转出来时补足圆边。长裤有独立的折线与高光。
  const trousers = {
    dance:  ['#43265c','#69407e','#9253a1','#aa74b3'],
    snow:   ['#46689e','#6997cc','#96d3ff','#b7e0ff'],
    sprint: ['#2a315a','#46578e','#51639a','#7a8ccc'],
    cloud:  ['#9164ad','#bf92dd','#d9b2fa','#f4ddff']
  };
  function knee(ctx,id,side,x,amount,material,color) {
    if (amount <= 0) return;
    ctx.save();
    const cloth = color || trousers[id];
    ctx.globalAlpha *= ramp(amount,.09,.77);
    ctx.translate(x,496);
    ctx.scale(side < 0 ? 1 : -1,1);
    const { shape, stroke } = brush(ctx);
    ctx.lineCap = 'round';
    const tone = cloth || ['#ac7464','#f5cec4','#fff9ef','#fffefd'];
    const w = cloth ? 31 : 24.5;
    const d = new Path2D();
    d.moveTo(-w+1,7);
    d.bezierCurveTo(-w-2,-16,-w*.66,-29,-4,-28);
    d.bezierCurveTo(w*.61,-28,w+1,-16,w,4);
    d.lineTo(w-2,6); d.quadraticCurveTo(0,9,-w+1,7); d.closePath();
    ctx.save();
    ctx.clip(d);
    ctx.scale(side < 0 ? 1 : -1,1);
    ctx.translate(-x,-496);
    strip(ctx,material,464,509,side);
    ctx.restore();
    const edge = new Path2D();
    edge.moveTo(-w+1,7);
    edge.bezierCurveTo(-w-2,-16,-w*.66,-29,-4,-28);
    edge.bezierCurveTo(w*.61,-28,w+1,-16,w,4);
    const seam = colors(ctx,0,-9,0,7,[tone[0],tone[0],tone[0]+'00']);
    stroke(edge,seam,cloth?3.5:1.7);
    if (cloth) {
      stroke('M-23-6Q-22-16-10-19','#ffffff85',4.2);
      stroke('M13 0Q22-4 28-10',tone[0]+'97',2.6);
    } else {
      const light=ctx.createRadialGradient(0,-10,2,0,-10,25);
      light.addColorStop(0,'#ffffff99');
      light.addColorStop(1,'#fff9f000');
      shape(d,light,null);
    }
    ctx.restore();
  }

  // 髋部下移、大腿朝前、膝盖遮住大腿。小腿从膝轴独立前后摆动，
  // 鞋底始终保留厚度，系带、轮子、袜口各跟随自己的关节。
  // 站着提膝。大腿从髋点转出，小腿绕膝盖回收，鞋袜随踝关节抬起。
  function stepLeg(ctx,rabbit,suit,id,p,targets,base,draw,point,scale,side,amount) {
    const left=side<0, x=left?270:347, hip=left?274:345;
    const stride=left?p.leftStep:p.rightStep;
    const shoe=left?264:366;
    const upper=base?rabbit.leg:suit.legs;
    const y=496-13.6*amount, length=1-.155*amount;
    ctx.translate(hip,435);
    ctx.rotate(1.85*stride*rad);
    ctx.translate(-hip,-435);
    if(upper){
      strip(ctx,upper,350,436,side);
      strip(ctx,upper,435,500,side,435,y+4);
    }
    ctx.translate(x,y);
    ctx.rotate(side*13.1*amount*rad);
    ctx.scale(1,length);
    ctx.translate(-x,-496);
    if(upper)strip(ctx,upper,493,568,side);
    if(!base){
      if(trousers[id])knee(ctx,id,side,x,amount,upper,suit.pantsColor);
      else knee(ctx,id,side,x,amount,rabbit.leg);
      draw(ctx,suit.socks,side);
    }
    ctx.translate(shoe,566);
    ctx.scale(1,1/length);
    ctx.rotate((left?p.leftToe:p.rightToe)*rad);
    ctx.translate(-shoe,-566);
    if(upper)strip(ctx,upper,566,627,side);
    if(!base){
      draw(ctx,suit.feet,side);
      draw(ctx,suit.front,side);
      targets[left?'leftShoe':'rightShoe']=point(ctx,left?257:375,590,scale);
    }
  }

  function legs(ctx,rabbit,suit,id,p,targets,base,draw,point,scale) {
    const amount = p.seat;
    const hip = sitY(p);
    const avgHang = (p.hangL+p.hangR)*.5;
    const cut = looks[id]?.[0];
    const narrow = cut === 'gown' || cut === 'shell';
    const pointToe = id === 'lilac';
    const heavy = id === 'skate' || id === 'snow' || id === 'rain';
    const upper = base ? rabbit.leg : suit.legs;
    const pants = suit.pantsColor || trousers[id];
    const mid = 496 - 17*avgHang;
    if (upper) {
      // 从侧面露出的尾巴仍保持蓬松，随腰移动，触到凳面才向上翘起。
      const seated = ramp(amount,.08,.89);
      if (base) {
        ctx.save();
        ctx.globalAlpha *= seated;
        ctx.translate(-3*amount,.69*hip);
        draw(ctx,rabbit.tuft);
        ctx.restore();
      }
      const waist = base ? 389 : 382;
      const top = 405+hip;
      const rim = mix(518,490,seated);
      const half = mix(111,63.5,ramp(amount,.02,.51));
      const rounded = ramp(amount,.58,.96);
      const d = new Path2D();
      d.moveTo(305-half,waist+hip-1);
      d.lineTo(305+half,waist+hip-1);
      d.lineTo(305+half,top);
      d.quadraticCurveTo(305+half,rim-2,346,rim-1);
      d.quadraticCurveTo(305,rim+5,264,rim-1);
      d.quadraticCurveTo(305-half,rim-1,305-half,top);
      d.closePath();
      ctx.save();
      ctx.clip(d);
      if (seated > 0 && (id==='original' || !base)) {
        ctx.save();
        ctx.globalAlpha *= rounded;
        ctx.fillStyle = base ? '#fff7f0' : pants[2];
        ctx.fillRect(211,top+1,198,91);
        ctx.restore();
      }
      const joint = 416;
      strip(ctx,upper,waist,joint+1,0,waist+hip,joint+1+hip);
      const end = mix(mid+2,513,seated);
      strip(ctx,upper,joint,499,0,joint+hip,end,1+.018*amount);
      ctx.restore();
      if (seated && (id === 'original' || !base)) {
        ctx.save();
        ctx.globalAlpha *= rounded;
        ctx.beginPath();
        // 裤边用膝盖自身的包边，只有两腿之间需要补画后侧轮廓。
        if (base) ctx.rect(210,top,198,100);
        else ctx.rect(281,top+6,52,100);
        ctx.clip();
        ctx.strokeStyle = base ? '#b87962' : pants[0];
        ctx.lineWidth = base ? 1.65 : 3.4;
        ctx.stroke(d);
        ctx.restore();
      }
    }
    for (const side of [-1,1]) {
      const left = side === -1;
      const hang = left ? p.hangL : p.hangR;
      const kick = left ? p.kickL : p.kickR;
      const x = left ? 270 : 347;
      const angle = ((left ? -6.9 : 10.8) * hang * (narrow ? .65 : 1) + side * (1.7*kick-1.12*amount))*rad;
      const projected = 1 - hang*.035 - .135*Math.max(0,kick) - .035*Math.max(0,-kick);
      const y = 496 - (left ? 16.2 : 18.5)*hang - 4.4*kick;
      const dx = -side * (2.15*amount+(narrow ? 4.1 : 1.6)*hang);
      ctx.save();
      ctx.translate(x+dx,y);
      ctx.rotate(angle);
      ctx.scale(1,projected);
      ctx.translate(-x,-496);
      if (upper) {
        // 长裤上方由圆膝盖住，裤缝沿外侧收进，避免留下切片的方角。
        ctx.save();
        if (!base && trousers[id]) {
          const fit = ramp(amount,.15,.76);
          ctx.translate(x,496);
          ctx.scale(left ? 1 : -1,1);
          ctx.beginPath();
          ctx.moveTo(-75,-16);
          ctx.lineTo(-75+45.2*fit,-2);
          ctx.lineTo(-75+44*fit,5);
          ctx.lineTo(-75+36*fit,29);
          ctx.lineTo(-75,42);
          ctx.lineTo(-75,132);
          ctx.lineTo(75,132);
          ctx.lineTo(75,-16);
          ctx.clip();
          ctx.scale(left ? 1 : -1,1);
          ctx.translate(-x,-496);
        }
        strip(ctx,upper,494,627,side);
        ctx.restore();
        if (!base) knee(ctx,id,side,x,amount,upper,pants);
      }
      if (!base) {
        if (!trousers[id]) knee(ctx,id,side,x,amount,rabbit.leg);
        if (left && id === 'sprint') {
          ctx.save();
          ctx.globalAlpha *= ramp(amount,.1,.78);
          ctx.fillStyle = pants[0];
          ctx.fill(new Path2D('M246 541H293L292 551H247Z'));
          ctx.restore();
        }
        draw(ctx,suit.socks,side);
        // 以脚踝补偿摆腿带来的透视缩短。鞋尖稍晚抬起，落地前摆正。
        const ankle = left ? 264 : 366;
        ctx.translate(ankle,566);
        ctx.scale(1,1/projected);
        const toe = pointToe ? 8.6*hang - 6.8*kick : heavy ? 1.55*hang - 3*kick : 2.8*hang - 4.75*kick;
        ctx.rotate(side*toe*rad);
        ctx.translate(-ankle,-566);
        draw(ctx,suit.feet,side);
        draw(ctx,suit.front,side);
        targets[left ? 'leftShoe' : 'rightShoe'] = point(ctx,left?257:375,590,scale);
      }
      ctx.restore();
    }
  }

  // 上衣与腰带原位保留。腰下的布料越过膝盖以后再垂落，裙摆在两侧展开。
  // 每套使用原来的印花、包袋与滚边，按版型分别计算坐姿收省和散开的宽度。
  function dress(ctx,suit,id,p,draw) {
    const part = suit.body;
    if (!part) return;
    const [cut,end,tuck,spread] = looks[id] || looks.original;
    if (!p.lap || !tuck) return draw(ctx,part);
    const progress = p.lap;
    const belt = cut === 'gown' ? 409 : 402;
    const span = end-belt;
    const roll = p.kickL-p.kickR;
    strip(ctx,part,part.y,belt+.25,0);
    // 腰头固定，过膝处的褶量最大。横向每道衣褶都与上一道共边。
    const pitch = cut === 'gown' || cut === 'shell' ? 2.5 : 3;
    const bands = Math.ceil((end+12-belt)/pitch);
    let height = belt;
    for(let i=0;i<bands;i++) {
      const a = belt+i*pitch, b=a+pitch;
      const u=(b-belt)/span;
      const drape = u - Math.sin(2*Math.PI*u)*.057;
      const next = b - progress*tuck*drape;
      const width = 1 + progress*spread*.007*ramp(u,0,1.1);
      const off = (.88*roll + 1.15*p.hem)*progress*u*u;
      strip(ctx,part,a,b,0,height-.29,next+.29,width,off);
      height=next;
    }
    // 膝头托起衣摆，受力的一侧先起褶。短裤、围裙和礼服的褶线位置不同。
    const light = ramp(progress,.32,.97);
    if (!light) return;
    const { shape, stroke } = brush(ctx);
    ctx.save();
    ctx.globalAlpha *= light;
    ctx.lineCap = 'round';
    for (const side of [-1,1]) {
      ctx.save();
      ctx.translate(305, belt);
      ctx.scale(side,1);
      const k = side < 0 ? p.kickL : p.kickR;
      ctx.translate(0,-1.45*k);
      if (cut === 'short' || cut === 'apron') {
        stroke('M15 25Q41 12 58 26','#fff4da76',3.4);
        stroke('M10 23Q14 33 21 35','#71314450',2.6);
      } else {
        const lift = (cut==='gown' || cut==='shell') ? 2.1 : 1;
        ctx.scale(1,lift);
        shape('M7 15Q29 8 53 15Q28 10 18 30Z','#7e344219',null);
        stroke('M25 17Q44 11 62 21','#fffbe051',2.7);
        if (cut === 'pleat' || cut === 'gown' || cut === 'coat')
          stroke('M50 23Q57 26 74 41','#6e30362b',2.2);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // 冬天收拢爪尖，哈一口气。站姿和坐姿沿用同一支手臂，袖口也跟过来。
  function warm(t,side,p,seated=false) {
    const at = (a,b,c,d) => ramp(t,a,b)*(1-ramp(t,c,d));
    const take = at(.04,.96,2.24,3.14);
    const aim = at(.27,1.13,1.92,2.82);
    const draw = at(.2,.79,.93,1.52);
    const blow = at(.76,1.15,1.71,2.17);
    const release = at(1.22,1.85,2.06,2.91);
    const trail = at(.48,1.23,2.26,3.26);
    const smile = at(1.13,1.34,1.99,2.43);
    if(!seated) {
      p.day = at(0,.24,3.06,3.29);
      p.front = ramp(take,0,.37);
      p.fist = .41*take;
      p.rightArm = 5.8*aim;
      p.torso = -1.12*aim;
      p.sway = .71*side*aim;
      p.rise = -2.76*draw + .74*release;
    }
    p.leftArm = mix(p.leftArm,-23-1.67*release,take);
    p.elbow = mix(p.elbow,116.3+1.25*blow,take);
    p.wave = mix(p.wave,5+4.9*release,take);
    p.tilt -= 4.32*aim;
    p.nod += 5.42*aim-1.94*draw+2.04*release;
    p.leftEar -= 6.1*trail;
    p.rightEar += 5.72*trail;
    p.lookX -= 2.04*at(.26,.63,1.11,1.33);
    p.lookY += 1.97*at(.29,.71,1.16,1.38);
    p.hum = Math.max(p.hum,at(.54,.91,2.14,2.63));
    p.purse = .85*blow;
    if(t>.95&&t<2.41)p.mist = (t-.95)/1.46;
    p.blush += .4*aim;
    p.blink = Math.max(p.blink,smile);
    p.smile = Math.max(p.smile,.62*smile);
    p.trail -= 1.53*trail;
    p.flutter -= 1.37*trail;
  }
  function mist(ctx,p,{mouth,hello}) {
    const t=p.mist;
    if(!mouth||!hello||t<=.001||t>=.999)return;
    const drift = ramp(t,.23,1);
    const reach = .19+.38*ramp(t,0,.6);
    const x=mix(mouth[0],hello[0],reach)-31*drift;
    const y=mix(mouth[1],hello[1]-10,reach)-14*drift+2.54*Math.sin(Math.PI*t);
    const width=.36+.95*t;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(.07-.42*drift);
    ctx.scale(width,width);
    ctx.globalAlpha*=.78*ramp(t,0,.21)*(1-ramp(t,.46,1));
    const {shape}=brush(ctx);
    shape('M16 2C19 11 6 14 1 10C-6 18-20 12-16 4C-24 2-19-10-11-8C-8-17 6-15 8-7C18-9 20-2 16 2Z',
      colors(ctx,0,-13,0,12,['#ffffff','#fffdfa','#d7effe']),'#87b6d2',1.8);
    ctx.restore();
  }

  // 组间时间较短，站着放松肩膀，轻轻给脸颊扇两下风。
  function cool(t,side,p) {
    const at = (a,b,c,d) => ramp(t,a,b)*(1-ramp(t,c,d));
    const take = at(.08,.83,2.21,3.08);
    const lean = at(.33,1.11,2.19,3.14);
    const wave = at(.74,.99,1.03,1.32) + .74*at(1.38,1.65,1.7,2.1);
    const trail = at(.86,1.25,1.28,1.66)+.76*at(1.55,1.94,2.03,2.52);
    const ease = at(1.08,1.92,2.08,2.88);
    p.day = at(0,.28,2.91,3.28);
    p.front = ramp(take,0,.37);
    p.leftArm = -18.3*take+1.67*wave;
    p.elbow = 39*take+6.7*wave;
    p.wave = 3.4*take+13*wave-3.2*trail;
    p.rightArm = 6.2*take;
    p.sway = side*.94*lean;
    p.rise = -4.2*at(.11,.98,1.23,2.32)+1.15*ease;
    p.torso = 1.31*side*lean;
    p.lookX = -1.73*at(.15,.7,.85,1.21);
    p.tilt = -3.8*lean+1.75*trail;
    p.nod = -2.72*lean+3.74*ease;
    p.leftEar = -4.31*lean+5.2*trail;
    p.rightEar = 3.25*lean+.71*trail;
    p.trail = 1.72*trail;
    p.blush = .54*lean;
    p.blink = at(.8,1.17,1.97,2.41);
    p.smile = .79*p.blink;
    p.flutter = 2.51*trail;
  }

  // 打卡前偶尔抻腕、点脚，替换一次原来的静候动作。
  function warmup(t,side,p) {
    const at = (a,b,c,d) => ramp(t,a,b)*(1-ramp(t,c,d));
    const reach = at(.05,.94,1.94,2.95);
    const wrist = at(.52,.93,1.12,1.55) - .72*at(1.17,1.65,1.74,2.28);
    p.leftArm = -18*reach;
    p.wave = 11*wrist;
    p.rightArm = 4.2*reach;
    p.sway = -side*.93*reach;
    p.nod = 2.2*reach;
    p.tilt = 2.63*side*reach;
    p.leftEar = -3.5*reach;
    p.rightEar = 3.4*reach - 3*wrist;
    const step = at(.63,1.26,1.54,2.26);
    if (side < 0) { p.leftStep = 1.62*step; p.leftToe = 4.4*step; }
    else { p.rightStep = -1.55*step; p.rightToe = -4*step; }
    p.lookY = 1.67*reach;
    p.blink = at(1.81,2.03,2.14,2.36);
    p.smile = .8*p.blink;
  }

  // 中途点了手里的道具，先收腿、压一下坐垫、再起身。无需等待整段休息结束。
  function leave(from,p,t) {
    const down = 1-ramp(t,0,.39);
    const hip = 1-ramp(t,.27,1.06);
    const lap = 1-ramp(t,.33,1.14);
    // 先松嘴再放下杯子，避免收臂时吸管跟着嘴角一路拉长。
    const release = 1-ramp(t,.035,.245);
    p.sip *= release;
    if (!from.flask) p.drink *= release;
    p.flask *= 1-ramp(t,.31,.61);
    p.towel *= 1-ramp(t,.4,.68);
    p.fan *= 1-ramp(t,.22,.57);
    p.wind *= 1-ramp(t,0,.21);
    p.spin = from.spin;
    if(from.jarDock){
      p.jarDock=from.jarDock*(1-ramp(t,.51,.84));
      // 小物先落稳，再让手腕跟随起身。图案在收手时不能串季。
      p.jar=from.jar*(1-ramp(t,.09,.52));
      p.jarGlow=from.jarGlow*(1-ramp(t,0,.34));
      p.jarTilt=from.jarTilt*(1-ramp(t,0,.41))+4.3*Math.sin(ramp(t,0,.46)*Math.PI);
      p.jarDrift=from.jarDrift;p.jarKind=from.jarKind;
    }
    if(from.visit){
      p.visit=from.visit*(1-ramp(t,.01,.31));
      p.visitAge=from.visitAge+t;
      p.visitingLeaf=from.visitingLeaf;
      p.departure=ramp(t,0,.33);
    }
    p.stool = from.stool*(1-ramp(t,.96,1.54));
    p.seat = from.seat*hip;
    p.press = from.press*hip + from.seat*2.1*Math.sin(ramp(t,.02,.56)*Math.PI);
    p.lap = from.lap*lap;
    p.hangL = from.hangL*down;
    p.hangR = from.hangR*(1-ramp(t,.05,.44));
    p.kickL = from.kickL*down;
    p.kickR = from.kickR*down;
    p.nod += 3.2*from.seat*Math.sin(ramp(t,.08,.89)*Math.PI);
    p.recess = Math.max(p.recess,from.recess*(1-ramp(t,.43,1.22)));
  }
  return { duration, lamplight, choose, visit, intervals, pose, cool, warm, mist, notice, warmup, leave, sitY, stool, legs, stepLeg, dress, hand, visitor };
})();
