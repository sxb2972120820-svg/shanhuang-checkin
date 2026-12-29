/* 《珊皇炼体阁》· 小兔偷偷摸鱼
   动作用秒和角度描述。只读当前穿搭，沿用已有的绘制循环和衣片。
   daydream 是每套衣服的小习惯，轻点小物时的完整彩蛋仍在 tricks.js。 */
const bunnyDaydream = (() => {
  'use strict';

  const rad = Math.PI / 180;
  const sports = new Set(['original','mint','tennis','dance','snow','sprint','skate']);
  const clamp = n => Math.max(0, Math.min(1, n));
  const smooth = n => (n = clamp(n), n * n * (3 - 2 * n));
  const rise = (t, a, b) => smooth((t - a) / (b - a));
  const pulse = (t,a,b,c,d) => rise(t,a,b) * (1 - rise(t,c,d));

  // 首页和衣橱共用一次等待。操作后要重新安静一会儿，换装不会缩短两次动作的间隔。
  function schedule(random = Math.random) {
    let due = Infinity, nextAllowed = 0, nextRest = 0, lastOutfit, lastKind, lastQuiet;
    function postpone(now) {
      due = Math.max(nextAllowed, now + 15000 + random() * 8000);
    }
    function take(now, outfit, hour, home = false, done = false, season) {
      if (now < due) return null;
      let kind = 'daydream', activity;
      if (home && done && now >= nextRest) {
        kind = 'recess';
        activity = bunnyRecess.choose(outfit,hour,random,season);
      } else if (outfit === lastOutfit && lastKind === 'daydream') {
        const options = ['scratch', 'crown', 'wind', 'catch'];
        if (home && !done) options.push('warmup');
        if (hour < 6 || hour >= 21) options.push('doze', 'doze');
        const choices = options.filter(item =>
          item !== lastQuiet &&
          !(outfit === 'cloud' && item === 'doze') &&
          !(outfit === 'original' && item === 'scratch'));
        kind = choices[Math.floor(random() * choices.length)];
        lastQuiet = kind;
      }
      const speed = .96 + random() * .08;
      return plan(now,outfit,kind,activity,speed);
    }
    let lastInvite;
    function invite(now,outfit,hour,season,delay){
      const activity=bunnyRecess.visit(outfit,hour,season,lastInvite?.outfit===outfit?lastInvite.activity:null);
      lastInvite={outfit,activity};
      return plan(now,outfit,'recess',activity,1,delay);
    }
    function plan(now,outfit,kind,activity,speed,delay=0){
      lastKind=kind;
      lastOutfit=outfit;
      // 自然收势后至少空出 45 秒。离屏期间不排队，回来也不补播。
      const longer = kind === 'recess';
      const finish = now + delay + (longer ? bunnyRecess.duration*1000 : 3300) / speed;
      nextAllowed = finish + 45000 + random() * 30000;
      // 不增加待机动作的总频率。每次坐完至少隔三分钟，中间保留原来的穿搭小习惯。
      if (longer) nextRest = finish + 180000 + random() * 45000;
      due = nextAllowed;
      return { kind, activity, speed, side: random() < .5 ? -1 : 1, start: now, outfit, idle: true };
    }
    function defer(ms) {
      due += ms;
      nextAllowed += ms;
      nextRest += ms;
    }
    return { postpone, take, invite, get due() { return due; }, defer };
  }

  // 先看、再动、稍停，再把手放回去。耳尖、袖口和小物各有自己的延迟。
  function pose(kind, id, t, p) {
    if (t <= 0 || t >= 3.24) return;
    const at = (a,b,c,d) => pulse(t,a,b,c,d);
    const wave = (start, period) => Math.sin(2 * Math.PI * (t - start) / period);
    const close = (a,b,c,d,smile = .92) => {
      const k = at(a,b,c,d);
      p.blink = Math.max(p.blink, k);
      p.smile = Math.max(p.smile, k * smile);
    };
    const look = (x, y, u) => {
      p.lookX += x * u;
      p.lookY += y * u;
    };
    // 右臂的角度分别控制上臂、前臂和小物的朝向，握点和原来的穿搭彩蛋共用。
    const hold = (u, shoulder, elbow, hand, follow = 0) => {
      p.rightArm = (shoulder - 10) * u;
      p.fold = (elbow - shoulder) * u + follow;
      p.pull = 12 * rise(-p.fold, 27, 105);
      p.roll = (hand - 2) * u - .3 * p.rightArm;
    };
    const paw = (u, shoulder, forearm, wrist, curl = 1) => {
      p.leftArm += shoulder * u;
      p.elbow = forearm * u;
      p.wave += wrist * u;
      p.fist = curl * u;
      p.front = rise(u, .005, .32);
    };
    const brush = (u, offset = 0) => {
      paw(u, 7, 92, 4);
      p.elbow += 8 * offset;
      p.wave += 5 * offset;
      p.leftArm += 2 * offset;
    };
    const sag = (u, depth = 1) => {
      if (sports.has(id)) p.rightArm += 19 * u * depth;
      else hold(u * depth, 23, 23, -4);
    };
    p.day = kind === 'caught' ? at(0,.15,1.79,2.09) : at(0,.23,2.9,3.23);
    const move = kind === 'daydream' ? id : kind;
    switch (move) {
      // 原装也有自己的习惯。左耳边痒了，蹭两下，耳尖最后才落稳。
      case 'original':
      case 'scratch': {
        const reach = at(.12,.91,1.88,2.64);
        const rub = at(.78,.97,1.67,1.94) * wave(.82,.47);
        const flick = at(.04,.21,.28,.5) + .64 * at(1.82,2.06,2.15,2.48);
        paw(reach, 29, 22, -46, .9);
        p.elbow += 6 * rub;
        p.wave += 11 * rub;
        p.leftEar -= 13 * reach + 7.2 * flick - 3 * rub;
        p.rightEar += 2.8 * reach;
        p.nod = 4.9 * reach + 1.6 * rub;
        p.tilt = -6.6 * reach + .81 * rub;
        p.sway = -.74 * reach;
        p.hum = at(.43,.8,1.97,2.42);
        sag(at(.32,.98,1.68,2.66),.38);
        look(-1.9,-.8,at(.06,.22,.61,.83));
        close(.78,.97,1.72,2.02);
        break;
      }
      case 'crown': {
        const lean = at(.08,.83,1.34,2.46), right = at(1.14,1.59,1.77,2.63);
        // 一边耳朵蹭歪小皇冠，再用另一边耳根轻轻顶正。
        p.tilt = -6 * lean + 5.1 * right;
        p.crown = -6 * at(.29,.83,1.18,1.66) + 1.7 * at(1.45,1.7,1.78,2.17);
        p.leftEar = 8 * lean - 6.2 * right;
        p.rightEar = 4.5 * lean - 10 * right;
        p.leftArm = 8.1 * lean - 5 * right;
        p.wave = 10 * lean;
        p.nod = -3.5 * lean + 4.2 * right;
        p.sway = -.76 * lean + .49 * right;
        sag(at(.08,.84,1.63,2.28),.42);
        p.hum = at(.18,.54,1.72,2.32);
        look(-.9,-2,at(.31,.58,1.34,1.74));
        close(1.39,1.55,1.68,1.89);
        break;
      }
      case 'caught': {
        const shy = at(.01,.49,.87,1.81);
        const perk = at(.03,.39,.48,1.15);
        const dab = (id === 'berry' || id === 'cherry' || id === 'honey')
          ? at(.12,.68,1.02,1.64) : 0;
        p.leftArm = (4.2 * perk - 3.2 * shy) * (1 - dab);
        p.wave = 6 * shy * (1 - dab);
        if (dab) brush(dab, at(.74,1,1.09,1.39));
        p.nod = -3.2 * perk + 3.8 * at(.38,.73,.86,1.44);
        p.tilt = -3.6 * shy;
        p.leftEar = 7.7 * perk - 3 * shy;
        p.rightEar = -8.6 * perk + 2.5 * shy;
        p.blush = .93 * at(.01,.46,1.1,1.98);
        p.hum = at(.07,.35,1.18,1.79);
        sag(at(.08,.52,1.03,1.79),.54);
        close(.41,.57,.66,.84);
        close(.89,1.01,1.21,1.41);
        break;
      }
      // 先左右偷看，悄悄尝一口。收回甜筒后才用另一只爪子蹭掉奶油。
      case 'berry': {
        const taste = at(.34,1.14,1.36,2.17), dab = at(1.39,2.03,2.29,2.99);
        look(-2.8,.2,at(0,.17,.29,.49));
        look(2.7,1.1,at(.35,.52,.71,.92));
        hold(taste, 37, -121, -22);
        p.tilt = 4.4 * taste - 3.6 * dab;
        p.nod = 4.1 * at(.84,1.12,1.32,1.72) + 1.9 * dab;
        p.flap = 6 * at(.89,1.21,1.38,1.66);
        p.dab = at(1.26,1.48,1.97,2.19);
        brush(dab,at(1.93,2.19,2.32,2.58));
        close(.85,1.04,1.42,1.61);
        close(1.84,2.04,2.28,2.52);
        p.hum = at(1.4,1.68,2.51,2.92);
        p.blush = .83 * at(1.49,1.91,2.42,2.96);
        break;
      }
      // 球衣太热，先把哑铃垂下来，放松一下手腕，再偷偷站直。
      case 'mint': {
        const rest = at(.05,.84,1.83,2.73);
        const shake = at(.65,.93,1.61,2.06) * wave(.66,.55);
        p.rightArm = 26 * rest - 3 * at(2.5,2.72,2.81,3.13);
        p.leftArm = -48 * rest + 2.5 * shake;
        p.wave = -11 * rest + 15 * shake;
        p.rise = 4.1 * rest;
        p.torso = 2.1 * rest;
        p.sway = .91 * rest;
        p.tilt = 3.3 * rest - 4.6 * at(1.74,2.13,2.34,2.74);
        p.nod = 3.2 * rest;
        p.sip = at(.67,.93,1.17,1.54);
        p.leftEar = -6.1 * rest;
        p.rightEar = 6.8 * rest;
        close(.51,.82,1.38,1.71,.1);
        look(-2.7,0,at(1.67,1.81,2.32,2.6));
        break;
      }
      // 花粉挠鼻子，忍住一个小喷嚏，花朵和小耳朵都慢半拍。
      case 'daisy': {
        const inhale = at(.07,.88,1.08,1.38), achoo = at(1.03,1.31,1.39,1.88);
        const settle = at(1.45,1.88,1.99,2.45);
        hold(at(.04,.84,1.44,2.55), 22, -46, -14, 12 * achoo - 4 * settle);
        look(2.5,1,at(.01,.22,.61,.86));
        p.nod = -4 * inhale + 7 * achoo - 1.3 * settle;
        p.tilt = 3 * inhale - 5 * achoo + 2.4 * settle;
        p.rise = -2.8 * inhale + 4.3 * achoo;
        p.leftArm = -13 * inhale + 6 * achoo;
        p.sip = at(.48,.82,1.17,1.46);
        p.hum = at(1.43,1.67,1.98,2.45);
        p.flap = 11 * at(1.11,1.4,1.43,1.79) - 6 * settle;
        p.rightEar = 11 * at(1.25,1.48,1.55,1.96);
        p.leftEar = -7 * at(1.26,1.51,1.57,2);
        p.blush = .51 * settle;
        close(.74,1.02,1.54,1.87,.72);
        break;
      }
      // 海盐水手把爪子举到眼角，顺着小旗的方向眺望。
      case 'ocean': {
        const scout = at(.1,.84,2.06,2.94);
        const scan = at(.78,1.38,1.73,2.42);
        paw(scout, 42, 19, -20, .95);
        p.tilt = -3.9 * scout + 7.1 * scan;
        p.nod = -3.4 * scout;
        p.torso = -1.6 * scout + 3.1 * scan;
        p.sway = -.61 * scout + 1.33 * scan;
        p.hum = at(.45,.86,1.99,2.47);
        p.wink = at(.68,.91,1.39,1.69);
        look(-2.3,-1.3,scout);
        look(5.1,.26,scan);
        hold(scout, 17, 15, -3);
        p.flap = 12 * scan * wave(.54,.81);
        close(2.01,2.14,2.28,2.45);
        break;
      }
      // 芭蕾鞋，先低头看一眼鞋尖，再用鞋尖试两下地面。
      case 'lilac': {
        const lookDown = at(.05,.61,2.09,2.82);
        const tap = at(.49,.9,.98,1.29) + .71 * at(1.34,1.66,1.71,2.08);
        look(-1.3,2.1,lookDown);
        p.nod = 6.2 * lookDown - 2.5 * tap;
        p.hum = lookDown;
        p.tilt = -4.3 * lookDown;
        p.sway = 1.04 * lookDown;
        p.leftToe = -11 * tap;
        p.leftStep = 3.5 * tap;
        p.rise = -2.1 * tap;
        p.leftArm = -24 * lookDown + 4 * tap;
        p.wave = -9 * lookDown;
        hold(lookDown, 17, 12, 5, -5 * tap);
        p.roll -= 6 * tap;
        p.hem = -1.5 * tap;
        close(2.02,2.2,2.31,2.5);
        break;
      }
      // 蜜桃奶茶在爪中慢慢转半圈，珍珠先滚到一边，停下时又滚回来。
      case 'peach': {
        const inspect = at(.08,.81,2.04,2.87);
        const left = at(.51,.99,1.14,1.64), right = at(1.18,1.72,1.81,2.27);
        hold(inspect, 28, -12, 2, 4.6 * left - 3.9 * right);
        p.roll += 11 * left - 7.3 * right;
        p.pearl = 4.6 * at(.67,1.13,1.26,1.74) - 4.7 * at(1.38,1.88,1.98,2.48);
        p.flap = -8 * left + 5 * right;
        p.tilt = 1.9 * inspect + 3.5 * left - 4.6 * right;
        p.leftArm = -31 * inspect;
        p.wave = -14 * inspect;
        p.hum = inspect;
        p.nod = 4.5 * inspect;
        look(2.6,1.5,inspect);
        p.rightEar = -4 * right;
        close(2.04,2.23,2.4,2.59);
        break;
      }
      // 可可学院用合上的手账扇风，发梢边的耳朵随风动一下。
      case 'cocoa': {
        const lift = at(.06,.74,2,2.89);
        const fan = at(.48,.79,1.78,2.18) * wave(.56,.78);
        hold(lift, -7, -35, -11, fan * 7);
        p.roll += 14 * fan;
        p.torso = 1.37 * lift;
        p.tilt = 4.3 * lift;
        p.nod = -2.5 * lift + 1.2 * fan;
        p.leftArm = -47 * lift;
        p.wave = -22 * lift;
        p.rightEar = -5.1 * lift * wave(.74,.78);
        p.hum = at(.31,.71,1.89,2.38);
        close(.66,.95,1.86,2.19);
        break;
      }
      // 蛋糕上的樱桃歪了，手腕把蛋糕扶平，先紧张一下，再松一口气。
      case 'cherry': {
        const slip = at(.07,.76,.87,1.42);
        const save = at(.64,1.09,1.65,2.63);
        hold(save, 33, -37, 0, 5 * slip);
        p.roll += 12 * slip - 4 * at(.96,1.31,1.36,1.81);
        p.flap = 19 * at(.36,.9,.97,1.42) - 8 * at(1.13,1.49,1.59,2);
        p.tilt = 4.6 * slip - 2.8 * save;
        p.nod = 2.6 * slip - 2.5 * save;
        p.sip = at(.47,.8,1.21,1.54);
        p.hum = at(1.51,1.83,2.15,2.64);
        p.leftEar = 7 * save;
        p.leftArm = -18 * slip + 6.2 * save;
        p.wave = 11 * save;
        look(2.6,1.1,at(.21,.46,1.48,1.95));
        close(1.55,1.82,2.04,2.37);
        break;
      }
      // 网球训练间隙，用粉色护腕擦一下额角。
      case 'tennis': {
        const up = at(.08,.86,1.75,2.64);
        const wipe = at(.84,1.41,1.59,2.12);
        paw(up, 43, 25, -45, .88);
        p.elbow += 15 * wipe;
        p.wave -= 8 * wipe;
        p.nod = 4.8 * up;
        p.tilt = -4.3 * up + 2.8 * wipe;
        p.sway = -.72 * up;
        p.rightArm = 17 * up;
        p.sip = at(1.55,1.91,2.05,2.39);
        p.leftEar = -6.1 * up;
        p.blush = .48 * up;
        close(.6,.82,1.69,2.04,.59);
        break;
      }
      // 耳机的一边松了，按回耳边，听两拍。没有音频。
      case 'dance': {
        const cup = at(.09,.69,2.13,2.79);
        const beat = at(.74,1.01,1.11,1.45) + .81 * at(1.45,1.72,1.79,2.09);
        paw(cup, 17, 27, -35, .88);
        p.elbow += 3 * beat;
        p.wave -= 4 * beat;
        p.tilt = -4.5 * cup + 1.8 * beat;
        p.nod = 3.7 * beat;
        p.rise = 2.3 * beat;
        p.rightArm = 11 * cup - 3.1 * beat;
        p.leftEar = -4 * beat;
        p.rightEar = 6.5 * beat;
        p.hum = cup;
        close(.64,.89,1.85,2.17,.38);
        break;
      }
      // 把爪子凑到嘴边呵气，围巾跟着低下去，耳朵也缩一下。
      case 'snow': {
        const warm = at(.02,.81,2.04,2.9);
        const blow = at(.69,.92,1.14,1.36) + at(1.4,1.62,1.77,2.06);
        paw(warm, -15, 107, 4, .05);
        p.wave += 5.3 * blow;
        p.sip = blow;
        p.breath = at(.83,1.16,1.21,1.54) + .85 * at(1.57,1.83,1.89,2.25);
        p.nod = 5.2 * warm + 2.2 * blow;
        p.tilt = -5.1 * warm;
        p.rightArm = 21 * warm;
        p.rise = 3 * blow;
        p.sway = -.9 * warm;
        p.leftEar = -6 * warm;
        p.rightEar = 7.6 * warm;
        close(.61,.97,1.96,2.24,.49);
        break;
      }
      // 晨跑完，按住胸口数两下心跳，再呼一口气。
      case 'sprint': {
        const feel = at(.02,.9,2.07,3);
        const heartbeat = at(.88,1.07,1.12,1.35) + .86 * at(1.43,1.61,1.68,1.96);
        paw(feel, -55, -142, -48);
        p.elbow -= 4.3 * heartbeat;
        p.rise = -3.5 * heartbeat + 2 * at(1.76,2.03,2.3,2.66);
        p.torso = -1.7 * feel;
        p.rightArm = 18 * feel + 2 * heartbeat;
        p.tilt = -3.7 * feel;
        p.nod = 4.1 * feel - 2.2 * heartbeat;
        p.blush = .57 * feel;
        p.sip = at(1.77,2.01,2.21,2.5);
        close(.7,.99,1.79,2.21,.18);
        break;
      }
      // 等人的时候，把一只轮滑鞋悄悄滚出去又勾回来。
      case 'skate': {
        const coast = at(.25,1.26,1.42,2.56);
        const back = at(1.91,2.37,2.52,2.94);
        const watch = at(.04,.69,1.72,2.62);
        p.rightStep = -5.4 * coast + 1.2 * back;
        p.rightToe = -4.3 * coast;
        p.travel = 5.8 * coast - 2.3 * back;
        p.sway = -1.51 * coast + .46 * back;
        p.torso = -1.4 * coast;
        p.leftArm = -26 * coast;
        p.wave = -12 * coast;
        p.raise = .23 * coast;
        p.hem = 1.6 * coast;
        p.tilt = 4.6 * watch;
        p.nod = 5.7 * watch;
        p.hum = watch;
        p.wheel = coast - .22 * back;
        look(1.6,2.1,watch);
        close(1.95,2.1,2.28,2.49);
        break;
      }
      // 在镜头反光里照一照，偷偷摆一个笑脸，不按快门。
      case 'denim': {
        const mirror = at(.03,.98,1.94,2.88), grin = at(.88,1.21,1.62,2.04);
        hold(mirror, 23, -76, -7);
        p.roll += 8 * grin;
        p.glass = at(.51,.83,1,1.41);
        p.tilt = 4.7 * mirror - 6.9 * grin;
        p.sway = .82 * mirror;
        p.leftArm = -19 * mirror;
        p.wave = 9 * grin;
        p.nod = 2.9 * mirror - 3 * grin;
        p.blush = .58 * grin;
        look(2.5,1.3,mirror);
        close(.99,1.21,1.53,1.8);
        break;
      }
      // 小鸭子点一下头，小兔停半拍再学它点两下。
      case 'rain': {
        const chat = at(.11,.83,2.11,2.83);
        const duck = at(.66,.88,.96,1.19);
        const answer = at(1.09,1.35,1.42,1.69) + .7 * at(1.69,1.91,1.97,2.21);
        hold(chat, 20, -51, -6, 6.5 * duck);
        p.roll -= 18 * duck;
        p.flap = -16 * duck + 5 * answer;
        p.nod = 6.6 * answer;
        p.tilt = 4.1 * chat + 1.63 * answer;
        p.sway = .87 * chat;
        p.leftArm = -22 * chat;
        p.sip = at(.51,.77,.95,1.24);
        look(2.9,1,chat);
        close(1.13,1.35,1.97,2.22);
        break;
      }
      // 吹凉抹茶，两缕热气顺着呼气偏开，再慢慢直起来。
      case 'matcha': {
        const cup = at(.08,.83,2.2,2.96);
        const blow = at(.64,.92,1.14,1.47) + .82 * at(1.49,1.72,1.95,2.21);
        hold(cup, 37, -86, 1, 3.4 * blow);
        p.sip = blow;
        p.breath = at(.71,1.02,1.21,1.55) + .84 * at(1.56,1.83,2.03,2.38);
        p.tilt = 4.7 * cup;
        p.torso = 1.1 * cup;
        p.nod = 3.4 * cup + 2.5 * blow;
        p.leftArm = -44 * cup;
        p.wave = -13 * cup;
        p.rightEar = 3.8 * blow;
        look(2,1.59,cup);
        close(.79,1.06,1.86,2.08,.47);
        break;
      }
      // 信还没有寄出，先贴在胸口收一收，再偷看一眼封上的小爱心。
      case 'mail': {
        const keep = at(.07,1.04,1.77,2.86), peek = at(1.64,2.03,2.21,2.62);
        hold(keep, 47, -139, -2);
        p.tilt = -4.1 * keep + 6 * peek;
        p.nod = 4.8 * keep;
        p.sway = -.62 * keep;
        p.leftArm = -57 * keep;
        p.wave = -20 * keep;
        p.hum = keep;
        p.blush = .76 * keep;
        p.heart = at(.91,1.18,1.28,1.56) + .59 * at(1.47,1.65,1.77,1.99);
        p.leftEar = -4 * keep;
        p.rightEar = 5 * keep;
        close(.77,1.07,1.59,1.91);
        look(1.8,2,peek);
        break;
      }
      // 调色盘，转动笔杆看看笔尖，又悄悄在脸蛋边比一比颜色。
      case 'artist': {
        const check = at(.05,.69,2.26,2.97);
        const dab = at(.64,1.19,1.38,1.77) + .75 * at(1.62,1.93,2.02,2.34);
        hold(check, 32, -23, -8, -9 * dab);
        p.flap = -37 * dab;
        p.nod = 2.7 * check - 2 * dab;
        p.tilt = 4.4 * check - 3 * dab;
        p.leftArm = -12 * check;
        p.hum = at(.34,.73,1.99,2.58);
        p.rightEar = 5 * dab;
        p.paint = dab;
        look(2.8,1.3,check);
        close(1.38,1.49,1.54,1.68);
        break;
      }
      // 躲到小熊背后露出一只眼，再歪一点脑袋探出来。
      case 'teddy': {
        const hide = at(.02,1.04,1.89,2.87);
        const peek = at(1.21,1.53,1.76,2.12);
        hold(hide, -24, -84, -33, 4 * peek);
        p.leftArm = -32 * hide;
        p.wave = -13 * hide;
        p.tilt = 2.9 * hide - 7.4 * peek;
        p.nod = 3.6 * hide - 2.1 * peek;
        p.sway = -.64 * hide - 1.08 * peek;
        p.wink = at(.71,.96,1.92,2.27);
        p.leftEar = -7.3 * peek;
        p.hum = at(.58,.91,1.57,2.02);
        p.blush = .64 * hide;
        p.flap = 15 * peek;
        look(-2.5,-.4,peek);
        close(.84,1.02,1.14,1.34);
        break;
      }
      // 垂眼，用爪背顺一顺纱裙。花束略向外让开。
      case 'rose': {
        const smooth = at(.14,.97,2,2.93);
        const stroke = at(.79,1.49,1.69,2.18);
        paw(smooth, -63, -85, -40, .88);
        p.elbow += 32 * stroke;
        p.wave += 9 * stroke;
        p.leftArm += 3 * stroke;
        hold(smooth, 1, 6, 7, 4 * stroke);
        p.tilt = -5.4 * smooth + 1.9 * stroke;
        p.nod = 6.3 * smooth;
        p.torso = -1.9 * smooth;
        p.hem = 2.4 * stroke - .86 * at(1.99,2.24,2.34,2.68);
        p.flap = 6 * at(1,1.52,1.88,2.48);
        p.hum = smooth;
        look(-1.4,2.2,smooth);
        close(1.95,2.16,2.33,2.55);
        break;
      }
      // 蝴蝶叠一下翅膀，小兔跟着用耳朵学，背后的翅膀稍后合拢。
      case 'violet': {
        const watch = at(.01,.64,2.14,2.9);
        const wings = at(.26,.61,.69,.97) + .73 * at(1.11,1.36,1.43,1.7);
        const copy = at(.65,.98,1.16,1.47) + .81 * at(1.63,1.97,2.06,2.43);
        hold(watch, 4, -15, 1, 3 * wings);
        p.foldWing = .55 * wings;
        p.leftEar = 11.3 * copy;
        p.rightEar = -10.1 * copy;
        p.flutter = 6.1 * at(.83,1.14,1.23,1.6) + 5 * at(1.78,2.04,2.12,2.54);
        p.nod = 2.9 * copy;
        p.tilt = 4 * watch - 3.3 * copy;
        p.leftArm = -21 * watch + 6 * copy;
        p.hum = at(.04,.32,.96,1.33);
        look(2.9,1,watch);
        close(1.7,1.93,2.17,2.38);
        break;
      }
      // 小蜜蜂抱紧蜜罐，翅膀轻轻一扇，脚跟刚离地又落回草地。
      case 'honey': {
        const tuck = at(.05,.83,1.88,2.86);
        const float = at(.67,1.18,1.43,1.98);
        const land = at(1.73,1.98,2.04,2.48);
        hold(tuck, 43, -99, 1, 4.6 * land);
        p.leftArm = -32 * tuck + 21 * float;
        p.tilt = -4.1 * float + 2.4 * land;
        p.nod = -2.7 * float + 3.1 * land;
        p.lift = -8.4 * float;
        p.rise = 2.7 * land;
        p.flutter = 6.9 * wave(.41,.47) * at(.35,.76,1.65,2.19);
        p.leftToe = -4.5 * float;
        p.rightToe = 4.7 * float;
        p.toyY = -2.7 * land;
        p.hum = at(.09,.39,.64,.97);
        p.sip = at(1.73,1.91,2.04,2.32);
        close(.89,1.13,1.41,1.63);
        break;
      }
      // 贝壳里的珍珠慢半拍滚到低处，最后在中间停住。
      case 'lagoon': {
        const watch = at(.02,.7,2.2,2.92);
        const rock = at(.37,.84,.98,1.43) - .76 * at(1.04,1.52,1.67,2.16);
        hold(watch, 31, -32, -10, rock * 3.4);
        p.roll += 11 * rock;
        p.pearl = 14 * at(.52,.98,1.08,1.6) - 11 * at(1.22,1.68,1.77,2.19)
          + 3 * at(2,2.21,2.3,2.53);
        p.tilt = 3.1 * watch + 2.65 * rock;
        p.nod = 4.7 * watch;
        p.sway = .65 * rock;
        p.leftArm = -16 * watch - 7 * rock;
        p.hum = at(.29,.66,1.76,2.29);
        look(2.7,1.5,watch);
        close(2.13,2.28,2.46,2.68);
        break;
      }
      // 月亮当作小摇篮，让手边的星星也困一会儿。
      case 'moon': {
        const rest = at(.06,.93,2.06,3.01);
        const rock = wave(.17,1.69) * rest;
        hold(rest, 36, -87, -9, 5 * rock);
        p.roll += 8.6 * rock;
        p.flap = 9.6 * wave(.41,1.69) * rest;
        p.tilt = 4.6 * rest - 1.9 * rock;
        p.nod = 3.4 * rest;
        p.torso = 1.42 * rock;
        p.sway = 1.18 * rock;
        p.hem = -1.55 * rock;
        p.leftArm = -46 * rest + 3.5 * rock;
        p.wave = -25 * rest;
        p.hum = rest;
        p.leftEar = -5.2 * rest;
        p.rightEar = 7.7 * rest;
        close(.74,1.17,1.88,2.28,.66);
        break;
      }
      // 夏天拿冰汽水贴脸，凉得缩一下肩，吸管随后轻弹。
      case 'soda': {
        const cool = at(.09,1.04,1.74,2.72);
        const chill = at(1,1.21,1.26,1.61);
        const ripple = at(1.11,1.29,1.51,1.88) * wave(1.08,.36);
        hold(cool, -12, -73, -7, 3.1 * chill);
        p.tilt = 4.1 * cool - 3.2 * chill;
        p.nod = 2.3 * cool - 4.3 * chill;
        p.sway = .73 * cool + .38 * ripple;
        p.rise = -3.4 * chill + 1.1 * ripple;
        p.flap = 11 * ripple - 4 * chill;
        p.leftEar = 8 * chill;
        p.rightEar = -8.6 * chill;
        p.leftArm = -27 * cool + 12 * chill;
        p.sip = at(.98,1.18,1.37,1.64);
        p.hum = at(1.58,1.81,2.16,2.49);
        close(.92,1.13,1.77,2.14);
        break;
      }
      // 话筒藏到身侧，眼睛闭上，脚跟有一搭没一搭地打拍子。
      case 'rock': {
        const sway = at(.07,.72,2.17,2.94);
        const beat = at(.31,.63,.71,.97) + .79 * at(1.08,1.34,1.41,1.7)
          + .54 * at(1.82,2.08,2.15,2.44);
        hold(sway, 36, 26, 25, 3 * beat);
        p.leftToe = -9.1 * beat;
        p.leftStep = 2.1 * beat;
        p.tilt = -4.2 * sway + 4 * beat;
        p.nod = 3.6 * beat;
        p.torso = 1.43 * sway;
        p.leftArm = -21 * sway + 5.7 * beat;
        p.wave = 12 * beat;
        p.hum = sway;
        p.leftEar = -4.9 * beat;
        close(.35,.73,1.99,2.47,.43);
        break;
      }
      // 一次浅浅的点头，第二次沉得深一点。醒来后一边耳朵还没竖好。
      case 'cloud':
      case 'doze': {
        const heavy = at(.05,1.14,2.08,2.72);
        const dip = .52 * at(.31,.84,.98,1.35) + at(1.09,1.78,2.01,2.44);
        const wake = at(2.1,2.42,2.48,2.93);
        if (id === 'cloud') {
          hold(heavy, 36, -21, -5, 12 * dip - 8 * wake);
          p.flap = 12 * dip - 7 * wake;
        } else sag(heavy,.9);
        p.tilt = 3.3 * heavy + 4.1 * dip - 3 * wake;
        p.nod = 2.9 * heavy + 6.4 * dip - 4 * wake;
        p.rise = 3 * dip - 2 * wake;
        p.leftArm = -47 * heavy - 6 * dip + 5 * wake;
        p.wave = -26 * heavy;
        p.leftEar = -11 * dip + 6.7 * wake;
        p.rightEar = 13 * at(.68,1.92,2.23,2.86) - 4.8 * at(2.73,2.94,3,3.22);
        p.hum = at(.31,.71,2.13,2.38);
        p.blush = .5 * at(2.08,2.48,2.7,3.13);
        close(.12,.77,1.01,1.32,.04);
        close(1.06,1.61,2.12,2.39,.04);
        close(2.62,2.73,2.8,2.97,.38);
        break;
      }
      // 偷听礼盒里装了什么，只晃一下，盒盖始终合着。
      case 'holly': {
        const listen = at(.08,1.03,2,2.94);
        const shake = at(.87,1.04,1.31,1.55) * wave(.93,.49);
        hold(listen, -41, -36, -4, 5.3 * shake);
        p.roll += 7.2 * shake;
        p.flap = 2.7 * shake;
        p.tilt = 5.4 * listen - 2.6 * shake;
        p.nod = -2.1 * listen;
        p.sway = .97 * listen;
        p.rightEar = 12 * at(.37,1.19,1.98,2.72);
        p.leftEar = 3.9 * listen;
        p.leftArm = -34 * listen;
        p.hum = at(.22,.63,1.91,2.34);
        look(2,-1.9,listen);
        close(1.12,1.37,1.74,2.01,.3);
        break;
      }
      // 走神时魔杖低下去，小南瓜微微亮一下，她才想起扶好它。
      case 'spell': {
        const drift = at(.01,1.21,1.49,2.26);
        const fix = at(1.58,2.12,2.21,2.77);
        hold(drift, 26, 20, 28, -11 * fix);
        p.roll -= 10 * fix;
        p.lamp = at(1.09,1.51,1.61,2.24);
        p.tilt = -4.2 * drift + 5 * fix;
        p.nod = 2.2 * drift - 2.9 * fix;
        p.leftArm = -24 * drift + 3.8 * fix;
        p.rightEar = -8 * fix;
        p.trail = -2.7 * drift + 2.1 * fix;
        p.hum = at(.12,.49,1.38,1.81);
        look(-2.4,-1,drift);
        look(2.91,1.4,at(1.38,1.7,2.21,2.56));
        close(1.23,1.4,1.49,1.67,.3);
        break;
      }
      // 铃兰花语，轻掖耳边的纱。头纱和花枝比爪子稍晚停下来。
      case 'lily': {
        const settle = at(.12,.99,1.83,2.78);
        const tuck = at(.9,1.27,1.49,1.98);
        paw(settle, 22, 13, -34, .91);
        p.elbow += 12 * tuck;
        p.wave += 7 * tuck;
        p.tilt = -5.4 * settle + 2.4 * tuck;
        p.nod = 3.4 * settle;
        p.trail = 3.2 * at(.57,1.12,1.48,2.13) - 2.1 * at(1.84,2.33,2.45,3.04);
        p.leftEar = -8.3 * tuck;
        p.hum = settle;
        p.blush = .54 * tuck;
        p.sway = -.82 * settle;
        hold(settle, 16, 9, 6, 3.9 * tuck);
        p.flap = -8 * at(1.19,1.54,1.77,2.32) + 4.1 * at(2.03,2.29,2.39,2.84);
        close(.81,1.16,1.67,2.04);
        break;
      }
      default: return;
    }
    // 不同时起落。耳尖慢一点跟过去，转身时裙边和背后的衣料轻轻回摆。
    const drift = (kind === 'caught' ? at(.18,.66,1.4,2.08) : at(.18,.66,2.18,3.16)) * Math.sin(3.1 * t);
    p.leftEar -= .58 * Math.abs(p.tilt) + 1.43 * drift;
    p.rightEar += .48 * Math.abs(p.tilt) - 1.36 * drift;
    p.trail += .32 * p.torso - .42 * drift;
    p.hem += .38 * p.torso;
  }
  // 活动件在原来的小物坐标系内运动，所有位移都跟随腕部，转到身侧时也不会脱离。
  const hinges = {
    berry: [5,-24], daisy: [5,-13], rose: [5,-13], lily: [5,-13], ocean: [-8,-43],
    cherry: [10,-26], rain: [-7,9], teddy: [25,-7], artist: [0,22], moon: [19,-26],
    holly: [0,-9], cloud: [22,-12], soda: [9,-26]
  };
  function piece(ctx, id, p, draw, detail = false) {
    if (detail) {
      if (!p.heart) return draw();
      ctx.save();
      ctx.translate(0,7);
      ctx.scale(1 + .22 * p.heart, 1 + .22 * p.heart);
      ctx.translate(0,-7);
      draw();
      ctx.restore();
      return;
    }
    if (!(p.flap || p.toyY || p.pearl || p.foldWing || p.paint)) return draw();
    ctx.save();
    const pivot = hinges[id];
    if (pivot) {
      ctx.translate(...pivot);
      ctx.rotate(p.flap * rad);
      ctx.translate(-pivot[0], -pivot[1]);
    }
    if (p.foldWing) {
      ctx.translate(2,-10);
      ctx.scale(1 - p.foldWing, 1);
      ctx.translate(-2,10);
    }
    ctx.translate(p.pearl, p.toyY + (id === 'lagoon' ? p.pearl * .19 : -Math.abs(p.pearl) * .42));
    draw();
    if (p.paint > 0) {
      ctx.globalAlpha *= p.paint;
      ctx.fillStyle = '#e55b76';
      ctx.fill(new Path2D('M48-60Q50-55 51-51Q43-48 40-53Z'));
    }
    ctx.restore();
  }

  // 不增加整屏粒子。只在相机镜片和南瓜灯的范围内换一点光。
  function propLight(ctx, p) {
    if (p.glass) {
      ctx.save();
      ctx.globalAlpha *= p.glass;
      ctx.strokeStyle = '#fffce5';
      ctx.lineWidth = 3.5;
      ctx.stroke(new Path2D('M2-5Q13-5 15 6'));
      ctx.restore();
    }
    if (p.lamp) {
      ctx.save();
      ctx.globalAlpha *= p.lamp;
      ctx.translate(17,-32);
      ctx.rotate(29 * rad);
      ctx.fillStyle = '#ffdf86';
      ctx.fill(new Path2D('M-17-2L-10-9L-5-1ZM5-1L10-9L17-2ZM-14 5Q0 10 14 5Q0 22-14 5Z'));
      ctx.restore();
    }
  }

  function finish(ctx, id, p, targets) {
    if (p.dab > 0) {
      ctx.save();
      const [x,y] = targets.mouth;
      ctx.translate(x-14,y+3);
      ctx.globalAlpha *= p.dab;
      const cream = new Path2D('M-5 0C-9-5-3-7-1-5C4-9 11-3 6 2Q3 7-2 4Q-7 5-5 0Z');
      ctx.fillStyle = '#fffdf7';
      ctx.strokeStyle = '#e2a99d';
      ctx.lineWidth = 1.5;
      ctx.fill(cream);
      ctx.stroke(cream);
      ctx.restore();
    }
    if (id === 'snow' && p.breath > 0) {
      const [x,y] = targets.mouth;
      ctx.save();
      ctx.translate(x - 23 - p.breath*12, y + 3);
      ctx.globalAlpha *= .69 * p.breath;
      ctx.strokeStyle = '#fcfeff';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.stroke(new Path2D('M7 8Q-6 13-16 7M5 0Q-9 5-23-6'));
      ctx.restore();
    }
    if (p.wheel && targets.rightShoe) {
      const [x,y] = targets.rightShoe;
      const angle = p.wheel * 2.15;
      ctx.save();
      ctx.globalAlpha *= Math.min(1, Math.abs(p.wheel)*6);
      ctx.fillStyle = '#fff9d5';
      for (const direction of [-1,1]) {
        ctx.beginPath();
        ctx.arc(x + direction*16.5 + 5*Math.cos(angle), y + 25 + 5*Math.sin(angle), 2.9, 0, Math.PI*2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  return { schedule, pose, piece, propLight, finish };
})();
