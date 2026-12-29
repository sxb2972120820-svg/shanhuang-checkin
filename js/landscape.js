/* 花田与湖岸 · 使用公园的同一份光线，在远山和栅栏之间铺一层小景。
   仅将风叶和一只白帆分到小画布，姿势、季节和相纸取景彼此独立。 */
function rabbitLandscape(painter){
  'use strict';
  const {ramp,path,oval,glow,glint,mist}=painter;
  const tau=Math.PI*2;
  const boxes={
    mill:{x:74,y:167,w:72,h:72},
    lake:{x:255,y:178,w:64,h:69}
  };
  function colors({gold,night}){
    // 先给日色加一点晚霞，再随公园的暮色慢慢收进蓝紫色。
    return (day,dusk,evening)=>{
      const out=[0,2,4].map(i=>{
        const byte=s=>parseInt(s.slice(i,i+2),16);
        const warm=byte(day)+(byte(dusk)-byte(day))*gold;
        return Math.round(warm+(byte(evening)-warm)*night).toString(16).padStart(2,'0');
      });
      return '#'+out.join('');
    };
  }
  function random(seed){
    return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  }
  function at(c,x,y,size,draw,turn=0){
    c.save();c.translate(x,y);c.scale(size,size);c.rotate(turn);draw();c.restore();
  }
  function dabs(c,rand,x,y,w,h,n,tones,size=1){
    for(let i=0;i<n;i++){
      const k=rand()*tau,r=Math.sqrt(rand());
      const dx=x+w*r*Math.cos(k),dy=y+h*r*Math.sin(k);
      const ink=tones[Math.floor(rand()*tones.length)];
      oval(c,dx,dy,(.3+rand())*size,(.48+rand()*1.2)*size,ink,rand()*2-1);
    }
  }
  // 近岸和花田淡入原画的树影与坡面。中间的小画布只在换景和变光时存在。
  function hillside(g,draw){
    const scale=g.getTransform();
    const px=Math.min(5,Math.max(1,Math.ceil(Math.hypot(scale.a,scale.b))));
    const tab=document.createElement('canvas');
    const x=28,y=160,w=344,h=115;
    try{
      tab.width=w*px;tab.height=h*px;
      const c=tab.getContext('2d');
      if(!c)return;
      c.setTransform(px,0,0,px,-x*px,-y*px);
      c.lineJoin=c.lineCap='round';
      draw(c);
      // 短笔触只落在已经着色的部分，不盖掉原画的树叶。
      c.globalCompositeOperation='source-atop';
      const rand=random(233);
      for(let i=0;i<1060;i++){
        oval(c,42+rand()*313,197+rand()*70,.42+rand()*1.2,.23+rand()*.39,
          i%3?'#fffde625':'#61598012',-rand()*.89);
      }
      c.globalCompositeOperation='destination-in';
      function mask(a,b,stops){
        for(const [k,v]of stops)a.addColorStop((k-b[0])/b[1],'rgba(0,0,0,'+v+')');
        c.fillStyle=a;c.fillRect(x,y,w,h);
      }
      mask(c.createLinearGradient(x,0,x+w,0),[x,w],[[28,0],[53,.04],[66,.36],[93,.97],[120,1],[294,1],[316,.8],[348,.04],[372,0]]);
      mask(c.createLinearGradient(0,y,0,y+h),[y,h],[[160,0],[171,.96],[211,1],[239,.97],[248,.81],[256,.44],[266,0]]);
      g.drawImage(tab,x,y,w,h);
    }finally{tab.width=tab.height=1;}
  }
  function lightMist(c,L){
    mist(c,L.night,85,139,.89,.74);
    mist(c,L.night,309,170,.53,.55);
    mist(c,L.night,244,184,.4,.4);
    if(L.night>.2){
      c.save();c.globalAlpha*=L.night*.82;
      for(const [x,y,s] of [[81,148,.6],[126,126,.35],[277,162,.53]]){
        glow(c,x,y,8,'#fff7cf',.26);glint(c,x,y,s,'#ffeac4');
      }
      c.restore();
    }
  }
  function vanes(c,L,x,y,s,angle){
    const color=colors(L);
    const wood=color('af7460','ac5743','776787');
    const linen=color('fffaf0','fff4dc','e1def9'),rib=color('e7c093','f3bf96','b7b3d6');
    const stripe=color('ec8e86','e87b6e','c8839c');
    const nut=color('c95767','ba5554','9d627c');
    at(c,x,y,s,()=>{
      for(let d=0;d<4;d++){
        c.rotate(Math.PI*.5);
        path(c,'M0 1V-33.4',null,wood,1.65);
        path(c,'M.2 -8L6.2 -12L8.7 -32.5Q4.2 -34.7 0 -33Z',
          ramp(c,0,-33,6,25,[linen,linen,rib]),wood,.75);
        path(c,'M.2 -30L8.4 -29L8.1 -26L.2 -27Z',stripe);
        path(c,'M.3 -23L7.6 -22M.3 -18L7 -17M.3 -13L6 -12',null,wood+'86',.68);
        path(c,'M0 -6L0 -32',null,linen,1);
        path(c,'M4.1 -32L3.2 -11',null,rib,.72);
      }
      oval(c,0,0,4.8,4.8,wood);
      oval(c,0,0,4.1,4.1,linen);
      oval(c,.1,0,3,3,nut);
      oval(c,-.7,-1.1,.93,.73,'#ffefcf');
    },angle);
  }
  function mill(c,L,x,y,s){
    const color=colors(L);
    const roof=color('d66867','c65b55','834f6d'),tile=color('ffaf8f','ff956f','b76e87');
    const wall=color('fff3da','ffdeb4','a7a2c6'),shade=color('deb49a','db9467','716a9b');
    const lit=color('fffefa','ffeda8','ffd985'),brown=color('a3755e','a3614e','5b526f');
    const frame=color('995951','8f483c','554259');
    const pane=color('96c1c7','ffd584','ffcb7f'),cap=color('fff6d7','fff5dd','d6d3e7');
    const frost=L.season==='winter';
    at(c,x,y,s,()=>{
      oval(c,4,46,32,4,shade+'78');
      path(c,'M-12 0L-19 45Q0 49 20 45L12 1Z',ramp(c,-18,2,38,3,[wall,cap,wall,shade]),brown,1);
      path(c,'M-13 5Q0 8 13 5L13.6 10Q1 12 -13.7 9Z',brown+'4c');
      path(c,'M4 -5C9 2 11 32 10 46L20 44L12 0Z',shade+'61');
      path(c,'M-16.4 3Q-17 4 -16.9 1L-14 -4C-11 -18 -3 -20 0 -22C6 -19 13 -14 14 -4L17.5 1Q18 4 15 4Q0 8 -16.4 3Z',
        ramp(c,-14,-20,19,19,[tile,tile,roof]),frame,1);
      path(c,'M-12 -6Q-1 -3 12 -6M-9 -12Q-2 -9 9 -12M-14 0Q0 4 15 0',null,roof,1.1);
      if(frost)path(c,'M-15 -5Q-10 -19 0 -22Q9 -19 13 -9Q7 -11 4 -10Q0 -7 -5 -11Q-10 -8 -15 -5Z',cap,cap,.75);
      path(c,'M-17 3Q2 7 17 3',null,cap,1.58);
      oval(c,0,-22,1.6,1.6,tile);
      path(c,'M-5 47V36C-5 30 5 30 5 36V47Z',roof,frame,.85);
      path(c,'M-2 45V36M.8 45V36',null,tile,.59);
      oval(c,3,39,.7,.7,lit);
      for(const [wx,wy] of [[-5,13],[5,13],[-10,31],[10,31]]){
        at(c,wx,wy,1,()=>{
          path(c,'M-2.5 4V-1C-2.5 -5.4 2.5 -5.4 2.5 -1V4Z',pane,brown,.85);
          path(c,'M0 -3.6V4M-2.4 0H2.5',null,cap,.61);
          path(c,'M-3.1 4.4H3.1',null,brown,.89);
          if(L.lamps>.02)glow(c,0,-.1,11,'#ffcc77',L.lamps*.52);
        });
      }
      path(c,'M-18 23Q0 26 19 23M-17 19Q1 22 18 19',null,brown,1.1);
      for(let i=-4;i<=4;i++){
        const dy=1.6-i*i*.10;
        path(c,'M'+(i*4)+' '+(dy+19)+'v4',null,cap,1);
      }
      path(c,'M-19 22.8Q0 25.5 20 22.8',null,cap,1.65);
      for(const [xx,yy] of [[7,9],[-10,10],[-10,39],[6,27],[9,25],[-12,26],[11,41]]){
        path(c,'M'+xx+' '+yy+'h3',null,shade+'a3',.85);
      }
    });
  }
  function rotor(c,L){vanes(c,L,110,203,.88,-.62);}
  function wildflowers(c,L){
    const color=colors(L),rand=random(492),winter=L.season==='winter';
    const [hedge,leaf,field,petals,orchard]={
      spring:['a4b986','cad891','ece9a7','fea7b5','f8c0c2'],
      summer:['82b192','abd687','e2e48b','ffdf7f','9ab874'],
      autumn:['c59e77','d6b365','f1cf88','ffa871','f8b16e'],
      winter:['929ec3','c7cde0','fffbf8','fffdfa','eeeef3']
    }[L.season];
    const hill=color(hedge,winter?'cbbccd':'ba9570','545b89');
    const near=color(leaf,winter?'edd6ce':'edad77','696694');
    const light=color(field,winter?'ffe4d2':'ffd494','8a81ad');
    const bloom=color(petals,'ffa585','db98b0');
    const bloomLight=color('fffced','ffefcf','d9d2ff');
    const stem=color('829972','ae8964','656287');
    const crown=color(orchard,'fcb677','9180a6');
    const trees=[[66,244,14],[80,245,9],[132,246,10],[140,246,12.7],[156,249,9],[172,247,7.8],[244,247,10.4],[259,248,9],[297,245,9],[309,243,12],[321,245,8]];
    for(const [x,y,h]of trees){
      path(c,'M'+x+' '+y+'v-'+(h*1.15),null,stem,1.2);
      oval(c,x,y-h,h*.65,h*.72,crown+'cb');
      dabs(c,rand,x,y-h,h*.85,h*.82,42,[crown,bloomLight+'8c',near+'99'],1.4);
    }
    const outline='M42 250C80 234 142 242 197 247Q273 235 316 242Q343 246 358 253Q264 261 206 268C144 261 92 259 42 250Z';
    path(c,outline,ramp(c,0,238,0,19,[hill+'54',near,light,light+'2c']));
    for(let i=0;i<405;i++){
      const x=60+rand()*271;
      const y=244.8+Math.sin((x-132)/43)*3.6+rand()*9.9;
      const width=.8+rand()*2.4;
      oval(c,x,y,width,.6+rand()*.75,[hill,near,light,light][i%4]+'9c',rand()-.4);
    }
    for(let i=0;i<84;i++){
      const x=70+rand()*249;
      const y=245.3+Math.sin((x-132)/46)*3.5+rand()*10;
      if(!winter)path(c,'M'+x+' '+y+'l.5 2.4',null,stem+'bd',.52);
      oval(c,x,y,.5+rand()*.76,1.08,[bloomLight,bloom,light,bloomLight][i%4],rand()*3);
    }
    if(winter){
      path(c,'M76 248Q111 241 146 251M251 251Q284 242 314 247',null,bloomLight+'9d',1.4);
    }
  }
  function meadow(c,L,floating){
    lightMist(c,L);
    hillside(c,band=>{
      mill(band,L,110,203,.94);
      mill(band,L,283,221,.52);
      wildflowers(band,L);
      vanes(band,L,283,221,.52,.39);
    });
    if(!floating)rotor(c,L);
    const lit=colors(L)('fffafa','ffdea7','f6d7a5');
    for(const [x,y,z] of [[70,195,.59],[296,195,.45],[122,165,.34],[252,217,.49]]){
      glow(c,x,y,8,lit,.33);glint(c,x,y,z,lit);
    }
  }
  function sail(c,L,x,y,s,turn){
    const color=colors(L),gold=color('fff9cc','fff796','ffd984');
    const white=color('fffefa','fff4df','f3efff'),back=color('cae1e3','fcbda2','b5b3e6');
    const rose=color('ec787b','dc6162','c8718d'),ink=color('b77570','ac6259','775f84');
    const hull=color('78aeac','d98765','7485b5');
    at(c,x,y,s,()=>{
      c.save();
      c.globalAlpha*=.56;
      for(const [dx,dy,w,a]of [[0,1,22,.87],[-6,3,9,.52],[7,4,8,.36],[-2,6,8,.45],[-1,8,5,.34]]){
        c.save();c.globalAlpha*=a;
        oval(c,dx,dy,w,.7,dy>1?white:hull);
        c.restore();
      }
      c.restore();
      path(c,'M-1 -3V-46',null,ink,1.24);
      path(c,'M-1 -47Q5 -49 12 -43Q6 -42 -1 -41Z',rose,ink,.67);
      oval(c,-1,-47,1.1,1.1,gold);
      path(c,'M-3 -39Q-15 -29 -18 -10Q-10 -8 -3 -9Z',
        ramp(c,-18,-23,15,0,[white,white,back]),ink,.69);
      path(c,'M1 -39Q16 -27 19 -11Q11 -13 1 -9Z',
        ramp(c,1,-36,15,25,[white,white,back]),ink,.72);
      path(c,'M1 -35Q11 -23 11 -13M-4 -35Q-11 -23 -12 -12',null,back,1);
      path(c,'M-17 -14Q-9 -11 -3 -13L-3 -11Q-10 -9 -18 -12Z',rose+'c9');
      path(c,'M1 -15Q9 -18 18 -15L19 -12Q9 -15 1 -12Z',hull+'c7');
      // 主帆上的小桃心和练完啦按钮相呼应。
      path(c,'M6 -24Q4 -27 3 -24Q3 -22 6 -20Q10 -23 9 -24.5Q8 -26 6 -24Z',rose+'ed');
      path(c,'M-10 -6L-7 -10H4L9 -6Z',white,ink,.8);
      path(c,'M-5 -9H2V-6H-5Z',color('83b2b5','fff099','ffd984'));
      path(c,'M-22 -7Q-4 -5 23 -8Q18 -2 13 0H-13Z',hull,ink,.88);
      path(c,'M-18 -5Q-2 -3 19 -6',null,white,1.35);
      path(c,'M-20 1Q-15 -.5 -6 1L6 .4L20 1.5',null,white+'cc',1.25);
      if(L.lamps>.03){
        glow(c,-1,-8,11,'#ffdc8a',.7*L.lamps);
        glow(c,-1,-43,4,'#ffd185',.32*L.lamps);
      }
    },turn);
  }
  function vessel(c,L){sail(c,L,286,234,1,.055);}
  function coast(c,L){
    const color=colors(L),rand=random(124);
    const [a,b,d]={
      spring:['d5ecca','a8cfca','b3ced4'],
      summer:['bee4cd','8ccac0','9bced2'],
      autumn:['fae1b2','ceb28d','a5c8d3'],
      winter:['e3e7f1','c3cddd','a5c9e5']
    }[L.season];
    const far=color(a,'ffd5bc','8f8ebb'),bank=color(b,'d49888','555d89');
    const rim=color('f9ffff','fff8ca','c8c4ed'),foam=color('fffbf0','ffe4aa','bcd9f5');
    const shore=color(d,'e8a2a0','575f99'),near=color('87c4c7','d88a9d','404e84');
    const silver=color('fffee4','fff79d','ffe8b1');
    const lake='M31 233C71 211 94 207 126 218C159 228 166 232 198 232C223 231 271 202 307 214C329 219 350 228 373 231L373 244C308 245 265 255 227 265Q199 273 151 262C102 247 66 250 31 243Z';
    c.save();
    c.clip(new Path2D(lake));
    c.fillStyle=ramp(c,0,210,0,52,[far+'90',far,bank,bank]);
    c.fillRect(28,195,344,80);
    path(c,'M32 223Q91 211 148 231Q168 235 221 232Q288 210 370 231V267H32Z',bank+'b8');
    const shoreLine='M46 242C95 219 108 223 147 235Q194 248 240 232C268 222 288 224 361 237L360 266H45Z';
    path(c,shoreLine,near+'83');
    for(let i=0;i<175;i++){
      const x=60+rand()*280,h=rand()*5;
      const y=229+8*Math.sin((x-120)/39)+rand()*4;
      oval(c,x,y,1+rand()*3,1+h,[far,bank,near][i%3]+'84');
    }
    const edge='M32 228C92 230 113 229 158 233Q182 235 207 234C249 229 312 226 370 231V272H32Z';
    path(c,edge,ramp(c,0,227,0,33,[rim,shore,near,shore]),rim+'b4',1.7);
    c.clip(new Path2D(edge));
    for(let j=0;j<256;j++){
      const x=59+rand()*282,y=227+rand()*34;
      const w=rand()*4+.25,h=.2+rand()*.48;
      oval(c,x,y,w,h,[foam+'52',shore+'9b',near+'60',rim+'88'][j%4],rand()*.12-.06);
    }
    // 金色与月色来自上方同一束光，倒影只落在水面内。
    const moon=L.night,brightness=.16+L.gold*.39+moon*.42;
    const cx=(200-102*L.direction)*(1-moon)+302*moon;
    c.save();c.globalAlpha*=brightness;
    glow(c,cx,232,36,silver,.69);
    for(let j=0;j<27;j++){
      const dy=j*.89;
      oval(c,cx+(rand()-.5)*(14+dy),228+dy,rand()*5+1,.33+rand()*.46,silver);
    }
    c.restore();c.restore();
    for(const side of [-1,1]){
      const x=side<0?78:322;
      dabs(c,rand,x,237,16,3,48,[far+'c7',bank,rim+'91'],1.3);
    }
    // 浅水藏在草丛后，弧线越往中央越低。
    c.save();
    const sand=color('faf0d4','ffe5bc','bbb1cd');
    const quill=color('8fa88d','a7956d','626292');
    path(c,'M34 237C87 239 118 246 161 257Q197 268 234 256Q310 233 368 237V268H34Z',
      ramp(c,0,237,0,31,[sand,far,bank]),sand,1.45);
    for(let i=0;i<173;i++){
      const x=44+rand()*312,l=Math.pow(Math.max(0,1-Math.abs(x-195)/151),1.5);
      const y=240+22*l+rand()*5;
      if(i%3===1)path(c,'M'+x+' '+(y+2)+'q0 -3 '+(rand()*4-2)+' -'+(2+rand()*5),null,quill,.55);
      oval(c,x,y,1.2+rand()*2,.6+rand(),[quill,rim,bank,far][i%4]+'b2',rand()*1.4-.7);
    }
    c.restore();
    sail(c,L,109,237,.57,-.1);

    for(const [x,y,s]of [[128,237,.36],[97,235,.43],[253,243,.42],[274,247,.42],[312,232,.36],[226,250,.39]]){
      glint(c,x,y,s,silver);
    }
  }
  function water(c,L,floating){
    lightMist(c,L);
    hillside(c,band=>coast(band,L));
    if(!floating)vessel(c,L);
    const color=colors(L);
    const rim=color('f9ffff','fff8ca','c8c4ed'),bank=color('9ebfbc','d49888','9381b2');
    c.save();
    c.globalAlpha*=.83-.63*L.night;
    for(const [x,y,s]of [[94,170,.94],[125,156,.58],[255,181,.64]]){
      at(c,x,y,s,()=>{
        path(c,'M-10 -3Q-3 -5 0 1Q3 -6 11 -6Q3 -4 0 4Q-5 -2 -10 -3Z',rim,bank,.8);
      },-.05);
    }
    c.restore();
  }
  return {
    mill:{box:boxes.mill,still:meadow,move:rotor},
    lake:{box:boxes.lake,still:water,move:vessel}
  };
}
