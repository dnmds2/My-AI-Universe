// A self-contained, offline planetarium for editions without illustration packs.
// All data comes from fixed palettes and geometry below. No user text enters the SVG.
(() => {
  'use strict';
  const catalog = {
    claude:   ['Claude',   '#ffca72', '#fc703a', '暖阳', '0 68 48 27 24 -16 70 -53 -5 -71 -53 -31 -36 40 0 68'],
    deepseek: ['DeepSeek', '#8fecff', '#197fff', '沧澜', '-68 -44 -29 -18 9 -46 67 -11 37 34 -19 49 -59 21 -29 -18'],
    gemini:   ['Gemini',   '#f5abff', '#8541ff', '幻星', '-63 -36 -13 -62 32 -18 62 -34 51 41 1 65 -33 14 -63 28 -63 -36'],
    glm:      ['GLM',      '#cdd8ff', '#6772ea', '梦境', '-71 6 -52 -54 -8 -22 42 -57 71 7 13 56 -37 41 -71 6'],
    gpt:      ['GPT',      '#91ffe8', '#3696bc', '银龙', '-64 25 -39 -32 14 -63 68 -2 5 29 -8 67 -64 25'],
    grok:     ['Grok',     '#ffacc8', '#fa397c', '绯夜', '-75 -11 -21 -49 7 -18 45 -60 74 5 30 38 5 65 -24 22 -75 -11'],
    kimi:     ['Kimi',     '#e9caff', '#8e63ef', '月律', '-51 53 -36 -37 55 -55 63 17 18 37 -13 -20 -51 53'],
    qwen:     ['Qwen',     '#86fff6', '#1983dc', '云锦', '0 68 -72 -15 -41 -54 8 -74 60 -33 73 15 0 68'],
    study:    ['Together', '#ffdca3', '#ab62fa', '群星', '3 -69 47 -46 71 0 46 44 0 70 -54 36 -69 -1 -41 -53 3 -69'],
  };
  // Silhouettes use the same paths as the accompanying UI symbols. Local paths
  // make image decoding work in both file:// and sandboxed WebView2 documents.
  const marks = {
    claude: '<path d="M16 2.1q3.1 2.4 3.4 5.7 2.5-2.1 6.4-1.6.5 3.9-1.6 6.4 3.3.3 5.7 3.4-2.4 3.1-5.7 3.4 2.1 2.5 1.6 6.4-3.9.5-6.4-1.6-.3 3.3-3.4 5.7-3.1-2.4-3.4-5.7-2.5 2.1-6.4 1.6-.5-3.9 1.6-6.4-3.3-.3-5.7-3.4 2.4-3.1 5.7-3.4-2.1-2.5-1.6-6.4 3.9-.5 6.4 1.6.3-3.3 3.4-5.7Z"/><circle cx="16" cy="16" r="4.8" fill="#eaf7ff" stroke="none"/>',
    deepseek: '<path d="M9.4 16.7C12 16.1 14 11 20 11a9 9 0 0 1 9 9.5c0 3.3-4.5 6.1-10.7 6.1C10.6 26.6 6 21.8 5.5 15 3 13 2 10.9 2.2 7.7c2.6 0 4.8 1.3 5.9 3.3 1-2 3.5-2.8 5.9-2.4a7 7 0 0 1-4.6 5.9Z"/><path d="M28.4 21.1c-2.4 1.1-5.1 1.2-7 .1M19 6.9l-.9-2.2M23 7l1.5-2"/><circle cx="18.2" cy="17.9" r="1.55" stroke="none" fill="#eaf7ff"/>',
    gemini: '<path d="M15.4 3.3a13 13 0 1 0 13.3 14.9c-3.6 5-11.1 5.9-15.5 1-4.1-4.6-3.2-12 2.2-15.9Z"/><path d="m22.3 3.2 2.5 5 4.7 2.1-4.7 2.1-2.5 5-2.4-5-4.6-2.1 4.6-2.1Z" fill="#eaf7ff" stroke-width="1.2"/>',
    glm: '<path d="M5.1 13 4.5 4.1l7.8 4.5a15.5 15.5 0 0 1 7.4 0l7.8-4.5-.6 8.9A10 10 0 0 1 29 19c0 5.6-5.5 9-13 9S3 24.6 3 19a10 10 0 0 1 2.1-6Z"/><path d="M7.7 17.7q2.1 2.5 4.4 0m7.8 0q2.3 2.5 4.4 0M15.1 22h1.8"/><path d="m16 10.6 2.6 3L16 16l-2.6-2.4Z" fill="#eaf7ff" stroke="none"/>',
    gpt: '<path d="M14 9C11 8 9 5.5 8 2c-2.1 2.7-2.2 6.6-.4 9.5L2 10c.1 5.1 3.6 7.8 7.2 8.5L4 27q6.5-1.3 10-5.3l6.7 3.4c4.9 2.4 9.1-.5 8.9-5.6l-.1-2.6-5-1.6C23 11 21 9 14 9Z"/><path d="M16.4 9a9.2 9.2 0 0 0 3.9-5.8q2 2.6 1.1 7.7M15.1 14.5l2.4 1.1"/><circle cx="25.2" cy="20.1" r="1.35" fill="#eaf7ff" stroke="none"/>',
    grok: '<path d="M15.9 26.8c-1.5-5.1-4.2-6.7-7.8-5 .6-4.2-1.9-6.4-6-6C3.7 10 7.3 7.1 11 5.7q-1.2 5 .8 7.6l1.5-3.3 2.7 2.3 2.7-2.3 1.5 3.3q2-2.6.8-7.6c3.7 1.4 7.3 4.3 8.9 10.1-4.1-.4-6.6 1.8-6 6-3.6-1.7-6.3-.1-8 5Z"/><path d="m16 14.7 2.6 2.7L16 21l-2.6-3.6Z" stroke="none" fill="#eaf7ff"/>',
    kimi: '<path d="M11.8 24.6V9.4l15-4.5v15.3M11.8 14.5l15-4.4"/><g fill="#eaf7ff" stroke="none"><ellipse cx="8.1" cy="24.8" rx="5" ry="3.8" transform="rotate(-22 8.1 24.8)"/><ellipse cx="23.1" cy="20.3" rx="5" ry="3.8" transform="rotate(-22 23.1 20.3)"/><path d="M5.6 5.4C6.3 9 7 9.6 9.9 10.5 7 11.3 6.3 12 5.6 15.6c-.8-3.6-1.4-4.3-4.4-5.1C4.2 9.6 4.8 9 5.6 5.4Z"/></g>',
    qwen: '<path d="M2.1 12.1 12.8 25l6.3.1 10.8-13c-2-3.5-6-4.2-6-4.2C21.6 5 18.6 5 16 5.9 13.4 5 10.4 5 8.1 7.9c0 0-4 .7-6 4.2Z"/><path d="m8.1 8 7.8 17.1L23.9 8M16 6v18m-5 4.5L13 25m6 0 2 3.5"/><path d="M7.1 18.2a14.9 14.9 0 0 1 17.8 0" stroke-width="1.7"/>',
    study: '<path d="M6.8 23V12A9.2 9.2 0 0 1 25.2 12v11"/><path d="M28.7 25.5C28.7 27.6 23 29 16 29S3.3 27.6 3.3 25.5 9 22 16 22s12.7 1.4 12.7 3.5Z"/><path d="M16 6.1c1.1 4.9 1.8 5.9 6.3 7.1-4.5 1.2-5.2 2.2-6.3 7.1-1.1-4.9-1.8-5.9-6.3-7.1 4.5-1.2 5.2-2.2 6.3-7.1Z" fill="#eaf7ff" stroke="none"/>',
  };
  const cache = new Map();
  const path = (d, f, o = 1) => `<path d="${d}" fill="${f}" opacity="${o}"/>`;
  const line = (d, c, o = 1, w = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}"/>`;
  const round = Math.round;
  const seq = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
  const ring = (r, c, w = 1, o = 1, dash = '') => `<circle r="${r}" stroke="${c}" stroke-width="${w}" fill="none" opacity="${o}" stroke-dasharray="${dash || 'none'}"/>`;
  const planet = (x, y, r, f, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${o}"/>`;
  const glow = (x, y, w, h, f, o) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="url(#${f})" opacity="${o}"/>`;
  const spark = (x, y, size) => `<use href="#spark" transform="translate(${x} ${y}) scale(${size})"/>`;
  const horizon = (col, label, stops, radial) => {
    const type = radial ? 'radialGradient' : 'linearGradient';
    return `<${type} id="${label}" ${radial ? '' : 'x2="0" y2="1"'}>` +
      stops.map(([at, index, opacity = 1]) => `<stop offset="${at}" stop-color="${col[index]}" stop-opacity="${opacity}"/>`).join('') + `</${type}>`;
  };

  function draw(world, id, alternate) {
    const sea = world === 'sea';
    const cyber = world === 'cyber';
    const city = cyber && id === 'city';
    const who = Object.hasOwn(catalog, id) ? id : 'study';
    const [name, light, hue, title, map] = catalog[who];
    const number = Object.keys(catalog).indexOf(who) + 1;
    let state = number * 103 + (alternate ? 221 : 629);
    const rand = n => {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return Math.floor(n * state / 4294967296);
    };
    const cx = sea ? 1008 : city ? 1092 : 800;
    const cy = sea ? 430 : city ? 367 : 420;
    const tint = city ? '#ff82d7' : light;
    const bright = city ? '#2adfff' : hue;
    const pale = sea ? '#ffe3ac' : cyber ? '#7df9ff' : '#eff2ff';
    const colors = [tint, bright, pale, '#fff9e4', '#03061c', sea ? '#173c61' : cyber ? '#23175a' : '#1b1947', '#06162e', '#07122d'];
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1200" viewBox="0 0 1600 1000">
      <defs>
      ${horizon(colors, 'sky', [[0,4],[.39,5],[.74,1],[1,6]])}
      ${horizon(colors, 'night', [[0,4,0],[1,4,.94]])}
      ${horizon(colors, 'sea', [[0,1,.42],[.23,5,.9],[1,4]])}
      ${horizon(colors, 'flare', [[0,3],[.25,0,.72],[1,1,0]], true)}
      ${horizon(colors, 'mist', [[0,1],[1,1,0]], true)}
      ${horizon(colors, 'halo', [[0,0],[1,0,0]], true)}
      ${horizon(colors, 'rim', [[0,3],[.6,0],[1,1,.24]])}
      ${horizon(colors, 'globe', [[0,4],[.6,6],[.89,5],[1,1]], true)}
      <g id="spark">
        <circle r="2.9" fill="url(#flare)"/>
        <path fill="#fffdf1" d="M0 -2Q.05 -.07 1.45 0Q.07 .07 0 2Q-.07 .07 -1.45 0Q-.05 -.07 0 -2"/>
      </g></defs>
      <path d="M0 0H1600V1000H0Z" fill="url(#sky)"/>`;
    svg += glow(cx, cy, 1200, 790, 'mist', .68) + glow(cx, 685, 1200, 260, 'halo', .8);
    // Dense star clouds use a single stroke per layer.
    for (let j = 0; j < 3; j++) {
      const field = seq(172 - 37*j, () => `M${rand(1600)} ${rand(715)}v${j+1}`);
      svg += line(field, j === 0 ? pale : '#fff', .4 + .18 * j, .95 + j * .69);
    }
    svg += seq(31, () => spark(rand(1600),rand(659),rand(5)+2));
    svg += seq(4, j => {
      const x = 192 + j * 401 + rand(240), y = 99 + rand(290);
      return line(`M${x-196} ${y+103}l196 -103`, pale, .35) + line(`M${x-44} ${y+23}l44 -23`, '#fff', .81, 1.8) + spark(x,y,5);
    });
    // Mountains and their silhouettes are a deterministic function of the star sign.
    function ridge(y, depth, fill, opacity) {
      let d = 'M-60 980';
      let last = depth * .35;
      for (let x = -60; x <= 1660; x += 20) {
        last = .46 * last + .54 * rand(depth);
        d += `L${x} ${round(y - last - depth * .8 * Math.pow(Math.abs(x - cx) / 870, 2))}`;
      }
      return path(d + 'V1010H-60Z', fill, opacity);
    }
    if (sea) {
      svg += glow(cx,cy,535,498,'halo',.48);
      svg += planet(cx,cy,213,'url(#rim)',.93);
      // Long golden currents, hanging lanterns and a mirrored mountain bay.
      svg += seq(7, j => {
        const y = 398 + j*13;
        return line(`M-10 ${y} Q326 ${y-184} 805 ${y+50} T1630 ${y-20}`, pale, .13, 1.6);
      });
      svg += ridge(689,154,'#131b38',.46) + ridge(722,102,'#0a1635',.59) + ridge(726,59,'#07112a',.96);
      svg += path('M0 713H1600V1000H0Z','url(#sea)') + glow(cx,718,700,57,'halo',.68);
      svg += seq(96, j => {
        const x = cx + rand(176 + j*3)-95-round(1.5*j);
        return line(`M${x} ${714+round(j*2.3)}h${rand(90)+4}`, j%2 ? pale : tint, .65-.0057*j, 1+j%3);
      });
      svg += seq(4, j => {
        const x = [111,211,1386,1503][j], y = [239,162,176,331][j];
        return `<g transform="translate(${x} ${y})">${line('M0 -360V70M-13 -23H13M-13 23H13',pale,.77,2)}
          ${glow(0,0,74,80,'flare',.75)}<ellipse rx="17" ry="22" fill="#ffe2aa"/>${spark(0,64,4)}</g>`;
      });
      svg += ridge(1040,128,'#040d20',.87);
    } else if (cyber) {
      const sunX = city ? cx : alternate ? 457 : 1159;
      const sunY = city ? cy : alternate ? 394 : 369;
      svg += glow(sunX,sunY,525,541,'halo',.6);
      svg += `<g transform="translate(${sunX} ${sunY})">${ring(199,tint,2,.8)}${ring(223,pale,2,.4,'1 8')}
       ${planet(0,0,178,'url(#rim)',.92)}
       ${seq(11, j => {
        const y = -5+j*16;
        const w = round(Math.sqrt(178**2 - y**2));
        return line(`M${-w} ${y}H${w}`, colors[5], .91, 2+j*.75);
       })}</g>`;
      svg += line('M-150 588Q930 -22 1740 183',pale,.42,2);
      svg += line('M-150 578Q930 -32 1740 173',tint,.47,6);
      // Two depths of towers. The individual light strips share paths.
      for (let layer=0; layer<2; layer++) {
        const width = layer ? 81 : 53;
        let towers = '', sides = '', rows = '', edges = '';
        for (let x=-10; x<1630; x+=width) {
          const w = width-7-rand(14);
          const y = round(604+100*layer-rand(153)-Math.pow((x-800)/778, 2)*244);
          towers += `M${x} ${y}h${w}V850H${x}Z`;
          sides += `M${x} ${y}l${round(w*.26)} -11v${860-y}h${-round(w*.26)}Z`;
          const nx = x + round(w*.29);
          edges += `M${nx} ${y+2}v${30+rand(139)}M${nx} ${y+2}h${w-16}`;
          if (rand(3) === 2) edges += `M${nx+4} ${y}v-44`;
          for (let v=y+15; v<802; v+=17+layer*5) {
            if (rand(3)) rows += `M${nx+7} ${v}h${6+rand(round(w*.39))}`;
          }
        }
        svg += path(towers,layer?'#090d29':'#212557',.95) + path(sides, '#38326a',.86) +
          line(edges, layer ? pale : tint,.83,2.5) + line(rows,layer ? tint : pale,.73,3);
      }
      svg += path('M0 806H1600V1000H0Z','#060924');
      svg += line(seq(32, j=>`M800 796L${j*115-934} 1000`),bright,.6,1.8);
      svg += line(seq(12, j=>`M0 ${802+j*j*2}H1600`),pale,.36,1.2);
      svg += glow(cx,799,980,93,'flare',.85);
      svg += seq(7, j => line(`M-12 ${621+j*13}Q496 ${962-j*16} 972 ${776+j*2} T1680 ${567+j*15}`,j%2 ? tint : pale, .86-.087*j, j%3===0?5:1.4));
    } else {
      svg += glow(cx,cy,892,622,'halo',.35) + glow(cx,cy,729,701,'mist',.76);
      svg += `<g transform="translate(${cx} ${cy}) rotate(-21)">${seq(4, j =>
        `<ellipse rx="${612+j*81}" ry="${202+j*39}" fill="none" stroke="${pale}" stroke-width="${j===1?1.9:1}" opacity="${j===1?.62:.28}"/>`)}</g>`;
      svg += glow(291,320,157,148,'halo',.46) + planet(291,320,81,'url(#rim)') + planet(270,340,82,colors[5]);
      svg += glow(1335,538,110,110,'flare',.42)+planet(1335,538,38,'url(#rim)');
      svg += ridge(897,203,'#0e1334',.57) + ridge(903,127,'#111533',.74) + ridge(942,109,'#06071c',1);
      svg += path('M0 737H1600V1000H0Z','url(#night)');
    }
    if (!city) {
      const chart = map.split(' ').map(Number);
      const coords = [];
      for (let j=0;j<chart.length;j+=2) {
        const x = chart[j]*4, y = chart[j+1]*4;
        const length = Math.hypot(x,y) || 1;
        const r = Math.max(209,length);
        coords.push([round(x*r/length),round(y*r/length)]);
      }
      const accent = sea ? pale : tint;
      const sign = coords.map(xy=>xy.join(' ')).join(' ');
      svg += `<g transform="translate(${cx} ${cy})">
        ${glow(0,0,395,395,'halo',.38)}
        ${ring(314,accent,1.5,.66)}
        ${ring(308,accent,11,.45,'1.35 9.4')}
        ${ring(292,accent,1,.54)}
        ${ring(334,accent,3,.91,'34 140.88')}
        ${ring(231,accent,1.2,.58,'4 7')}
        ${line('M'+sign,accent,.81,2.3)}
        ${coords.map(([x,y],j) => spark(x,y,j%3===0?13:8)).join('')}
        ${planet(0,0,184,'url(#globe)',.98)}
        ${ring(184,accent,2.6,.94)}${ring(195,pale,1.1,.61)}
        ${glow(0,0,213,179,'mist',.77)}
        ${glow(-87,-85,114,92,'halo',.3)}
        <g transform="translate(-132 -132) scale(8.25)" fill="none" stroke="#fffaf2" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">
          ${marks[who]}
        </g>
        ${seq(4,j=>`<g transform="rotate(${j*90})">${spark(0,-314,10)}${line('M0 -347v-14',accent,.88,2)}</g>`)}
      </g>`;
      if (!sea && !cyber) {
        svg += `<g text-anchor="middle">
          <text x="800" y="862" font-family="Georgia,serif" font-size="94" fill="#fffdf6" letter-spacing="5">${name}</text>
          <text x="800" y="917" font-family="Microsoft YaHei,sans-serif" font-size="21" letter-spacing="6" fill="${tint}">0${number}　/　${title}星座</text>
        </g>`;
        svg += line('M508 910H635M965 910H1092',tint,.73,1.4)+spark(647,910,5)+spark(953,910,5);
      }
    }
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg + '</svg>');
  }

  window.constellation = (world, id, alt = false) => {
    const key = [world, id, !!alt].join(':');
    if (!cache.has(key)) cache.set(key, draw(world, id, !!alt));
    return cache.get(key);
  };
})();
