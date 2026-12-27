// 每一款都可以单独改版。已发布的 id 用于本地解锁记录，不随名称或排序变化。
const outfits = (() => {
  'use strict';

  const {
    path, patch, line, oval, spot, at, repeat, pair, glow, edge,
    bow, heart, flower, star, leaf, sprig, strawberry, cherries, butterfly, ear,
    piece, sleeves, bodice, collar, sash, skirt, shorts, pants, jacket, socks, shoes, catalog
  } = tailor;
  const styles = [];

  // 衣身用于衣橱缩略图。后层可放翅膀、头纱等需要被身体部分遮住的装饰。
  function design(id, name, draw, frame, back = false) {
    styles.push({ id, name, draw, frame, back });
  }
  const long = '161 262 283 257';
  const full = '158 264 283 315';

  const ankleBows = color => at(263, 577, bow(color), .42, 14) + at(368, 577, bow(color), .42, -12);
  const headBow = (color, badge, side) => ear(bow(color, 'gold', true) + at(0, 0, badge, .65), side, 1.06);
  const hem = (motif, size = .6) => [235, 268, 303, 339, 371].map((x, i) =>
    at(x, 450 - (i - 2) ** 2 * 2.7, motif, size, (i - 2) * 8)).join('');

  // 原有八套
  design('berry', '莓莓甜心', () => ({
    body: sleeves('pink', 'puff', 'ivory') + bodice('pink') + collar() +
      at(304, 344, heart('berry'), .83) +
      skirt('pink') + hem(strawberry(), .53) +
      sash('berry') + at(304, 397, bow('berry', 'ivory', true), .93) +
      at(304, 398, heart('gold'), .53),
    ears: headBow('berry', strawberry(), 'right'),
    feet: socks('ivory', 'blush') + shoes('berry') + ankleBows('pink')
  }));

  design('mint', '薄荷球衣', () => ({
    body: shorts('navy', 'mint') + sleeves('mint', 'tee', 'navy') +
      path('M270 308L303 332L334 308L350 337L354 376L368 420Q311 437 237 420L256 342Z', 'mint') +
      line('M270 310L303 334L334 310M242 411Q305 426 363 411', '#fffef5', 9) +
      line('M270 310L303 334L334 310M242 411Q305 426 363 411', '#285988', 3) +
      path('M283 348H326V359L303 400H286L310 361H283Z', 'ivory', '#2c7c83', 3.5) +
      at(340, 341, star(), .38),
    ears: at(246, 113, path('M-47-15Q0-6 46-16V16Q0 24-46 13Z', 'mint') +
      line('M-45-6Q0 4 45-7M-44 4Q0 13 44 3', '#fffdf7', 4) + at(14, 0, star('sun'), .65), 1, -35),
    feet: socks('pearl', 'mint', true) + shoes('mint', 'pearl', 'sport')
  }));

  design('daisy', '柠檬雏菊', () => ({
    body: sleeves('ivory') + bodice('ivory') +
      path('M262 315L279 310L288 342H326L331 309L347 320L349 355L360 405H244L256 354Z', 'sun') +
      spot(275, 348, 6, 'ivory', '#c18339') + spot(337, 348, 6, 'ivory', '#c18339') +
      at(305, 361, flower(), .77) + skirt('sun', 'butter') +
      sash('sage') + at(344, 401, bow('sage', 'gold', true), .68, 21) +
      hem(flower(), .55),
    ears: ear(sprig() + at(-28, 0, flower(), .74) + at(29, -3, flower(), .8) + flower(), 'left'),
    feet: shoes('sun') + at(263, 578, flower(), .53) + at(368, 578, flower(), .53)
  }));

  design('ocean', '海盐水手', () => ({
    body: skirt('navy', 'pearl', 'pleat') + sleeves('pearl', 'tee', 'navy') +
      bodice('pearl') + sash('navy') +
      path('M245 304L277 305L305 335L332 305L365 317L305 370Z', 'navy') +
      line('M253 311L305 363L357 321M265 312L305 355L348 320', '#fff8e5', 3.6) +
      at(304, 358, bow('red', 'gold', true), .78),
    ears: ear(path('M-45-12Q-55-40-9-41Q37-44 48-13L38 10L-38 10Z', 'pearl') +
      path('M-40-3Q3 9 44-4L39 15Q-1 27-39 16Z', 'navy') +
      line('M-35 8Q0 19 38 7', '#fff9dc', 3) +
      spot(0, -17, 12, 'gold', '#955c40') + at(0, -17, star('ivory'), .36), 'right', .98, 19),
    feet: socks('pearl', 'navy', true) + shoes('navy') + ankleBows('red')
  }));

  design('lilac', '星光芭蕾', () => ({
    body: bodice('lilac') +
      path('M264 326Q305 331 348 369L351 384Q306 358 258 346Z', 'pearl', '#ad77be', 3) +
      path('M344 321Q319 345 249 374L248 392Q303 376 350 339Z', 'pearl', '#ad77be', 3) +
      path('M244 403L189 477Q206 503 238 491Q252 513 293 501Q329 518 351 498Q390 507 411 478L355 403Z', 'pearl') +
      skirt('lilac', 'blush') +
      path('M245 393Q301 414 355 393L409 449Q394 468 368 452Q335 481 306 458Q272 479 248 451Q219 464 198 443Z', 'silk', '#ab79c3') +
      at(304, 444, star(), .63) + at(262, 434, star(), .44) + at(346, 434, star(), .44) +
      sash('violet') + at(304, 394, bow('lilac', 'sun')) + at(304, 394, star(), .62),
    ears: ear(at(22, 32, star(), .57) + at(-27, -16, star('pearl'), .68) + star('gold') + glow(35, -12, .9, '#faac35')),
    feet: line('M251 531L281 566M291 534L244 570M333 533L378 559M372 528L351 574', '#a364b9', 7) +
      shoes('lilac') + at(268, 534, bow('lilac'), .6) + at(354, 532, bow('lilac'), .6, -12)
  }), '184 288 238 234');

  design('peach', '蜜桃背带', () => ({
    body: sleeves('butter','tee','peach') + bodice('ivory') +
      line('M263 329L342 335M262 343L343 349', '#fa957c', 6) +
      shorts('peach', 'butter') +
      path('M257 314L274 309L290 342H320L331 310L347 317L342 364L361 413Q310 429 239 412L263 360Z', 'peach') +
      spot(275, 352, 6, 'gold', '#b86a33') + spot(333, 352, 6, 'gold', '#b86a33') +
      path('M276 368H333V399Q303 422 276 399Z', 'ivory') + at(305, 385, heart('peach'), .72) +
      at(311, 380, leaf(), .45, 53) +
      line('M248 427L242 458M359 431L366 462', '#fff8dd', 4, '4 6'),
    ears: headBow('peach', heart('ivory'), 'left'),
    feet: socks('butter', 'peach') + shoes('peach', 'ivory', 'sport')
  }));

  design('cocoa', '可可学院', () => ({
    body: skirt('plaid', 'butter', 'pleat') + sleeves('ivory', 'long', 'cream') +
      bodice('cream') + patch('M266 321H338L356 396H246Z', 'knit', .48) +
      sash('cocoa') + path('M270 308Q303 314 336 309L306 376Z', 'ivory') +
      line('M265 313L306 382L343 315', '#7c3e3d', 7) +
      path('M290 321L314 319L309 334L316 352L305 366L295 353L298 334Z', 'wine') +
      collar() + at(341, 364, star('gold'), .46),
    ears: ear(path('M-50-6C-62-35-5-47 12-42Q63-34 54-13L39 8H-37Z', 'cocoa') +
      path('M-38-2Q0-8 40-2L37 14H-37Z', 'wine') +
      line('M-5-40L-1-48', '#734040', 8) + at(24, 6, bow('wine'), .53), 'left', .94, -21),
    feet: socks('ivory', 'wine', true) + shoes('cocoa') +
      line('M249 584L276 589M358 590L386 584', '#f3bd70', 5)
  }), long);

  design('cherry', '樱桃格裙', () => ({
    body: sleeves('ivory', 'puff', 'red') + bodice('gingham') + collar('ivory') +
      at(304, 354, cherries(), .92) + skirt('gingham') + sash('red') +
      at(256, 401, bow('red', 'gold', true), .8, -21) +
      line('M222 445Q310 476 383 448', '#fffaea', 5),
    ears: ear(at(1, -12, bow('red'), 1.1) + at(-2, 15, cherries(), 1), 'right', 1.04, 16),
    feet: socks('ivory', 'red') + shoes('red') + ankleBows('red')
  }));

  // 运动日：短裙、街舞、滑雪、跑步和轮滑
  function headphones() {
    const cup = at(0, 0, oval(0, 0, 27, 34, 'plum', '#51315e', 4) +
      oval(-5, -1, 22, 28, 'lilac', '#714288', 3) +
      oval(-6, 0, 15, 21, 'mint', '#413666') +
      at(-6, 0, star('ivory'), .47), 1, -8);
    return line('M208 231Q199 169 274 147M345 151Q410 165 405 243', '#552e77', 15) +
      line('M208 231Q199 169 274 147M345 151Q410 165 405 243', '#cdacff', 9) +
      at(211, 248, cup) + at(399, 247, cup, 1, 7);
  }
  const tennis = () =>
    spot(0, 0, 23, 'sage', '#5b853a') +
    line('M-20-9C1-16 16 5 9 19M-18 10Q-9 6-7 21', '#ffffed', 4.5);
  design('tennis', '蓝莓网球', () => ({
    body: skirt('pearl','cobalt','pleat') + sleeves('blue','tee','pearl') +
      bodice('blue') + sash('pearl') +
      path('M266 308Q306 316 339 308L334 345L308 328L272 342Z', 'pearl') +
      path('M294 314L315 313L304 350Z', 'cobalt') +
      at(333, 361, tennis(), .67) +
      line('M265 382Q303 389 344 383', '#4568b1', 4),
    ears: ear(path('M-46-17Q3-25 46-16L43 7L-45 9Z', 'pearl') +
      path('M-47-3Q25-9 56 1Q78 13 29 23Q-18 29-47 10Z', 'blue') +
      line('M-39 4Q8 19 50 8', '#fffaf0', 3.8) +
      at(0, -7, tennis(), .52), 'right', .98, 28),
    feet: socks('pearl', 'blue', true) + shoes('pearl', 'cobalt', 'sport')
  }));

  design('dance', '香芋街舞', () => ({
    body: pants('plum','lilac',
      line('M247 407Q237 432 248 492L258 551M350 408L364 483L353 475L371 541', '#7cf9ce', 8)) +
      jacket('lilac','mint') +
      path('M246 367L284 340L302 361L330 346L358 374L341 370L302 391L284 366Z','plum') +
      patch('M247 358L286 333L302 355L338 332L354 358L337 351L302 373L281 349Z','#fffceb') +
      path('M212 299Q219 277 261 301L303 329L338 303Q377 288 387 321L364 349L343 326L303 349L267 323L242 335Z', 'violet') +
      line('M278 330L271 370M332 332L341 371', '#f7ff70', 6) +
      at(223, 309, star('sun'), .65) + at(367, 354, star('sun'), .56),
    ears: piece('head', headphones()),
    feet: shoes('lilac','mint','sport')
  }), full);

  const snowflake = () => repeat(6, i => at(0, 0,
    line('M0 0V-24M-6-16L0-11L6-16', '#fffeff', 3.5), 1, i * 60));
  function snowGoggles() {
    return path('M-60-21C-29-33 33-32 59-20Q64 12 43 21Q21 32 9 12Q0 3-10 13Q-29 37-51 18Q-63 6-60-21Z', 'pearl') +
      path('M-50-15Q0-26 48-14Q54 12 34 14C14 17 22-5 1-5C-18-5-20 19-37 12Q-54 10-50-15Z', 'opal', '#74528c', 3) +
      line('M-39 2L-23-14M-30 2L-18-10M16-10L31-13', '#fff', 4);
  }
  design('snow', '初雪滑行', () => ({
    body: pants('blue','pearl') + jacket('aqua','pearl') +
      path('M245 328Q273 363 360 329L363 350Q304 378 242 347Z','pearl') +
      line('M245 375Q298 394 361 376', '#4993ad', 4.3) +
      line('M249 380Q304 396 360 381', '#d4ffff', 3.4) +
      line('M304 327V410', '#355774', 9) + line('M304 327V410', '#fcffff', 5) +
      at(333, 370, snowflake(), .93) +
      path('M260 298Q302 324 348 303Q364 308 354 332Q305 354 250 326Q237 303 260 298Z', 'berry') +
      line('M251 311Q301 339 352 315', '#ffdbd8', 5) +
      path('M262 324Q232 345 227 387L261 374L284 334Z','pink') +
      line('M231 379L258 367', '#fffbec', 5),
    ears: ear(snowGoggles(), 'right', .97, 24) + ear(at(0,0,flower('pearl', 'aqua')), 'left', .64),
    front: shoes('blue', 'pearl', 'boot') + at(259, 580, snowflake(), .58) + at(375, 580, snowflake(), .58)
  }), full);

  const bolt = () => path('M-26 4L1-29L-4-6L22-12L-9 28L-2-1Z', 'sun', '#bc6429', 2.7);
  design('sprint', '珊瑚晨跑', () => ({
    body: piece('legs', path('M248 399L352 395Q376 431 371 493L380 526L335 539L306 473L291 543L247 543Q243 514 236 457Z', 'navy') +
      path('M238 457L291 503L294 489L241 439ZM328 501L371 469L372 486L333 516Z', 'peach')) +
      jacket('red', 'ivory') +
      path('M250 310L265 322L286 361L303 345L322 358L353 333L356 351L347 354L309 392L286 381L250 334Z', 'ivory') +
      patch('M251 327L262 333L285 365L301 353L321 368L353 346L354 355L316 385L289 372L282 378Z', 'orange') +
      line('M304 330V411', '#792e40', 8) + line('M304 330V410', '#fff1aa', 4.4) +
      path('M254 298L304 322L344 302L349 325L305 340L251 316Z', 'red') + at(337, 352, bolt(), .68),
    ears: ear(bow('peach','red',true) + at(1, 2, bolt(), .66), 'left', 1.07),
    feet: socks('ivory', 'navy') + shoes('red', 'butter', 'sport')
  }), full);

  function wing() {
    return path('M0 0Q36 0 55-33Q64-7 48-1Q61 2 37 15Q41 26 8 24Z', 'pearl') +
      line('M8 12Q30 12 48-1M13 18L36 15', '#bc91bd', 3);
  }
  design('skate', '虹彩轮滑', () => ({
    body: skirt('violet', 'mint', 'pleat') + sleeves('opal', 'long', 'lilac') +
      bodice('opal') + sash('violet') +
      path('M266 308L283 308L305 355L328 309L346 317L324 384H285Z', 'pearl') +
      line('M264 310L289 385M344 315L320 385', '#8246a0', 6) +
      at(303, 355, heart('pink'), .84) +
      at(267, 438, star('sun'), .55) + at(348, 444, star('mint'), .5),
    ears: ear(wing() + at(-13, 4, heart('pink'), .98), 'right', 1, 14),
    feet: socks('pearl', 'lilac', true) + shoes('pink', 'mint', 'skate')
  }), long);

  // 口袋里装着小小的日常
  function pocket(x, y, color, scale = 1, angle = 0) {
    return at(x, y, path('M-24-16H24V10L0 24L-24 10Z', color, edge(color), 3) +
      line('M-18-9H18V8L0 18L-18 8Z', '#fff4c9', 2.1, '4 4'), scale, angle);
  }
  design('denim', '晴天牛仔', () => ({
    body: sleeves('ivory', 'tee','sun') + bodice('ivory') +
      line('M266 326L343 329M261 341L345 344', '#ed9a31', 6) +
      path('M261 309L276 309L287 344H319L331 311L344 315L345 374L394 471Q305 501 213 470L258 371Z', 'denim') +
      line('M303 350V477M249 395Q304 402 355 395M222 462Q304 488 384 463', '#ffe0a1', 3, '6 5') +
      spot(274, 351, 6, 'gold', '#845439') + spot(335, 351, 6, 'gold', '#845439') +
      pocket(268, 423, 'blue', .91, -9) + pocket(345, 423, 'blue', .91, 8) +
      at(303, 372, flower('sun', 'cocoa'), .65) +
      at(348, 406, star('butter'), .48),
    ears: ear(bow('sun','cocoa',true) + at(0,0,flower('sun','cocoa'),.72),'right'),
    feet: socks('ivory', 'sun') + shoes('denim', 'ivory','sport')
  }));

  function duck() {
    return '<!--fixed-->' + path('M-19-6Q-22-21-5-22Q12-22 8-2Q20 4 24-9Q29 16 8 20Q-24 25-19-6Z', 'sun') +
      path('M-17-9L-31-4L-15 0Z', 'orange') +
      spot(-10,-11,3.8,'#5a3734') + line('M1 5Q9 14 17 4', '#fff2bd', 3.5) + '<!--fixed-->';
  }
  function hood(color) {
    return path('M199 280Q155 203 222 167Q238 145 263 143L303 155L349 145Q432 158 423 265Q421 306 355 331H264Z', color) +
      line('M188 214Q190 189 220 178M383 172Q400 184 405 203', '#ffffffa8', 6);
  }
  design('rain', '小鸭雨衣', () => ({
    back: hood('sun'),
    body: sleeves('sun','long','orange') +
      path('M262 304L296 324L341 305Q356 420 407 485Q322 504 306 488Q270 504 205 479Q227 429 262 304Z', 'sun') +
      line('M311 341L306 489', '#bf681c', 5) +
      line('M221 472Q267 487 304 478Q328 490 393 478M263 369L254 396M348 363L358 403', '#fffbe4', 5) +
      path('M244 292L303 318L353 298L366 335L332 358L306 330L274 358L242 334Z', 'orange') +
      repeat(3, i => spot(297, 363 + i * 43, 6.7, 'ivory', '#c08341')) +
      pocket(353,439,'orange',1.1,-17) + at(343,407,duck(), .85, -9) +
      pocket(250,435,'orange',1.05,14),
    ears: ear(duck(), 'left', 1.4, -12),
    feet: shoes('sun','orange','boot') + at(257,568,heart('ivory'),.5) + at(378,568,heart('ivory'),.5)
  }), long, true);

  const teaCup = () => path('M14-3Q38-9 32 6Q28 13 13 11Z', 'ivory') +
    path('M-24-6Q-24 25-1 25Q20 25 21-6Z', 'ivory') +
    oval(-1,-6,22,6,'cocoa','#925038') + line('M-12-18Q-19-24-11-31M3-18Q9-24 4-33','#dfad81',3) +
    at(-2, 10, heart('sage'), .43);
  design('matcha', '抹茶茶会', () => ({
    body: sleeves('sage', 'puff', 'ivory') + bodice('pine') + skirt('sage','ivory') +
      path('M270 307Q308 334 339 310L323 374L344 398Q375 436 373 467Q355 473 344 466Q335 479 306 471Q280 478 258 465Q242 470 235 459Q244 419 269 396L281 370Z', 'ivory') +
      line('M244 451Q303 475 365 457', '#9b7650', 3, '4 6') + at(305,436,teaCup(), .81) +
      collar() + at(305, 336, bow('pine', 'sun', true), .68) +
      sash('pine') + at(349,398,bow('sage','butter', true), .74, 22),
    ears: ear(at(0, 15, bow('pine', 'sage',true),1.06) + at(0,-13,teaCup(),1.15), 'right',1.05,17),
    feet: socks('ivory', 'sage') + shoes('cocoa') + ankleBows('sage')
  }));

  const letter = () => path('M-32-20H32V20H-32Z', 'ivory', '#96594c',3.4) +
    path('M-32-20L0 7L32-20Z','butter', '#a36150',3.2) + at(0,3,heart('red'),.47);
  function satchel(color, detail) {
    return path('M-38-27Q-37-33-32-33H31Q39-33 39-25L38 26Q39 34 27 34H-27Q-38 33-38 27Z', color) +
      path('M-39-26Q0-35 39-28L40-5Q0 19-40-3Z', 'cream') +
      line('M-33 5V24H33V3','#ffdda3',2,'4 4') + detail;
  }
  design('mail', '森林邮差', () => ({
    body: skirt('cocoa','cream','pleat') + sleeves('pine','long','cream') + bodice('pine') +
      sash('cocoa') + path('M258 304L303 327L347 304L359 339L306 375L255 333Z','mint') +
      path('M264 305L305 319L342 307L304 366Z','ivory') +
      path('M296 322L314 323L309 339L315 350L303 369L291 347L300 336Z','berry') +
      line('M343 315L249 430', '#723635', 15) + line('M343 315L249 430', '#df9b58', 10) +
      line('M343 315L249 430', '#fff0c5', 2,'4 6') +
      at(246,430,satchel('caramel', at(0,3,letter(),.68)),1.04,10),
    ears: ear(path('M-52-20L-23-33Q0-37 47-24Q57-17 44 7L-41 11Z','pine') +
      path('M-39 1Q-3 9 45-1L50 13Q14 36-43 12Z','cocoa') + at(0,-7,letter(),.59),'left',1.03,-19),
    feet: shoes('cocoa','cream','boot') +
      line('M241 576L276 580M357 579L388 575', '#edbc72',6)
  }), long);

  const brush = () => path('M-5 28L-8-15H7L5 28Z','sun') +
    path('M-8-13C-23-23 0-31 3-45Q23-16 7-13Z','blue') +
    path('M-10-14L9-13L8-5L-9-5Z','pearl');
  const palette = () => path('M-26-23Q13-43 33-7Q38 9 22 9C-7 8 16 28-2 28C-42 28-41-12-26-23Z','butter') +
    spot(-9,7,6,'#945f47') +
    ['berry','sun','pine','cobalt'].map((color,i) => spot([-23,-13,4,20][i],[-6,-17,-19,-8][i],6.4,color)).join('');
  design('artist', '调色盘', () => ({
    body: sleeves('pearl','long','blue',
      line('M216 292Q217 316 197 316M224 332L239 305M378 344L366 386M353 323L352 361', '#557ccb',7)) +
      shorts('navy', 'blue') + bodice('pearl') +
      path('M260 308L277 306L289 345H325L332 309L347 317L348 370Q370 420 382 464Q304 489 223 463L261 363Z','butter') +
      spot(273,349,5,'cocoa') + spot(334,349,5,'cocoa') +
      at(340, 409, brush(), .89, 20) + at(320,422,brush(),.86,-17) +
      pocket(329,437,'cream',1.31,-4) +
      at(269,421,palette(),.83,-7) +
      spot(299,370,10,'berry') + spot(279,381,6,'aqua') + spot(314,366,5,'orange'),
    ears: ear(path('M-49-4C-69-27-16-45-2-44Q50-39 56-15Q54-3 36 11L-27 12Z','red') +
      path('M-37 1Q4-8 38-2L35 16Q5 10-36 17Z','berry') +
      line('M-7-40L-3-49', '#98224a',9) + at(21,9,star('sun'),.57),'right', 1,19),
    feet: socks('pearl','red') + shoes('cobalt','pearl','sport')
  }), long);

  const bear = () => pair(spot(-20,-17,11,'cream','#804429') + spot(-20,-17,5,'blush')) +
    oval(0,0,28,24,'cream','#895334',3) + oval(0,7,14,11,'butter') +
    spot(-11,-1,3,'#4b2929') + spot(11,-1,3,'#4b2929') + oval(0,4,5,3,'#633329') +
    line('M0 7Q-2 14-7 10M0 7Q2 14 7 10','#633329',2);
  design('teddy', '焦糖小熊', () => ({
    back: hood('cream'),
    body: shorts('cocoa', 'butter') + jacket('cream','cocoa') +
      patch('M256 321L347 321L363 400Q310 408 242 398Z','knit') +
      path('M259 305Q305 320 342 306L350 327Q311 348 255 325Z', 'butter') +
      at(303, 367, bear(), 1.33) + at(346, 402, bow('red','sun'), .61, 21),
    ears: ear(at(0,4,bow('cocoa','caramel',true)) + bear(), 'left', 1.08),
    feet: socks('butter','cream',true) + shoes('cocoa','cream','boot') + at(258,577,bear(),.64) + at(372,577,bear(),.64)
  }), long, true);

  // 舞会礼服
  function rose(color = 'red') {
    return path('M-25-6Q-26-22-9-22Q2-34 14-23Q31-23 26-4Q37 14 13 25Q-9 31-23 18Q-34 0-25-6Z', color) +
      line('M-24-4C-4-13 4 7-10 6C-23 5-3-16 10-11Q23-1 10 12Q-2 24-17 8M9-20Q33-2 13 15M-19-14L-5-17',edge(color),3.5) +
      line('M-16-10L-8-14M-2 13L8 6M13-16L19-8','#ffe8d7',3);
  }
  function gown(color, border = edge(color)) {
    return path('M243 392Q302 411 355 393Q378 445 444 546C416 559 380 564 362 557Q302 577 250 558Q210 565 166 542Q221 461 243 392Z',color,border) +
      patch('M256 406Q211 512 204 551L237 555Q234 506 265 408M294 411L270 563L291 565L305 418M330 412L361 555L385 555Q341 422 346 414Z',border,.24) +
      line('M233 458L194 531M271 453L253 541M311 457L323 549M365 447L412 537','#fff5ee80',6) +
      line('M182 538Q309 568 428 541','#ffeec7',4,'5 9');
  }
  function festoon() {
    return line('M209 488Q257 550 304 477Q355 549 398 488','#ffdc9b',4) +
      line('M204 496Q254 563 304 490Q355 562 404 496','#fffbe9',6,'1 10');
  }

  const roseCorsage = () => sprig() + rose('red') + at(29,11,rose('blush'),.65);
  design('rose', '玫瑰舞会', () => ({
    body: bodice('wine') + sleeves('red','puff','gold') +
      path('M259 320Q302 361 345 319L351 343L305 376L256 342Z', 'red') +
      line('M265 330Q302 369 341 330','#ffe0a5', 5, '2 7') +
      at(305,364,heart('gold'),.55) +
      gown('wine') + festoon() +
      path('M243 392Q208 417 193 483Q267 484 304 414Q351 484 415 482Q393 423 354 392Z','red') +
      line('M200 476Q252 470 288 430M322 429Q350 467 405 473','#ffbc86',4) +
      sash('gold') + at(303,404,roseCorsage(),.95) + at(238,522,rose(),.53) + at(370,522,rose(),.53),
    ears: ear(roseCorsage(), 'right',1.06,12),
    feet: shoes('wine') + ankleBows('red')
  }), full);

  function fairyWings() {
    const upper = 'M-4 12C41-64 139-85 156-54Q160-38 135-22Q145 11 65 25Z';
    const lower = 'M24 20Q87-3 114 26C138 68 100 98 75 79Q51 109 15 41Z';
    return at(305, 382, pair(
      path(upper, 'opal', '#8c63b5',4) + path(lower,'lilac') +
      line('M42 12Q108-32 135-44M43 17L106 2M57 34L91 67', '#946bbb', 4) +
      at(124,-47,star('ivory'),.47) + spot(116,-12,5) + oval(94,39,10,14,'pearl') + spot(77,58,5)
    ));
  }
  design('violet', '蝶舞花园', () => ({
    back: fairyWings(),
    body: bodice('lilac') +
      path('M261 318C285 310 292 330 304 352Q325 322 345 318L356 382L307 408L250 380Z','opal') +
      skirt('violet', 'lilac', 'petal') +
      at(301, 387, pair(path('M0 0Q62-13 103 40Q43 63 0 0Z', 'opal')) ) +
      line('M251 367Q304 402 354 367', '#fff8dc', 5.5,'2 9') +
      at(302,389,butterfly('lilac','mint'),.88) +
      at(305,339,star('gold'),.47),
    ears: ear(butterfly('lilac','mint'),'left',1.1,-16) +
      at(383,144, butterfly('blue','pearl'),.56, 21),
    feet: shoes('violet') + at(261,574,butterfly(),.5) + at(369,574,butterfly(),.5)
  }), '184 288 240 226', true);

  function bee() {
    return pair(at(-9,-9,oval(0,0,8,15,'pearl','#8bb6bb'),1,-34)) +
      oval(0,5,18,15,'sun','#784332',3) +
      path('M-4-9Q-12 3-4 19L3 19Q-3 5 3-8Z','cocoa','#774237',2) +
      spot(12,3,2.3,'#45243b') + oval(19,9,3,2.6,'blush');
  }
  design('honey', '蜂蜜花房', () => ({
    back: at(303,385,pair(at(96,-9,oval(0,0,60,31,'aqua','#4f92a4',4) +
      line('M-34-15Q25-32 45-3', '#fff',6),1,-24) +
      at(92,28,oval(0,0,48,25,'pearl','#4f92a4',4),1,20))),
    body: sleeves('butter','puff','cocoa') + bodice('sun') +
      path('M261 336Q299 347 346 335L350 352Q307 367 258 354ZM252 367Q294 380 353 369L358 392Q300 406 247 390Z', 'cocoa') +
      collar() + skirt('sun','ivory') +
      path('M217 434Q302 457 385 434L395 450Q310 480 209 450Z', 'cocoa') +
      sash('butter') + at(305,398,flower()) + at(337,444,bee(),.9,-10),
    ears: ear(sprig() + flower('ivory','sun') + at(33,-12,bee(),1), 'right',1.13,10),
    feet: socks('sun','cocoa',true) +
      line('M250 520L295 523M247 544L289 547M326 512L373 503M335 539L374 531','#714436',9) +
      shoes('sun') + ankleBows('cocoa')
  }), undefined, true);

  const shell = () => path('M-10 18C-49-1-26-20-21-15Q-12-32-4-22Q5-35 13-18Q28-23 27-10Q44-3 13 18Z','blush') +
    line('M-6 14L-21-12M-2 14L-6-20M4 13L12-17M8 15L27-8','#c96e8d',2.7) +
    spot(0,16,8,'pearl','#bd7e9e',2.5);

  design('lagoon', '浅海珍珠', () => ({
    body: bodice('aqua') +
      path('M250 392Q340 384 352 389Q373 422 375 484L410 530Q366 567 306 549Q251 570 203 526L232 482Q230 433 250 392Z','lagoon','#457991') +
      repeat(3, j => repeat(4, i => at(254 + i * 31,409 + j * 20,
        line('M-14 0Q-2 27 15 0', '#efffea', 3.6)))) +
      path('M232 458Q263 500 305 462Q350 501 375 458L418 523Q391 542 368 531Q336 558 304 533Q258 558 239 534Q210 541 196 518Z','opal', '#8d66a4') +
      line('M242 480L217 517M278 483L262 530M303 473V519M336 488L355 527M372 477L396 520','#fff5ea',5) +
      at(283,346,shell(),1,-12) + at(331,346,shell(),1,16) +
      line('M257 371Q299 400 349 373M257 375Q294 431 353 384','#fff8df',6,'1 9') +
      at(307,389,star('sun'),.67,18),
    ears: ear(at(0,0,shell(),1.25) + at(24,6,star('gold'),.67) +
      line('M-6 18Q0 27 26 37', '#9b718c', 2) + spot(22,34,8,'pearl','#99758b'),'right',1.05,21),
    feet: shoes('aqua') + at(263,575,shell(),.64) + at(369,575,shell(),.64)
  }), full);

  const moon = () => path('M13-27A30 30 0 1 0 26 16Q-9 21-8-6Q-8-19 13-27Z','gold') +
    at(15,-4,star('butter'),.52);
  design('moon', '月光晚宴', () => ({
    body: sleeves('navy','puff','gold') + bodice('navy') + gown('sky','#433d79') +
      path('M244 391Q270 426 302 419C311 457 236 513 185 512Q226 428 244 391ZM309 410Q350 471 413 500L352 394Z','navy') +
      line('M267 316Q301 360 345 318M256 337Q306 372 351 341','#ffdc85',4,'3 6') +
      at(305,356,moon(),.66) + sash('gold') + at(356,400,bow('navy','gold',true),.85,23) +
      line('M207 498Q292 518 338 439Q360 471 389 471','#f9d284',3) +
      [[245,456],[285,517],[318,464],[355,510],[223,527],[390,490]].map(([x,y],i) =>
        at(x,y,star(i%2 ? 'butter' : 'pearl'), i%3 === 0 ? .55 : .33, 21 * i)).join('') +
      glow(302,434,1.03) + glow(250,511) + glow(333,535,.73) + glow(375,529,1.1),
    ears: ear(bow('navy','butter',true) + at(0,-5,moon(),.92),'left',1.11,-13) +
      at(390,127,star(),.63),
    feet: shoes('navy') + ankleBows('gold')
  }), full);

  const citrus = () => spot(0,0,27,'orange','#b35c2b') + spot(0,0,22,'sun','#fffde6',4) +
    repeat(8, i => at(0,0,line('M0 0V-21','#fffde9',2.8),1,i*45)) +
    spot(0,0,4,'#fffada') + at(-6,-22,leaf(),.61,-45);
  design('soda', '橙子汽水', () => ({
    body: sleeves('mint','tee','butter') + bodice('mint') +
      line('M261 341L348 346M256 357L353 362M251 373L353 378','#fff8dd',7) +
      shorts('orange','ivory') + sash('sun') +
      line('M272 311L354 429', '#91612c', 11) + line('M272 311L354 429','#fff7b6',6) +
      at(352,430,citrus(),1.37,14) +
      at(303,396,bow('ivory', 'sun',true),.6) +
      line('M242 461L256 463','#fff',4),
    ears: ear(bow('mint','sun',true) + at(-3,0,citrus(),.79),'left'),
    feet: shoes('mint') + at(261,577,citrus(),.57) + at(373,577,citrus(),.57)
  }));

  // 入夜后的游乐场
  design('rock', '黑莓摇滚', () => ({
    body: skirt('plaid', 'ink','pleat') + sleeves('ink','long','pink') +
      bodice('ink') + path('M267 312L304 362L345 309L327 379H278Z','berry') +
      path('M267 301L305 365L336 307L360 329L331 343L340 352L296 397L265 347L276 337L245 321Z','ink') +
      line('M270 315L305 364L344 313M330 348L293 390','#ff9dbd',4) +
      at(267,355,star('gold'),.53) + at(355,334,heart('pink'),.6) +
      sash('ink') + path('M286 389H321V409H286Z','gold') + patch('M292 394H314V404H292Z','ink') +
      line('M334 402Q379 431 353 459Q304 465 304 408','#ede3fb',5,'2 7'),
    ears: ear(bow('ink','pink',true) + at(0,0,star('pink'),.91),'left',1.1) +
      at(390,123,star('berry'),.62),
    feet: socks('pearl', 'ink', true) + shoes('ink','berry','boot') +
      line('M253 560L271 568L249 574M381 559L360 567L382 571', '#ff93b1',5)
  }), long);

  const cloud = () => path('M-19 12Q-36 5-25-6Q-22-10-15-8C-12-26 10-22 12-11C32-15 38 10 20 12Z', 'pearl') +
    line('M-11 1Q-7 5-3 1M5 1Q9 5 13 1','#775c80',2.6);
  function slippers() {
    const slipper = pair(at(11,-20,oval(0,0,7,14,'ivory','#9d786f',2.5),1,14)) +
      oval(0,0,26,18,'ivory','#97636c') + spot(-10,0,2.5,'#8d4b58') + spot(10,0,2.5,'#8d4b58') +
      at(0,6,heart('pink'),.23);
    return shoes('lilac') + at(257,596,slipper,1.08) + at(378,596,slipper,1.08);
  }
  design('cloud', '云朵晚安', () => ({
    body: pants('lilac','pearl',
      at(269,469,cloud(),.73) + at(354,500,cloud(),.69,9) +
      at(351,447,star('butter'),.51) + at(263,525,star('butter'),.5)) + jacket('lilac','pearl') +
      line('M306 328V412', '#fff5f5',5) +
      collar() + repeat(3,i => spot(305,347 + i*24, 4.5,'sun','#bb843b',2)) +
      at(265,368,cloud(),.67,8) + at(340,389,star('butter'),.49),
    ears: ear(path('M-42-13Q0-28 32-12Q54-13 50 10Q64 36 25 30Q4 7-12 25C-56 46-69-22-42-13Z', 'lilac') +
      line('M-38 2Q-27 16-15 3M12 3Q26 14 38 2', '#704175',4) + at(34,-15,star('butter'),.57),'right',.91,18),
    feet: slippers()
  }), full);

  const holly = () => pair(at(-5,0,leaf('pine'),1,-52)) +
    spot(-9,0,9, 'red','#8e3346') + spot(8,2,9,'berry','#8e3346') + spot(-11,-4,2.7);
  function furTrim(count) {
    return repeat(count, i => at(i * 15, -Math.pow(i - (count - 1) / 2, 2) / 2,
      spot(0,0,11,'ivory','#c48d78',2)));
  }
  design('holly', '冬日颂歌', () => ({
    body: sleeves('red', 'long', 'ivory') + bodice('red') +
      skirt('red','ivory') + at(213,479,furTrim(13)) +
      line('M305 326V385', '#fff3da', 14) + spot(305,345,5,'gold') + spot(305,366,5,'gold') +
      sash('cocoa') + path('M283 385H327V411H283Z','gold') + patch('M290 391H319V404H290Z','cocoa') +
      at(262,329,furTrim(7)) + at(311,331,holly(), .83) + at(348,450,holly(),.71),
    ears: ear(path('M-44-7Q-33-57-59-64Q8-86 45-6Z','red') +
      spot(-59,-62,16,'ivory','#bd8878') + at(-45,0,furTrim(7)) + at(23,0,holly(),.77),'left',1,-15),
    feet: shoes('red','ivory','boot') + at(257,569,holly(),.57) + at(373,569,holly(),.57)
  }), long);

  const pumpkin = () => pair(oval(-12,1,16,20,'orange','#9b542e')) + oval(0,2,13,22,'sun','#9b542e') +
    patch('M-15-5L-9-10L-5-1ZM14-5L8-10L4-1ZM-16 6Q0 23 16 6L7 9L4 6L0 10L-6 7L-9 10Z','#783940') +
    line('M0-18L-3-27', '#516944',6);
  design('spell', '南瓜魔法', () => ({
    back: path('M263 309Q230 397 165 435L209 447L194 483L265 471L368 473L404 490L394 451L435 447L349 319Z', 'plum'),
    body: sleeves('violet','puff','orange') + bodice('plum') + skirt('orange','butter') +
      path('M246 389Q300 407 352 388L394 455L356 438L348 465L317 440L291 468L269 435L228 457Z','plum') +
      line('M274 347L328 361L276 378M334 347L278 361L329 377','#ffd87f',4) +
      at(306,329,bow('orange','gold',true),.78) +
      sash('violet') + at(305,401,pumpkin(),.87),
    ears: ear(path('M-45-8Q-29-53 0-87L49-58L10-58L41-6Z','plum') +
      path('M-41-21L31-23L40-6L-45-4Z','orange') +
      oval(0,-2,65,15,'violet','#532d6d',4) + at(-19,-21,star(),.75),'right',1.08,20),
    feet: socks('lilac','plum',true) +
      line('M248 527L294 529M329 517L372 511', '#613578',8) +
      shoes('plum', 'orange', 'boot') + at(257,573,pumpkin(),.66) + at(375,573,pumpkin(),.66)
  }), undefined, true);

  function lily() {
    return sprig() + at(-19, -6, flower('ivory', 'gold'), .68) +
      at(17, -16, flower('blush', 'butter'), .72) + flower('pearl','butter') +
      spot(22,14,6,'pearl','#c79791') + spot(-24,18,5,'ivory','#c79791');
  }
  design('lily', '铃兰花语', () => ({
    back: path('M240 125C109 145 236 324 132 452Q159 488 206 471Q304 510 394 484Q444 506 482 455C394 343 502 153 377 120Z', 'silk','#c8a7ba') +
      line('M181 402Q223 334 194 190M430 422Q396 359 422 206','#fff',9,'4 14'),
    body: sleeves('pearl','puff','butter') + bodice('pearl') + gown('silk','#b58897') +
      patch('M245 393L355 396L425 537Q300 567 178 536Z', 'dots', .88) +
      festoon() +
      path('M237 388Q298 407 355 389Q378 409 418 493Q362 506 302 415Q249 500 188 483Z','pearl') +
      line('M201 474Q259 467 301 408Q349 493 408 483', '#daad76',4,'2 9') +
      line('M268 322Q304 360 340 321M262 333Q304 372 346 334','#cea18c',5,'1 9') +
      at(305,350,heart('gold'),.48) + sash('butter') + at(275,400,lily()) +
      at(351,497,lily(),.57) + glow(280,508,1,'#e7b567') + glow(318,535,.68,'#e7b567'),
    ears: ear(lily(), 'left',1.22) + ear(at(0,0,leaf(),.78,42) + flower('ivory','gold'), 'right',.82) +
      piece('head', line('M209 145Q128 229 204 349M404 131Q476 198 413 310','#c29287',4,'1 10')),
    feet: shoes('pearl') + ankleBows('butter')
  }), full, true);

  return catalog(styles);
})();
