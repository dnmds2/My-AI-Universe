// Shared by the two illustrated rooms. Coordinates refer to a 560 × 350 proof of each film.
const wallpaperEncounters = (() => {
  const sea = document.body.dataset.world === 'sea';
  const detail = document.querySelector('.detail');
  const buttons = sea ? ['#launch', '#launch2', '#launch3'].map(s => detail.querySelector(s))
    : [...detail.querySelectorAll('.launch')];
  const field = document.createElement('div');
  field.className = 'wonder-field';
  detail.querySelector(sea ? '.shade' : '.artwork').after(field);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const running = new Set();
  const objects = sea ? {
    claude: [[322, 191, 96, 55, '纸页流金'], [250, 194, 51, 26, '飘笺流金']],
    deepseek: [[167, 132, 232, 119, '星鲸吐泡'], [79, 69, 92, 62, '鲸吻星光']],
    gemini: [[276, 158, 75, 69, '点亮星盘']],
    glm: [[304, 157, 38, 57, '唤醒玉符'], [446, 254, 82, 48, '点亮竹简']],
    gpt: [[243, 143, 77, 43, '玉屏星迹']],
    grok: [[456, 151, 62, 61, '光弧密码']],
    kimi: [[339, 226, 54, 54, '灯下听风']],
    qwen: [[290, 178, 60, 52, '水中落樱']],
  } : {
    claude: [[247, 180, 88, 82, '书页流金']],
    deepseek: [[109, 211, 65, 41, '小鲸鱼吐泡'], [385, 196, 91, 65, '大鲸鱼吐泡']],
    gemini: [[197, 104, 63, 61, '点亮掌心星']],
    glm: [[261, 296, 89, 44, '听小猫打呼']],
    gpt: [[356, 283, 50, 58, '咖啡杯里的星星']],
    grok: [[143, 104, 80, 54, '屏幕上的恶作剧'], [164, 208, 107, 72, '电脑上的恶作剧']],
    kimi: [[183, 153, 69, 32, '笛音'], [249, 139, 81, 30, '笛音']],
    qwen: [[225, 132, 104, 70, '扇底落樱']],
  };

  // Identify the destination while keeping the illustration's own emblem as the main icon.
  const marks = {
    chat: 'M3 4h14v10H9l-4 3v-3H3z M7 9h.1 M10 9h.1 M13 9h.1',
    code: 'M6 6l-4 4 4 4 M14 6l4 4-4 4 M11.5 4l-3 12',
    cube: 'M10 2l7 4v8l-7 4-7-4V6z M3 6l7 4 7-4 M10 10v8',
    bot: 'M10 2v3 M5 5h10q2 0 2 2v7q0 2-2 2H5q-2 0-2-2V7q0-2 2-2 M7 9v2 M13 9v2 M1 9v3 M19 9v3',
    desktop: 'M2 3h16v11H2z M10 14v3 M6 17h8',
    terminal: 'M3 5l5 5-5 5 M10 15h7',
    fish: 'M2 10Q8 2 14 10Q8 18 2 10z M14 10l4-4v8z M6 9h.1',
    spark: 'M10 1Q11 9 19 10Q11 11 10 19Q9 11 1 10Q9 9 10 1Z',
    pen: 'M3 17l1-5L14 2l4 4L8 16z M12 4l4 4 M3 17l4-4',
  };
  const badgeId = {
    grok: 'cube', 'grok-bot': 'bot', 'grok-desktop': 'desktop',
    deepseek: 'terminal', dafeiyu: 'fish', 'kimi-code': 'code', 'qoder-cn': 'code',
    glm: 'code', zcode: 'code', study: 'terminal', vscode: 'code', antigravity: 'spark',
    claude: 'pen',
  };
  function badge(button, id) {
    button.querySelector('.app-badge')?.remove();
    if (!id) {
      delete button.dataset.app;
      return;
    }
    button.dataset.app = id;
    const mark = marks[badgeId[id] || 'chat'];
    button.insertAdjacentHTML('beforeend',
      `<span class="app-badge" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="${mark}"/></svg></span>`);
  }

  function animate(node, frames, duration, delay = 0) {
    const animation = node.animate(frames, {duration, delay, fill: 'both', easing: 'linear'});
    running.add(animation);
    animation.onfinish = animation.oncancel = () => running.delete(animation);
    return animation.finished;
  }
  function pulse(button) {
    if (reduced.matches) return;
    button.querySelector('.launch-sweep')?.remove();
    const arc = document.createElement('span');
    arc.className = 'launch-sweep';
    arc.setAttribute('aria-hidden', 'true');
    button.append(arc);
    animate(arc, [
      {opacity: 0, transform: 'rotate(-60deg)'},
      {opacity: 1, offset: .14}, {opacity: .96, offset: .68},
      {opacity: 0, transform: 'rotate(370deg)'}
    ], 850).then(() => arc.remove(), () => arc.remove());
  }

  function place(node, x, y, w, h) {
    node.style.left = x / 560 * 100 + '%';
    node.style.top = y / 350 * 100 + '%';
    if (w) node.style.width = w / 560 * 100 + '%';
    if (h) node.style.height = h / 350 * 100 + '%';
    field.append(node);
  }

  // Each gesture creates one small SVG for at most a few seconds. No polling while idle.
  function illuminate(key, index, x, y) {
    if (field.querySelector('.wonder-sparks') || detail.hidden || detail.inert || document.hidden ||
        reduced.matches || document.body.hasAttribute('data-suspended') ||
        document.body.classList.contains('is-returning-to-universe') ||
        (!sea && !motionAllowed())) return;
    if (universe.illustrated && !sea) {
      if (key === 'gpt') y -= 21;
      if (key === 'glm') { x = 241; y = 279; }
      if (key === 'kimi') { x = 160; y = 159; }
    }
    const canvas = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    canvas.setAttribute('viewBox', '0 0 180 180');
    canvas.classList.add('wonder-sparks');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.color = ({
      gpt: sea ? '#81f3db' : '#b6eaff', kimi: sea ? '#ffdc95' : '#cd9fff',
      claude: '#ffb036', glm: sea ? '#80e2ff' : '#c6b0ed',
      gemini: sea ? '#ffdc9a' : '#d38dff',
    })[key] || '#acdcff';
    canvas.innerHTML = `<defs>
      <radialGradient id="mist-glow"><stop stop-color="white" stop-opacity=".8"/>
        <stop offset=".24" stop-color="currentColor" stop-opacity=".72"/>
        <stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>
      <radialGradient id="bubble-glass" cx=".29" cy=".24" r=".76">
        <stop stop-color="#fff" stop-opacity=".75"/><stop offset=".19" stop-color="#9bfaff" stop-opacity=".2"/>
        <stop offset=".73" stop-color="#5cafed" stop-opacity=".12"/><stop offset="1" stop-color="#92f7ff" stop-opacity=".6"/>
      </radialGradient>
      <linearGradient id="petal-pink" x2=".85" y2="1"><stop stop-color="#fffef8"/>
        <stop offset=".54" stop-color="${sea ? '#ffd9ec' : '#ffa7d1'}"/>
        <stop offset="1" stop-color="${sea ? '#a3e7ff' : '#e174a7'}"/></linearGradient>
    </defs><g transform="translate(90 90)"></g>`;
    place(canvas, x, y);
    const paint = canvas.lastElementChild;
    const jobs = [];
    const cloud = (r) => `<circle r="${r}" fill="url(#mist-glow)"/>`;
    const star = `${cloud(8)}<path stroke="currentColor" stroke-width=".5" fill="#fffde9" d="M0-5Q.5-.45 4 0Q.5.45 0 5Q-.5.45-4 0Q-.5-.45 0-5"/>`;
    function drift(mark, color, duration, delay, stops) {
      const node = document.createElementNS(canvas.namespaceURI, 'g');
      node.setAttribute('color', color);
      node.innerHTML = mark;
      paint.append(node);
      const frames = stops.map(([x, y, opacity, scale = 1, angle = 0]) => ({
        transform: `translate(${x}px,${y}px) rotate(${angle}deg) scale(${scale})`, opacity
      }));
      jobs.push(animate(node, frames, duration, delay));
    }

    if (key === 'claude' || key === 'gpt') {
      const ink = key === 'claude' ? '#ffbe55' : sea ? '#80ffe0' : '#d9eaff';
      if (key === 'gpt') {
        for (let i = -1; i <= 1; i++) {
          const steam = '<path d="M0 0C-13-10 9-16 1-26Q-6-35 1-39" fill="none" stroke="currentColor" stroke-width=".85" stroke-linecap="round"/>';
          drift(steam, ink, 1500, (i + 1) * 170, [
            [i*3,0,0,.3], [i*4,-2,.65,.75,9*i], [i*6,-10,.4,.95,3*i], [i*5,-22,0,1.15,-7*i]]);
        }
      }
      for (let i = 0; i < 11; i++) {
        const dx = Math.sin(i*2.4) * (key === 'claude' ? 32 : 11);
        const dy = key === 'claude' ? -14 + i % 3 * 7 : 0;
        const size = .35 + i % 4 * .17;
        drift(star, ink, 1150+i%4*160, i*72, [
          [dx,dy,0,.2], [dx+5,dy-14,.98,size,20], [dx-3,dy-34,.8,size*.65,65], [dx+7,dy-55,0,.2,90]]);
      }
    } else if (key === 'deepseek') {
      const bubble = '<circle r="4.7" stroke="currentColor" stroke-width=".38" fill="url(#bubble-glass)"/><path d="M-3-.6Q-2.6-2.8-.7-3" stroke="white" fill="none" stroke-width=".7" stroke-linecap="round"/>';
      for (let i = 0; i < 9; i++) {
        const dx = Math.cos(2.4*i) * (sea ? 53 : 22);
        const size = .45 + (i*7%5)*.18;
        drift(bubble,'#b0f9ff',1500+120*(i%3), i*115, [
          [dx,-4,0,.25], [dx-4,-22,.92,size], [dx+4,-42,.88,size*1.12], [dx,-68,0,size*1.4]]);
      }
    } else if (key === 'gemini') {
      const hues = sea ? ['#81efff','#ffd79c','#93b3ff'] : ['#b0efff','#f4a4ff','#ffc076'];
      drift(cloud(35),hues[0],1500,0,[[0,0,0,.1],[0,0,.8,.85],[0,0,0,1.45]]);
      for (let i=0; i<3; i++) {
        drift('<circle r="26" fill="none" stroke="currentColor" stroke-width=".65" stroke-dasharray="36 4 2 12"/>',
          hues[i],1200,i*140,[[0,0,0,.35,120*i],[0,0,.8,1.04,120*i+50],[0,0,0,1.55,120*i+90]]);
      }
      for (let i=0; i<12; i++) {
        const a=i*Math.PI/6, dx=Math.cos(a), dy=Math.sin(a);
        drift(star,hues[i%3],1200,i*57,[[0,0,0,.1],[dx*24,dy*24,1,.86],[dx*40,dy*40,0,.18,90]]);
      }
    } else if (key === 'glm') {
      for (let i=0; i<3; i++) {
        const symbol = sea
          ? `<rect x="-5" y="-9" width="10" height="18" rx="2" stroke="currentColor" stroke-width=".6" fill="#16434c88"/>
             <text text-anchor="middle" y="3" font-size="9" font-family="KaiTi,serif" fill="#c2ffff">${'静夜书'[i]}</text>`
          : '<path d="M-3.6-4H3.4L-3.6 4H3.6" stroke="#342753a0" fill="none" stroke-width="2.7" stroke-linejoin="round"/><path d="M-3.6-4H3.4L-3.6 4H3.6" stroke="#fff1ff" fill="none" stroke-width="1.6" stroke-linejoin="round"/>';
        const path = sea
          ? [[0,0,0,.33,8],[-31+14*i,-20+2*i,1,.94,-7+i*5],[-37+15*i,-32+4*i,1,1,-3+i*3],[-42+14*i,-53+4*i,0,1.16,-4]]
          : [[0,0,0,.45,-9],[9,-18,1,.88,10],[17,-34,1,1.12,-5],[30,-57,0,1.5,12]];
        drift(cloud(10)+symbol,'#9ee6ff',1700,(sea ? 170 : 440)*i,path);
      }
    } else if (key === 'grok') {
      const phrases = sea ? ['if (月圆)', '偷走月亮();', '// 嘘…'] : ['> grok()', 'if (bored)', '  wink();'];
      const flip = sea ? -9 : index ? 5 : 6;
      const tint = sea ? '#bae7ff' : '#8ffbff';
      const screen = sea
        ? '<ellipse rx="24" ry="15" fill="#10143770" stroke="currentColor" stroke-width=".4" stroke-dasharray="16 2 1 3"/><ellipse rx="27" ry="18" fill="none" stroke="#aec7ff" stroke-width=".5" stroke-dasharray="29 8 1 6"/>'
        : '<rect x="-24" y="-14" width="48" height="28" rx="2.5" fill="#0a1024cc" stroke="currentColor" stroke-width=".4"/>';
      drift(screen,
        tint,1980,0,[[0,0,0,.6,flip],[0,0,1,1,flip],[0,0,1,1,flip],[0,0,1,1,flip],[0,0,0,1,flip]]);
      phrases.forEach((phrase,i) => {
        const line = `<text fill="currentColor" x="${sea ? 0 : -20}" y="${i*7-5}" text-anchor="${sea ? 'middle' : 'start'}" font-size="6" font-weight="bold" font-family="${sea ? 'KaiTi,serif' : 'Consolas,monospace'}">${phrase}</text>`;
        drift(line,[tint,'#ffd0ee','#fff3c9'][i],1550-220*i,220+220*i,
          [[-2,2,0,.9,flip],[0,0,1,1,flip],[0,0,1,1,flip],[0,0,1,1,flip],[0,0,0,1,flip]]);
      });
    } else if (key === 'kimi') {
      const note = '<ellipse cx="-2" cy="3" rx="2.65" ry="1.8" transform="rotate(-20)" fill="currentColor"/><path d="M1 3.4v-9q1.4 2.9 4 3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>';
      for (let i=0; i<5; i++) {
        const dy = (i%3)*6;
        drift(cloud(8)+note,sea ? '#ffddac' : '#e8c8ff',1770,i*235,
          [[0,0,0,.3],[-14,-14+dy,1,.86,15],[-34,-22-dy,1,1,-4],[-57,-19-dy,.95,1.12,13],[-76,-43+dy,0,.72,-9]]);
      }
    } else if (key === 'qwen') {
      const petal = '<path d="M-4-3Q-3-5 0-3L1-4Q5-3 2 5Q-5 2-4-3" fill="url(#petal-pink)" stroke="#fff2f5" stroke-width=".25"/>';
      for (let i=0; i<9; i++) {
        const dx = Math.sin(i*2.3) * (sea ? 14 : 39);
        const dy = Math.cos(i*2.3) * 13;
        drift(petal,'#ffd9ef',1620+(i%3)*145,i*107,[
          [dx,dy,0,.24], [dx-13,dy+5,.96,.93,80], [dx-36,dy+28,1,.74,130], [dx-42,dy+51,.9,1,215], [dx-71,dy+67,0,.57,323]]);
      }
    }
    Promise.allSettled(jobs).then(() => canvas.remove());
  }

  function stop() {
    for (const animation of running) animation.cancel();
    running.clear();
    detail.querySelectorAll('.launch-sweep, .wonder-sparks').forEach(node => node.remove());
  }
  function close() {
    stop();
    field.replaceChildren();
  }
  function open(key, destinations) {
    close();
    buttons.forEach((button, index) => badge(button, destinations[index]));
    const targets = universe.illustrated ? objects[key] : (objects[key] ? [[sea ? 353 : 280, sea ? 151 : 147, 128, 110, '点亮星座']] : []);
    targets?.forEach(([x,y,w,h,label], index) => {
      const spot = document.createElement('button');
      spot.type = 'button';
      spot.className = 'wonder-spot';
      spot.setAttribute('aria-label', label);
      const light = () => illuminate(key, index, x, y);
      spot.addEventListener('pointerenter', light);
      spot.addEventListener('click', light);
      spot.addEventListener('focus', () => { if (spot.matches(':focus-visible')) light(); });
      place(spot, x, y, w, h);
    });
  }
  reduced.addEventListener('change', stop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.addEventListener('wallpaper-motion-change', () => { if (!sea && !motionAllowed()) stop(); });
  return { open, close, pulse };
})();
