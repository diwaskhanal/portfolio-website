/* Admin: choose what shows, make pages, fill them, and save everything to GitHub as one change. Work is kept in this browser until it is saved. */
const $ = q => document.querySelector(q), REPO = 'https://api.github.com/repos/diwaskhanal/portfolio-website/', FILE = 'content/site.json';
const TAKEN = ['index', 'about', 'contact', 'posters', 'admin', 'projects', 'preview', 'page', 'work', 'assets', 'content', 'tools', '404', 'readme'];
const LOOKS = { blog: 'Blog: dates and first lines', poems: 'Poems: big type, lines kept', music: 'Music: play from the list', page: 'Plain page' };
const START = [['Blog', 'blog', ''], ['Poetry', 'poems', ''], ['Music', 'music', ''], ['', 'page', '']];
let data, saved = '', base = null, live = [], files = {}, at = { page: null, item: null };
const read = j => new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\s/g, '')), c => c.charCodeAt(0))), tidy = t => JSON.stringify(JSON.parse(t), null, 2) + '\n';   // base = what the site said when this work began
const json = () => JSON.stringify(data, null, 2) + '\n', dirty = () => json() !== saved, say = t => { $('#say').textContent = t; };
function h(tag, props, ...kids) { const n = document.createElement(tag); for (const [k, v] of Object.entries(props || {})) k in n ? n[k] = v : n.setAttribute(k, v); n.append(...kids.flat(9).filter(x => x || x === 0)); return n; }
const slugify = t => t.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '');
const unique = (s, list) => { let n = 2, x = s; while (list.includes(x)) x = `${s}-${n++}`; return x; };
const today = () => new Date().toLocaleDateString('en-CA');
function keep() { try { localStorage.setItem('desk', json()); localStorage.setItem('desk-base', base || ''); localStorage.setItem('desk-dirty', dirty() ? '1' : ''); } catch {} $('#save').disabled = !dirty() && !Object.keys(files).length; say(dirty() ? 'Not on your site yet.' : ''); }
const field = (o, k, label, small, how = {}) => h('label', null, label, small && h('small', null, small), h(how.tag || 'input', { value: o[k] || '', ...how.props, oninput: e => { o[k] = e.target.value; how.then?.(e.target.value); keep(); } }));
const box = (o, k, label) => h('label', { className: 'sw' }, h('input', { type: 'checkbox', checked: !!o[k], onchange: e => { o[k] = e.target.checked; keep(); } }), label);
const go = (page, item) => { at = { page, item }; draw(); scrollTo(0, 0); };

function upload(item, k, label, small, accept, max, then) {
  const now = h('span'), show = () => now.replaceChildren(...(item[k] ? [item[k].split('/').pop() + ' ', h('button', { type: 'button', onclick: () => { delete files[item[k]]; item[k] = ''; keep(); show(); } }, 'Take it out')] : [])); show();
  return h('label', null, label, h('small', null, small), h('input', { type: 'file', accept, onchange: async e => {
    const f = e.target.files[0]; if (!f) return; if (f.size > max * 1048576) { e.target.value = ''; return say(`That file is too big. Use one under ${max} MB.`); }
    const dot = f.name.lastIndexOf('.'), path = `assets/uploads/${Date.now().toString(36)}-${slugify(f.name.slice(0, dot)) || 'file'}${f.name.slice(dot).toLowerCase().replace(/[^.a-z0-9]/g, '')}`;
    const b = new Uint8Array(await f.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768));
    delete files[item[k]]; files[path] = btoa(s); item[k] = path; keep(); show(); then?.(f.name.slice(0, dot).replace(/[-_]+/g, ' ').trim() || 'New poster');
  } }), now);
}

function front() {
  const fresh = { file: '' };
  const add = ([title, look, intro]) => { const name = unique(title || 'New page', data.pages.map(p => p.title)); const p = { slug: unique(slugify(name), [...TAKEN, ...data.pages.map(x => x.slug)]), title: name, intro, look, menu: true, published: false, text: '', items: [] }; data.pages.push(p); keep(); go(p); };
  const sw = (o, k, label, name) => h('label', { className: 'sw' }, h('input', { type: 'checkbox', checked: !!o[k], ariaLabel: `${name}: ${label}`, onchange: e => { o[k] = e.target.checked; keep(); } }), label);
  const up = (list, i, done, name) => h('button', { ariaLabel: `Move ${name} up`, disabled: !i, onclick: () => { [list[i - 1], list[i]] = [list[i], list[i - 1]]; done?.(list); keep(); const y = scrollY; draw(); scrollTo(0, y); } }, 'Move up');
  const parts = [['work', 'Work'], ['posters', 'Posters'], ['about', 'About'], ['contact', 'Contact'], ['notebook', 'Notebook, the list of your own pages on the home page']], jobs = Object.entries(data.projects);
  return [h('h1', null, 'Admin'), h('p', { className: 'hint' }, 'Change something, then press Put it on my site at the bottom. Nothing changes on your site before that.'),
    h('div', { className: 'jump' }, [['What shows', 's1'], ['My pages', 's2'], ['Projects', 's3'], ['Posters', 's4'], ['About me', 's5'], ['Contact form', 's6'], ['Saving', 's7']].map(([t, id]) => h('a', { href: '#' + id }, t))),
    h('h2', { id: 's1' }, 'What shows'), h('p', { className: 'hint' }, 'Turn a part off and it leaves the menu, the home page and the footer.'), h('div', null, parts.map(([k, t]) => box(data.show, k, t))),
    h('h2', { id: 's2' }, 'My pages'), h('p', { className: 'hint' }, 'Your blog, poetry, music, or anything else. Open one to write in it.'),
    data.pages.length > 0 && h('ul', { className: 'list' }, data.pages.map(p => h('li', null, h('b', null, p.title), h('small', null, `${p.items.length} ${p.items.length === 1 ? 'piece' : 'pieces'}`), sw(p, 'published', 'Show', p.title), h('button', { ariaLabel: `Open ${p.title}`, onclick: () => go(p) }, 'Open')))),
    h('div', { className: 'row' }, START.filter(s => !data.pages.some(p => p.title === s[0])).map(s => h('button', { onclick: () => add(s) }, s[0] ? `Add ${s[0].toLowerCase()}` : 'Add an empty page'))),
    h('h2', { id: 's3' }, 'Projects'), h('p', { className: 'hint' }, 'Show puts it on the Work page. Home page puts it on the first page too; four look best there.'),
    h('ul', { className: 'list' }, jobs.map(([k, p], i) => h('li', null, h('b', null, p.name), sw(p, 'show', 'Show', p.name), sw(p, 'home', 'Home page', p.name), up(jobs, i, l => { data.projects = Object.fromEntries(l); }, p.name)))),
    h('h2', { id: 's4' }, 'Posters'), h('p', { className: 'hint' }, 'Three look best on the home page.'),
    h('ul', { className: 'list' }, data.posters.map((p, i) => h('li', null, h('img', { src: files[p.file] ? `data:image/${p.file.split('.').pop().replace('jpg', 'jpeg')};base64,${files[p.file]}` : p.file, alt: '' }), h('input', { type: 'text', value: p.title, ariaLabel: 'Name of the poster', oninput: e => { p.title = e.target.value; keep(); } }), sw(p, 'show', 'Show', p.title), sw(p, 'home', 'Home page', p.title), up(data.posters, i, null, p.title), h('button', { className: 'bad', onclick: () => { if (confirm(`Take "${p.title}" off your site?`)) { data.posters.splice(i, 1); delete files[p.file]; keep(); const y = scrollY; draw(); scrollTo(0, y); } } }, 'Remove')))),
    upload(fresh, 'file', 'Add a poster', 'A picture under 5 MB.', 'image/png,image/jpeg,image/webp', 5, name => { data.posters.unshift({ file: fresh.file, title: name, show: true, home: false }); keep(); draw(); $('#s4').scrollIntoView(); }),
    h('h2', { id: 's5' }, 'About me'), field(data, 'about', 'The words at the top of your About page', 'Leave an empty line between paragraphs.', { tag: 'textarea', props: { className: 'tall' } }),
    h('h2', { id: 's6' }, 'Contact form'), field(data, 'formKey', 'Form key', 'With a key, messages arrive in your email. Without one, the form opens the visitor\'s own mail app.', { props: { type: 'text', autocomplete: 'off', spellcheck: false } }),
    h('details', null, h('summary', null, 'How to get a form key'), h('p', null, 'Open web3forms.com, type the email that should get the messages, and they send you a key. Paste it here. The key is not a secret: it can only send messages to you. Messages pass through Web3Forms on their way.')),
    h('h2', { id: 's7' }, 'Saving'), h('label', null, 'GitHub key', h('small', null, 'Only needed to put changes on your site. It is forgotten when you close this tab.'), h('input', { type: 'password', id: 'key', autocomplete: 'off', value: sessionStorage.getItem('gh') || '', oninput: e => sessionStorage.setItem('gh', e.target.value.trim()) })),
    h('details', null, h('summary', null, 'How to get a GitHub key'), h('p', null, 'On GitHub, open Settings, Developer settings, Fine-grained tokens. Make one for the repository portfolio-website only, with Contents set to Read and write. Without the key, nobody can change your site from here.'), h('p', null, 'Hidden pages and drafts don\'t show on your site, but once saved they can be seen in the public repository. Don\'t save secrets.')),
    dirty() && h('div', { className: 'row' }, h('button', { className: 'bad', onclick: () => { if (!confirm('Throw away everything you changed since the last save?')) return; data = JSON.parse(saved); files = {}; keep(); go(null); } }, 'Throw away my changes'))];
}
function page(p) {
  const wasLive = live.includes(p.slug);
  const addr = h('input', { type: 'text', value: p.slug, onchange: e => { const s = slugify(e.target.value); if (!s || TAKEN.includes(s) || data.pages.some(x => x !== p && x.slug === s)) { e.target.value = p.slug; return say('That address is taken. Try another one.'); } p.slug = e.target.value = s; own = true; keep(); } }); let own = wasLive || p.slug !== slugify(p.title);
  const add = () => { const i = { slug: '', title: '', date: today(), text: '', link: '', picture: '', pictureText: '', sound: '', published: true }; p.items.unshift(i); go(p, i); };
  return [h('p', null, h('button', { onclick: () => go(null) }, 'Back to admin')), h('h1', { style: 'margin-top:.4em' }, p.title || 'New page'),
    h('div', null, box(p, 'published', 'Show this page on my site'), box(p, 'menu', 'Put it in the menu')),
    h('div', { className: 'row' }, h('button', { onclick: () => preview(p) }, 'Preview')),
    h('h2', null, 'Pieces'), p.items.length > 0 && h('ul', null, [...p.items].sort((a, b) => b.date.localeCompare(a.date)).map(i => h('li', null, h('button', { onclick: () => go(p, i) }, h('b', null, i.title || 'No title yet'), h('small', null, `${i.date}${i.published ? '' : ', draft'}`))))), h('div', { className: 'row' }, h('button', { className: 'btn', onclick: add }, p.look === 'poems' ? 'Add a poem' : p.look === 'music' ? 'Add music' : p.look === 'blog' ? 'Write a post' : 'Add a piece')),
    h('h2', null, 'About this page'), h('div', { className: 'two' }, field(p, 'title', 'Name', '', { props: { type: 'text' }, then: v => { $('h1').textContent = v || 'New page'; if (!own) { const s = slugify(v); if (s) p.slug = addr.value = unique(s, [...TAKEN, ...data.pages.filter(x => x !== p).map(x => x.slug)]); } } }), h('label', null, 'Address', addr)),
    field(p, 'intro', 'One line about it', '', { props: { type: 'text', maxLength: 200 } }),
    h('label', null, 'How it looks', h('select', { onchange: e => { p.look = e.target.value; keep(); draw(); } }, Object.entries(LOOKS).map(([v, w]) => h('option', { value: v, selected: p.look === v }, w)))),
    field(p, 'text', 'Text at the top', 'You can leave this empty. Start a line with "# " to make a heading.', { tag: 'textarea' }),
    h('div', { className: 'row', style: 'margin-top:40px' }, h('button', { onclick: () => { const i = data.pages.indexOf(p); if (i > 0) { data.pages.splice(i, 1); data.pages.splice(i - 1, 0, p); keep(); say('Moved earlier in the menu. Not on your site yet.'); } else say('It is already first.'); } }, 'Move earlier in the menu'), h('button', { className: 'bad', onclick: () => { if (confirm(`Delete the page "${p.title}" and its ${p.items.length} pieces?`)) { data.pages = data.pages.filter(x => x !== p); keep(); go(null); } } }, 'Delete this page'))];
}
function piece(p, i) {
  return [h('p', null, h('button', { onclick: () => go(p) }, `Back to ${p.title}`)),
    h('div', { className: 'two' }, field(i, 'title', 'Title', '', { props: { type: 'text' } }), field(i, 'date', 'Date', '', { props: { type: 'date' }, then: v => { if (!v) i.date = today(); } })),
    field(i, 'text', 'Text', 'Leave an empty line between paragraphs or verses. Start a line with "# " to make a heading.', { tag: 'textarea', props: { className: 'tall' } }),
    field(i, 'link', 'Link', 'YouTube and Spotify links get a play button. Any other link that starts with https works too.', { props: { type: 'url', placeholder: 'https://' } }),
    upload(i, 'picture', 'Picture', 'Under 5 MB. It shows after you save.', 'image/png,image/jpeg,image/webp,image/gif', 5), field(i, 'pictureText', 'What the picture shows', 'For people who can\'t see it.', { props: { type: 'text' } }), upload(i, 'sound', 'Sound file', 'Your own recording, under 20 MB. It plays after you save.', 'audio/*', 20),
    box(i, 'published', 'Finished (turn off to keep it as a draft)'),
    h('div', { className: 'row' }, h('button', { onclick: () => preview(p, i) }, 'Preview'), h('button', { className: 'bad', onclick: () => { if (confirm(`Delete "${i.title || 'this piece'}"?`)) { p.items = p.items.filter(x => x !== i); keep(); go(p); } } }, 'Delete this piece'))];
}
function draw() { $('#desk').replaceChildren(...(at.item ? piece(at.page, at.item) : at.page ? page(at.page) : front()).flat().filter(Boolean)); }
function name() { for (const p of data.pages) for (const i of p.items) if (!i.slug) i.slug = unique(slugify(i.title) || 'piece', p.items.filter(x => x !== i).map(x => x.slug)); }
function preview(p, i) { name(); keep(); open(`preview.html?p=${p.slug}${i ? '&read=' + i.slug : ''}`, 'preview'); }

const esc = t => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
$('#save').onclick = async () => {
  const key = sessionStorage.getItem('gh'); if (!key) { go(null); $('#key').focus(); return say('Paste your GitHub key first.'); }
  const bare = data.pages.find(p => !p.title.trim()) || data.pages.find(p => p.items.some(i => !i.title.trim())); if (bare) { go(bare, bare.items.find(i => !i.title.trim())); return say('Give this a title first.'); }
  for (const p of data.posters) if (!p.title.trim()) p.title = 'Poster';
  name(); const text = json(), sent = { ...files }; $('#save').disabled = true; say('Saving...');
  const api = async (path, body, method) => { const r = await fetch(REPO + path, { method: method || (body ? 'POST' : 'GET'), cache: 'no-store', headers: { Authorization: 'Bearer ' + key, Accept: 'application/vnd.github+json' }, body: body && JSON.stringify(body) }); if (!r.ok) throw r.status; return r.json(); };
  try {
    const head = (await api('git/ref/heads/main')).object.sha, tree = (await api('git/commits/' + head)).tree.sha, now = await api(`contents/${FILE}?ref=${head}`);
    if (tidy(read(now)) !== base) throw 'changed';
    const before = JSON.parse(read(now)).pages.filter(p => p.published).map(p => p.slug);
    const shell = await (await fetch('content/page-template.html', { cache: 'no-store' })).text(), out = [{ path: FILE, mode: '100644', type: 'blob', content: text }], shown = data.pages.filter(p => p.published);
    for (const p of shown) out.push({ path: p.slug + '.html', mode: '100644', type: 'blob', content: shell.replace(/__(TITLE|INTRO|SLUG)__/g, (_, k) => esc({ TITLE: p.title, INTRO: p.intro || `${p.title}, by Diwas Khanal`, SLUG: p.slug }[k])) });
    for (const s of before) if (!shown.some(p => p.slug === s) && !TAKEN.includes(s)) out.push({ path: s + '.html', mode: '100644', type: 'blob', sha: null });
    for (const [path, content] of Object.entries(sent)) if (text.includes(path)) out.push({ path, mode: '100644', type: 'blob', sha: (await api('git/blobs', { content, encoding: 'base64' })).sha });
    const t = await api('git/trees', { base_tree: tree, tree: out }), c = await api('git/commits', { message: 'Update my pages', tree: t.sha, parents: [head] }); await api('git/refs/heads/main', { sha: c.sha }, 'PATCH');
    base = saved = text; live = shown.map(p => p.slug); for (const k of Object.keys(sent)) delete files[k]; keep(); if (!dirty()) say('Saved. Your site updates in a minute or two.');
  } catch (e) {
    $('#save').disabled = false;
    say(e === 'changed' || e === 409 || e === 422 ? 'Your site was changed somewhere else since you opened this. Copy anything new you wrote, then press Throw away my changes and reload.' : e === 401 || e === 403 || e === 404 ? "GitHub didn't accept that key. Check that it is for portfolio-website, with Contents set to Read and write." : "Couldn't save. Your work is still here. Check your internet and try again.");
  }
};
addEventListener('beforeunload', e => { if (Object.keys(files).length) e.preventDefault(); });
(async () => {
  try {   // ask GitHub first: the site itself can be a few minutes behind
    try { const r = await fetch(REPO + 'contents/' + FILE, { cache: 'no-store', headers: { Accept: 'application/vnd.github+json' } }); if (!r.ok) throw 0; saved = read(await r.json()); }
    catch { saved = await (await fetch(FILE, { cache: 'no-store' })).text(); }
    data = JSON.parse(saved); base = saved = json(); live = data.pages.filter(p => p.published).map(p => p.slug);
    const mine = localStorage.getItem('desk'); let lost = 0;
    if (mine && localStorage.getItem('desk-dirty')) {
      data = { ...JSON.parse(saved), ...JSON.parse(mine) }; base = localStorage.getItem('desk-base') || base;   // files that were picked but never saved don't survive a reload
      data.posters = data.posters.filter(p => saved.includes(p.file) || !++lost);
      for (const p of data.pages) for (const i of p.items) for (const k of ['picture', 'sound']) if (i[k] && !saved.includes(i[k])) { i[k] = ''; lost++; }
    }
    draw(); keep(); if (dirty()) say(lost ? 'Your unsaved words are back. Pick your pictures and sounds again.' : 'Your unsaved work from last time is back.');
  } catch { say("Couldn't load your pages. Check your internet and reload."); }
})();
