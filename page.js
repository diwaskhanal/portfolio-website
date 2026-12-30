/* Shows a page made in admin.html: a blog, poems, music or a plain page. */
(() => {
  const q = new URLSearchParams(location.search), slug = document.body.dataset.page || q.get('p'), room = $('#main');
  const day = d => new Date(d + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const link = (item) => { const u = new URL(location.href); u.hash = ''; item ? u.searchParams.set('read', item.slug) : u.searchParams.delete('read'); return u.href; };
  const web = u => { try { const x = new URL(u); return x.protocol === 'https:' ? x : null; } catch { return null; } };
  /* Blank line: new paragraph. "# " in front: heading. Links that start with https become clickable. */
  const text = t => String(t || '').trim().split(/\n\s*\n/).filter(Boolean).map(b => {
    if (b.startsWith('# ')) return el('h2', b.slice(2));
    const p = el('p'); b.split(/(https:\/\/[^\s<>"]*[^\s<>".,;:!?)])/).forEach((x, i) => { if (i % 2) { const a = el('a', x.replace(/^https:\/\/(www\.)?/, '')); a.href = x; p.append(a); } else p.append(x); }); return p;
  });
  const media = i => {
    const out = [];
    if (i.picture) { const m = el('img', '', 'pic'); m.src = i.picture; m.alt = i.pictureText || ''; m.loading = 'lazy'; out.push(m); }
    if (i.sound) { const a = el('audio'); a.controls = true; a.preload = 'none'; a.src = i.sound; out.push(a); }
    const u = web(i.link); if (!u) return out; const h = u.hostname.replace(/^(www|m|open|music)\./, '');
    const yt = h === 'youtu.be' ? u.pathname.slice(1) : h === 'youtube.com' ? u.searchParams.get('v') : '', sp = h === 'spotify.com' && u.pathname.match(/\/(track|album|playlist|episode)\/(\w+)/);
    if (/^[\w-]{11}$/.test(yt || '') || sp) {   // loads only after a click, so nobody is tracked just for visiting
      const b = el('button', yt ? 'Play the video from YouTube' : 'Play it from Spotify', 'playit');
      b.onclick = () => { const f = el('iframe', '', yt ? 'yt' : 'sp'); f.title = i.title; f.allow = 'autoplay; encrypted-media; fullscreen'; f.src = yt ? `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1` : `https://open.spotify.com/embed/${sp[1]}/${sp[2]}`; b.replaceWith(f); }; out.push(b);
    } else { const a = el('a', `Open it on ${h}`); a.href = u.href; const p = el('p'); p.append(a); out.push(p); }
    return out;
  };
  const stamp = p => { const i = el('img', '', 'stamp'); i.src = `assets/art/${ART[p.look] || ART.page}.webp`; i.alt = ''; return i; };
  site.then(d => {
    const p = d.pages.find(x => x.slug === slug && (x.published || drafts));
    if (!p) { room.replaceChildren(el('h1', 'Nothing here yet'), Object.assign(el('a', 'Back to the front page'), { href: './' })); return; }
    const items = (p.items || []).filter(i => i.published || drafts).sort((a, b) => b.date.localeCompare(a.date)), one = items.find(i => i.slug === q.get('read'));
    document.title = `${one ? one.title : p.title}, by Diwas Khanal`; room.className = 'look-' + p.look;
    if (one) {
      const art = el('article', '', 'piece'), n = items[(items.indexOf(one) + 1) % items.length], nav = el('nav', '', 'next'), back = el('a', `All of ${p.title}`); back.href = link(); nav.append(back);
      if (n !== one) { const a = el('a', '', 'on'); a.href = link(n); a.append(el('span', 'Next'), el('b', n.title)); nav.append(a); }
      art.append(el('h1', one.title), el('time', day(one.date)), ...media(one), ...text(one.text)); room.replaceChildren(art, nav); return;
    }
    const top = el('div', '', 'intro'), say = el('div'); say.append(el('h1', p.title)); if (p.intro) say.append(el('p', p.intro, 'lead')); top.append(stamp(p), say); room.replaceChildren(top);
    if (p.text?.trim()) { const b = el('div', '', 'piece'); b.append(...text(p.text)); room.append(b); }
    const ul = el('ul', '', 'pieces');
    items.forEach(i => { const li = el('li'), a = el('a'), when = el('time', day(i.date)), box = el('div'); a.href = link(i); a.append(el('h2', i.title)); box.append(a);
      const first = String(i.text || '').replace(/^# .*$/gm, '').trim().split(/\n\s*\n/)[0]; if (p.look === 'music') box.append(...media(i)); else if (first) box.append(el('p', p.look === 'poems' ? first.split('\n').slice(0, 2).join('\n') : first.length > 220 ? first.slice(0, 220).replace(/\s\S*$/, '') + '...' : first));
      li.append(when, box); ul.append(li); });
    if (items.length) room.append(ul);
  }).catch(() => room.replaceChildren(el('h1', "This page didn't load"), el('p', 'Check your internet and reload.')));
})();
