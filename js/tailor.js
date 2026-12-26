// 兔耳女生的服装纸样，每个衣片在 887 × 1774 的原画坐标中绘制。
const tailor = (() => {
  'use strict';

  // 从左到右是面料的勾线、暗部、主色和高光。不同衣片独立着色。
  const colors = {
    ivory: ['#ad786a', '#f0d2c4', '#fffae9', '#ffffff'],
    pearl: ['#937286', '#e0d6ef', '#fffaff', '#ffffff'],
    blush: ['#bc616e', '#f499aa', '#ffc6cf', '#ffece8'],
    pink: ['#ac425e', '#df6380', '#ff91ad', '#ffcad2'],
    berry: ['#942e4c', '#c1335b', '#f95077', '#ff99a6'],
    red: ['#8e3041', '#bf2a43', '#f34b5b', '#ff8c88'],
    wine: ['#60263f', '#862046', '#b53957', '#dc6681'],
    peach: ['#bd6354', '#ed806a', '#ffa183', '#ffd5b5'],
    orange: ['#a75135', '#d9692b', '#ff9947', '#ffcc6a'],
    sun: ['#c57432', '#e59b29', '#ffce54', '#fff18e'],
    gold: ['#aa5e26', '#e3962f', '#ffc941', '#fff5a3'],
    butter: ['#c48a46', '#f2bf6f', '#ffe6a4', '#fff9d5'],
    sage: ['#526b48', '#719553', '#a6c567', '#dfeb99'],
    pine: ['#265e57', '#31786b', '#429984', '#78c8ac'],
    mint: ['#39897e', '#51b8a7', '#80e0c2', '#c1f9db'],
    aqua: ['#3b758c', '#53a7b5', '#80dada', '#cffaff'],
    blue: ['#46689e', '#669ce0', '#8fc8fa', '#ceecff'],
    cobalt: ['#2f427c', '#4058a7', '#5378d4', '#85b4ff'],
    denim: ['#3c5277', '#4b6da0', '#739bcb', '#aaceed'],
    navy: ['#2a315a', '#35426f', '#4d619b', '#7a8ccc'],
    violet: ['#613e8a', '#814eb7', '#ac78ee', '#d5acff'],
    lilac: ['#9164ad', '#b88cde', '#d9b2fa', '#f4ddff'],
    plum: ['#43265c', '#563872', '#79488c', '#ab75be'],
    cream: ['#995c40', '#d18a52', '#efb976', '#ffdda6'],
    caramel: ['#7f462e', '#b15e3c', '#d48b53', '#f5b67e'],
    cocoa: ['#59323c', '#7e4944', '#a46650', '#cc906f'],
    milk: ['#ab8185', '#e5cbcd', '#fff6ee', '#fffefb'],
    petal: ['#ae6b76', '#d67986', '#ffb3be', '#ffe0d9'],
    mist: ['#748499', '#aabbd4', '#daeaf8', '#f1f9ff'],
    moss: ['#436a53', '#5d8465', '#95b98d', '#c6dba3'],
    slate: ['#43405a', '#444564', '#696689', '#999ac0'],
    midnight: ['#28213f', '#262545', '#434470', '#6b729b'],
    ink: ['#251e39', '#342a46', '#4c405d', '#756889']
  };

  function gradient(id, stops, direction = 'x2="98%" y2="16%"') {
    return `<linearGradient id="fabric-${id}" ${direction}>` +
      stops.map(([offset, color]) => `<stop offset="${offset}%" stop-color="${color}"/>`).join('') +
      '</linearGradient>';
  }

  function fabrics() {
    const base = Object.entries(colors).map(([id, [, shade, mid, light]]) =>
      gradient(id, [[0, shade], [17, mid], [36, light], [58, mid], [76, mid], [96, shade], [100, mid]])
    ).join('');
    const vertical = 'x2="0%" y2="100%"';
    return base + extras() +
      gradient('sky', [[0, '#604f9b'], [44, '#4859a0'], [85, '#8299e2'], [100, '#cfb5ff']], vertical) +
      gradient('opal', [[0, '#a599f6'], [26, '#98ebff'], [55, '#fff4bd'], [74, '#ffbde2'], [100, '#ab91e9']]) +
      gradient('lagoon', [[0, '#5fc7c3'], [40, '#71e7d6'], [100, '#a294e6']], vertical) +
      gradient('silk', [[0, '#eedafa'], [45, '#fff7e9'], [100, '#f5d0df']], vertical) +
      `<pattern id="fabric-gingham" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(13)">
        <rect width="26" height="26" fill="#fff6eb"/>
        <path d="M0 0h13v26H0zM0 0h26v13H0z" fill="#ec4964" opacity=".48" fill-rule="evenodd"/>
        <rect width="13" height="13" fill="#d8294b" opacity=".76"/>
      </pattern>
      <pattern id="fabric-plaid" width="39" height="39" patternUnits="userSpaceOnUse" patternTransform="rotate(-10)">
        <rect width="39" height="39" fill="#a96956"/>
        <path d="M0 0h14v39H0z" fill="#57293e" opacity=".55"/>
        <path d="M0 0h39v14H0z" fill="#57293e" opacity=".5"/>
        <path d="M0 26H39M26 0V39M0 4H39M4 0V39" stroke="#ffd895" stroke-width="2" opacity=".83"/>
      </pattern>
      <pattern id="fabric-dots" width="32" height="28" patternUnits="userSpaceOnUse">
        <circle cx="8" cy="7" r="3.3" fill="white"/><circle cx="24" cy="21" r="3.3" fill="white"/>
      </pattern>
      <pattern id="fabric-knit" width="13" height="15" patternUnits="userSpaceOnUse">
        <path d="M2 2L6.5 10L11 2" fill="none" stroke="#fff8d4" stroke-width="3" opacity=".56" stroke-linecap="round"/>
      </pattern>`;
  }

  const fill = color => color.startsWith('#') || color === 'none' ? color : `url(#fabric-${color})`;
  const edge = color => colors[color]?.[0] || '#965367';
  const path = (d, color, border = edge(color), width = 2.6) =>
    `<path d="${d}" fill="${fill(color)}" stroke="${border}" stroke-width="${width}"/>`;
  const patch = (d, color, opacity = 1) =>
    `<path d="${d}" fill="${fill(color)}" opacity="${opacity}"/>`;
  const line = (d, stroke = '#fffaf0', width = 2.7, dash = '') =>
    `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}"${dash ? ' stroke-dasharray="' + dash + '"' : ''}/>`;
  const oval = (x, y, rx, ry, color, border = 'none', width = 3) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill(color)}" stroke="${border}" stroke-width="${width}"/>`;
  const spot = (x, y, r, color = '#fffaf1', border = 'none', width = 3) => oval(x, y, r, r, color, border, width);
  const at = (x, y, art, scale = 1, angle = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${art}</g>`;
  const repeat = (count, fn) => Array.from({ length: count }, (_, i) => fn(i)).join('');
  const pair = art => art + `<g transform="scale(-1 1)">${art}</g>`;
  const glow = (x, y, size = 1, color = '#fff7d4') => at(x, y,
    patch('M0-14Q1-2 11 0Q1 1 0 14Q-1 1-11 0Q-1-2 0-14', color), size);

  // 领结、刺绣与耳饰
  function bow(color, knot = 'gold', tails = false) {
    return pair(
      (tails ? path('M5 1Q17 19 39 22L25 29L27 42Q6 33 0 5Z', color) : '') +
      path('M1-4C13-15 32-24 38-17Q44-6 38 14Q33 24 6 9Z', color) +
      patch('M6 5Q28 10 35 3L32 12Q27 18 6 7', edge(color), .26) +
      line('M16-6Q28-14 32-12', '#fff9e5', 3) +
      line('M6 1L22-1', edge(color), 2.7)
    ) + oval(0, 1, 10, 11, knot, edge(knot), 3.5) + spot(-3, -3, 3.5);
  }

  function heart(color = 'berry') {
    return path('M0 21C-10 13-28 2-21-12C-16-21-4-20 0-11C7-24 24-18 23-6Q23 6 0 21Z', color, edge(color), 3.2) +
      line('M-15-6Q-14-11-10-11', '#fff7ef', 3.6);
  }

  function flower(color = 'ivory', center = 'sun') {
    return repeat(6, i => at(0, 0, oval(0, -15, 8.8, 13, color, edge(color), 2.3), 1, i * 60)) +
      spot(0, 0, 10.5, center, edge(center), 2.5) + spot(-3, -4, 3);
  }

  const star = (color = 'gold') =>
    path('M0-25L8-10L26-7L13 6L15 23L0 15L-16 23L-13 5L-25-7L-8-10Z', color, edge(color), 3.4) +
    line('M-11-4L-5-5L-2-11', '#ffffe5', 3);

  function leaf(color = 'sage') {
    return path('M0 0Q-13-20 3-38C18-26 18-11 0 0Z', color, edge(color), 2.8) +
      line('M0-2L4-23', edge(color), 2);
  }

  const sprig = () => at(-8, 2, leaf(), .94, -58) + at(9, 2, leaf('mint'), .86, 50);
  const strawberry = () =>
    path('M-23-5C-24-26 23-29 23-6C21 8 9 26 0 26C-8 25-21 11-23-5Z', 'red') +
    path('M-2-18Q-18-31-23-19L-11-13L-16-4L0-10L10-3L9-13L21-17Q18-27 5-21L7-29L0-30Z', 'sage', '#557344', 2.8) +
    line('M-13-1L-12 1M-1-3V0M10 0L9 3M-6 8L-5 10M4 12L3 14', '#fff2aa', 3.1);

  function cherries() {
    return line('M-15 6Q-1-10 3-26Q7-10 17 4', '#507454', 4) +
      at(3, -23, leaf(), .62, 77) +
      spot(-13, 9, 14.3, 'red', '#8b3748') + spot(15, 11, 13.8, 'berry', '#8b3748') +
      spot(-17, 4, 4) + spot(11, 7, 3.5);
  }

  function butterfly(color = 'lilac', lower = 'blue') {
    return pair(path('M0 0Q32-48 45-29Q49-3 18 6L3 7Z', color) +
      path('M6 3C42-5 40 28 23 30Q4 30 3 5Z', lower) +
      line('M7 0L28-15M7 8L21 17', edge(color), 2.5) +
      spot(34, -21, 5) + spot(24, 12, 3.5) +
      line('M0-6Q3-23 12-25', '#90546d', 3)) +
      oval(0, 1, 5, 15, 'gold', '#955156');
  }


  function extras() {
    // 衣料的亮面和折痕。缩到手机显示尺寸时用宽窄不同的色块表达质感。
    const wash = (id,stops,params='x2="0%" y2="100%"')=>
      `<linearGradient id="fabric-${id}" ${params}>`+
      stops.map(([p,c,a])=>`<stop offset="${p}%" stop-color="${c}" stop-opacity="${a}"/>`).join('')+
      '</linearGradient>';
    const umber='#511e43',lit='#fffef7';
    return wash('cotton',[[0,lit,.25],[15,lit,.05],[35,lit,.19],[53,umber,.09],[58,umber,.12],[78,lit,.11],[97,umber,.17]])+
      wash('volume',[[0,umber,.32],[9,lit,.08],[35,lit,.25],[53,lit,.08],[75,umber,.06],[92,umber,.2],[100,lit,.12]],'x2="100%" y2="8%"')+
      wash('crease',[[0,umber,.32],[53,umber,.12],[100,umber,0]],'x2="100%" y2="6%"')+
      wash('float',[[0,lit,.24],[60,lit,0],[96,lit,.46]])+
      gradient('sunset',[[0,'#ea6a83'],[52,'#fd9f80'],[95,'#ffdfb3']],'x2="15%" y2="100%"')+
      gradient('lilies',[[0,'#ebebf6'],[41,'#fffaf1'],[72,'#faf7ed'],[100,'#d7ded4']],'x2="25%" y2="100%"')+
      gradient('bloom',[[0,'#7e1b42'],[51,'#bc2348'],[80,'#ea6d75'],[100,'#9b1c47']],'x2="5%" y2="100%"')+
      `<pattern id="fabric-pin" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(7)">
        <path d="M3 0V18M8 0V18" stroke="#fffbf4" stroke-width="1.6" opacity=".34"/></pattern>
        <pattern id="fabric-weave" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(21)">
        <path d="M1 0V9M3 0V9" stroke="#fffbf7" stroke-width="1.1" opacity=".23"/></pattern>`;
  }

  function cloth(shape,color,texture,opacity=.25) {
    return path(shape,color,edge(color),2.6)+
      (texture ? patch(shape,texture,opacity) : '')+
      patch(shape,'cotton',.68)+patch(shape,'volume',.46);
  }

  const littleButton = (x,y,c='milk',r=6) =>
    spot(x,y+2,r+1,'#55233433') + spot(x,y,r,c,edge(c),1.7) + spot(x-1.8,y-2,r*.31,'#ffffffcc');

  // 短袖、泡泡袖或长袖上臂。肘部以下是独立的衣片。
  function sleeve(color,trim,style='short') {
    const long=style==='long',puff=style==='puff', hem=edge(color);
    const l=long
      ?'M373 417Q306 389 283 453L263 522L260 543L253 570Q293 599 340 601L377 525Z'
      :puff?'M377 427Q342 394 300 425C269 439 259 466 259 501Q243 516 259 542Q256 560 281 567Q323 569 345 595Q376 599 371 565Q392 551 385 505Z':
      'M372 418Q312 394 291 448Q281 469 274 506L264 560Q314 552 347 595L366 540Z';
    const r=long
      ?'M525 441Q589 430 610 477L630 599Q604 620 547 620L517 522Z'
      :puff?'M513 443Q543 422 586 453C620 471 640 483 635 536Q653 554 638 575Q648 604 622 623Q580 625 553 645Q525 641 532 607Z':
      'M515 443Q593 440 607 482Q614 503 616 546L635 625Q590 615 548 642L519 563Z';
    const cuffs='M267 546Q320 543 351 585L346 599Q311 563 263 563ZM548 626Q596 602 630 611L635 627Q590 619 548 644Z';
    return cloth(l,color)+cloth(r,color)+
      patch('M283 497Q313 449 346 446Q323 456 283 497M594 473Q608 538 576 587Q591 524 594 473','#fff',.25)+
      patch('M277 530L316 478L292 520L319 510L289 535M560 605L607 539L594 567L614 556Z',hem,.18)+
      line('M298 451Q315 428 335 422M570 459Q599 466 603 501','#fffcf8ab',4.5)+
      (long?line('M295 479L275 558M593 489L614 594',trim==='gold'?'#f2c564':'#fff5ed99',6)
      :path(cuffs,trim,edge(trim),1.8)+line('M273 551Q313 547 347 587M558 628Q591 612 624 616','#fffcf8a6',3));
  }
  function arms(color,trim,paint=false) {
    // 长袖的肘部、袖口和褶皱按每一帧的手臂位置绘制。
    const cloth=color==='opal' ? ['#856ab0','#b6b9fe','#d2f8ed','#fff4df'] : colors[color];
    return {sleeve:{cloth,trim:colors[trim],paint}};
  }
  function top(color,trim,style='short',texture='',sleeves=color) {
    const fabric='M401 398Q416 421 453 435Q479 447 489 400L503 409Q518 430 550 444Q592 473 579 546L577 589L552 647L542 691Q538 705 529 732L336 726L342 690L350 670L333 612Q314 550 346 502L346 420Z';
    const shadow=edge(color);
    return sleeve(sleeves,trim,style)+cloth(fabric,color,texture,.42)+
      patch('M351 469Q330 542 348 588L352 633L379 616L353 647L355 673L408 653L360 686L354 710L344 718L342 692L351 660Q314 555 351 469M573 524Q565 596 510 623L556 612L528 644L554 632Q573 605 573 524',shadow,.16)+
      patch('M365 527Q412 486 485 511Q412 503 365 527M382 696L519 659L466 682L506 675L453 696Q463 681 382 696','#fffef8',.34)+
      line('M371 620Q392 614 419 591M529 685L489 697M486 642L544 617',shadow+'4a',2.3)+
      line('M353 686L404 671M521 464Q552 474 554 490','#fffdf3aa',4.6);
  }
  function collar(color='milk',trim='pink',mode='peter') {
    const outline=mode==='sailor'
      ?'M345 417L401 392L480 477L498 409L558 448L473 550Z'
      :mode==='sport'?'M384 410L400 390L474 459L490 396L520 422L482 485Z'
      :mode==='stand'?'M388 372Q427 406 490 387L505 425Q475 452 396 421Z'
      :'M400 384Q432 429 476 463Q501 434 490 398Q535 416 543 448Q556 523 475 480Q440 523 393 470Q367 434 400 384Z';
    return path(outline,color,edge(trim),3.3)+
      (mode==='stand' ? line('M392 383Q444 411 494 398',edge(trim),3.7)
       :mode==='sailor'?line('M351 420L473 540L548 449M366 420L473 528L542 450',edge(trim),4)+path('M397 399L477 489L496 415L483 460L477 465Z','milk')
       :mode==='sport'?line('M397 408L480 474L507 416',edge(trim),5)
       :line('M388 434Q403 514 475 470Q545 514 536 449',edge(trim),3));
  }
  const placket=(trim='milk',limit=4)=>line('M476 480L463 643',edge(trim)+'77',2)+
    repeat(limit,i=>littleButton(477-i*3,500+i*37,trim,5.4));
  function belt(color,trim='milk') {
    const shape='M343 684Q416 709 540 700L545 722L534 731L530 757Q436 771 329 737L336 710Z';
    return cloth(shape,color)+
      line('M342 694Q419 717 528 709M335 729Q432 759 528 749',colors[trim]?.[2]||trim,4);
  }

  // 每条裙褶从略微倾斜的腰线展开。腰头、花边和印花共用同一条下摆。
  function skirt(color, trim='milk', cut='pleat', texture='', print='') {
    const [base,extent,count,frill] = ({
      pleat:[984,198,9,0], tennis:[943,193,10,0], flare:[1005,230,7,13],
      tutu:[946,252,12,15], tea:[1130,238,8,10], long:[1418,262,8,0],
      gown:[1510,286,9,18], bell:[1055,242,7,11], coat:[982,199,6,0]
    })[cut];
    const dotAt=(u,offset=0)=>[418+extent*(2*u-1),base+offset+41*Math.sin(Math.PI*u)+6*u];
    const upper=u=>[336+194*u,697+25*u+14*Math.sin(Math.PI*u)];
    const point=([x,y])=>Math.round(x)+' '+Math.round(y);
    const hem=(off,rev=false,n=36)=>repeat(n+1,i=>point(dotAt(rev?1-i/n:i/n,off))+' ');
    const side=cut==='bell'||cut==='tutu'||cut==='flare'?40:13;
    const panel=`M336 697Q421 726 529 710Q${(530+418+extent)/2+side} ${(710+base)/2-41} ${point(dotAt(1))}L${hem(0,true)}Q${(336+418-extent)/2-side} ${(701+base)/2-82} 336 697Z`;
    const stripe=(h1,h2,c)=>path('M'+hem(h1)+'L'+hem(h2,true)+'Z',c,edge(c),1.4);
    let art='';
    if (frill) {
      const n=22;
      art+=path('M'+point(dotAt(0,-30))+'L'+hem(-35)+
        repeat(n,i=>'Q'+point(dotAt(1-(i+.5)/n,frill*2.4))+' '+point(dotAt(1-(i+1)/n,frill)))+'Z',trim,edge(trim),2);
    }
    art+=cloth(panel,color,texture,texture==='weave' ? .5 : .85);
    art+=repeat(count-1,i=>{
      const u=(i+1)/count;
      const [x,y]=upper(u),[dx,dy]=dotAt(u);
      const rise=base-710,wide=(cut==='pleat'||cut==='tennis')?18:30;
      const start='M'+point([x,y]);
      const bend=`Q${(x+dx)/2+(u-.5)*66} ${y+rise*.24} `;
      return patch(start+bend+point([dx,dy])+'L'+point([dx+wide,dy-1])+'Z','crease',.68)+
        line(start+bend+point([dx,dy-3]),'#47203c52',cut==='pleat'?2.8:1.7)+
        patch(start+bend+point([dx-2,dy-5])+'L'+point([dx-14,dy-5])+'Z','#fff7e8',.32);
    });
    art+=stripe(-22,-13,trim);
    if (cut==='pleat'||cut==='tennis') art+=line('M'+hem(-32),'#fffdf5af',3.5);
    if (print) art+=repeat(7,i=>{const u=(i+.75)/7.5;const [x,y]=dotAt(u,-61);
      return at(x,y,print,.78,17*(.5-u));});
    if (cut==='tutu'||cut==='gown') art+=patch(panel,'float',.72)+
      repeat(14,i=>{const [x,y]=dotAt((i+.5)/14,-61-(i%5)*41);return glow(x,y,.45+.23*(i%3));});
    return art+'<!--hem'+(base+40+frill)+'-->';
  }

  function shorts(color,trim,mode='sport') {
    const left='M336 713Q284 768 260 856L234 986Q287 1025 404 1026L422 948L445 1028Q554 1020 595 994Q574 810 530 721Z';
    const side=mode==='sport'?'M332 737Q276 813 254 967Q272 995 395 1009M530 755Q570 839 577 982Q549 1000 451 1009':'M251 958Q317 995 397 990M443 994Q513 992 585 960';
    return cloth(left,color,mode==='denim'?'weave':'pin')+
      patch('M292 885L395 930L315 909L399 961L381 1008L409 951L431 966L530 914L436 936L472 896L416 932L374 890L392 920',edge(color),.27)+
      line('M426 761Q413 871 423 936M264 938L282 857M556 930L568 969','#fff8ec88',4)+
      line(side,colors[trim]?.[2]||trim,mode==='sport'?12:16)+
      line('M314 794Q343 807 369 764M481 770Q502 806 542 797',edge(trim),3.5);
  }
  function pants(color,trim,cut='relax') {
    const jog=cut==='jog';
    const shape=jog
      ?'M334 709Q263 794 253 924L287 1208L278 1244L288 1285Q271 1376 297 1443L385 1442Q396 1397 407 1246L419 998L450 1235Q453 1373 484 1430L573 1426L590 1276Q598 1253 586 1214L600 918Q583 792 526 711Z'
      :'M333 701Q268 772 251 921L278 1208L265 1250L279 1278Q256 1443 284 1614L278 1651L426 1654L426 1628L415 1282L424 987L449 1278L464 1607Q525 1615 596 1605L590 1597L604 1280L594 1247L612 1213L606 932Q599 802 526 711Z';
    const stripe=jog?'M299 802Q260 891 282 1038L304 1209L295 1244L302 1280Q285 1389 318 1441M544 801Q591 896 581 1025L566 1209L577 1257L555 1429':
      'M294 804Q261 888 277 1012L296 1206L282 1252L297 1276Q272 1416 300 1617M550 799Q595 875 585 981L592 1204L576 1243L585 1272L571 1593';
    return cloth(shape,color,'weave')+
      patch('M268 931L355 951L297 965L352 1205L288 1206L335 1188M374 1083L361 1215L399 1172L408 951L429 1008L540 928L421 963M466 1257L578 1181L505 1256L578 1231L524 1290L502 1419L498 1323M292 1251L359 1209L307 1285L371 1283L312 1304',edge(color),.25)+
      line(stripe,colors[trim][2],jog?10:15)+
      line('M343 914L327 1175M452 984L477 1201M372 1366L365 1426M563 1343L551 1420','#fff9e977',5.5)+
      (jog?''
      :line('M299 1612L370 1601L341 1619L414 1611M459 1590L544 1570L496 1603L581 1597',edge(color)+'ba',5));
  }

  // 左脚稍靠前，右脚稍靠后。重画鞋面和袜筒时保留两边鞋底的高度差。
  function socks(color='milk',trim='petal',tall=false) {
    const a=tall
      ?'M296 1281Q347 1294 395 1282Q397 1344 382 1507L388 1627L322 1634L312 1517Q277 1380 296 1281Z'
      :'M308 1503Q349 1515 379 1502L389 1626L321 1635L314 1550Z';
    const b=tall
      ?'M467 1271Q510 1286 566 1262Q591 1362 562 1508L559 1607L493 1614L501 1513Q470 1421 467 1271Z'
      :'M496 1491Q526 1502 562 1489L558 1609L493 1616L499 1531Z';
    const bands=tall
      ?'M298 1297Q346 1308 394 1297M297 1310Q351 1323 394 1310M469 1286Q514 1301 567 1277M470 1300Q516 1316 569 1291'
      :'M314 1525Q344 1533 377 1524M316 1538Q348 1545 378 1536M501 1509Q529 1517 559 1507M501 1522Q529 1531 559 1521';
    return cloth(a+b,color,'pin')+line(bands,colors[trim][2],5.3);
  }

  function shoes(color,trim='milk',mode='flat') {
    const seam=edge(color),base=edge(trim);
    if(mode==='sport')return '<!--sport-->'+
      patch('M318 1718Q321 1689 337 1677L332 1696L318 1718ZM412 1715L399 1689L399 1679L411 1704ZM513 1682Q517 1660 526 1656L521 1671L513 1689ZM574 1662L595 1686L605 1701L597 1681Z',trim)+
      line('M318 1725Q365 1731 408 1726M515 1706Q550 1717 600 1708',colors[trim][1],2.7);
    const boot=mode==='boot'||mode==='skate';
    const leg=boot?cloth('M291 1437Q336 1454 391 1436L395 1645L321 1662L305 1562ZM477 1429L577 1410L567 1625L500 1637Z',color)+
      path('M286 1415Q335 1432 394 1413L395 1452Q336 1468 291 1453ZM473 1411Q516 1424 579 1396L579 1433Q531 1457 478 1447Z',trim)+
      line('M312 1487Q322 1541 331 1594M514 1462L520 1572','#fffaf7a8',5.8)+
      line('M329 1563L363 1575M332 1581L361 1588M505 1548L541 1554M508 1567L537 1579',seam+'77',3.1):'';
    const toe='M322 1646Q332 1629 350 1626L381 1627Q403 1631 409 1694Q422 1712 414 1743Q393 1758 322 1746C306 1724 317 1694 322 1646Z'+
      'M496 1623Q497 1608 515 1603L546 1599Q571 1595 587 1640Q588 1660 607 1681C625 1723 606 1737 559 1736Q497 1732 492 1695Z';
    const sole='M314 1716Q355 1727 415 1715L415 1744Q406 1757 367 1756Q324 1756 315 1745ZM494 1685Q522 1713 611 1695Q617 1718 600 1730Q578 1743 526 1730Q492 1722 494 1685Z';
    const opening='M324 1616L385 1613Q400 1682 360 1684Q317 1682 324 1616ZM493 1598L557 1592L572 1630Q535 1677 504 1637Z';
    const lace=repeat(4,i=>line(`M${334-i} ${1633+i*13}l49 6M${515+i*6} ${1614+i*13}l45 -6`,colors[trim][2],4.6));
    return (boot?'<!--boot-->':'')+leg+cloth(toe,color)+
      (boot?line('M323 1690L337 1620L380 1618L403 1683M503 1637L558 1600L586 1667',seam,3)+lace:
        path(opening,trim,base,1.4)+path('M319 1640Q348 1649 392 1639L394 1655Q353 1665 320 1655ZM495 1615Q524 1627 568 1608L578 1624L503 1639Z',color)+littleButton(384,1647,'gold')+littleButton(516,1623,'gold'))+
      path(sole,trim,base,1.9)+
      line('M333 1696Q345 1684 368 1692M560 1680Q575 1673 588 1683','#fff8ecd9',5.6)+
      line('M326 1748L398 1748M519 1721Q562 1731 599 1723',seam+'66',2.7)+
      (mode==='skate'?[332,399,515,592].map((x,i)=>spot(x,i<2?1762:1743,14,'sun',seam)+spot(x,i<2?1762:1743,6,'milk',seam)).join(''):'');
  }
  function catalog(styles) {
    const defs=fabrics();
    const library=document.getElementById('atelier');
    library.innerHTML=defs;
    function layers(item) {
      const parts=item.draw();
      if (parts.waist) {
        const match=parts.waist.match(/<!--hem(\d+)-->/);
        parts.hem=match ? Number(match[1]) : 1026;
      }
      return {parts,defs};
    }
    const created=new Set();
    function svg(item) {
      const id='look-'+item.id;
      if (!created.has(id)) {
        const parts=item.draw();
        library.insertAdjacentHTML('beforeend',`<g id="${id}">${parts.legs||''}${parts.body}${parts.waist||''}${parts.bag||''}</g>`);
        created.add(id);
      }
      return `<svg class="costume" aria-hidden="true" viewBox="${item.frame}" stroke-linejoin="round" stroke-linecap="round"><use href="#${id}"/></svg>`;
    }
    return {styles,svg,layers};
  }
  return {
    path,patch,line,spot,oval,at,repeat,pair,glow,edge,colors,
    bow,heart,flower,star,leaf,sprig,strawberry,cherries,butterfly,
    cloth,littleButton,arms,top,collar,placket,belt,skirt,shorts,pants,socks,shoes,catalog
  };
})();
