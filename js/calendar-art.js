/* 只接受年月、时段与插画所需的造型。月历不会读取打卡数据。 */
const rabbitCalendarArt=(()=>{
  'use strict';
  const maroon='#593d49',berry='#bd4261';
  const fonts='ui-rounded,"SF Pro Rounded","PingFang SC","Microsoft YaHei",system-ui,sans-serif';
  function calendar(year,month) {
    const first=new Date(0);
    first.setUTCFullYear(year,month-1,1);
    const pad=(first.getUTCDay()+6)%7;
    first.setUTCMonth(month,0);
    const last=first.getUTCDate();
    const rows=Math.ceil((pad+last)/7);
    const days=Array.from({length:last},(_,i)=>({
      day:i+1, col:(pad+i)%7, row:Math.floor((pad+i)/7)
    }));
    return {days,rows};
  }
  function type(g,text,x,y,size,color,weight=600){
    g.font=weight+' '+size+'px '+fonts;
    g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';
    g.fillText(String(text),x,y);
  }
  // 锁屏沿用 1000 份的逻辑宽度。上方留给时间和小组件，下方留给两个系统快捷键。
  const lift=650;
  function fabric(g,light,month,a){
    const {line,disk,place,shape,twinkle}=rabbitFlowers.brush(g);
    const {night,season}=light,sky=a.rgb(light.colors[0]);
    const top=night>.65?'#262c55':light.gold>.65?'#aca8dd':
      {spring:'#ead8f1',summer:'#99ceef',autumn:'#c8d6ee',winter:'#b4c7e9'}[season];
    const [milk,pink,rim]=a.accent;
    g.fillStyle=line(0,0,0,650,top,sky,sky);
    g.fillRect(0,0,1000,a.paperHeight);
    const rand=a.rng(291+month);
    for(let i=0;i<47;i++){
      const x=rand()*1000,y=rand()*590;
      const muted=x>122&&x<878&&y<456;
      disk(x,y,1.2+rand()*1.76,muted?'#ffffff24':night>.5?'#fffad595':'#fffdf979');
    }
    g.save();
    g.globalAlpha=(1-night)*.52;
    for(const [x,y,s] of [[-31,537,1.23],[980,594,-1.54],[124,588,.42],[830,512,-.66]]){
      place(x,y,-3,s,Math.abs(s),()=>{
        shape('M-130 2Q-84 -60 -35 -40C-28 -106 82 -104 86 -48Q143 -72 161 -23Q214 -30 234 4Q138 23 -130 2Z',
          line(0,-98,0,15,'#fffefbfe','#fff9efae','#fff4ef00'));
      });
    }
    g.restore();
    for(const [x,y,r] of [[84,386,8],[919,254,6],[793,469,8]])twinkle(x,y,r,night>.46?'#fff0aa':'#fffdf9ad');
    const h=a.paperHeight,moon=night>.65;
    g.fillStyle=moon?line(0,1550,0,h,'#8884ad','#666594','#36385e'):line(0,1550,0,h,milk,pink,milk);
    g.fillRect(0,1550,1000,h-1550);
    g.fillStyle=moon?'#ede9ff12':'#fffef83d';
    for(let i=0;i<15;i++){
      g.fillRect(15+i*72,1550,34,h-1550);
      if(i<10)g.fillRect(0,1550+i*72,1000,34);
    }
    g.fillStyle=moon?line(0,1840,0,h,'#35365400','#29274474'):
      line(0,1840,0,h,rim+'00',rim+'21','#5644603b');
    g.fillRect(0,1840,1000,h-1840);
  }
  function ink(rim){
    // 小号的锁屏日期在浅色纸上也要看得清。
    return '#'+rim.slice(1).match(/../g).map(pair=>Math.round(parseInt(pair,16)*.77).toString(16).padStart(2,'0')).join('');
  }
  function page(g,date,a,moon){
    const {shape,line,pen,oval,disk,leaf,place,twinkle}=rabbitFlowers.brush(g);
    const year=date.getFullYear(),month=date.getMonth()+1;
    const {days,rows}=calendar(year,month);
    const [milk,pink,rim]=a.accent;
    const week=moon?'#fff9ee':maroon,weekend=moon?'#ffb7c6':a.tall?'#b13657':berry;
    const flower=moon?milk:a.tall?ink(rim):rim;
    const cx=col=>113+col*129;
    // 上边是一排纸扇花，先画阴影，再铺一层暖白的棉纸。
    g.save();
    const brim=new Path2D();
    brim.moveTo(0,620);
    for(let i=0;i<20;i++)brim.bezierCurveTo(i*50+4,588,i*50+46,588,(i+1)*50,620);
    if(a.tall){
      brim.lineTo(1000,1235);
      for(let i=20;i>0;i--)brim.bezierCurveTo(i*50-4,1263,i*50-46,1263,(i-1)*50,1235);
      g.save();g.translate(0,8);g.shadowColor='#78434b44';g.shadowBlur=14;
      shape(brim,moon?'#2b294b66':'#ad77652d');g.restore();
    }else{
      brim.lineTo(1000,1300);brim.lineTo(0,1300);
    }
    brim.closePath();
    g.save();g.shadowColor='#713a4d49';g.shadowBlur=15;g.shadowOffsetY=-3;
    shape(brim,moon?'#292943':'#fffcf6');g.restore();
    shape(brim,moon?line(0,605,0,1230,'#504c77','#3f416a','#3b3d64','#4e4e74'):
      line(0,605,0,1230,'#fffdf9','#fffaf5','#fffefb',milk+'df'));
    for(let i=0;i<20;i++)disk(i*50+25,615,4.2,pink+'94');
    for(const x of [26,974]){
      for(let y=669;y<1240;y+=36)oval(x,y,2.7,6.5,pink+'73');
    }
    for(let i=0;i<24;i++)oval(37+i*40,1219,8,2.45,(moon?milk:rim)+'5a');
    // 左右各一枝当月的花，和手帐花园使用相同品种。
    for(const side of [-1,1]){
      place(500+313*side,682,-7*side,side,1,()=>{
        pen('M-81 9 Q-5 -9 79 8', '#648775',3.2);
        leaf(-44,3,-64,44,27,'lilypad');
        leaf(34,0,58,60,35,'lilypad');
        leaf(58,4,103,43,28,'fern');
        leaf(-16,-1,-141,38,31,'green');
        rabbitFlowers.drawHead(g,month,2,28,-6,22,13,1);
        rabbitFlowers.drawHead(g,month,0,-14,-10,37,-15,1);
        oval(-66,20,6,3.1,pink+'ae',null,0,-23);
      });
      twinkle(500+417*side,665,8,'#ffcc77');
      twinkle(500+211*side,691,7,pink);
    }
    const title=year+' 年 '+month+' 月';
    type(g,title,500,680,53,flower,800);
    // 周一在第一列。四、五、六行的月份各自均匀排开。
    const band=new Path2D('M98 733H902Q945 733 945 766T902 799H98Q55 799 55 766T98 733Z');
    shape(band,moon?'#262947af':milk);
    for(let j=0;j<7;j++){
      type(g,'一二三四五六日'[j],cx(j),766,34,j>4?weekend:week,700);
      if(j<6)oval(cx(j)+64.5,766,2.5,5,(moon?milk:rim)+'60');
    }
    const dy=371/rows,top=814;
    for(let i=1;i<rows;i++){
      g.save();g.setLineDash([3,11]);g.lineWidth=1.9;
      g.strokeStyle=(moon?milk:rim)+'40';
      g.beginPath();g.moveTo(70,top+dy*i);g.lineTo(930,top+dy*i);g.stroke();
      g.restore();
    }
    for(const {day,row,col} of days){
      type(g,day,cx(col),top+(row+.5)*dy,rows===6?39:42,col>4?weekend:week,a.tall?700:650);
    }
    const last=days.at(-1);
    if(last.col<5)a.heart(g,cx(6),top+(last.row+.5)*dy,13,-10,pink,rim);
    else if(days[0].col>1)a.heart(g,cx(0),top+.5*dy,13,9,pink,rim);
    if(a.tall)a.ribbon(g,500,1245,.40,-2,month);
    else for(const side of [-1,1])a.ribbon(g,500+439*side,1201,.195,12*side,month);
    g.restore();
  }
  function layout(solo){
    return {x:solo?500:472,y:572,size:616,guestX:711,guestY:573,guestSize:137};
  }
  async function draw(g,photo,date,pose,friend,scene,a){
    const {wash,line,twinkle}=rabbitFlowers.brush(g);
    const month=date.getMonth()+1;
    const light=parkPainting.lightAt(date);
    const {night}=light;
    g.save();
    const offset=a.tall?lift:0;
    if(a.tall){
      fabric(g,light,month,a);
      g.translate(0,offset);
    }else{
      g.fillStyle='#fffaf4';g.fillRect(0,0,1000,1250);
    }
    g.save();
    g.beginPath();g.rect(0,-offset,1000,645+offset);g.clip();
    const view=a.sheet(1536);
    try{
      await parkPainting.picture(view,date,{rain:scene==='rain',field:scene});
      if(a.tall){
        const c=view.getContext('2d');
        const fade=c.createLinearGradient(0,0,0,view.height*.18);
        fade.addColorStop(0,'#00000000');fade.addColorStop(1,'#000');
        c.globalCompositeOperation='destination-in';
        c.fillStyle=fade;c.fillRect(0,0,view.width,view.height);
      }
      g.drawImage(view,0,-194,1000,1000);
    }finally{a.free(view);}
    if(scene==='stars'||scene==='balloon'){
      g.save();g.translate(0,scene==='stars'?-177:-133);g.scale(2.5,2.5);
      rabbitSky.paint(g,scene,light);g.restore();
    }
    if(night>.18){
      g.fillStyle=wash(498,505,389,'#ffecce54','#ffe2ad00');g.fillRect(72,75,856,550);
    }
    for(let i=0;i<2;i++){
      const c=a.sheet(790,360);
      try{
        rabbitFlowers.meadow(c,month,8,i);
        g.save();g.globalAlpha=1-night*.43;
        g.drawImage(c,i?816:-59,i?480:475,242,111);
        g.restore();
      }finally{a.free(c);}
    }
    for(const [x,y,r] of [[262,316,10],[734,237,10],[784,398,7],[321,125,6]])twinkle(x,y,r,night>.35?'#fff0ac':'#ffde8a');
    const spec=layout(friend==='none');
    a.figure(g,photo,spec.x,spec.y,spec.size,night);
    a.companion(g,friend,month,pose,spec.guestX,spec.guestY,spec.guestSize);
    g.fillStyle=line(0,585,0,632,'#ffecd500','#fff8ee4a');
    g.fillRect(0,585,1000,50);
    g.restore();
    page(g,date,a,a.tall&&night>.65);
    g.restore();
  }
  return {draw,calendar,layout};
})();
