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
      ?'M373 417Q306 389 283 453L260 535L264 548Q240 576 245 621Q251 645 256 665Q259 689 277 694Q303 696 323 656Q341 641 343 613L377 525Z'
      :puff?'M377 427Q342 394 300 425C269 439 259 466 259 501Q243 516 259 542Q256 560 281 567Q323 569 345 595Q376 599 371 565Q392 551 385 505Z':
      'M372 418Q312 394 291 448Q281 469 274 506L264 560Q314 552 347 595L366 540Z';
    const r=long
      ?'M525 441Q588 437 607 479L626 599Q635 618 627 637L634 685Q620 730 606 744Q584 753 560 731L542 675L530 617L517 522Z'
      :puff?'M513 443Q543 422 586 453C620 471 640 483 635 536Q653 554 638 575Q648 604 622 623Q580 625 553 645Q525 641 532 607Z':
      'M515 443Q593 440 607 482Q614 503 616 546L635 625Q590 615 548 642L519 563Z';
    const cuffs='M267 546Q320 543 351 585L346 599Q311 563 263 563ZM548 626Q596 602 630 611L635 627Q590 619 548 644Z';
    return cloth(l,color)+cloth(r,color)+
      patch('M283 497Q313 449 346 446Q323 456 283 497M594 473Q608 538 576 587Q591 524 594 473','#fff',.25)+
      patch('M277 530L316 478L292 520L319 510L289 535M560 605L607 539L594 567L614 556Z',hem,.18)+
      line('M298 451Q315 428 335 422M570 459Q599 466 603 501','#fffcf8ab',4.5)+
      (long?line('M295 479L275 558M593 489L618 606L618 635L626 677',trim==='gold'?'#f2c564':'#fff5ed99',6)
      :path(cuffs,trim,edge(trim),1.8)+line('M273 551Q313 547 347 587M558 628Q591 612 624 616','#fffcf8a6',3));
  }
  function arms(color,trim) {
    const L='M238 490Q260 499 283 491L296 546L293 555Q316 597 307 617Q322 641 301 681Q282 709 255 684Q219 642 236 585L230 570Z';
    const R='M556 704Q552 677 601 674Q622 674 628 704L631 745Q658 761 659 809L669 820L682 876L643 897L616 849L604 840Q580 810 578 771L566 760Z';
    return {
      foreL:cloth(L,color)+patch('M243 612L263 592L244 626L265 660L263 646L293 679L272 685Q249 678 243 612M240 531L282 543L256 545',edge(color),.25)+
        line('M246 530Q233 568 248 596M252 596L288 576M305 606L279 628','#fff8ee91',4)+
        path('M237 482Q261 491 285 484L290 519Q265 531 234 519Z',trim)+
        line('M248 493L245 513M260 495L258 515M272 494L271 515M281 493L281 512',edge(trim),1.6),
      foreR:cloth(R,color)+patch('M570 743L582 697L581 749L610 747L586 757L611 824L611 809L634 857Q598 835 578 757M625 828L664 824L631 842',edge(color),.21)+
        line('M608 712Q627 728 612 754M593 762L632 752M614 824L653 816','#fff6e8b5',4)+
        path('M621 864Q648 859 677 841L685 879L640 900Z',trim)+
        line('M637 868L647 889M648 863L657 884M659 859L670 878M668 854L678 873',edge(trim),1.6)
    };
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
      ?'M332 710Q289 749 250 889L286 1196L275 1237L284 1280Q251 1389 304 1547L299 1563L318 1592L384 1580Q401 1476 395 1328L415 1226L413 987L451 1228L473 1253L477 1293L546 1512L553 1565L636 1557L632 1471L619 1267L588 1181L587 1021Q601 856 526 711Z'
      :'M333 700Q270 796 252 903L273 1176L259 1231L273 1255Q238 1436 269 1614L255 1642L399 1651L410 1614L405 1290L418 992L444 1254L464 1286L502 1530L522 1591L503 1624L656 1626L664 1608L627 1242L606 1212L602 913Q588 758 525 712Z';
    const stripe=jog?'M298 810L268 893L306 1193L295 1241L304 1271Q269 1412 322 1545M545 816Q584 985 570 1181L604 1281L610 1537':
      'M299 803L270 911L291 1170L279 1227L291 1254Q262 1390 284 1615M540 792Q590 928 581 1214L606 1253L645 1605';
    return cloth(shape,color,'weave')+
      patch('M268 928L355 948L297 959L346 1185L291 1190L337 1172M378 1092L366 1224L399 1170L409 952L429 1008L538 930L418 958M486 1254L578 1178L513 1257L593 1239L522 1283L557 1486L503 1312M291 1255L363 1207L306 1283L364 1287L308 1301',edge(color),.26)+
      line(stripe,colors[trim][2],jog?10:15)+
      line('M343 899L322 1138M448 984L500 1190M368 1367L349 1513M585 1343L596 1482','#fff9e977',6)+
      (jog?path('M303 1544L391 1538L385 1593L317 1597ZM543 1522L633 1507L640 1566L550 1581Z',trim)
      :line('M279 1609L356 1598L324 1625L396 1616M538 1601L608 1570L576 1602L650 1599',edge(color)+'ba',5));
  }

  // 运动鞋沿用原稿的鞋带、圆头和鞋底，只更换镶边。靴子和圆头鞋另裁鞋面。
  function socks(color='milk',trim='petal',tall=false) {
    const left=tall?'M293 1280Q334 1291 379 1283Q388 1357 370 1451L368 1503':'M310 1494Q337 1505 367 1488';
    const right=tall?'M493 1287L580 1258Q615 1351 616 1461L619 1504':'M555 1492Q586 1500 616 1477';
    const shape=left+'L371 1575L376 1607Q344 1596 321 1611Q324 1551 313 1518Z'+right+'L626 1609Q608 1594 576 1612L570 1563Z';
    const bands=tall?'M297 1297Q339 1307 378 1300M299 1310Q339 1320 379 1313M503 1301L586 1275M508 1314L590 1288':
      'M316 1516Q337 1524 367 1512M317 1528Q339 1536 368 1525M563 1511Q591 1514 617 1497M567 1524Q594 1527 620 1510';
    return cloth(shape,color,'pin')+line(bands,colors[trim][2],5.7);
  }
  function shoes(color,trim='milk',mode='flat') {
    const seam=edge(color),base=edge(trim);
    const stripes='M308 1694Q312 1670 326 1661L325 1671L310 1692ZM389 1684L378 1666L379 1659L389 1677ZM569 1622Q570 1651 586 1630Q574 1664 569 1637ZM588 1692Q592 1669 608 1656L610 1663Q599 1674 595 1694Z';
    if(mode==='sport') return patch(stripes,trim,.97)+
      line('M308 1702Q345 1707 393 1700M564 1685Q609 1709 679 1699',colors[trim][1],2.3);
    const boot=mode==='boot'||mode==='skate';
    const leg=boot ? cloth('M294 1430Q340 1440 386 1422L381 1533L384 1620L303 1653L312 1589ZM520 1444L618 1416L637 1626L579 1637Z',color)+
      path('M289 1411Q338 1431 388 1409L386 1447Q333 1467 294 1446ZM514 1430L620 1399L625 1436L527 1469Z',trim)+
      line('M314 1481Q328 1524 320 1581M592 1474L608 1565','#fff2e98a',5.3)+
      line('M316 1557L356 1569M322 1573L347 1582M566 1550L608 1541M583 1569L614 1556',seam+'77',3.3):'';
    const toe='M309 1637Q320 1613 334 1612L362 1610Q387 1612 396 1673C405 1694 407 1715 393 1725Q353 1738 308 1727C295 1714 298 1693 304 1676Z'+
      'M566 1623Q571 1613 587 1618L617 1602Q632 1599 648 1628Q653 1660 680 1676Q698 1692 686 1716Q674 1730 619 1727L566 1718C544 1709 555 1651 566 1623Z';
    const sole='M299 1696Q301 1703 314 1703Q353 1698 393 1702L402 1694L401 1719Q396 1731 353 1731Q309 1733 301 1724Z'+
      'M556 1682Q599 1699 646 1696Q681 1699 690 1688Q695 1706 686 1719Q653 1733 598 1725L559 1714Q551 1703 556 1682Z';
    const opening='M318 1603L375 1599Q391 1661 348 1662Q310 1661 318 1603ZM575 1603L621 1595L643 1632Q599 1679 580 1634Z';
    const lace=repeat(4,i=>line(`M${322-i} ${1618+13*i}l49 5M${584+i*9} ${1623+14*i}l47 -12`,colors[trim][2],4.7));
    return leg+cloth(toe,color)+
      (boot?line('M307 1674Q315 1614 327 1603L363 1603Q382 1622 389 1672M575 1634L620 1609L661 1667',seam,3)+lace:
        path(opening,trim,base,1.4)+path('M311 1623Q340 1633 383 1621L386 1635Q352 1646 310 1637ZM569 1625Q594 1625 630 1609L639 1624L579 1645Z',color)+littleButton(376,1629,'gold')+littleButton(584,1635,'gold'))+
      path(sole,trim,base,1.9)+
      line('M313 1683Q326 1669 349 1676M642 1678Q656 1674 669 1681','#fff8ecd9',5.6)+
      line('M315 1724L379 1724M598 1717L669 1719',seam+'66',2.8)+
      (mode==='skate'?[319,382,581,665].map(x=>spot(x,1736,16,'sun',seam)+spot(x,1736,7,'milk',seam)).join(''):'');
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
