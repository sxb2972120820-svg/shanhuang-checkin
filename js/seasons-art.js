/* 四季拍贴 · 单套或混搭，四个时刻。仅接收造型和风景，不读取手帐。 */
const rabbitSeasonsArt=(()=>{
  'use strict';
  const flowers=rabbitFlowers;
  // 每一列从春天走到冬天。顺着月份换三次，正好遇到十二种花。
  const bouquets=[[3,6,9,12],[4,7,10,1],[5,8,11,2]];
  const colors=['#eda4b5','#83c2b2','#efa15e','#a5abd8'];
  const positions=[
    [0,3,4,5],[2,4,1,3],[1,0,5,2],
    [4,1,2,0],[3,2,0,1],[5,4,3,2]
  ];
  const width=448,height=553;
  function frame(x,y,w,h,r){
    const p=new Path2D();
    p.moveTo(x+r,y);
    p.arcTo(x+w,y,x+w,y+h,r);p.arcTo(x+w,y+h,x,y+h,r);
    p.arcTo(x,y+h,x,y,r);p.arcTo(x,y,x+w,y,r);
    p.closePath();
    return p;
  }
  function moment(month,slot){
    // 选固定的中旬，冬天跨年也不需要知道今天是哪一天。
    const d=new Date(2026,month-1,15,12,0,0,0);
    const noon=parkPainting.lightAt(d).altitude;
    const hour=[12-noon+1.13,13.33,12+noon+.1,21.4][slot];
    d.setHours(0,Math.round(hour*60));
    return d;
  }
  function card(g){
    const {shape,pen,line,oval}=flowers.brush(g);
    g.fillStyle=line(80,0,830,1250,'#ffede6','#fff4e7','#ffe4e2');
    g.fillRect(0,0,1000,1250);
    // 棉布纹和细针脚只留在相纸的窄边。
    for(let i=-36;i<1250;i+=42){
      g.fillStyle='#f49e9b26';g.fillRect(i,0,15,1250);g.fillRect(0,i,1000,15);
      g.fillStyle='#fffff87a';g.fillRect(i+20,0,3,1250);g.fillRect(0,i+20,1000,3);
    }
    g.save();
    g.shadowColor='#723b4f32';g.shadowBlur=16;g.shadowOffsetY=6;
    shape(frame(18,22,964,1206,50),'#fffdf5');
    g.restore();
    g.save();g.setLineDash([5.2,7.5]);
    pen(frame(29,34,942,1182,42),'#e9a7a1af',2.3);
    g.restore();
    for(let i=0;i<2;i++){
      for(let k=0;k<16;k++)oval(74+k*24+491*i,625,3.3,2.55,colors[i*2]+'96');
      for(let k=0;k<19;k++)oval(500,65+k*26+638*i,2.55,3.3,colors[i*2+1]+'94');
    }
  }
  function detail(g,slot,scene){
    const clear=scene!=='stars'&&scene!=='balloon';
    const {shape,pen,place,line,oval,disk,twinkle}=flowers.brush(g);
    if(slot===0){
      for(const [x,y,s,a] of [[33,clear?84:166,1.14,43],[clear?97:48,clear?45:205,.6,85],[392,149,.91,-60],[clear?321:409,clear?39:105,.75,22],[418,230,.86,31],[42,288,.8,-34],[23,392,.87,94]]){
        place(x,y,a,s,s,()=>shape('M0 12C-8 4 -12 -9 -3 -11L0 -7L4 -12Q17 -8 0 12Z',
          line(0,-10,0,12,'#fffaf4','#ffb2c2'),'#cd6f8666',1));
      }
    }else if(slot===1){
      for(const [x,y,s,a] of [[411,141,.8,22],[63,204,.62,-32]]){
        place(x,y,a,s,s,()=>{
          for(const d of [-1,1])place(0,0,0,d,1,()=>{
            shape('M0 -3C24 -40 37 -18 17 1Q27 23 1 12Z',
              line(16,-21,13,13,'#fff9ae','#ffce61','#ff9a61'),'#bd6948',1.8);
            oval(15,-12,5,3,'#fffaeb',null,0,-34);
          });
          pen('M0 -5v15M0 -3Q2 -14 6 -14M0 -3Q-3 -12 -6 -12','#9a5645',3);
        });
      }
    }else if(slot===2){
      for(const [x,y,s,a] of [[53,166,.71,67],[418,258,.50,-45],[49,336,.46,-29],[clear?301:413,clear?33:127,.44,106]]){
        place(x,y,a,s,s,()=>{
          shape('M-4 17L-22 12L-17 6L-34 -5L-17 -7L-21 -24L-5 -13L1 -37L7 -13L23 -24L19 -7L33 -4L17 8L22 14L4 18Z',
            line(-21,-18,17,17,'#ffde74','#ff9050','#dd6152'),'#bf6441',1.65);
          pen('M0 -23Q-3 8 2 34M-1 7L-17 -2M1 9L18 -2','#ad5643',2.4);
        });
      }
    }else{
      for(const [x,y,r] of [[21,114,4],[79,59,3],[159,31,3],[392,266,3],[399,310,4],[297,33,4],[36,378,3],[57,213,2.7],[422,342,3]]){
        disk(x,y,2.8*r,'#faffff1a');disk(x,y,r,'#fffefdcd');
      }
      for(const [x,y,s] of [[40,165,.88],[394,119,.62]]){
        for(let i=0;i<6;i++)place(x,y,60*i+8,s,s,()=>pen('M0 0V-18M-5 -13L0 -8L5 -13','#fffaf5ec',2.2));
      }
    }
    for(const [x,y,r] of [[37,252,6],[418,174,7],[408,323,5],[clear?71:26,clear?88:107,6]])
      twinkle(x,y,r,slot===3?'#fff4c6':'#fff9da');
  }
  function garden(g,month,slot,hasGuest){
    const {place,line,oval,leaf}=flowers.brush(g);
    // 远处保留长椅和小路，前景只让几枝花从相纸两角探进来。
    for(const side of [0,1]){
      const low=hasGuest&&Boolean(side)!==layout(slot).flip;
      const size=low ? .78 : 1;
      place(side?width:0,height+(low?17:0),0,side?-size:size,size,()=>{
        g.save();g.globalAlpha=slot===3 ? .89 : 1;
        oval(28,10,114,35,line(0,-22,0,24,'#94b581','#426d64'));
        for(const [x,y,a,l] of [[11,-12,-14,79],[31,-15,22,56],[65,6,32,61],[81,7,53,49],[101,14,74,55],[44,5,-45,64]])
          leaf(x,y,a,l,l*.51,slot===3?'spruce':side?'lilypad':'fern',side?1:-1);
        flowers.drawHead(g,month,2,9,-71,25,-6);
        flowers.drawHead(g,month,0,36,-34,41,side?11:-7);
        flowers.drawHead(g,month,1,88,-18,24,4);
        for(const [x,y,r] of [[16,-33,4],[68,-51,4.2],[102,-10,5],[117,-35,3],[69,-13,3.2],[22,-95,3]])
          oval(x,y,r,r,'#fff2c2','#c9845988',1.25);
        g.restore();
      });
    }
  }
  function layout(slot,friend='bird'){
    const flip=slot===1||slot===2;
    return {x:friend==='none'?224:flip?258:201,y:482,size:486,
      guestX:flip?64:380,guestY:477,guestSize:friend==='bird'?76:flip?84:90,flip};
  }
  function charm(g,a){
    const {oval,disk,pen,shape,line,place}=flowers.brush(g);
    place(500,625,-7,1,1,()=>{
      g.save();g.shadowColor='#673b494a';g.shadowBlur=10;g.shadowOffsetY=5;
      disk(0,0,51,'#fffaf0');g.restore();
      disk(0,0,46,'#ffe2da','#dfa196',2.5);
      for(let i=0;i<22;i++){
        const u=i*Math.PI/11;
        disk(40*Math.cos(u),40*Math.sin(u),1.85,'#fffdf4');
      }
      for(const d of [-1,1]){
        oval(d*10,-16,7.5,15,'#fffefa','#ab7170',1.7,d*12);
        oval(d*10,-18,3.2,8,'#ffb9bd',null,0,d*12);
      }
      shape('M-24 6C-22 -18 20 -18 24 6C29 30 -29 30 -24 6Z',
        line(0,1,0,24,'#fffefa','#ffefdc'),'#a26766',2);
      oval(-10,6,2.1,3.2,'#7a4642');oval(10,6,2.1,3.2,'#7a4642');
      oval(-15,11,4,2.6,'#ffa1ad');oval(15,11,4,2.6,'#ffa1ad');
      pen('M-4 10Q-2 13 0 10Q2 13 4 10','#8a4746',1.75);
      a.ribbon(g,0,27,.113,4,12);
    });
  }
  async function draw(g,{item,pose,friend,scene,bouquet,series},a){
    card(g);
    const months=bouquets[bouquet],poses=positions[pose];
    const view=a.sheet(840),photo=a.sheet(824);
    try{
      for(let i=0;i<4;i++){
        if(!a.alive())return;
        const date=moment(months[i],i),light=parkPainting.lightAt(date);
        await parkPainting.picture(view,date,{rain:scene==='rain',field:scene});
        if(!a.alive())return;
        // 单套和四季混搭共用取景和光线，只更换这一格的小兔与伙伴。
        const shot=series?.[i]||{item,friend};
        await bunnyLife.portrait(photo,shot.item,poses[i]);
        if(!a.alive())return;
        const {shape,pen,wash}=flowers.brush(g);
        const spec=layout(i,shot.friend);
        g.save();
        g.translate(i%2?515:37,i<2?49:648);
        const framePath=frame(0,0,width,height,37);
        g.save();
        g.clip(framePath);
        g.drawImage(view,(width-height)/2,0,height,height);
        if(scene==='balloon'||scene==='stars'){
          g.save();
          g.translate(0,scene==='stars'?-67:-51);g.scale(width/400,width/400);
          rabbitSky.paint(g,scene,light);g.restore();
        }
        if(i===3){
          g.fillStyle=wash(214,404,230,'#fff0c445','#ffe8a400');
          g.fillRect(0,100,width,470);
        }
        detail(g,i,scene);
        a.figure(g,photo,spec.x,spec.y,spec.size,light.night);
        a.companion(g,shot.friend,months[i],poses[i],spec.guestX,spec.guestY,spec.guestSize,spec.flip);
        garden(g,months[i],i,shot.friend!=='none');
        g.restore();
        pen(framePath,colors[i]+'ad',2.7);
        shape(frame(4,4,width-8,height-8,33),null,'#fffdf376',1.6);
        g.restore();
      }
      charm(g,a);
    }finally{a.free(photo);a.free(view);}
  }
  return {draw,layout,bouquets,positions};
})();
