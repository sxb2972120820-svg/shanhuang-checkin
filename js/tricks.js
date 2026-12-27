/* 《珊皇炼体阁》· 穿搭彩蛋
   在原来的骨架上叠加动作，所有时间用秒、角度用度。小物共用 627 × 627 的角色坐标。
   这里不创建计时器。首页和试衣间各自从当前动作的开始时间取样，切后台时由 bunny.js 暂停。 */
const bunnyTricks = (() => {
  'use strict';

  const RAD = Math.PI / 180, TAU = Math.PI * 2;
  const clamp = x => Math.max(0, Math.min(1, x));
  function ease(x) {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  }
  const ramp = (t, a, b) => ease((t - a) / (b - a));
  const pulse = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));
  const mix = (a, b, u) => a + (b - a) * u;

  // 各套动作有自己的预备、停顿、惯性和收势。除了末端角度，还控制手肘和腕部的先后顺序。
  function pose(id, t, p) {
    if (t <= 0 || t >= 3.2) return;
    const at = (a, b, c, d) => pulse(t, a, b, c, d);
    const beat = (start, period, shift = 0) => Math.sin(TAU * (t - start) / period + shift);
    const blink = (a, b, c, d) => { p.blink = at(a,b,c,d); p.smile = p.blink; };
    const hold = (u, shoulder, arm, angle, settle = 0) => {
      p.rightArm = (shoulder - 10) * u;
      p.fold = (arm - shoulder) * u + settle;
      p.pull = 12 * ramp(-p.fold, 27, 105);
      p.roll = (angle - 2) * u - .3 * p.rightArm;
    };
    p.active = at(0, .17, 2.85, 3.18);
    p.time = t;
    switch (id) {
      // 草莓甜筒凑到嘴边，先尝一口，抬起脸时嘴边还沾着一点奶油。
      case 'berry': {
        const scoop = at(.05,.92,1.31,2.11), taste = at(.84,1.06,1.25,1.51);
        hold(scoop, 38, -121, -23, 5 * at(0,.19,.21,.47));
        p.tilt = 4.4 * at(.22,.84,1.19,2.05) - 3.5 * at(1.58,2.05,2.27,2.86);
        p.nod = 4.1 * taste;
        p.sway = .89 * scoop;
        p.leftArm = -6.2 * scoop + 3 * taste;
        p.blush = .9 * at(.86,1.22,2,2.69);
        p.detail = at(.96,1.16,2.24,2.53);
        p.wink = at(1.88,2.02,2.22,2.42);
        blink(.82,1,1.31,1.53);
        break;
      }
      // 球衣：先沉肩，再借力把哑铃稳稳举到肩侧，最后亮一下胸口的 7。
      case 'mint': {
        const prep = at(0,.23,.28,.55), lift = at(.22,.79,1.53,2.24);
        const proud = at(.48,.91,1.36,2.18);
        p.raise = 1.19 * lift - .11 * prep;
        p.torso = -2 * lift;
        p.sway = -.88 * lift;
        p.rise = 4.8 * prep - 3.5 * proud;
        p.nod = 2.7 * prep - 2.2 * proud;
        p.leftArm = -9 * prep + 7.6 * lift;
        p.wave = -14 * proud;
        p.tilt = 2.5 * proud;
        p.wink = at(.91,1.04,1.29,1.49);
        p.detail = at(.83,1.08,1.28,1.75);
        break;
      }
      // 雏菊：一只小蜜蜂绕过花束，落下时手腕轻轻下沉。
      case 'daisy': {
        const greet = at(.08,.79,1.94,2.61), land = at(.96,1.12,1.18,1.51);
        hold(greet, 3, -11, -8, 5 * land);
        p.tilt = 4.7 * at(.28,.93,1.56,2.43);
        p.nod = 2.8 * land - 3 * at(1.7,2.17,2.28,2.64);
        p.sway = .96 * greet;
        p.rightEar = 6.8 * at(1.11,1.32,1.42,1.86);
        p.leftArm = -4 * greet;
        p.turn = 4 * land;
        p.detail = at(.08,.39,2.24,2.68);
        blink(1.2,1.33,1.5,1.75);
        break;
      }
      // 水手：小船随两道浪起伏，旗子比船身晚一点转向。
      case 'ocean': {
        const tide = at(.1,.49,2.08,2.66), bob = beat(.04,1.16) * tide;
        hold(tide, 6, -4, -2, -9 * bob);
        p.roll += 10 * tide * beat(.2,1.16);
        p.tilt = 3.8 * tide * beat(.26,1.16);
        p.sway = -.92 * bob;
        p.leftArm = 5 * bob;
        p.wave = -6 * bob;
        p.detail = tide;
        p.turn = 12 * tide * beat(.37,1.16);
        blink(1.54,1.67,1.81,2.02);
        break;
      }
      // 芭蕾：脚尖点地，缓慢打开双臂，星杖划弧，收势时小小谢幕。
      case 'lilac': {
        const open = at(.18,.92,1.52,2.24), bow = at(1.66,2.05,2.14,2.73);
        hold(open, -7, -29, 9, 7 * bow);
        p.roll += 17 * open * beat(.18,1.89);
        p.leftArm = 7.3 * open - 11 * bow;
        p.wave = -13 * open;
        p.sway = -1.43 * open;
        p.torso = -1.8 * open + 1.9 * bow;
        p.rightStep = -3.9 * open;
        p.rightToe = 13 * open;
        p.rise = -3.3 * open + 3.6 * bow;
        p.tilt = -4.5 * open + 3.7 * bow;
        p.nod = 4.4 * bow;
        p.detail = at(.43,.88,1.5,2.28);
        blink(1.78,1.97,2.17,2.4);
        break;
      }
      // 蜜桃：手先抬起，靠近嘴巴后停住。放下时珍珠在杯底轻轻滚动。
      case 'peach': {
        const drink = at(.02,.93,1.78,2.62), swallow = at(1.25,1.48,1.59,1.84);
        hold(drink, 37, -95, 12, 6 * at(0,.16,.18,.44));
        p.tilt = 4.1 * at(.29,.94,1.67,2.43);
        p.nod = 3.8 * at(.59,1.06,1.73,2.13) - 2.7 * swallow;
        p.sip = at(.63,.94,1.73,2);
        p.detail = drink;
        p.bob = -3.5 * at(.18,.64,.8,1.14) + 3.7 * at(1.86,2.27,2.38,2.75)
          - 1.4 * at(2.57,2.77,2.82,3.07);
        p.leftArm = -51 * at(.13,1.08,1.82,2.75);
        p.wave = -21 * drink;
        p.blush = .59 * at(.97,1.38,1.86,2.45);
        p.sway = .73 * drink;
        blink(1.01,1.2,1.65,1.89);
        break;
      }
      // 学院：翻开随身手账，低头读一页，书签在合上时落回去。
      case 'cocoa': {
        const read = at(.04,.68,2.05,2.72);
        hold(read, 67, 10, -1);
        p.detail = at(.38,.96,1.89,2.43);
        p.bob = at(1.03,1.57,2.32,2.52);
        p.nod = 5.1 * at(.63,1.13,1.75,2.32);
        p.tilt = 5.3 * at(.33,.98,1.32,2.45) + 1.8 * at(1.4,1.7,1.85,2.1);
        p.sway = 1.25 * read;
        p.leftArm = -86 * at(.02,.88,1.81,2.84);
        p.cradle = at(.32,1.03,1.79,2.61);
        p.wave = -34 * p.cradle;
        p.leftEar = 4.2 * read;
        blink(1.56,1.68,1.74,1.9);
        break;
      }
      // 樱桃：蜡烛亮起，轻轻一吹，火光变成一缕弯弯的白烟。
      case 'cherry': {
        const present = at(.18,.89,1.96,2.73), puff = at(.9,1.2,1.43,1.72);
        hold(present, 25, -47, -3, 6 * puff);
        p.torso = 2.7 * puff;
        p.sway = 1.38 * present;
        p.tilt = 5.7 * puff;
        p.nod = 1.8 * puff;
        p.sip = puff;
        p.leftArm = -29 * present + 5 * puff;
        p.wave = -11 * present;
        p.roll += 5.1 * puff;
        p.detail = at(.13,.49,1.96,2.43);
        p.bob = at(.4,.6,1.21,1.39);
        blink(1.17,1.3,1.59,1.84);
        break;
      }
      // 网球：掌心托球，两次高度递减的抛接。球离开爪子后沿抛物线运动。
      case 'tennis': {
        const toss = at(.02,.31,.36,.77) + .75 * at(.85,1.12,1.16,1.55);
        const catchBall = at(.83,.99,1.01,1.2) + at(1.64,1.79,1.83,2.09);
        p.leftArm = -6.8 * at(0,.19,1.91,2.36) + 8 * toss - 4 * catchBall;
        p.wave = -21 * at(0,.27,1.91,2.4);
        p.nod = -3.9 * toss + 2.6 * catchBall;
        p.tilt = -4.2 * at(.1,.56,1.6,2.23);
        p.sway = -.93 * toss;
        p.raise = .27 * toss;
        p.torso = -.92 * at(.01,.56,1.51,2.37);
        p.detail = at(.04,.26,1.95,2.28);
        blink(1.81,1.95,2.1,2.3);
        break;
      }
      // 街舞：两次错拍的耸肩和脚尖点拍，耳机跟着头部，耳尖稍后跟上。
      case 'dance': {
        const a = at(.11,.48,.6,.98), b = at(.83,1.22,1.35,1.73);
        const c = at(1.53,1.86,2,2.54);
        const groove = a - b + .72 * c;
        p.sway = 1.48 * groove;
        p.torso = 3.2 * groove;
        p.tilt = -5.2 * groove;
        p.rise = 3.5 * (a + b + c);
        p.nod = -2 * (a + b) + 3 * c;
        p.leftArm = -12 * (a + c) + 6 * b;
        p.wave = -18 * groove;
        p.raise = .76 * (a + c) + .24 * b;
        p.leftToe = -7 * b;
        p.rightToe = 7 * (a + c);
        p.detail = at(.12,.43,2.04,2.46);
        p.turn = groove;
        blink(.86,1.04,1.45,1.67);
        break;
      }
      // 滑雪：轻蹲侧刹，扬起的雪落到耳边，再抖一抖。
      case 'snow': {
        const slide = at(.04,.91,1.34,2.56), stop = at(.61,.93,1.04,1.55);
        const flick = at(1.67,1.86,1.9,2.16) - .34 * at(2.09,2.23,2.27,2.54);
        p.travel = 14 * slide;
        p.sway = -1.7 * slide;
        p.rise = 5.1 * stop;
        p.torso = -2.1 * slide;
        p.tilt = 4.8 * stop - 3.7 * flick;
        p.nod = 2 * stop - 2.6 * flick;
        p.rightEar = 12 * flick;
        p.leftArm = 6 * slide;
        p.raise = .48 * slide;
        p.detail = at(.42,.8,1.95,2.43);
        p.turn = flick;
        blink(.8,.99,1.16,1.42);
        break;
      }
      // 晨跑：左右脚交替离地，落脚后肩膀才回落，前臂随对侧的脚摆动。
      case 'sprint': {
        const a = at(.01,.34,.38,.69) + .76 * at(1.2,1.55,1.6,1.88);
        const b = at(.62,.98,1.02,1.35) + .68 * at(1.84,2.17,2.23,2.64);
        p.leftStep = -6.1 * a;
        p.rightStep = 6.2 * b;
        p.leftToe = -7 * a;
        p.rightToe = 7 * b;
        p.sway = 1.26 * (a - b);
        p.torso = 2.38 * (a - b);
        p.rise = -3.5 * (a + b);
        p.tilt = 1.75 * (b - a);
        p.leftArm = 6 * b - 26 * a;
        p.raise = .9 * a - .13 * b;
        p.detail = at(.18,.48,2.16,2.53);
        p.turn = a - b;
        p.blush = .51 * at(1.05,1.75,2.3,2.9);
        blink(2.18,2.32,2.48,2.69);
        break;
      }
      // 轮滑：蹬脚、滑行、换边，再并脚收住，轮圈亮点顺着路程转动。
      case 'skate': {
        const out = at(0,.87,1.01,1.91), back = at(1.24,1.98,2.05,2.86);
        const drive = at(.01,.36,.56,1.05), returnStep = at(1.17,1.54,1.7,2.27);
        p.travel = 18 * out - 12 * back;
        p.sway = 1.6 * (out - back);
        p.leftStep = 4 * drive;
        p.rightStep = -3.8 * returnStep;
        p.leftToe = 4 * drive;
        p.rightToe = -4 * returnStep;
        p.torso = 1.9 * (drive - returnStep);
        p.tilt = -3 * (out - back);
        p.leftArm = 6 * out - 19 * back;
        p.raise = .21 * out + .64 * back;
        p.detail = at(.09,.48,2.04,2.62);
        p.turn = out - back;
        blink(1.06,1.22,1.32,1.51);
        break;
      }
      // 拍立得：抬到眼侧，眨一下眼，快门只闪镜头附近，再慢慢吐出一张小照片。
      case 'denim': {
        const focus = at(.04,.7,1.15,1.89), lower = at(1.28,1.75,2.52,3.02);
        hold(focus, -15, -42, -5);
        p.rightArm -= 5 * lower;
        p.tilt = 4.3 * focus + 2.8 * lower;
        p.sway = .86 * focus;
        p.wink = at(.54,.7,1.12,1.33);
        p.nod = 1.7 * at(.98,1.07,1.12,1.28) + 2.5 * lower;
        p.leftArm = -35 * focus + 4 * lower;
        p.wave = -9 * focus;
        p.detail = at(.94,1.04,1.075,1.35);
        p.bob = at(1.27,2.04,2.53,2.96);
        p.blush = .4 * lower;
        break;
      }
      // 小鸭雨衣：掌心当池塘，小鸭先探头，再轻轻拍两下水。
      case 'rain': {
        const dip = at(.03,.41,.53,.83), tap = at(.75,.94,1.01,1.44) + .65 * at(1.44,1.65,1.73,2.18);
        hold(tap, 6, -9, 7);
        p.rightArm += 8 * dip;
        p.roll += 11 * dip - 6 * tap;
        p.tilt = 4.5 * dip - 2.4 * tap;
        p.nod = 3.7 * dip - 2.6 * tap;
        p.leftArm = -19 * dip + 7 * tap;
        p.detail = tap;
        p.turn = -8 * dip + 11 * tap;
        blink(.82,1.03,1.2,1.43);
        break;
      }
      // 茶会：端稳杯子，闭眼闻茶香，再缓慢呼气。杯口的蒸汽顺势弯成心形。
      case 'matcha': {
        const warm = at(.06,.93,1.76,2.66), inhale = at(.61,1.26,1.53,2.17);
        hold(warm, 32, -75, 6);
        p.hum = at(.68,1.06,1.77,2.2);
        p.tilt = 3.3 * warm;
        p.nod = 3.2 * warm - 4.5 * inhale;
        p.rise = -3.5 * inhale;
        p.leftArm = -31 * warm;
        p.wave = -9 * warm;
        p.detail = at(.36,.91,1.7,2.47);
        p.blush = .65 * at(.87,1.3,1.89,2.6);
        blink(.78,1.07,1.74,2.11);
        break;
      }
      // 邮差：指尖托稳信封，掀开封口，心形火漆轻轻飘起来。
      case 'mail': {
        const offer = at(.03,.57,1.96,2.71);
        hold(offer, 5, -9, 5);
        p.detail = at(.42,.99,1.76,2.34);
        p.bob = at(.81,1.13,1.82,2.23);
        p.nod = 2 * at(.3,.63,.76,1.17) - 3 * at(1.07,1.37,1.73,2.18);
        p.tilt = 3 * offer - 5.3 * at(1.12,1.69,1.78,2.41);
        p.leftArm = 5.6 * at(.98,1.39,1.69,2.26);
        p.wave = -10 * at(1,1.28,1.37,1.86);
        p.blush = .77 * at(1.1,1.47,1.91,2.53);
        blink(1.51,1.69,1.87,2.1);
        break;
      }
      // 画家：调色、抬笔、走完一圈，笔尖与空中那颗心共用同一条曲线。
      case 'artist': {
        const paint = at(.03,.66,2.01,2.76), stroke = ramp(t,.68,1.96);
        hold(paint, -3, -21, -6, 3.4 * Math.sin(stroke * TAU));
        p.tilt = 3.3 * paint - 1.9 * Math.sin(stroke * TAU);
        p.torso = 1.21 * paint;
        p.sway = .82 * paint;
        p.nod = -2 * Math.sin(stroke * Math.PI);
        p.leftArm = -7 * paint;
        p.detail = at(.6,.73,2.12,2.84);
        p.turn = stroke;
        p.bob = at(.07,.65,1.96,2.53);
        blink(2.04,2.19,2.29,2.53);
        break;
      }
      // 小熊：先让玩偶摇摇小手，再揽到胸前，贴一下脸。
      case 'teddy': {
        const hug = at(.64,1.37,2.02,2.91), wave = at(.03,.32,.74,1.06);
        hold(hug, 46, -132, -3);
        p.rightArm -= 8 * wave;
        p.roll += 7 * wave * beat(.04,.45);
        p.turn = wave * (32 + 23 * beat(.06,.43));
        p.tilt = 5.4 * at(.93,1.4,1.95,2.67);
        p.nod = 4.3 * hug;
        p.leftArm = -61 * at(.28,1.15,1.98,2.98);
        p.cradle = at(.53,1.41,1.93,2.78);
        p.wave = -54 * p.cradle;
        p.hum = at(.81,1.29,2.17,2.66);
        p.sway = .76 * hug;
        p.blush = .93 * hug;
        blink(1.13,1.39,2.04,2.32);
        break;
      }
      // 玫瑰：花靠近鼻尖，轻嗅再抬起脸，两片花瓣先后落下。
      case 'rose': {
        const smell = at(.02,1,1.63,2.63), inhale = at(.82,1.28,1.44,1.93);
        hold(smell, 30, -108, -3, -2 * inhale);
        p.tilt = 5.5 * smell - 2.5 * at(1.82,2.26,2.39,2.93);
        p.hum = at(.55,.93,1.8,2.11);
        p.nod = 4 * smell - 4.7 * inhale;
        p.rise = -2.9 * inhale;
        p.leftArm = -47 * at(.03,1.09,1.71,2.69);
        p.wave = -16 * smell;
        p.blush = .74 * at(.67,1.08,1.95,2.57);
        p.sway = 1.18 * smell;
        p.detail = at(.8,1,2.54,2.96);
        blink(.77,1.05,1.74,2.13);
        break;
      }
      // 蝶翼：蝴蝶离开花梗，兜一个小圈再落回原处，翅膀一前一后呼应。
      case 'violet': {
        const invite = at(.02,.58,2.29,2.91), fly = ramp(t,.51,2.39);
        hold(invite, 1, -12, -5);
        p.detail = at(.16,.69,2.38,2.86);
        p.turn = fly;
        p.flutter = 5.3 * p.detail * beat(.08,.7);
        p.sway = 1.16 * invite;
        p.tilt = 4.3 * invite - 4.5 * Math.sin(fly * Math.PI);
        p.nod = -3.9 * Math.sin(fly * Math.PI) + 2 * at(2.28,2.43,2.48,2.68);
        p.leftArm = 5.3 * invite;
        p.rightEar = 6.1 * at(1.32,1.69,1.81,2.36);
        blink(2.27,2.43,2.58,2.77);
        break;
      }
      // 蜂蜜：罐盖轻提，蜂蜜拉成细丝，落下时小翅膀扑动。
      case 'honey': {
        const lift = at(.05,.69,1.87,2.64), drop = at(1.39,1.58,1.65,1.89);
        hold(lift, 1, -18, -7, 5 * drop);
        p.detail = at(.59,1.05,1.58,2.03);
        p.bob = ramp(t,1.12,1.59);
        p.tilt = 4.3 * lift - 3.5 * drop;
        p.nod = -2 * lift + 4 * drop;
        p.flutter = 5.6 * lift * beat(.33,.52);
        p.leftArm = 3 * lift;
        p.wink = at(1.46,1.6,1.81,2.09);
        p.blush = .41 * lift;
        break;
      }
      // 贝壳：掌心上托，一颗珍珠被小气泡托起来，弹两下回到贝壳里。
      case 'lagoon': {
        const lift = at(.1,.61,1.93,2.63);
        const bounce = at(.52,1.27,1.39,1.98) + .17 * at(1.98,2.13,2.16,2.36);
        hold(lift, 1, -8, -5, 4 * at(1.88,2.02,2.05,2.28));
        p.bob = bounce;
        p.detail = at(.51,.79,1.97,2.39);
        p.tilt = 3.8 * lift;
        p.nod = 1.4 * lift - 4.8 * bounce;
        p.sway = 1.06 * bounce;
        p.leftArm = 6 * bounce;
        blink(1.91,2.04,2.16,2.3);
        break;
      }
      // 月光：举起小月牙，星星绕过月梢，停下时裙边的星光依次亮起。
      case 'moon': {
        const moon = at(.08,1.07,1.83,2.77);
        hold(moon, -6, -35, -12);
        p.tilt = -3.9 * moon;
        p.nod = -3.1 * moon;
        p.sway = -1.26 * moon;
        p.torso = -1.49 * moon;
        p.leftArm = -25 * moon;
        p.wave = -12 * moon;
        p.detail = at(.38,.75,2.09,2.83);
        p.turn = ramp(t,.62,2.19);
        p.blush = .43 * moon;
        blink(1.41,1.63,1.93,2.22);
        break;
      }
      // 汽水：冰杯晃一下，吸管和橙片滞后回弹，最大的一颗泡泡在脸旁破掉。
      case 'soda': {
        const fizz = at(0,.54,1.76,2.58), shake = at(.04,.37,.78,1.3) * beat(.05,.54);
        hold(fizz, 3, -4, -3, 3.6 * shake);
        p.roll += 6 * shake;
        p.turn = -9 * shake;
        p.detail = at(.43,.7,1.92,2.57);
        p.tilt = 4 * fizz - 7 * at(1.62,1.82,1.9,2.31);
        p.rightEar = 7 * at(1.73,1.94,2,2.34);
        p.nod = -2 * fizz;
        p.wink = at(1.66,1.8,1.94,2.09);
        p.leftArm = -4.4 * fizz;
        break;
      }
      // 摇滚：把话筒移向嘴边，跟着两个无声的小音符点头。
      case 'rock': {
        const sing = at(.06,.76,2.12,2.89), groove = sing * beat(.74,1.25);
        hold(sing, 36, -108, -26, 1.5 * groove);
        p.torso = 1.6 * groove;
        p.sway = -1.47 * groove;
        p.tilt = 3.3 * sing + 3.7 * groove;
        p.leftArm = 6 * groove;
        p.wave = -13 * groove;
        p.nod = 2.3 * groove;
        p.yawn = .72 * (at(.76,.94,1.13,1.39) + at(1.42,1.66,1.83,2.13));
        p.detail = at(.7,.94,2.19,2.63);
        p.blush = .67 * sing;
        blink(.75,.91,1.87,2.14);
        break;
      }
      // 晚安：抱到脸侧再蹭两下，枕角和小星星在放下时回弹。
      case 'cloud': {
        const hug = at(0,.95,2.11,3.04), rub = at(.88,1.16,1.25,1.55) + .76 * at(1.53,1.84,1.94,2.24);
        hold(hug, 23, -64, -8, 2.6 * rub);
        p.tilt = 6.1 * hug + 2 * rub;
        p.hum = at(.73,1.14,2.25,2.6);
        p.nod = 1.7 * hug + 3.6 * rub;
        p.sway = .94 * hug;
        p.leftArm = -68 * at(.14,1.16,2.04,3.04);
        p.wave = -31 * hug;
        p.rightEar = 7 * hug;
        p.leftEar = -5.4 * hug;
        p.detail = rub;
        p.blush = .63 * hug;
        p.blink = at(.55,.91,2.28,2.64);
        p.smile = p.blink * .78;
        break;
      }
      // 冬日：蝴蝶结盖子蹦开，一棵小松树从盒里伸出来。
      case 'holly': {
        const present = at(.05,.73,2,2.8), pop = at(.65,.9,.98,1.29);
        hold(present, 3, -8, 2, 5 * pop);
        p.detail = at(.52,.99,1.88,2.37) + .08 * pop;
        p.bob = at(.78,1.28,1.76,2.16);
        p.tilt = 3.4 * present - 5.2 * pop;
        p.nod = -2.7 * pop + 2 * at(1.96,2.24,2.33,2.62);
        p.leftArm = 5.1 * pop;
        p.blush = .64 * p.bob;
        blink(1.28,1.48,1.72,1.96);
        break;
      }
      // 魔法：先向内收杖，再轻点一下，南瓜灯亮起，三颗星星依次散开。
      case 'spell': {
        const gather = at(.01,.51,.59,.95), cast = at(.54,1.07,1.61,2.46);
        hold(cast, -5, -22, 13, -16 * gather);
        p.roll -= 24 * gather + 12 * at(.98,1.23,1.31,1.76);
        p.tilt = -4.1 * gather + 3.3 * cast;
        p.torso = 2 * (cast - gather);
        p.sway = 1.22 * (cast - gather);
        p.leftArm = -8 * gather + 4 * cast;
        p.trail = -4.2 * at(.68,1.17,1.43,2.31);
        p.detail = at(.64,.92,1.58,2.17);
        p.wink = at(.92,1.04,1.36,1.61);
        break;
      }
      // 铃兰：提花行礼，三朵小花像铃铛一样轻轻摇晃，头纱最后停下。
      case 'lily': {
        const sweep = at(0,.73,1.77,2.7), curtsy = at(.56,1.26,1.55,2.32);
        hold(sweep, 6, -23, -12, 11 * curtsy);
        p.leftArm = -43 * sweep - 7 * curtsy;
        p.wave = -21 * curtsy;
        p.tilt = -4.8 * sweep;
        p.nod = 5.6 * curtsy;
        p.rise = 4.4 * curtsy;
        p.sway = -.91 * curtsy;
        p.torso = -1.84 * sweep;
        p.trail = 3 * at(.36,1.03,1.37,2.48) - 1.6 * at(2.21,2.53,2.62,3.03);
        p.turn = 9 * sweep * beat(.37,.89);
        p.detail = at(.28,.66,1.9,2.66);
        blink(.89,1.14,1.74,2);
        break;
      }
    }
    // 耳根跟随头部，耳尖稍有延迟。末尾所有增量均回零，可以顺畅接回待机。
    const drift = at(.08,.63,2.27,3.11) * Math.sin(t * 4.1);
    p.leftEar -= .59 * Math.abs(p.tilt) + 1.75 * drift + p.blush * 2;
    p.rightEar += .48 * Math.abs(p.tilt) - 1.46 * drift + p.blush * 1.7;
    p.trail += p.torso * .41 - .54 * drift;
  }

  // 小物的局部绘制工具。不叠整屏滤镜，亮点都限制在物件附近。
  function shape(ctx, d, fill, stroke, width = 2.2) {
    const path = typeof d === 'string' ? new Path2D(d) : d;
    if (fill) { ctx.fillStyle = fill; ctx.fill(path); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(path); }
  }

  function oval(ctx, x, y, rx, ry, fill, stroke, width = 2) {
    const d = new Path2D();
    d.ellipse(x, y, rx, ry, 0, 0, TAU);
    shape(ctx, d, fill, stroke, width);
  }

  function at(ctx, x, y, angle, draw, alpha = 1, sx = 1, sy = sx) {
    if (alpha <= .002 || Math.abs(sx * sy) < .0001) return;
    ctx.save();
    ctx.globalAlpha *= clamp(alpha);
    ctx.translate(x,y);
    ctx.rotate(angle * RAD);
    ctx.scale(sx,sy);
    draw();
    ctx.restore();
  }

  function glow(ctx, x, y, radius, color = '#ffed9a') {
    const light = ctx.createRadialGradient(x,y,0,x,y,radius);
    light.addColorStop(0, '#fffdecdf');
    light.addColorStop(.33, color + '8c');
    light.addColorStop(1, color + '00');
    ctx.fillStyle = light;
    ctx.fillRect(x-radius, y-radius, radius*2, radius*2);
  }

  const glint = new Path2D('M0-15Q2-2 12 0Q2 1 0 15Q-2 1-12 0Q-2-2 0-15Z');
  const goldStar = new Path2D('M0-14L4-5L14-4L7 3L9 13L0 8L-9 13L-7 3L-14-4L-4-5Z');

  function shine(ctx, x, y, size, tilt = 0, star = false) {
    at(ctx,x,y,tilt,()=>{
      shape(ctx,star ? goldStar : glint, star ? '#ffdb63' : '#fffbe6', star ? '#c57545' : '#e79d49',1.85);
      if (star) shape(ctx,'M-5-1L-2-2L0-6',null,'#fff9de',2.5);
    },size*2,size);
  }

  function bubble(ctx, x, y, r, opacity = 1) {
    at(ctx,x,y,0,()=>{
      oval(ctx,0,0,r,r,'#c8f6ff62','#72b6cd',1.9);
      shape(ctx,`M${-r*.66} -2Q${-r*.5} ${-r*.7} 0 ${-r*.73}`,null,'#ffffff',2.7);
      oval(ctx,r*.41,r*.49,1.9,1.9,'#ffd4da');
    },opacity);
  }

  function heartPoint(u) {
    const a = u * TAU;
    return [49 + 27 * Math.sin(a) ** 3,
      -68 - 1.66 * (13*Math.cos(a) - 5*Math.cos(a*2) - 2*Math.cos(a*3) - Math.cos(a*4))];
  }

  // 原纸样里的笔尖在 (48.04, -60.59)。围绕握点转笔，笔身沿着笔杆方向滑进调色盘后方。
  function painting(ctx, p, brush) {
    const [hx,hy] = heartPoint(p.turn);
    const x = mix(48.04,hx,p.bob), y = mix(-60.59,hy,p.bob);
    if (p.detail > .01 && p.turn > 0) {
      const stroke = new Path2D();
      stroke.moveTo(...heartPoint(0));
      for (let i=1; i/90 < p.turn; i++) stroke.lineTo(...heartPoint(i/90));
      stroke.lineTo(hx,hy);
      ctx.save();
      ctx.globalAlpha *= p.detail;
      shape(ctx,stroke,null,'#fff9ec',10);
      shape(ctx,stroke,null,'#f15a80',6);
      ctx.restore();
    }
    at(ctx,x,y,Math.atan2(y-23,x+2)/RAD + 59.09,()=>{
      ctx.translate(-48.04,60.59);
      brush();
      if (p.detail > .02) oval(ctx,48.04,-60.59,3.9,3.9,'#f15a80');
    });
    shine(ctx,76,-90,.95*pulse(p.time,1.8,2,2.12,2.5),13);
  }

  function straw(ctx, p) {
    const contact = p.sip;
    const x = mix(-38 + p.flap,p.strawX ?? -38,contact);
    const dip = 21 * ramp(p.detail,.28,.69);
    const y = mix(-62 + dip,p.strawY ?? -62,contact);
    const midX = mix(-17,x*.57,contact);
    const midY = mix(-56 + dip*.52,y + 2,contact);
    const d = `M-8-23L${midX} ${midY}L${x} ${y}`;
    shape(ctx,d,null,'#a45467',10);
    shape(ctx,d,null,'#ffb1c4',5.8);
  }

  function steam(ctx, p) {
    const heart = p.detail;
    ctx.save();
    ctx.globalAlpha *= 1 - p.sip;
    ctx.translate(9*heart,-28);
    if (p.breath) ctx.transform(1,0,-1.08*p.breath,1-.26*p.breath,0,0);
    for (const sign of [-1,1]) {
      const y = -20 - heart * 10;
      const w = 4 * Math.sin(p.time * 3.9) * heart;
      const d = `M${sign * 6} 1 C${sign*13+w} -8 ${sign*(2+heart*22)} -16 ${sign*(10+heart*10)+w} ${y+7}
        Q${sign*(13+heart*3)+w} ${y-6} ${sign*10*(1-heart)+w} ${y+heart*4}`;
      shape(ctx,d,null,'#aa735549',6.3);
      shape(ctx,d,null,'#fff8e9',4.2);
    }
    ctx.restore();
  }

  // 各活动部件都以手中小物的中心为局部原点。只栅格化一次，其余帧使用关节变换。
  function small(ctx, id, p, suit, draw) {
    ctx.save();
    ctx.translate(449,316);
    ctx.lineJoin = ctx.lineCap = 'round';
    const t = p.time, u = p.detail;
    const layer = part => {
      ctx.save(); ctx.translate(-449,-316);
      draw(ctx,part);
      ctx.restore();
    };
    const moving = () => bunnyDaydream.piece(ctx, id, p, () => layer(suit.moving));
    const detail = () => bunnyDaydream.piece(ctx, id, p, () => layer(suit.detail), true);
    function hinge(x,y,angle,part = moving,sx = 1,sy = 1) {
      at(ctx,x,y,angle,()=>{ ctx.translate(-x,-y); part(); },1,sx,sy);
    }

    if (id === 'peach') straw(ctx,p);
    if (id === 'soda') {
      if (p.drink) {
        // 杯子转向嘴边时，软管的另一头留在杯盖内。
        const x = mix(37.8,p.strawX ?? 37.8,p.drink);
        const y = mix(-62.8,p.strawY ?? -62.8,p.drink);
        const d = `M9-26L${mix(22,x*.47,p.drink)} ${mix(-60,y+5,p.drink)}L${x} ${y}`;
        shape(ctx,d,null,'#9b5361',11);
        shape(ctx,d,null,'#ffacc4',6);
      } else hinge(9,-26,p.turn);
    }
    if (id === 'artist') painting(ctx,p,moving);
    if (id === 'honey' && u > 0) {
      const depth = u * (28 + 9 * p.bob);
      shape(ctx,`M-8 -20 L-6 ${-depth-24} Q-1 ${-depth-29} 4 ${-depth-23} L5 -18 Z`,'#ffb537','#d88534',1.6);
      oval(ctx,9,-22-29*u*(1-p.bob),3.9,6,'#ffbf47','#e28b30',1.6);
    }
    if (id === 'holly' && p.bob > 0) {
      at(ctx,0,-12,0,()=>{
        shape(ctx,'M-19 0L-11-14H-15L-7-27H-11L0-44L11-27H7L15-14H11L19 0Z','#60b790','#307456',2.4);
        shape(ctx,'M-12-13Q-1-7 10-16M-6-26Q0-20 7-26',null,'#fff6dc',2.7);
        oval(ctx,-6,-7,3,3,'#ed4c6d'); oval(ctx,7,-17,3,3,'#ffcf49');
        shine(ctx,0,-42,.6,5,true);
      },1,1,p.bob);
    }
    layer(suit.prop);
    switch (id) {
      case 'berry':
        hinge(5,-24,7*pulse(t,.68,.89,1.22,1.66)-4*pulse(t,1.54,1.8,1.91,2.39));
        break;
      case 'peach':
        at(ctx,p.bob,-Math.abs(p.bob)*.54,p.bob*1.3,moving);
        break;
      case 'rose': case 'lily': case 'daisy':
        hinge(5,-13,p.turn + (id === 'rose' ? 6*pulse(t,1.02,1.34,1.68,2.29) : 0));
        if (id === 'lily') {
          for (let i=0; i<3; i++) {
            const a = t - .24*i;
            const hit = pulse(a,.59,.91,1.06,1.65);
            shine(ctx,[-37,12,52][i],[-56,-85,-45][i],.84*hit,13);
            if (hit > .02) at(ctx,[-32,14,32][i],[-26,-43,-28][i],[-22,7,27][i],()=>{
              shape(ctx,'M-11-19Q0-24 11-19M-7-26Q0-29 7-26',null,'#dbad63',2.7);
            },hit*.94);
          }
        }
        break;
      case 'cocoa': {
        const page = p.bob;
        at(ctx,-29,-6,12,()=>{
          ctx.scale(1 - 1.94*u,1);
          ctx.rotate(-12*RAD);
          ctx.translate(29,6);
          moving();
        });
        if (u > .15) {
          at(ctx,-29,-6,12,()=>{
            ctx.scale(1 - 1.92*page,1);
            ctx.rotate(-12*RAD);
            ctx.translate(29,6);
            detail();
          },ramp(u,.32,.84));
        }
        break;
      }
      case 'ocean':
        hinge(-8,-43,p.turn);
        if (u > 0) {
          at(ctx,0,28,-6,()=>{
            shape(ctx,'M-43 1Q-33-5-22 1T0 1T22 1T43 1',null,'#76c4de',7);
            shape(ctx,'M-43 0Q-33-6-22 0T0 0T22 0T43 0',null,'#fffaf2',3.2);
            for (const sign of [-1,1]) {
              const jump = Math.max(0, sign*Math.sin(t*TAU/1.16));
              oval(ctx,sign*(46+7*jump),-5-12*jump,2+2*jump,3.5+2*jump,'#a2eff5','#63a7bd',1.6);
            }
          },u);
        }
        break;
      case 'cherry':
        hinge(10,-26,12*u);
        if (u > .01) {
          at(ctx,-14,-33,-4,()=>{
            shape(ctx,'M-4 0V-21H4V0Z','#ffb3c4','#b04e6b',2.1);
            shape(ctx,'M-4-7L4-12M-4-14L4-19',null,'#fffbe9',2.5);
            shape(ctx,'M0-21V-25',null,'#784437',2.4);
            if (p.bob > 0) at(ctx,0,-24,26*pulse(t,1,1.24,1.35,1.45),()=>{
              glow(ctx,0,-10,22);
              shape(ctx,'M0 1Q-12-5 1-20Q13-4 0 1Z','#ffca46','#f29939',2.1);
            },p.bob,1,p.bob);
            const smoke = ramp(t,1.29,2.04);
            if (smoke) at(ctx,smoke*23,-26-smoke*19,18,()=>{
              shape(ctx,'M0 0C-11-9 14-15 2-27',null,'#ad736247',6.1);
              shape(ctx,'M0 0C-11-9 14-15 2-27',null,'#fff9f1',4.2);
            },4*smoke*(1-smoke),.82);
          },u,1,u);
        }
        break;
      case 'rain':
        hinge(-7,9,-p.turn*1.64);
        for (const sign of [-1,1]) {
          const f = ramp(t,sign === 1 ? .77 : 1.48, sign === 1 ? 1.45 : 2.16);
          if (f>0 && f<1) for (let i=0; i<2; i++) {
            const hop = 4*f*(1-f);
            at(ctx,sign*(31+f*(21+i*9)),8-(38-15*i)*hop,sign*(62-89*f),()=>{
              shape(ctx,'M0-9Q13 7 0 8Q-13 7 0-9Z','#8de2fa','#548cb9',2);
              oval(ctx,-2,2,2,2,'#fff');
            },hop,.63+.22*hop);
          }
        }
        break;
      case 'matcha':
        steam(ctx,p);
        break;
      case 'mail': {
        // 翻盖的支点沿着信封上沿。爱心先脱离，再缓缓飞出。
        at(ctx,-4,-21,-10,()=>{
          ctx.scale(1,Math.cos(Math.PI*u));
          ctx.rotate(10*RAD);
          ctx.translate(4,21);
          moving();
        });
        const release = ramp(t,.54,1.27);
        at(ctx,0,0,0,detail,1-ramp(u,.07,.64));
        if (p.bob>0) {
          const lift = ramp(t,.83,2.22);
          at(ctx,6+14*Math.sin(lift*Math.PI)-7*lift,-18-105*lift,18*release-22*lift,detail,p.bob,1+.41*p.bob);
          shine(ctx,37,-47-40*lift,p.bob*.63,-12);
        }
        break;
      }
      case 'teddy':
        hinge(25,-7,-p.turn);
        break;
      case 'violet': {
        const fly = p.turn;
        const air = Math.sin(fly*Math.PI);
        const wing = 1 - (.32 + .3*Math.sin(t*TAU*4))*u;
        at(ctx,34*Math.sin(fly*TAU)-17*air,-96*air,21*Math.sin(fly*TAU),()=>{
          at(ctx,2,-10,0,()=>{
            ctx.translate(-2,10);
            moving();
          },1,wing,1);
        });
        break;
      }
      case 'lagoon':
        if (p.bob > 0) {
          at(ctx,0,-48*p.bob,0,()=>glow(ctx,0,0,30,'#97dce9'),p.bob);
          bubble(ctx,0,-48*p.bob,23,p.bob*.87);
          bubble(ctx,29,-41*p.bob,6,u);
          bubble(ctx,-24,-74*p.bob,4,u);
        }
        at(ctx,0,-48*p.bob,36*p.bob,moving);
        shine(ctx,-11,-14-48*p.bob,.63*p.bob,12);
        break;
      case 'moon': {
        const a = p.turn*TAU;
        const x = 36*(Math.cos(a)-1), y = -41*Math.sin(a)-16*(1-Math.cos(a));
        if (u>0) {
          ctx.save();
          ctx.globalAlpha *= u;
          glow(ctx,0,0,64,'#ffdc7d');
          for (let i=1;i<=3;i++) {
            const k = Math.max(0,a-.18*i);
            oval(ctx,19+36*(Math.cos(k)-1),-26-41*Math.sin(k)-16*(1-Math.cos(k)),4-i,4-i,'#fff5ae');
          }
          ctx.restore();
        }
        at(ctx,x+19,y-26,p.turn*360,()=>{
          ctx.translate(-19,26);
          moving();
        });
        break;
      }
      case 'honey':
        at(ctx,-4*u,-34*u,-11*u,moving);
        break;
      case 'cloud':
        hinge(22,-12,-18*u);
        break;
      case 'holly':
        at(ctx,16*u,-58*u,-15*u,moving);
        shine(ctx,36,-26-p.bob*17,p.bob*.93,12);
        break;
      case 'denim':
        if (u > 0) {
          at(ctx,4,6,0,()=>{
            glow(ctx,0,0,52);
            shape(ctx,glint,'#fffce7');
          },u);
          shine(ctx,34,-13,1.77*u,-5);
        }
        if (p.bob > 0) {
          at(ctx,7,26,4,()=>{
            ctx.beginPath(); ctx.rect(-28,0,57,63); ctx.clip();
            ctx.translate(0,-53*(1-p.bob));
            shape(ctx,'M-21 1H21V53H-21Z','#fffffa','#a46857',2.3);
            shape(ctx,'M-17 5H17V39H-17Z','#ffc1c9');
            oval(ctx,-6,13,4,9,'#fff7e7'); oval(ctx,6,13,4,9,'#fff7e7');
            oval(ctx,0,26,14,12,'#fffdf2');
            oval(ctx,-5,26,1.8,2,'#823f46'); oval(ctx,5,26,1.8,2,'#823f46');
            oval(ctx,0,30,2,2,'#ff8e9a');
          },p.bob*2);
          shape(ctx,'M-14 26L29 29',null,'#4a4568',3);
        }
        break;
      case 'soda':
        for (let i=0;i<4;i++) {
          const f = ramp(t,.31+i*.23,1.43+i*.24);
          const radius = i === 2 ? 13 : 6+(i%2)*3;
          if (f>0 && f<1) bubble(ctx,-10+(i-2)*12+(i===2?-34:10)*f,-32-76*f,radius,u*4*f*(1-f));
        }
        if (u>0) {
          const pop = ramp(t,1.61,1.99);
          for (let i=0; i<5; i++) {
            if (pop>0 && pop<1) at(ctx,-40,-99,i*72,()=>{
              const r = 11+9*pop;
              shape(ctx,`M0 -${r}v-7`,null,'#fff5b7',3.6);
            },4*pop*(1-pop));
          }
        }
        break;
      case 'spell':
        if (u>0) {
          at(ctx,17,-32,29,()=>{
            glow(ctx,0,0,48,'#ffb849');
            shape(ctx,'M-17-2L-10-9L-5-1ZM5-1L10-9L17-2ZM-14 5Q0 10 14 5Q0 22-14 5Z','#fff1a3');
          },u);
          for (let i=0; i<3; i++) {
            const v = ramp(t,.69+i*.17,1.59+i*.18);
            const a = [-.37,.82,1.25][i];
            const r = 28+v*(36+8*i);
            shine(ctx,18+Math.sin(a)*r,-33-Math.cos(a)*r,4*v*(1-v),14+v*48,true);
          }
        }
        break;
      default:
        break;
    }
    if (p.glass || p.lamp) bunnyDaydream.propLight(ctx, p);
    ctx.restore();
  }

  // 独立于手腕的事件在角色坐标里绘制，落点来自刚刚画出的爪子、鞋子、耳尖和衣服。
  function finish(ctx, id, p, targets) {
    const t = p.time, u = p.detail;
    const [x,y] = targets.weight;
    const [mx,my] = targets.mouth;
    ctx.save();
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.globalAlpha = p.active;
    switch (id) {
      case 'berry':
        at(ctx,mx+18,my+5,-13,()=>{
          oval(ctx,0,0,6,4,'#fffdf6','#eb9ba3',1.6);
          oval(ctx,-4,-1,3,3.8,'#fff9f2');
        },u);
        if (p.wink) shine(ctx,mx+119,my-3,p.wink*.92,12);
        break;
      case 'mint': {
        const [bx,by] = targets.badge;
        shine(ctx,bx+22,by-8,1.16*u,6);
        shine(ctx,bx-20,by+13,.62*pulse(t,.99,1.24,1.32,1.77),-11);
        const muscle = pulse(t,.4,.74,.88,1.24);
        at(ctx,x+44,y-13,18,()=>{
          shape(ctx,'M0-6L8-18M7 2L22-4',null,'#fff5dc',7);
          shape(ctx,'M0-6L8-18M7 2L22-4',null,'#4cbaa5',3.2);
        },muscle);
        break;
      }
      case 'daisy': {
        const [fx,fy] = targets.tip;
        const approach = 1-ramp(t,.1,1.06), depart = ramp(t,1.63,2.72);
        const bx = fx+5+approach*(62+8*Math.sin(t*8))+48*depart;
        const by = fy-26-63*approach-81*depart+6*(approach+depart)*Math.cos(9*t);
        at(ctx,bx,by,-10+12*approach,()=>{
          const wing = 1+.23*Math.sin(29*t);
          oval(ctx,-2,-10,6,9*wing,'#fffdfa','#a1b8b0',1.7);
          oval(ctx,7,-9,6,7/wing,'#fffffd','#a1b8b0',1.7);
          oval(ctx,0,0,15,10,'#ffcf50','#8e573c',2);
          shape(ctx,'M3-9Q-1-4 2 9M10-6Q8-1 10 6',null,'#84523a',3.5);
          oval(ctx,-8,-1,2.3,2.5,'#754431');
          shape(ctx,'M-11-8L-15-15',null,'#774333',2);
        },u);
        break;
      }
      case 'lilac': {
        const [sx,sy] = targets.tip;
        if (u > 0) {
          at(ctx,sx,sy,8,()=>{
            const arc = ramp(t,.46,1.31);
            const d = new Path2D();
            d.moveTo(0,0);
            for (let i=0; i<=22; i++) {
              const v = i/22*arc;
              d.lineTo(60*Math.sin(v*2.36),82*v);
            }
            shape(ctx,d,null,'#b369814f',6);
            shape(ctx,d,null,'#fff6ae',3.6);
            shine(ctx,58*Math.sin(arc*2.36),82*arc,.81,17);
            shine(ctx,24,-15,.64,-7);
          },u);
        }
        break;
      }
      case 'tennis': {
        const [px,py] = targets.palm;
        // 离手后按抛物线走，落掌时靠手腕缓冲。
        const a = clamp((t-.3)/.69), b = clamp((t-1.1)/.7);
        const jump = 4*(a*(1-a) + .72*b*(1-b));
        at(ctx,px-6-11*jump,py-10-85*jump,175*(a+b),()=>{
          oval(ctx,0,0,16,16,'#e3ed71','#8a9c47',2.4);
          shape(ctx,'M-13-9Q-1 0-13 9M13-9Q1 0 13 9',null,'#fffdec',3.3);
          oval(ctx,-4,-7,3,2,'#ffffbe');
        },u,1.03,1-.11*(pulse(t,.92,1,1.04,1.14)+pulse(t,1.69,1.79,1.82,1.93)));
        break;
      }
      case 'dance':
        for (const side of [-1,1]) {
          const kick = Math.max(0,p.turn*side);
          if (kick > .01) at(ctx,mx+119*side,my-38,side*5,()=>{
            ctx.scale(side,1);
            shape(ctx,'M0-15Q13-3 5 16M10-22Q26-5 14 20',null,'#fff9ee',7);
            shape(ctx,'M0-15Q13-3 5 16M10-22Q26-5 14 20',null,'#9e78db',3.7);
          },kick);
        }
        break;
      case 'snow': {
        const [ex,ey] = targets.ear;
        const fall = ramp(t,.38,1.16), fly = ramp(t,1.73,2.25);
        at(ctx,ex+29*fly+15*(1-fall),ey+12-67*(1-fall)+46*fly,56*fall+87*fly,()=>{
          for (let i=0;i<6;i++) {
            ctx.rotate(Math.PI/3);
            shape(ctx,'M0 0V-17M-5-13L0-8L5-13',null,'#87b8dc',5.5);
            shape(ctx,'M0 0V-17M-5-13L0-8L5-13',null,'#fffcfa',2.7);
          }
        },u);
        for (let i=0;i<6;i++) {
          const a = ramp(t,.37+i*.075,1.13+i*.08);
          if (a>0 && a<1) {
            const r = 4*a*(1-a)*(i%2?7:5);
            oval(ctx,247+p.travel-a*(55+i*5),595-4*a*(1-a)*(18+i*7),r,r,'#fffdf8','#abc8df',1.6);
          }
        }
        break;
      }
      case 'sprint': {
        for (const sign of [-1,1]) {
          const foot = sign<0 ? targets.leftShoe : targets.rightShoe;
          if (!foot) continue;
          const f = Math.max(0,-p.turn*sign);
          at(ctx,foot[0]+sign*35,foot[1]+2,0,()=>{
            ctx.scale(sign,1);
            shape(ctx,'M0 1L25 3M3-10H16',null,'#fff5ee',6);
            shape(ctx,'M0 1L25 3M3-10H16',null,'#ee897d',2.8);
          },f);
        }
        const drop = pulse(t,1.89,2.22,2.38,2.71);
        at(ctx,mx+98,my-70+12*drop,-18,()=>{
          shape(ctx,'M0-13Q17 8 0 12Q-17 8 0-13Z','#b9e8ff','#7095bf',2.1);
          oval(ctx,-3,2,2,4,'#fff');
        },drop);
        break;
      }
      case 'skate': {
        const trail = ramp(t,.15,.76) - 2*ramp(t,1.16,1.83);
        const sign = trail > 0 ? -1 : 1;
        const foot = sign<0 ? targets.leftShoe : targets.rightShoe;
        if (!foot) break;
        at(ctx,foot[0] + sign*24,foot[1]+22,sign*3,()=>{
          ctx.scale(sign,1);
          ['#ff95b2','#ffdc78','#82dfc5'].forEach((ink,i)=>{
            const path = `M2 ${i*5-11}Q31 ${i*5-8} 60 ${i*5-22}`;
            shape(ctx,path,null,ink,4.4);
          });
        },u*Math.abs(trail));
        for (const [sx,sy] of [targets.leftShoe,targets.rightShoe]) {
          const a = p.travel/8;
          for (const side of [-1,1]) oval(ctx,sx+16.5*side+4*Math.cos(a),sy+25+4*Math.sin(a),2.65,2.65,'#fffde6');
        }
        break;
      }
      case 'cherry': {
        const blow = pulse(t,1.06,1.22,1.36,1.62);
        at(ctx,mx+15,my-1,4,()=>{
          shape(ctx,'M0 0Q15 3 29 0M6-7Q16-7 19-10',null,'#c3867445',5.5);
          shape(ctx,'M0 0Q15 3 29 0M6-7Q16-7 19-10',null,'#fffeef',3);
        },blow);
        break;
      }
      case 'rose':
        for (let i=0; i<2; i++) {
          const a = ramp(t,1.04+.42*i,2.44+.48*i);
          const from = i ? 365 : 351;
          at(ctx,from+82*a+26*Math.sin(i+4*a),272+127*a*a+12*i,
            153*a+68*i,()=>{
              shape(ctx,'M-11-7Q-1-15 11-7Q10 10-5 12Q-14 4-11-7Z',i?'#ff94a5':'#f25f77','#c44062',1.9);
              shape(ctx,'M-6-6Q-1-9 4-7',null,'#ffd1d4',2.2);
            },4*a*(1-a),.68+.22*Math.sin(10*a),.84);
        }
        break;
      case 'moon': {
        const [hx,hy] = targets.hem;
        for (let i=0;i<3;i++) {
          const light = pulse(t,1.26+i*.27,1.58+i*.27,1.69+i*.27,2.12+i*.27);
          shine(ctx,hx+[-68,-1,66][i],hy+[17,48,2][i],light*.89,i*11);
        }
        break;
      }
      case 'rock': {
        for (let i=0; i<2; i++) {
          const f = ramp(t,.69+.59*i,1.89+.59*i);
          const side = i ? -1 : 1;
          at(ctx,mx+side*(105+35*f),my-74*f-44*f*f,side*(16-20*f),()=>{
            oval(ctx,-4,10,8,6,i?'#e36391':'#a570da','#fffbe9',2.7);
            shape(ctx,'M2 9V-15L16-10L16-2L5-7V9Z',i?'#e36391':'#a570da','#fffbe9',2.5);
          },4*f*(1-f));
        }
        break;
      }
      case 'cloud':
        shine(ctx,x+37,y-49,u*.85,14);
        shine(ctx,x+55,y-66,u*.5,-16);
        break;
      default:
        break;
    }
    ctx.restore();
  }

  return { pose, small, finish };
})();
