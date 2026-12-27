// 小兔的纸样。每件衣服用 627 × 627 的同一套坐标，前后分层，缩略图直接复用衣身。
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
    ink: ['#251e39', '#342a46', '#4c405d', '#756889']
  };

  function gradient(id, stops, direction = 'x2="96%" y2="24%"') {
    return `<linearGradient id="fabric-${id}" ${direction}>` +
      stops.map(([offset, color]) => `<stop offset="${offset}%" stop-color="${color}"/>`).join('') +
      '</linearGradient>';
  }

  function fabrics() {
    const base = Object.entries(colors).map(([id, [, shade, mid, light]]) =>
      gradient(id, [[0, shade], [21, mid], [35, light], [54, mid], [82, mid], [100, shade]])
    ).join('');
    const vertical = 'x2="0%" y2="100%"';
    return base +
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
  const path = (d, color, border = edge(color), width = 4) =>
    `<path d="${d}" fill="${fill(color)}" stroke="${border}" stroke-width="${width}"/>`;
  const patch = (d, color, opacity = 1) =>
    `<path d="${d}" fill="${fill(color)}" opacity="${opacity}"/>`;
  const line = (d, stroke = '#fffaf0', width = 4, dash = '') =>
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
    return '<!--fixed-->' + line('M-15 6Q-1-10 3-26Q7-10 17 4', '#507454', 4) +
      at(3, -23, leaf(), .62, 77) +
      spot(-13, 9, 14.3, 'red', '#8b3748') + spot(15, 11, 13.8, 'berry', '#8b3748') +
      spot(-17, 4, 4) + spot(11, 7, 3.5) + '<!--fixed-->';
  }

  function butterfly(color = 'lilac', lower = 'blue') {
    return pair(path('M0 0Q32-48 45-29Q49-3 18 6L3 7Z', color) +
      path('M6 3C42-5 40 28 23 30Q4 30 3 5Z', lower) +
      line('M7 0L28-15M7 8L21 17', edge(color), 2.5) +
      spot(34, -21, 5) + spot(24, 12, 3.5) +
      line('M0-6Q3-23 12-25', '#90546d', 3)) +
      oval(0, 1, 5, 15, 'gold', '#955156');
  }

  // 配件坐标以兔耳根部为原点，避免挡到皇冠。
  const ear = (art, side = 'right', size = 1, angle) => side === 'left'
    ? at(231, 133, art, size, angle ?? -24)
    : at(389, 131, art, size, angle ?? 22);

  // 静态缩略图保留原有绘制顺序。试穿时让袖子、长裤和耳饰随相应关节移动。
  const piece = (joint, shapes) => `<g data-joint="${joint}">${shapes}</g>`;
  const sleeves = (color, type, trim, detail = '') =>
    `<g data-joint="arms" data-shape="${type}" data-color="${color}" data-edge="${trim}"${type === 'long' ? ' data-fabric="' + color + '" data-trim="' + trim + '"' : ''}>` +
    sleeveShape(color, type, trim) + detail + '</g>';

  // 长袖弯肘时，前臂和袖口单独随腕部运动，上臂保留原来的肩线。
  // 休息时手臂会转到胸前。接肩的这一截与袖身、袖口取自同一种布料。
  function bentSleeve(color, type, trim, striped) {
    const shade = edge(color);
    if (type === 'puff') {
      return path('M-15-11C-5-24 17-13 20 0C32 4 35 24 24 32Q28 42 9 50Q-11 56-21 40C-32 36-34 17-25 10Q-24-3-15-11Z',color) +
        line('M-15 0Q-23 11-16 22M-9 28L-5 35M11 20L8 34',shade,2.4) +
        line('M-10-6Q-16 1-16 6','#fff9ec',4) +
        path('M-21 37Q0 43 22 36L20 49Q-1 55-19 48Z',trim,edge(trim),3);
    }
    const tee = type === 'tee';
    return path('M-22 4C-22-24 21-24 23 4L27 44Q10 55-21 50Z',color) +
      patch('M14-3Q25 1 23 15L24 46L10 48Q16 29 14-3Z',shade,.18) +
      line('M-12-1Q-16 7-13 22','#ffffffab',4) +
      (striped ? line('M-21 9Q0 20 21 9M-19 23Q0 34 22 23','#557ccb',6) : '') +
      (tee ? path('M-25 31Q-3 37 26 30L27 42Q1 50-24 43Z',trim,edge(trim),3.1) :
        line('M-18 31L-6 36M21 24L10 32',shade,2.4));
  }

  function lowerSleeve(color, trim, striped) {
    return path('M357 345Q365 338 380 342L398 338Q418 347 418 371Q395 394 365 388C345 383 341 359 357 345Z',color,edge(color),3.5) +
      patch('M351 371Q378 385 408 363L415 373Q387 395 362 386Z',edge(color),.19) +
      line('M367 350Q377 352 389 348','#ffffff',3.2) +
      (striped ? line('M375 344Q366 368 382 386','#557ccb',6) : '') +
      path('M396 338L386 342Q388 366 408 379L420 371Q401 355 396 338Z',trim,edge(trim),3.4);
  }

  // 托书和抱玩偶时左袖也会折到身前，用圆润的肘部接住袖口。
  function supportingSleeve(color, trim) {
    return path('M203 270Q215 282 235 292C266 314 234 357 205 338Q175 321 171 301Z',color) +
      patch('M180 305Q216 338 242 322Q225 358 184 317Z',edge(color),.22) +
      line('M206 290Q219 302 233 306','#ffffff',3.4) +
      line('M215 312L201 315M224 323L205 326',edge(color),2.6) +
      path('M204 270Q197 291 174 300L183 312Q204 304 216 282Z',trim);
  }

  // 肩线和手臂跟随底图的高低，衣片不能盖到护腕。
  function sleeveShape(color, type = 'puff', trim = 'ivory') {
    if (type === 'none') return '';
    const stroke = edge(color);
    if (type === 'long') {
      return path('M277 310Q238 301 203 270Q176 275 171 301Q174 324 202 332Q221 356 259 363L282 347Z', color) +
        path('M324 310Q354 309 383 341L397 339L418 372Q399 393 367 390Q345 386 335 368Z', color) +
        patch('M180 305Q226 337 263 338L257 360Q210 344 180 305M344 361Q375 387 409 370Q379 400 348 379', stroke, .27) +
        line('M206 290Q229 310 257 315M355 328L378 350L392 350', '#ffffff', 4) +
        line('M215 312L201 315M224 323L205 326M376 349L371 356M389 351L384 364', stroke, 2.6) +
        path('M204 270Q197 291 174 300L183 312Q204 304 216 282Z', trim) +
        path('M397 338L386 343Q389 367 408 379L420 371Q399 354 397 338Z', trim);
    }
    if (type === 'tee') {
      return path('M274 309L238 297L214 338L259 360L282 331Z', color) +
        path('M327 310Q350 307 379 337L356 375L332 359Z', color) +
        path('M235 296L213 338L224 344L244 301ZM373 330L347 368L357 375L382 337Z', trim, edge(trim), 3);
    }
    return path('M271 309Q253 294 226 299Q213 300 204 323Q205 343 224 350Q239 367 262 354L278 330Z', color) +
      path('M328 311Q346 305 363 318Q391 324 385 349Q388 372 362 377Q348 383 334 363Z', color) +
      line('M232 310Q239 305 253 309M351 320L363 327', '#ffffff', 5) +
      line('M224 329L237 336M231 316L241 321M351 353L358 359M365 341L373 346', stroke, 2.6) +
      path('M219 291Q210 314 198 320L206 332Q227 322 231 296ZM378 338Q366 357 350 369L360 379Q376 371 388 346Z', trim, edge(trim), 3);
  }

  function bodice(color, border = edge(color)) {
    return path('M270 308Q281 303 289 314Q305 325 323 310L338 311Q342 343 351 355L359 398Q306 412 243 396L258 349Z', color, border) +
      patch('M259 351Q275 382 342 387L349 359L357 397Q297 410 247 395Z', border, .13) +
      line('M268 339L264 363', '#fff9e5', 3.3);
  }

  function collar(color = 'ivory') {
    return path('M276 306Q285 319 304 318Q294 351 266 333Q264 320 276 306ZM304 318Q319 322 333 307Q349 314 346 335Q316 350 304 318Z', color, edge(color), 3.4) +
      line('M273 321Q272 337 292 333M319 334Q340 338 339 323', edge(color), 2, '3 5');
  }

  const sash = (color = 'berry') => path('M247 382Q302 391 353 383L359 404Q301 413 242 403Z', color) +
    line('M254 389Q298 396 347 390', '#fff8ee', 2.7);

  function skirt(color, trim = 'ivory', cut = 'flare') {
    const border = edge(color);
    if (cut === 'pleat') {
      const panel = 'M246 393Q300 399 355 393L400 470Q310 501 204 466Z';
      return path(panel, color, border) +
        patch('M252 398L223 469L238 474L260 398M279 399L261 480L275 482L284 400M305 398L302 484H314L311 399M330 398L345 480L356 478L337 395M350 398L379 474L390 471Z', '#4b2d50', .22) +
        line('M252 400L223 469M278 400L261 478M305 400L302 482M330 399L345 478M349 398L378 471', border, 2.6) +
        line('M258 402L239 462M288 408L281 469M315 408L320 469M336 406L353 463', '#ffffff80', 4) +
        line('M215 457Q298 488 389 460', colors[trim]?.[2] || trim, 7);
    }
    if (cut === 'petal') {
      return repeat(7, i => at(304, 389, path('M-20 0Q-43 48 0 109Q39 58 18 0Z',
        i % 2 ? trim : color, edge(color), 3) + line('M-10 28Q-15 56 0 88', '#fff9f3', 3), 1, (i - 3) * 21));
    }
    const lower = 'M210 454Q306 480 395 453L407 473Q402 484 390 480Q384 492 368 487Q360 501 343 492Q333 509 313 495Q299 511 283 497Q269 507 252 491Q234 500 225 483Q211 490 207 478Q193 482 197 469Z';
    const panel = 'M248 393Q302 403 354 392Q387 409 402 466Q382 482 358 475Q337 490 311 482Q288 495 264 482Q239 487 229 474Q210 476 201 463Q218 412 248 393Z';
    return path(lower, trim, edge(trim), 3.4) +
      path(panel, color) +
      patch('M254 399Q234 430 229 472L242 476Q242 446 258 408M280 406L264 481L276 482L287 408M309 409L311 481L326 481L315 406M342 407Q354 430 358 474L370 474Q362 435 342 407', border, .2) +
      line('M247 410Q227 434 220 457M277 414L264 463M327 414L339 462M360 413Q379 436 385 453', '#ffffff9c', 5.7) +
      line('M211 456Q302 490 394 457', '#fff8ee', 4, '4 6');
  }

  function shorts(color, trim = 'ivory') {
    return path('M247 390Q299 403 355 391Q386 427 377 481L316 490L307 466L297 490L232 479Q226 431 247 390Z', color) +
      patch('M242 451Q262 470 304 455L296 482L235 475ZM310 455Q346 472 375 448L374 477L318 482Z', edge(color), .23) +
      line('M244 403Q249 423 235 432M356 403Q351 418 372 433M305 408L308 453', edge(color), 3) +
      path('M231 465L299 476L296 491L231 480ZM313 476L377 466L378 481L316 490Z', trim, edge(trim), 3);
  }

  const pants = (color, trim, detail = '') => piece('legs', trouserShape(color, trim) + detail);
  function trouserShape(color, trim = 'ivory') {
    return path('M246 392Q305 405 356 392C383 421 366 472 382 502L379 514L392 542L381 554L345 566L331 544L332 532L304 470L294 521L298 530L286 572L244 569L236 540L241 525Q220 437 246 392Z', color) +
      patch('M237 450Q265 493 304 447Q336 495 370 442L349 493L327 491L305 466L291 518L263 551Q278 481 237 450Z', edge(color), .22) +
      path('M241 553L291 558L286 576L245 572ZM340 553L386 538L391 557L349 572Z', trim, edge(trim), 3) +
      line('M248 414Q236 441 247 487M359 411L373 497', '#ffffff88', 5.5) +
      line('M244 535L266 531M292 524L271 519M335 533L354 528M381 508L359 511', edge(color), 3.4);
  }

  function jacket(color, trim = 'ivory') {
    return sleeves(color, 'long', trim) +
      path('M270 307Q298 324 333 310L354 327L352 354L370 412Q324 430 235 410L251 361L250 320Z', color) +
      patch('M247 380L271 392L338 383L359 368L366 408Q307 425 240 407Z', edge(color), .17) +
      path('M237 399Q302 413 368 399L371 418Q313 432 233 417Z', trim) +
      line('M255 406L253 413M266 408L265 415M352 407L354 414M341 409L343 416', edge(trim), 2.5);
  }

  // 脚尖朝向不同，两只鞋分开绘制。
  function socks(color = 'ivory', trim = 'pink', tall = false) {
    const L = tall ? 496 : 545;
    const R = tall ? 494 : 539;
    return piece('socks', path(`M245 ${L}Q267 ${L + 7} 300 ${L + 3}L282 590L240 583Q250 565 245 ${L}Z
      M${tall ? 314 : 333} ${R}L${tall ? 375 : 382} ${R - 10}Q378 529 392 580L353 593Z`, color, edge(color), 3.5) +
      path(`M243 ${L}Q272 ${L + 8} 301 ${L + 2}L298 ${L + 14}Q267 ${L + 19} 243 ${L + 12}Z
      M${tall ? 314 : 333} ${R - 1}l${tall ? 61 : 49} -12l2 13l-${tall ? 58 : 48} 11Z`, trim, edge(trim), 3));
  }

  function shoes(color, trim = 'ivory', mode = 'flat') {
    const sneaker = mode === 'sport' || mode === 'skate';
    const boot = mode === 'boot';
    return [
      [257, 590, 1, 0], [375, 591, -1, -4]
    ].map(([x, y, sign, angle]) => at(x, y, `<g transform="scale(${sign} 1)">` +
      (boot ? path('M-21-56L32-47L27 3L-21 0Z', color) +
        path('M-24-61Q2-52 34-55L33-37Q4-31-25-45Z', trim) : '') +
      path('M-10-15Q0-9 26-18Q35-6 24 12Q10 28-22 19Q-33 12-28 4Q-22-8-10-15Z', color) +
      line('M-21 3Q-14-5-4-5', '#fff8ed', 3.6) +
      (sneaker
        ? path('M-20-12L-7-30L11-21L30-27L31-6L13 6L-10 0Z', color) +
          path('M-31 11Q-1 21 26 5L28 16Q-5 33-31 20Z', trim, edge(trim), 3) +
          line('M-8-19L7-14M-12-11L1-7M11 0L24-9', '#fff9ed', 3.8)
        : boot ? line('M-27 13Q-1 25 24 11', '#774347', 5)
          : line('M-9-16Q10-21 20-6', edge(color), 5.8)) +
      (mode === 'skate' ? spot(-17, 25, 9, 'sun', '#81405a') + spot(16, 25, 9, 'pink', '#81405a') : '') +
      '</g>', 1, angle)).join('');
  }

  // 在隐藏的 defs 中按需建一次纸样，主页、试衣和衣橱共用。
  function catalog(styles) {
    const library = document.getElementById('atelier');
    const prefix = 'look-';
    const mounted = new Set();
    library.innerHTML = fabrics();

    const mountedTones=new Set();
    function svg(item, view) {
      const toned=view==='thumbnail' && item.tone===1;
      const id = prefix + item.id + (toned ? '-alt' : '');
      if (!mounted.has(id)) {
        const { body, ears, feet, back, front, defs } = toned ? rabbitPalette.mini(item) : item.draw();
        if (toned && defs) {
          const temp = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
          temp.innerHTML=defs;
          for (const gradient of [...temp.children]) {
            if (!mountedTones.has(gradient.id)) {
              mountedTones.add(gradient.id);
              library.append(gradient);
            }
          }
        }
        library.insertAdjacentHTML('beforeend', `
          <g id="${id}-back">${back || ''}</g>
          <g id="${id}-body">${body}</g>
          <g id="${id}-front">${feet || ''}<use href="#${id}-body"/>${front || ''}${ears || ''}</g>`);
        mounted.add(id);
      }
      const thumbnail = view === 'thumbnail';
      const frame = thumbnail ? (item.frame || '185 286 234 221') : '0 0 627 627';
      const layer = thumbnail ? 'body' : view;
      return `<svg class="costume" aria-hidden="true" viewBox="${frame}" stroke-linejoin="round" stroke-linecap="round"><use href="#${id}-${layer}"/></svg>`;
    }
    // 不对整件服装做几何变形。将同一套纸样交给动画组件分层绘制。
    function layers(item) {
      const { body, ears, feet, front, back } = item.draw();
      const parts = { feet, front, back };
      const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      function separate(shapes) {
        group.innerHTML = shapes || '';
        for (const part of group.querySelectorAll('[data-joint]')) {
          const { joint: name, fabric, trim } = part.dataset;
          if (part.dataset.shape && part.dataset.shape !== 'none') {
            parts.upper = bentSleeve(part.dataset.color,part.dataset.shape,part.dataset.edge,item.id === 'artist');
          }
          if (fabric) {
            parts.forearm = lowerSleeve(fabric, trim, item.id === 'artist');
            parts.support = supportingSleeve(fabric, trim);
          }
          parts[name] = (parts[name] || '') + part.innerHTML;
          part.remove();
        }
        return group.innerHTML;
      }
      parts.feet = separate(feet);
      parts.body = separate(body);
      parts.ears = separate(ears);
      return { parts, defs: fabrics() };
    }
    return { styles, svg, layers };
  }

  return {
    colors, path, patch, line, oval, spot, at, repeat, pair, glow, edge,
    bow, heart, flower, star, leaf, sprig, strawberry, cherries, butterfly, ear,
    piece, sleeves, bodice, collar, sash, skirt, shorts, pants, jacket, socks, shoes, catalog
  };
})();
