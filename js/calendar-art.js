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
  function page(g,date,a){
    const {shape,line,pen,oval,disk,leaf,place,twinkle}=rabbitFlowers.brush(g);
    const year=date.getFullYear(),month=date.getMonth()+1;
    const {days,rows}=calendar(year,month);
    const [milk,pink,rim]=a.accent;
    const cx=col=>113+col*129;
    // 上边是一排纸扇花，先画阴影，再铺一层暖白的棉纸。
    g.save();
    const brim=new Path2D();
    brim.moveTo(0,620);
    for(let i=0;i<20;i++)brim.bezierCurveTo(i*50+4,588,i*50+46,588,(i+1)*50,620);
    brim.lineTo(1000,1300);brim.lineTo(0,1300);brim.closePath();
    g.save();g.shadowColor='#713a4d49';g.shadowBlur=15;g.shadowOffsetY=-3;
    shape(brim,'#fffcf6');g.restore();
    shape(brim,line(0,605,0,1230,'#fffdf9','#fffaf5','#fffefb',milk+'df'));
    for(let i=0;i<20;i++)disk(i*50+25,615,4.2,pink+'94');
    for(const x of [26,974]){
      for(let y=669;y<1240;y+=36)oval(x,y,2.7,6.5,pink+'73');
    }
    for(let i=0;i<24;i++)oval(37+i*40,1219,8,2.45,rim+'5a');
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
    type(g,title,500,680,53,rim,800);
    // 周一在第一列。四、五、六行的月份各自均匀排开。
    const band=new Path2D('M98 733H902Q945 733 945 766T902 799H98Q55 799 55 766T98 733Z');
    shape(band,milk);
    for(let j=0;j<7;j++){
      type(g,'一二三四五六日'[j],cx(j),766,34,j>4?berry:maroon,700);
      if(j<6)oval(cx(j)+64.5,766,2.5,5,rim+'60');
    }
    const dy=371/rows,top=814;
    for(let i=1;i<rows;i++){
      g.save();g.setLineDash([3,11]);g.lineWidth=1.9;
      g.strokeStyle=rim+'40';
      g.beginPath();g.moveTo(70,top+dy*i);g.lineTo(930,top+dy*i);g.stroke();
      g.restore();
    }
    for(const {day,row,col} of days){
      type(g,day,cx(col),top+(row+.5)*dy,rows===6?39:42,col>4?berry:maroon,650);
    }
    const last=days.at(-1);
    if(last.col<5)a.heart(g,cx(6),top+(last.row+.5)*dy,13,-10,pink,rim);
    else if(days[0].col>1)a.heart(g,cx(0),top+.5*dy,13,9,pink,rim);
    for(const side of [-1,1])a.ribbon(g,500+439*side,1201,.195,12*side,month);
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
    g.fillStyle='#fffaf4';g.fillRect(0,0,1000,1250);
    g.beginPath();g.rect(0,0,1000,645);g.clip();
    const view=a.sheet(1536);
    try{
      await parkPainting.picture(view,date,{rain:scene==='rain'});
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
    page(g,date,a);
  }
  return {draw,calendar,layout};
})();
