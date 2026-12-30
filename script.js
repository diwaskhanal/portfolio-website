const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* The drawing: it spreads across the page like ink, then moves when you touch it. */
(function ink() {
  const box = $('.ink'); if (!box) return;
  const img = $('img', box), cv = $('canvas', box);
  const gl = !calm && cv.getContext('webgl', { premultipliedAlpha: true, antialias: false });
  if (!gl) return;
  const vs = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const fs = `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 box,pic,m,d;uniform float s,push,time,edge;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){
    vec2 px=vec2(v.x,1.-v.y)*box; vec2 q=px-m; float r=min(box.x,box.y)*.24, g=exp(-dot(q,q)/(r*r));
    float a=n(px*.012+time*.25), b=n(px*.012+40.-time*.2);
    px-=d*g*.9; px+=(vec2(a,b)-.5)*70.*g*push;
    float k=max(box.x/pic.x,box.y/pic.y); vec2 u=(px-vec2(0.,(box.y-pic.y*k)*.4))/(pic*k);
    vec3 c=texture2D(t,clamp(u,0.,1.)).rgb;
    float dist=distance(u,vec2(.74,.52))+(n(u*9.)-.5)*.34+(n(u*38.)-.5)*.1;
    float show=smoothstep(dist-.05,dist+.05,s*1.35-.12);
    show*=smoothstep(0.,.014,v.x*edge-n(u*7.)*.2-n(u*30.)*.06+(1.-edge)*9.);
    float dark=1.-min(c.r,min(c.g,c.b)); float al=smoothstep(.1,.72,dark)*show;
    vec3 col=mix(vec3(.106,.106,.122),vec3(.725,.196,.149),smoothstep(.16,.4,c.r-c.g));
    gl_FragColor=vec4(col*al,al);
  }`;
  const mk = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n), u = Object.fromEntries(['box', 'pic', 'm', 'd', 's', 'push', 'time', 'edge'].map(n => [n, U(n)]));
  let w, h, start, busy = false, seen = true, mx = -999, my = -999, tx = -999, ty = -999, dx = 0, dy = 0, push = 0;
  const size = () => { const k = Math.min(devicePixelRatio || 1, 1.75); w = box.clientWidth; h = box.clientHeight; cv.width = w * k; cv.height = h * k; gl.viewport(0, 0, cv.width, cv.height); wake(); };
  function draw(now) {
    const s = Math.min(1, (now - start) / 2600), e = 1 - Math.pow(1 - s, 2.2);
    const ox = mx, oy = my; mx += (tx - mx) * .16; my += (ty - my) * .16;
    dx = dx * .9 + (mx - ox) * .55; dy = dy * .9 + (my - oy) * .55; push *= .972;
    gl.uniform2f(u.box, w, h); gl.uniform2f(u.pic, img.naturalWidth, img.naturalHeight); gl.uniform2f(u.m, mx, my); gl.uniform2f(u.d, dx, dy);
    gl.uniform1f(u.s, e); gl.uniform1f(u.edge, w < innerWidth - 2 ? 1 : 0); gl.uniform1f(u.push, push); gl.uniform1f(u.time, now / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3);
    busy = seen && (s < 1 || push > .004 || Math.abs(dx) + Math.abs(dy) > .05);
    if (busy) requestAnimationFrame(draw);
  }
  const wake = () => { if (start && !busy && seen) { busy = true; requestAnimationFrame(draw); } };
  const go = () => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    start = performance.now(); box.classList.add('live'); size();
    new ResizeObserver(size).observe(box);
    new IntersectionObserver(([x]) => { seen = x.isIntersecting; wake(); }).observe(box);
    $('.hero').addEventListener('pointermove', x => { const b = box.getBoundingClientRect(); tx = x.clientX - b.left; ty = x.clientY - b.top; if (mx < -900) { mx = tx; my = ty; } push = Math.min(1, push + .06); wake(); });
  };
  cv.addEventListener('webglcontextlost', () => box.classList.remove('live'));
  img.complete && img.naturalWidth ? go() : img.addEventListener('load', go, { once: true });
})();

/* The rocket climbs as you read. It glides after the page and leans as it goes. */
(function rocket() {
  const r = $('.rocket'), off = $('.off'); if (!r) return; let at = 0, goal = 0, tilt = 0, on = false, room = 0, dark = [0, 0];
  const measure = () => { room = innerHeight - r.offsetHeight - 90; const b = off.getBoundingClientRect(); dark = [b.top + scrollY, b.bottom + scrollY]; aim(); };
  function step() {
    const d = goal - at; at += d * (calm ? 1 : .085); tilt += ((calm ? 0 : Math.max(-16, Math.min(16, d * 90))) - tilt) * .12;
    r.style.transform = `translate3d(0,${-at * room - 14}px,0) rotate(${32 + tilt}deg)`;
    const y = scrollY + innerHeight - at * room - 40; r.classList.toggle('night', y > dark[0] && y < dark[1]);
    on = Math.abs(d) > .0003 || Math.abs(tilt) > .05; if (on) requestAnimationFrame(step);
  }
  function aim() {
    const max = document.documentElement.scrollHeight - innerHeight; goal = max > 0 ? scrollY / max : 0;
    r.classList.toggle('up', scrollY > innerHeight * .5); if (!on) { on = true; requestAnimationFrame(step); }
  }
  addEventListener('scroll', aim, { passive: true }); addEventListener('resize', measure);
  new ResizeObserver(measure).observe(document.body); measure();
})();

/* Things settle into place the first time you reach them. */
if (!calm) {
  const see = new IntersectionObserver(xs => xs.forEach(x => { if (x.isIntersecting) { x.target.classList.remove('wait'); see.unobserve(x.target); } }));
  $$('.job .shot,.job .say,.small li,.wall button,.burnt,.offsay,.about dl div').forEach(n => { if (n.getBoundingClientRect().top > innerHeight) { n.classList.add('wait'); see.observe(n); } });
}

$$('.compare').forEach(c => $('input', c).addEventListener('input', e => c.style.setProperty('--at', e.target.value + '%')));

$$('video').forEach(film => {
  if (calm) { film.controls = true; return; }
  new IntersectionObserver(([x]) => x.isIntersecting ? film.play().catch(() => { film.controls = true; }) : film.pause(), { threshold: .1 }).observe(film);
});

/* The whole project is a link, not only its name. */
$$('.job').forEach(j => { const a = $('h3 a', j); j.addEventListener('click', e => { if (e.target.closest('a,input,button') || String(getSelection())) return; e.metaKey || e.ctrlKey ? open(a.href, '_blank') : a.click(); }); });

const big = $('.big');
$$('.wall button').forEach(b => b.addEventListener('click', () => { const i = $('img', b), o = $('img', big); o.src = i.src; o.alt = i.alt; big.showModal(); }));
if (big) big.addEventListener('click', e => { if (e.target === big) big.close(); });

/* Pages made in admin.html: they join the menu and the Notebook on the front page. */
const home = new URL('.', document.currentScript?.src || $('script[src$="script.js"]').src);
const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
const ART = { blog: 'tile-zigzag', poems: 'ladder', music: 'phones', page: 'tile-fan' };
const drafts = new URLSearchParams(location.search).has('p') && location.pathname.includes('preview') ? JSON.parse(localStorage.getItem('desk') || 'null') : null;
const site = drafts ? Promise.resolve(drafts) : fetch(new URL('content/site.json', home), { cache: 'no-cache' }).then(r => r.json());
site.then(d => {
  const pages = d.pages.filter(p => p.published), about = $('nav a[href$="about.html"]'), here = document.body.dataset.page;
  pages.filter(p => p.menu).forEach(p => { const a = el('a', p.title); a.href = new URL(p.slug + '.html', home); if (p.slug === here) a.setAttribute('aria-current', 'page'); about?.before(a); });
  const rooms = $('.rooms');
  if (rooms && pages.length) {
    pages.forEach(p => { const li = el('li'), a = el('a'), i = el('img'), n = (p.items || []).filter(x => x.published).sort((x, y) => y.date.localeCompare(x.date))[0]; a.href = p.slug + '.html'; i.src = `assets/art/${ART[p.look] || ART.page}.webp`; i.alt = ''; a.append(i, el('b', p.title), el('span', p.intro), el('i', n && `Newest: ${n.title}`)); li.append(a); rooms.append(li); });
    $('#notebook').hidden = false;
  }
  const bio = $('#bio'); if (bio && d.about?.trim()) bio.replaceChildren(...d.about.trim().split(/\n\s*\n/).map(x => el('p', x)));
}).catch(() => {});

/* The contact form. With a form key it sends an email; without one it opens the visitor's own mail app. */
$('#write')?.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, said = $('.said', f), v = new FormData(f), key = (await site.catch(() => null))?.formKey;
  if (!key) {
    location.href = `mailto:diwaskhanal@pm.me?subject=${encodeURIComponent('Hello from ' + v.get('name'))}&body=${encodeURIComponent(v.get('message') + '\n\n' + v.get('name') + '\n' + v.get('email'))}`;
    said.textContent = 'Your mail app should open with the message ready to send. If it doesn\'t, write to diwaskhanal@pm.me.'; return;
  }
  const b = $('button', f); b.disabled = true; said.textContent = 'Sending...'; v.set('access_key', key); v.set('subject', 'Portfolio message from ' + v.get('name')); v.set('from_name', 'Portfolio');
  try { const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: v, headers: { Accept: 'application/json' } }), a = await r.json(); if (!a.success) throw 0; f.reset(); said.textContent = "Sent. Thank you, I'll write back."; }
  catch { said.textContent = "It didn't send. Your message is still here, so try again, or write to diwaskhanal@pm.me."; }
  b.disabled = false;
});
