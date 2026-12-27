/* 珊皇炼体阁 · 衣橱里的第二种配色
   每件衣服用自己的色卡。颜色沿用原纸样的肩、袖、裙褶、裤腿与鞋袜，不给小兔或公园套滤镜。 */
const rabbitPalette = (() => {
  'use strict';

  // 额外面料从描线到高光。色卡和原版共用同一个有方向的纤维亮面。
  const dyes = {
    pistachio: '587957 92b583 c8e8ae f3ffdf',
    melon:     '47867a 70cbb2 aff1cf ecffea',
    minttea:   '3c7669 508e78 78b396 c3efd3',
    spruce:    '254e51 245b62 367e81 76c4b6',
    lake:      '39617c 508bad 76bdd5 c4f4f7',
    powder:    '6773a1 94acda c4d9ff f4faff',
    corn:      '635086 7364c5 9698f2 e1deff',
    iris:      '66447e 9c6ea1 c796dc fbe4ff',
    mulberry:  '572348 803764 ae5884 f199bb',
    shell:     'b76878 eba2ac ffced3 fff1eb',
    rosewater: 'b6685b ff9e8c ffbfa2 ffeed7',
    persimmon: 'a5483a db5b3d fa8358 ffd18e',
    berryjam:  '822f51 b33868 e5628d ffb2c7',
    claret:    '652040 871b3b b72a54 e55c74',
    dusk:      '403761 55446f 766693 aea2ea',
    midnight:  '312b4a 302a56 4e466d 8e75b2',
    earlgrey:  '544050 775565 a58484 f0c2b0',
    oat:       'b18461 deb78b ffe5bd fff9e9',
    vanilla:   'a17969 f0d7be fff0d8 fffff4',
    sand:      '976048 bf795b dfa06f ffdbab',
    matcha:    '4f6b5b 79a871 b2ce83 f4fdbc',
    snowdrop:  '748699 c8d7ed f5fcff ffffff',
    sunrise:   'be5e69 e492ae ffc49e ffedb6',
    dew:       '398b86 5bb9a5 a3ebcb f1f8de',
    iceblue:   '58699c 7c90e4 b7cfee ece6ff',
    periwinkle:'7b529b a385d5 c4affa f3eaff',
    silkrose:  '975273 e495bc fbc8cf fffff3',
    shine:     '8c534c bf756d ecbe85 fff7bf'
  };
  const weaves={
    picnic: ['#fff7ed','#8cc5d1','#528bb0'],
    library:['#8097c9','#353462','#ffedf0'],
    concert:['#689594','#24476a','#ffd4e5']
  };
  // 名称、原色和新色代表布料、衣片替换表、小物替换表、少数指定缝线。
  const looks={
    berry:   ['薄荷莓果','pink','melon',{pink:'melon',berry:'spruce',blush:'minttea',gold:'butter'},{pink:'melon'}],
    mint:    ['落日橘','mint','persimmon',{mint:'persimmon',navy:'claret',pearl:'vanilla',sun:'gold'},{}],
    daisy:   ['雏菊晴空','sun','lake',{sun:'lake',butter:'powder',sage:'minttea',mint:'melon',ivory:'snowdrop'},{mint:'lake',sage:'minttea'}],
    ocean:   ['桃子水手','navy','berryjam',{navy:'berryjam',red:'midnight',gold:'butter',pearl:'ivory'},{red:'berryjam',cobalt:'midnight'}],
    lilac:   ['星桃芭蕾','lilac','silkrose',{lilac:'silkrose',violet:'mulberry',blush:'rosewater',silk:'sunrise',gold:'butter'},{lilac:'shell',pink:'mulberry'}],
    peach:   ['蜜桃乌龙','peach','minttea',{peach:'minttea',butter:'rosewater',sage:'spruce',ivory:'vanilla'},{sage:'minttea'}],
    cocoa:   ['蓝莓学院','cocoa','corn',{cocoa:'navy',plaid:'library',cream:'powder',wine:'corn',ivory:'snowdrop',gold:'butter'},{caramel:'navy',pink:'powder'}],
    cherry:  ['海盐樱桃','red','lake',{gingham:'picnic',red:'lake',berry:'berryjam',gold:'butter',ivory:'snowdrop'},{}],
    tennis:  ['草莓网球','blue','pink',{blue:'pink',cobalt:'claret',pearl:'vanilla',sage:'minttea'},{}],
    dance:   ['蜜瓜街舞','plum','spruce',{plum:'spruce',mint:'sun',lilac:'pistachio',violet:'minttea',sun:'persimmon'},{}],
    snow:    ['草莓初雪','aqua','shell',{aqua:'shell',blue:'berryjam',berry:'spruce',pink:'minttea',opal:'sunrise',pearl:'vanilla'},{}],
    sprint:  ['清晨青柠','red','matcha',{red:'matcha',navy:'spruce',peach:'melon',butter:'pistachio',orange:'sun',sun:'gold'},{}],
    skate:   ['海风轮滑','violet','lake',{violet:'lake',lilac:'powder',mint:'butter',pink:'persimmon',opal:'dew'},{}],
    denim:   ['樱花牛仔','denim','dusk',{sun:'shell',denim:'dusk',blue:'iris',gold:'shine',cocoa:'midnight',butter:'blush'},{sun:'shell',denim:'dusk'}],
    rain:    ['水蓝雨天','sun','aqua',{sun:'aqua',orange:'lake',ivory:'snowdrop'},{}],
    matcha:  ['樱桃红茶','sage','mulberry',{sage:'shell',pine:'mulberry',ivory:'vanilla',gold:'shine',cocoa:'earlgrey'},{sage:'berryjam',mint:'shell'}],
    mail:    ['枫糖邮局','pine','claret',{pine:'claret',cocoa:'midnight',cream:'sand',mint:'shell',red:'sun',berry:'gold',caramel:'earlgrey'},{red:'claret'}],
    artist:  ['蜜杏画室','cobalt','sand',{cobalt:'sand',blue:'rosewater',navy:'claret',pearl:'vanilla',butter:'sun'},{}],
    teddy:   ['奶油小熊','cream','snowdrop',{cream:'snowdrop',cocoa:'denim',butter:'powder',blush:'shell',red:'berryjam',caramel:'navy'},{caramel:'powder',cream:'snowdrop',cocoa:'denim',butter:'pearl'}],
    rose:    ['午夜蔷薇','red','midnight',{red:'midnight',wine:'mulberry',gold:'shine',sage:'minttea',mint:'melon',blush:'silkrose'},{red:'mulberry',berry:'berryjam',blush:'shell'}],
    violet:  ['青柠蝴蝶','lilac','pistachio',{lilac:'pistachio',violet:'minttea',blue:'lake',mint:'butter',opal:'dew',gold:'butter'},{lilac:'pistachio',mint:'lake'}],
    honey:   ['白桃花房','sun','rosewater',{sun:'rosewater',butter:'shell',cocoa:'claret',gold:'shine',aqua:'powder',sage:'minttea'},{gold:'shine'}],
    lagoon:  ['霞光贝壳','aqua','sunrise',{aqua:'silkrose',blush:'rosewater',lagoon:'sunrise',opal:'shine',pearl:'ivory'},{blush:'rosewater',opal:'sunrise',lilac:'shell'}],
    moon:    ['极光晚宴','navy','spruce',{navy:'spruce',sky:'dew',gold:'butter',pearl:'snowdrop',butter:'shine'},{navy:'spruce',gold:'butter'}],
    soda:    ['蜜桃气泡','mint','berryjam',{mint:'berryjam',sun:'rosewater',orange:'persimmon',butter:'shell',sage:'minttea'},{orange:'persimmon'}],
    rock:    ['蓝调摇滚','ink','navy',{ink:'navy',pink:'melon',berry:'aqua',plaid:'concert',gold:'shine'},{ink:'navy',berry:'aqua',lilac:'melon'}],
    cloud:   ['云朵牛奶','lilac','powder',{lilac:'powder',pearl:'snowdrop',pink:'blue',butter:'ivory',sun:'butter'},{blush:'powder',pearl:'snowdrop'}],
    holly:   ['蓝雪颂歌','red','corn',{red:'corn',pine:'navy',berry:'aqua',gold:'shine',ivory:'snowdrop',cocoa:'dusk'},{red:'corn',pine:'navy'}],
    spell:   ['星河魔法','plum','midnight',{orange:'iceblue',plum:'midnight',violet:'corn',lilac:'powder',sun:'gold'},{plum:'midnight',orange:'iceblue'}],
    lily:    ['铃兰晨露','pearl','dew',{pearl:'melon',silk:'dew',blush:'ivory',butter:'pistachio',gold:'shine',sage:'minttea',mint:'spruce'},{butter:'pistachio',sage:'minttea',mint:'spruce'}]
  };

  // 改面料时一并换掉同色滚边，独立的珠宝和刺绣仍用原来的丝线。
  const swatches = Object.fromEntries(Object.entries(dyes).map(([k,v])=>[k,v.split(' ').map(h=>'#'+h)]));
  const tones = { ...tailor.colors, ...swatches };
  const stitches = {
    mint: { '#285988':'#802a48', '#2c7c83':'#9b3b3d' },
    ocean:{ '#3a426c':'#933156' },
    artist:{ '#557ccb':'#aa5b43' },
    rain: { '#bf681c':'#477898', '#c08341':'#487796' },
    sprint:{ '#792e40':'#265e57' },
    dance:{ '#51315e':'#284e54' },
    snow:{ '#db315d':'#33747d' }
  };
  function recipe(item) {
    return item?.tone === 1 && Object.hasOwn(looks,item.id) ? looks[item.id] : null;
  }
  function title(id,tone) {
    return tone===1 ? looks[id]?.[0] : '';
  }
  function chips(id) {
    const row = looks[id];
    return row ? [tones[row[1]][2],tones[row[2]][2]] : [];
  }
  function key(item) {
    return (item?.id || '') + (recipe(item) ? '/1' : '');
  }

  function extraFabric(ids) {
    const extra=[];
    for (const id of new Set(ids)) {
      if (weaves[id]) {
        const [ground,thread,trim]=weaves[id];
        const motif = id==='picnic'
          ? '<path d="M0 0h13v26H0zM0 0h26v13H0z" fill="'+thread+'" opacity=".6" fill-rule="evenodd"/><rect width="13" height="13" fill="'+trim+'" opacity=".84"/>'
          : '<path d="M0 0h14v39H0z" fill="'+thread+'" opacity=".53"/><path d="M0 0h39v14H0z" fill="'+thread+'" opacity=".53"/><path d="M0 26H39M26 0V39M0 4H39M4 0V39" stroke="'+trim+'" stroke-width="2.3"/>';
        const w=id==='picnic'?26:39,angle=id==='picnic'?13:-10;
        extra.push('<pattern id="fabric-'+id+'" width="'+w+'" height="'+w+'" patternUnits="userSpaceOnUse" patternTransform="rotate('+angle+')"><rect width="'+w+'" height="'+w+'" fill="'+ground+'"/>'+motif+'</pattern>');
      } else if (swatches[id]) {
        const [,dark,base,light]=swatches[id];
        const sheer=['sunrise','dew','iceblue','silkrose','shine'].includes(id);
        const stops=sheer ? [[0,dark],[38,base],[72,light],[100,base]] :
          [[0,dark],[23,base],[34,light],[59,base],[83,base],[100,dark]];
        const vector=sheer?'x2="0%" y2="100%"':'x2="95%" y2="29%"';
        extra.push('<linearGradient id="fabric-'+id+'" '+vector+'>'+stops.map(([n,c])=>'<stop offset="'+n+'%" stop-color="'+c+'"/>').join('')+'</linearGradient>');
      }
    }
    return extra.join('');
  }
  function tint(svg,map,trim) {
    if (!svg) return svg;
    const edges={...trim};
    for (const [from,to] of Object.entries(map)) if (tones[from] && tones[to]) {
      edges[tones[from][0]]=tones[to][0];
    }
    return svg.split('<!--fixed-->').map((part,i)=>i%2 ? part :
      part.replace(/url\(#fabric-([a-z]+)\)|#[\da-fA-F]{6}\b/g,(token,id)=>{
        if (id) return map[id] ? 'url(#fabric-'+map[id]+')' : token;
        return edges[token.toLowerCase()] || token;
      })).join('');
  }

  // 只为用到细密织纹的衣身画一次整片纹样，沿纸样轮廓裁切。
  // 大画布上逐格绘制 SVG pattern 偶尔会卡住 WebKit。格纹合成经纬两组路径，针脚与波点共用一条路径。
  const rolls=new Map();
  function cloth(name) {
    if (rolls.has(name)) return rolls.get(name);
    let paper='';
    if (name==='knit' || name==='dots') {
      const dots=name==='dots';
      let d='';
      for (let y=dots?392:315;y<=(dots?560:405);y+=dots?28:15) {
        for (let x=dots?160:234;x<=(dots?425:365);x+=dots?32:13) {
          if (dots) {
            for (const step of [0,1]) d+='M'+(x+8+step*16-3.3)+' '+(y+7+step*14)+'a3.3 3.3 0 1 0 6.6 0a3.3 3.3 0 1 0 -6.6 0Z';
          } else d+='M'+(x+2)+' '+(y+2)+'l4.5 8 4.5-8';
        }
      }
      paper='<path d="'+d+'" '+(dots?'fill="white"':'fill="none" stroke="#fff8d4" stroke-width="3" opacity=".56" stroke-linecap="round"')+'/>';
    } else {
      const checks=name==='gingham'||name==='picnic';
      const plain=name==='plaid'||name==='gingham';
      const [ground,thread,trim]=weaves[name] || (checks ? ['#fff6eb','#ec4964','#d8294b'] : ['#a96956','#57293e','#ffd895']);
      const width=checks?26:39, line=checks?13:14;
      let vert='', hor='', detail='';
      for(let i=0;i<610;i+=width){
        vert+='M'+i+' 0h'+line+'v640h-'+line+'Z';
        hor+='M0 '+i+'h640v'+line+'h-640Z';
        if (checks) for(let j=0;j<530;j+=width) detail+='M'+i+' '+j+'h13v13h-13Z';
        else for (const n of [i+4,i+26]) detail+='M'+n+' 0V640M0 '+n+'H640';
      }
      paper='<g transform="rotate('+(checks?13:-10)+')"><rect width="640" height="640" fill="'+ground+'"/>'+
        (checks ?
          '<path d="'+vert+hor+'" fill="'+thread+'" fill-rule="evenodd" opacity="'+(plain ? .48:.6)+'"/>'+
          '<path d="'+detail+'" fill="'+trim+'" opacity="'+(plain ? .76:.84)+'"/>' :
          '<path d="'+vert+'" fill="'+thread+'" opacity="'+(plain ? .55:.53)+'"/>'+
          '<path d="'+hor+'" fill="'+thread+'" opacity="'+(plain ? .5:.53)+'"/>'+
          '<path d="'+detail+'" stroke="'+trim+'" stroke-width="'+(plain?2:2.3)+'" opacity="'+(plain ? .83:1)+'"/>')+'</g>';
    }
    rolls.set(name,paper);
    return paper;
  }
  function cut(parts,defs) {
    if (!parts.body) return defs;
    let piece=0;
    parts.body=parts.body.replace(/<path d="([^"]+)" fill="url\(#fabric-(gingham|plaid|picnic|library|concert|dots|knit)\)"([^>]*)><\/path>/g,
      (match,d,name,attr)=>{
        const id='cloth-mask-'+piece++;
        defs+='<clipPath id="'+id+'"><path d="'+d+'"/></clipPath>';
        const outline=attr.includes('stroke=') ? '<path d="'+d+'" fill="none"'+attr+'/>' : '';
        return '<g clip-path="url(#'+id+')"'+(outline?'':attr)+'>'+cloth(name)+'</g>'+outline;
      });
    return defs;
  }

  function apply(item,parts,defs) {
    const row=recipe(item);
    if (!row) return cut(parts,defs);
    const cloth=row[3],prop=row[4];
    for (const name of Object.keys(parts)) {
      const trinket = ['prop','moving','detail'].includes(name);
      parts[name]=tint(parts[name],trinket?prop:cloth,trinket?null:stitches[item.id]);
    }
    return cut(parts,defs+extraFabric([...Object.values(cloth),...Object.values(prop)]));
  }

  function knee(item) {
    const from={dance:'plum',snow:'blue',sprint:'navy',cloud:'lilac'}[item.id];
    return from ? tones[recipe(item)?.[3][from]] : null;
  }

  function mini(item) {
    const row=recipe(item);
    const svg=item.draw().body;
    return row ? {
      body:tint(svg,row[3],stitches[item.id]),
      defs:extraFabric(Object.values(row[3])),
      frame:item.frame||'185 286 234 221'
    } : {body:svg,defs:'',frame:item.frame||'185 286 234 221'};
  }
  return { recipe, title, chips, key, apply, knee, mini };
})();
