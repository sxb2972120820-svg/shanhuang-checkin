/* 公园的小伙伴 · 十二张小动物分层原稿。原点在两脚之间，耳尖、尾巴和小物都按各自关节活动。 */
const rabbitFauna=(()=>{
  'use strict';
  const names={
    bird:'小团雀',cat:'三花猫',shiba:'小柴犬',panda:'大熊猫',duck:'小黄鸭',squirrel:'花栗鼠',
    fox:'雪狐',capy:'水豚',lamb:'小绵羊',fawn:'梅花鹿',otter:'小海獭',penguin:'小企鹅',hedgehog:'小刺猬',
    none:'不带伙伴'
  };
  const ids=Object.keys(names).filter(id=>id!=='bird'&&id!=='none');
  const tau=Math.PI*2;
  const cocoa='#754b47',black='#4b3034',rose='#f79692',flour='#fff8e9',cream='#ffedcd';
  const palette={
    cat:['#fffdf5','#fee9d5','#99624a'],shiba:['#ffc778','#d98642','#8e4e32'],
    panda:['#fffefa','#f9e5d5','#655156'],duck:['#fff69b','#ffcc52','#b97537'],
    squirrel:['#fab572','#c97641','#87492e'],fox:['#fffffc','#e9e7f3','#716477'],
    capy:['#e4b48a','#bc7855','#794637'],lamb:['#fffef0','#ffe7ca','#9f6453'],
    fawn:['#eeb285','#cb764c','#8e503c'],otter:['#d99a70','#a76243','#6f4037'],
    penguin:['#758ab2','#45435f','#423851'],hedgehog:['#fff0ca','#ffd5a1','#845244']
  };
  function motions(t) {
    const move=(a,b)=>{
      const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
      return u*u*(3-2*u);
    };
    const arc=(a,b,c,d)=>move(a,b)-move(c,d);
    const peak=(a,b,c)=>arc(a,b,b,c);
    const greet=arc(.14,.85,1.55,2.52);
    const blink=Math.max(arc(.36,.465,.5,.615),arc(2.12,2.23,2.25,2.37));
    const rock=arc(.27,.73,1.75,2.4);
    const bounce=peak(.24,.73,1.25)+.6*peak(1.23,1.57,1.93);
    const fan=Math.sin(t*tau*1.86)*arc(.08,.42,1.78,2.53);
    const eat=.5*(1-Math.cos((t-.64)*tau*2.24))*arc(.52,.74,1.48,1.87);
    const ear=peak(.24,.59,.82)+.51*peak(1.45,1.71,2.04);
    return {greet,blink,rock,bounce,fan,eat,ear};
  }
  function draw(g,id,month,t,x,y,width,flip=false,shadow=true) {
    if (id==='none') return;
    if (id==='bird') {
      g.save();
      g.translate(x,y);
      const k=width/136;
      g.scale(flip?-k:k,k);
      g.translate(-214,-218);
      rabbitFlowers.birdAt(g,month,t,shadow);
      g.restore();
      return;
    }
    if(!ids.includes(id))return;
    const {line,wash,shape,pen,oval,disk,place,leaf}=rabbitFlowers.brush(g);
    const [top,mid,rim]=palette[id];
    const {greet:a,blink,rock,bounce,fan,eat,ear}=motions(t);
    const cat=id==='cat',dog=id==='shiba',panda=id==='panda',squirrel=id==='squirrel';
    const fox=id==='fox',capy=id==='capy',lamb=id==='lamb',duck=id==='duck';
    const fawn=id==='fawn',otter=id==='otter',penguin=id==='penguin',hog=id==='hedgehog';
    const deep=penguin?'#393650':panda?'#45394a':rim;
    const creamFur=lamb?'#ffe8ca':flour;
    const eyes=Math.max(blink,(fox||lamb||capy||panda)?rock:0);
    const shift=(penguin?5*fan:cat?-3*a:0)+(fox?-17:squirrel||cat||dog?-7:0);
    const small=duck||penguin;
    const base=(penguin||duck?3:1.5)*bounce;
    const faceY=capy?-90:hog?-80:penguin?-82:duck?-90:lamb?-88:fawn?-87:-91;
    const lean=cat?-5*a:dog?7*a:fawn?6*rock:capy?-2*a:fox?-5*a:otter?4*a:-3*rock;
    const jawY=faceY+(capy?8:fox?13:lamb?8:fawn?17:hog?7:squirrel?3:0)*rock+eat*(squirrel||panda?3.2:0);
    const wool=line(0,-52,6,44,top,top,mid);
    const white=wash(-7,-22,70,'#ffffff','#fff9ec','#ffe4cb');
    const ink=(p,color=deep,w=3)=>pen(p,color,w);
    function earPair() {
      for (const s of [-1,1]) {
        const twitch=ear*(s>0?5:11);
        if (cat||dog||fox) {
          place(32*s,-20,s*(fox?14:7)+twitch,s,1,()=>{
            const fur=cat&&s<0?'#595262':cat?'#ef9e55':fox?'#f9f9ff':top;
            shape('M-23 -5Q-11 -43 11 -51Q25 -55 25 -5L11 15Z',
              line(-15,-40,16,6,fur,cat&&s<0?'#4c464e':fox?'#f0ebff':mid),rim,3.5);
            shape('M-9 -10Q0 -33 12 -37Q19 -34 16 -7Z',line(5,-35,8,-8,'#eb8c88','#ffc3af'));
            ink('M-6 -6L2 -15L3 -8L9 -14L11 -8',flour,3);
          });
        } else if(panda) {
          place(40*s,-29,s*twitch,1,1,()=>{
            disk(0,-5,22,line(-17,-16,8,16,'#75657b','#474151','#31273b'),deep,3);
            oval(0,-7,12,10,'#896f7d');
            ink('M-14 -16q5-7 13-6','#b199a6',3.2);
          });
        } else if(fawn||lamb) {
          if (fawn) place(23*s,-33,s*(4+twitch*.28),s,1,()=>{
            ink('M0 12Q-4 -14 7 -34M0 -19L-9 -31','#794831',11);
            ink('M0 12Q-4 -14 7 -34M0 -19L-9 -31','#bf7f58',6);
          });
          place(46*s,-14,s*(fawn?-6:20)-twitch,s,1,()=>{
            shape('M-12 0C-3 -21 22 -32 35 -24Q37 12 2 18Z',line(2,-25,20,14,top,mid),rim,3.3);
            shape('M0 2Q10 -17 25 -17Q24 -1 3 7Z','#f3a69a');
            ink('M7 0Q16 -11 21 -11','#ffd3b2',2.2);
          });
        } else if (!small) {
          const r=squirrel?17:capy?11:13;
          place((squirrel?36:capy?30:46)*s,squirrel?-35:capy?-29:hog?-26:-19,s*(twitch+7),1,squirrel?1.32:1,()=>{
            disk(0,0,r,top,rim,3.3);disk(0,1,r*.63,capy?'#9c5e45':'#f5a799');
          });
        }
      }
    }

    function behind() {
      if (cat) {
        place(42,-25,fan*10,1,1,()=>{
          const tail='M-4 5C40 12 58 -22 43 -44Q34 -57 30 -40';
          ink(tail,rim,22);ink(tail,'#fff5dd',15);
          ink('M41 -48Q33 -55 30 -40','#66545b',15);
          ink('M39 -6Q47 -12 47 -23','#e89959',15);
          ink('M45 -13L49 -20','#ffc577',3);
        });
      }
      if (dog) place(49,-23,fan*13,1,1,()=>{
        shape('M-4 3C53 7 53 -56 17 -49C-10 -44 -8 -12 14 -15Q0 -9 -6 -13Z',
          line(8,-42,18,8,cream,top,mid),rim,3.5);
        ink('M14 -15q14-4 5-16',rim,3);
        ink('M10 -39Q34 -49 37 -30',flour,5.4);
      });
      if(squirrel) place(28,-18,fan*3.4,1,1,()=>{
        shape('M-1 5C58 24 84 -30 73 -72C63 -117 10 -103 16 -70Q19 -56 38 -56Q17 -43 28 -26Z',
          line(15,-90,75,3,'#ffd38b',mid,'#bc6849'),rim,3.5);
        ink('M24 -83C63 -110 97 -38 43 -8','#864532',10);
        ink('M27 -88C62 -103 84 -45 55 -17','#ffe3a0',5);
        ink('M49 -76Q65 -60 56 -41','#a45639',5);
      });
      if(hog) {
        place(11,-66,rock*8,1,1,()=>{
          const path=new Path2D();
          for(let i=0;i<40;i++){
            const a=i*tau/40,r=i%2?.92:1.03;
            const x=85*Math.cos(a)*r,y=65*Math.sin(a)*r;
            if(i)path.lineTo(x,y);else path.moveTo(x,y);
          }
          path.closePath();
          shape(path,linearBack(),rim,3.6);
          for(let i=0;i<15;i++){
            const m=2.8+i*.258;
            place(68*Math.cos(m),48*Math.sin(m),m*57.3+90,1,1,()=>{
              ink('M0 -7L0 6',i%2?'#ffd694':'#ffeabd',3.6);
              if (i%3)ink('M-6 -4L-6 1','#925142',2.5);
            });
          }
        });
      }
      function linearBack(){return line(-13,-58,40,61,'#efaf73','#bf7452','#925745');}
      if(penguin)place(35,-42,-fan*11,1,1,()=>{
        shape('M-4 -12Q25 -32 52 -8L41 9Q23 -9 -4 8Z','#e87173','#86464e',3);
        ink('M38 -14L32 -1M44 -11L38 1','#ffdbbe',4);
      });
    }

    function torso() {
      const fat=capy||otter||penguin||panda;
      const bottom=dog?'#ffe5bd':cat?flour:penguin?'#5c6989':panda?'#554658':mid;
      const arms=blackFur();
      const bodyPath=fat?'M-41 -68C-62 -31 -54 1 -12 -2L13 -2Q65 -4 45 -63Q38 -88 -41 -68Z':
        'M-35 -72C-53 -37 -46 -4 -19 -4Q1 0 24 -5Q54 -12 36 -64Z';
      shape(bodyPath,line(-12,-65,18,5,top,bottom,mid),rim,3.4);
      if (lamb) {
        for(let j=0;j<9;j++){
          const an=-1.1+j*.62;
          disk(37*Math.cos(an),-36+24*Math.sin(an),18,flour,rim,3.2);
        }
        oval(0,-36,48,37,flour);
      }
      if(!duck&&!capy) oval(0,-32,fat?38:31,29,line(0,-57,0,-5,'#ffe6c3',creamFur,'#ffe6c8'));
      if(penguin) oval(0,-33,39,30,'#fef9e9');
      if(duck) {
        shape('M-47 -43Q-21 -54 31 -49Q45 -52 62 -69Q66 -30 38 -16Q14 -3 -19 -7Q-49 -7 -47 -43Z',
          line(5,-53,8,-4,top,mid),rim,3);
        oval(-9,-26,27,16,'#fff2b4');
      }
      for(const s of [-1,1]) {
        const moving=small&&s<0;
        if(fawn)continue;
        const col=small?'#ffae46':(cat||fox||hog||dog)?flour:arms;
        place((small?22:fat?35:29)*s,-10-(moving?5*bounce:0),s*(-7+3*bounce),s,1,()=>{
          if(small) {
            shape('M-14 3Q-18 -12 -4 -12Q11 -15 16 -8Q29 6 9 7H-7Z',col,'#a66138',3);
            ink('M13 -4L10 -8M6 -5V-9','#ffd576',2.8);
          } else {
            oval(0,-4,15,14,col,deep,3.4);
            if(!panda&&!otter)ink('M-4 6L-5 2M3 6V2',rim,2);
          }
        });
      }
      if (dog||cat||lamb||penguin) {
        const y=penguin?-49:lamb?-43:-46;
        const collar=dog?'#f18570':lamb?'#69b9a4':penguin?'#e46b76':'#f5a1a7';
        place(0,y,0,1,1,()=>{
          shape('M-45 -13Q0 7 44 -13L44 2Q3 25 -45 1Z',collar,deep,3);
          if (penguin){
            ink('M-31 -3L-34 3M-16 0L-17 7M0 3V10M17 0L18 7M32 -3L34 4','#ffdfc0',5);
          } else if(dog) {
            shape('M-23 2L-1 24L21 3Q2 8 -23 2Z',collar,deep,2.8);
            ink('M-12 7L-2 16L10 7',flour,2.8);
          } else place(0,7,fan*13,1,1,()=>{
            disk(0,6,10,line(-6,0,7,13,'#fff2bf','#ffc451','#ee9557'),'#ac6139',2.8);
            ink('M-7 5H7M0 8V13','#985534',2.2);
            oval(-3,1,3.3,1.5,'#ffffde');
          });
        });
      }
    }
    function blackFur(){
      return panda?'#504655':otter?'#895644':squirrel?'#d78553':dog?'#e8924e':
        penguin?'#4b506b':lamb?'#ae6f55':capy?'#b97851':fawn?'#c0744a':mid;
    }
    function cheeks() {
      // 眼眶、额纹和毛色分界均裁剪在这只动物自己的脸上。
      if(cat) {
        shape('M-70 -65H-4Q-4 -14 -54 -7L-81 13Z','#676071');
        shape('M9 -64Q2 -29 39 -15Q55 -10 73 -1V-61Z','#eea35a');
        ink('M-37 -41Q-35 -32 -29 -27M-26 -46L-21 -38','#534550',4.1);
        ink('M38 -30Q48 -37 48 -47M24 -34L32 -47','#ca773e',4.4);
      }
      if(dog||fox) {
        shape('M-75 -21C-21 -23 -27 5 0 2Q27 -18 69 -15L79 58H-77Z',
          line(-8,-12,2,42,'#fff2db','#fff9f0',fox?'#f3e7ec':'#ffe5be'));
        if(fox) {
          ink('M-48 -15Q-26 -7 -15 10M47 -15Q25 -7 16 10','#cbd3e7',3.6);
          ink('M-7 -33L-1 -20L7 -34','#e5e4f2',4.2);
        }
      }
      if(squirrel) {
        shape('M-54 -28Q-14 -26 -13 4Q-47 11 -60 -6Z',cream);
        shape('M54 -28Q14 -26 13 4Q47 11 60 -6Z',cream);
        ink('M0 -46L0 -17M-16 -46L-10 -26M16 -46L10 -26','#934b32',7);
        ink('M-8 -42L-5 -27M8 -42L5 -27','#ffe3ac',4.1);
        oval(-31,22,27,19,cream);oval(31,22,27,19,cream);
      }
      if (penguin) {
        shape('M0 -12C-33 -48 -65 -4 -43 27Q0 65 43 27C65 -4 32 -48 0 -12Z',white);
      }
      if(fawn) {
        shape('M-52 16C-29 8 -9 2 2 9Q26 4 53 16L45 55H-46Z','#fff1d9');
        for(const s of [-1,1])for(const [x,y,k] of [[13,-29,4],[26,-23,3.7],[34,-11,2.9]])oval(x*s,y,k,k+1,'#fff6db');
      }
      if(otter||hog)oval(0,17,otter?48:44,35,cream);
      if(capy)oval(-1,13,31,19,'#985339');
      for (const s of [-1,1]){
        if(panda)oval(25*s,4,16,20,'#574b58',null,0,31*s);
        if(dog)oval(25*s,-14,8,4.9,'#fff8db',null,0,12*s);
        if(capy)ink('M'+(30*s)+' -8l'+(9*s)+' -2','#865036',2.9);
      }
    }

    function face() {
      const ell=capy?'M-59 -6C-54 -43 -10 -45 18 -41C55 -38 64 -10 56 17C47 47 -56 46 -59 12Z':
        fox?'M-62 -2Q-58 -40 -6 -44Q51 -48 62 -5L71 3L60 7L65 14Q26 47 0 46Q-39 42 -65 14L-59 8L-71 4Z':
        fawn?'M-48 -7Q-41 -48 0 -46Q42 -48 48 -6Q58 44 0 46Q-57 41 -48 -7Z':
        hog?'M-46 -26C-6 -56 58 -37 56 0Q54 38 0 37Q-67 39 -46 -26Z':
        'M-57 -8C-49 -55 41 -59 56 -9Q72 45 0 45Q-70 44 -57 -8Z';
      const p=new Path2D(ell);
      earPair();
      const fur=lamb?line(0,-34,0,44,'#f7ceac','#ffe4c5','#efbc9a'):
        penguin?line(0,-56,0,38,'#828dbb','#4b506c','#38334b'):wool;
      shape(p,fur,deep,3.6);
      g.save();g.clip(p);cheeks();g.restore();
      if(lamb) {
        const parts=[[-48,-23,16],[-32,-39,20],[-10,-45,22],[14,-46,19],[34,-39,20],[49,-21,17]];
        for(const [x,y,r] of parts)disk(x,y,r,flour,deep,3.1);
        shape('M-56 -32L-30 -51L18 -54L49 -31L50 -20Q7 -40 -42 -17Z',flour);
        ink('M-24 -36C-32 -52 -5 -55 -8 -40Q-11 -33 -17 -38','#e3ad8a',2.9);
        ink('M15 -38Q24 -28 35 -35','#edc49e',3);
      }
      if(!lamb&&!cat&&!penguin)ink('M-31 -24Q-26 -28 -22 -29','#fff9dc93',4.5);
      for (const s of [-1,1]) {
        const ex=s*(capy?36:fawn?21:panda?24:small?22:26), ey=capy?2:lamb?9:hog?2:small?7:4;
        oval(s*(capy?43:fawn?36:39),ey+13,10.7,5.7,panda?'#fc9c89':'#fa928bc9');
        const dim=capy?.74:0;
        if(eyes>.78||capy&&a>.12) {
          place(ex,ey,0,s,1,()=>{
            ink(capy?'M-6 1l12 0':'M-6 2Q0 -5 6 1',panda?'#fce7d2':black,3.5);
          });
        } else {
          const ht=8.1*(1-Math.max(dim,eyes));
          oval(ex,ey,capy?7.5:panda?7.1:6.2,ht,black,panda?'#8e7a77':null,.9);
          if (ht>4) {
            disk(ex-1.9,ey-2.8,2.25,'#fffef2');
            disk(ex+2,ey+3,1,'#ffdebf');
          }
        }
        if(cat||otter)place(s*34,19,0,s,1,()=>{
          ink('M0 -3L22 -6M2 1L21 4',cocoa,1.8);
        });
      }
      if(duck||penguin) {
        place(0,17,fan*3,duck?1:.68,duck?1:.91,()=>{
          shape('M-14 2Q1 -10 14 1Q14 12 1 13Q-12 11 -14 2Z','#efa04b','#a55b3d',2.6);
          shape('M-15 2C-13 -7 -2 -7 4 -6Q11 -6 16 2Q11 8 0 6Q-10 8 -15 2Z','#ffb750','#a45c3a',2.4);
          ink('M-7 -2L-2 -3','#fff5a5',2.5);
        });
      } else if(capy) {
        oval(-8,10,4,2.6,'#583633',null,0,35);
        oval(8,10,4,2.6,'#583633',null,0,-35);
        ink('M0 14V20m-9 2q6 2 9-2 3 4 9 2','#593530',2.4);
      } else {
        const nose=cat?'#d57672':black;
        if (dog||fox||squirrel||panda||otter||fawn)oval(0,21,fawn?22:18,14,creamFur);
        place(0,lamb?17:hog?12:14,0,dog||hog||otter?1.18:.96,1,()=>{
          if((dog||cat)&&a>.05) {
            place(0,9,0,1,a,()=>{
              shape('M-7 0Q0 -6 7 0C9 15 -9 15 -7 0Z','#fa8a8a',black,2.2);
            });
          }
          ink('M-11 5Q-6 12 0 4Q6 12 11 5M0 5L0 1',black,2.7);
          shape('M-6 -2Q-7 -6 0 -6Q7 -6 6 -2Q0 7 -6 -2Z',nose,black,1.4);
          disk(-2,-3.2,1,'#fff2e2');
        });
      }
    }

    function topping() {
      if(capy)place(-2,-45,fan*13,1,1,()=>{
        oval(0,0,18,16,line(-8,-13,12,10,'#ffd769','#ff9b30','#f37c30'),'#a55839',2.8);
        ink('M-11 -2Q-9 -9 -4 -9','#fff8ac',3.4);
        leaf(0,-12,66,21,12,'green');ink('M0 -11L-3 -19','#659552',3.4);
      });
      if(duck||lamb||cat||fawn||fox) {
        const p=cat?[38,-30,8]:lamb?[39,-40,13]:fawn?[36,-25,10]:fox?[44,-23,11]:[24,-38,12];
        place(p[0],p[1],fan*6,p[2]/11,p[2]/11,()=>{
          leaf(0,0,64,23,14,'lilypad');
          if(duck){
            leaf(0,0,-46,18,11,'green');
            ink('M1 4Q4 -5 -1 -12','#518e67',2.8);
          } else {
            for(let i=0;i<5;i++) {
              const a=i*tau/5;
              oval(8*Math.cos(a),8*Math.sin(a),6,6,fox?'#bbbdf8':cat||fawn?'#ff98a6':flour,
                fox?'#7169a3':cat||fawn?'#bd6167':'#c68357',1.5);
            }
            disk(0,0,5.2,'#ffcf5c','#b9733e',1.5);
          }
        });
      }
      if(hog)place(3,-49,fan*6,1,1,()=>{
        disk(-8,0,10,'#f17e83','#9b474a',2);
        disk(5,-7,11,'#ffac95','#9b474a',2);
        leaf(1,-13,52,23,15,'fern');
        disk(3,-10,3,'#fff1cd');disk(-11,-3,2.3,'#fff1cd');
      });
    }
    function arms() {
      if (fox) {
        place(50-12*rock,-7-4*rock,38-41*rock+fan*2.9,.91,.9,()=>{
          shape('M-19 9C24 12 59 -47 31 -67C10 -83 -30 -69 -26 -39Q-44 -37 -60 -46Q-52 -8 -19 9Z',
            line(13,-57,41,-8,'#d3d4ee','#ecf1ff','#b6c6df'),deep,3.4);
          shape('M-6 -58Q-25 -58 -26 -39Q-44 -37 -60 -46Q-49 -15 -22 -5L-27 -18L-5 -11L-9 -25L5 -26Z',flour);
          ink('M11 -61Q38 -59 35 -35','#fffefe',4.2);
        });
        return;
      }
      if (penguin||duck) {
        for(const s of [-1,1]){
          const turn=s<0?41*a+12*fan:14*a;
          place(39*s,-39,s*(-turn-18),s,1,()=>{
            shape(duck?'M-6 -6Q12 -9 18 12Q26 30 6 20Q-6 14 -6 -6Z':
              'M-9 -11Q12 -15 19 22C23 46 -17 18 -9 -11Z',
              duck?top:line(0,-11,15,33,mid,'#515778'),deep,3.1);
            if(duck)ink('M7 4Q12 8 12 14','#ffc349',3);
          });
        }
        return;
      }
      if (squirrel||panda||otter) {
        place(0,-29-(panda||squirrel?19*a+3.6*eat:9*bounce),squirrel?fan*6:otter?fan*7:-4*a,1,1,()=>{
          if(squirrel) {
            shape('M-16 -6Q-18 14 -2 20Q17 14 15 -5Z',
              line(-13,1,11,8,'#ffe0a2','#db854c'),'#854329',3.1);
            oval(0,-10,19,10,'#955332','#743821',2.8);
            ink('M1 -16Q0 -22 6 -26','#6b422b',4.4);
            ink('M-11 -9L-7 -14M-2 -9L3 -13M7 -8L11 -11','#e9ae63',2.9);
          } else if (panda) {
            place(0,-6,26+fan*6,1,1,()=>{
              ink('M-25 27L24 -21','#417456',11);ink('M-25 27L24 -21','#95c65b',6);
              ink('M-15 11l6 6M7 -10l6 6','#427449',3);
              leaf(12,-10,62,36,14,'fern');leaf(14,-12,15,32,15,'green');
              leaf(-2,4,-37,30,14,'lilypad');
            });
          } else {
            shape('M-8 16C-21 5 -28 -9 -15 -11Q-7 -22 -1 -15Q7 -24 12 -15Q22 -15 20 -6Q23 4 8 16Z',
              line(-5,-14,4,18,'#ffd6d7','#f596a0'),'#a34857',3);
            ink('M0 13L-12 -7M1 12L-1 -11M3 12L11 -9','#fff2db',2.7);
            disk(0,7,5,flour,'#c06d7b',1.9);
          }
          for(const side of [-1,1])oval(22*side,3,12,11,blackFur(),deep,3.2,-side*19);
        });
        return;
      }
      for (const s of [-1,1]) {
        const lift=s===-1&&cat?31*a+fan*4:dog?bounce*5:capy?4*rock:2*ear;
        const tint=cat||dog||hog||lamb?flour:blackFur();
        place(s*(20+(cat&&s===-1?13*rock:0)),(fawn?-21:-26)-lift,s*(5+5*bounce),1,fawn?1.13:1,()=>{
          oval(0,0,fawn?9:12,fawn?18:14,tint,deep,3);
          if(fawn)shape('M-8 6Q-1 4 8 6Q8 19 0 18Q-8 18 -8 6','#69463d');
          if(cat&&s===-1&&rock>.3){
            g.globalAlpha=rock;
            for(const i of [-1,0,1])disk(i*5,-5+Math.abs(i)*2,2.4,rose);
            oval(0,4,5.1,4,rose);
          }
        });
      }
    }

    g.save();
    g.translate(x,y);
    g.scale((flip?-1:1)*width/170,width/170);
    if(shadow)oval(4,-1,62,8,line(-54,1,64,1,'#9e684700','#90534857','#87504100'));
    place(shift,-base,penguin?fan*2.4:0,1,1,()=>{
      behind();
      torso();
      place(hog?-15:capy?-6:0,jawY,lean,1,1,()=>{
        face();
        topping();
      });
      arms();
    });
    g.restore();
  }
  return { names, ids, draw };
})();
