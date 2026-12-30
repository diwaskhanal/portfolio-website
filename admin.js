const $ = q => document.querySelector(q), API = 'https://api.github.com/repos/diwaskhanal/portfolio-website/contents/content/writing.json';
let data = { show: false, posts: [] }, open = null, dirty = false;
const say = t => { $('#say').textContent = t; };
const json = () => JSON.stringify(data, null, 2) + '\n';
$('#key').value = sessionStorage.getItem('gh') || '';
function list() {
  $('#show').checked = data.show;
  $('#list').replaceChildren(...data.posts.map(p => {
    const li = document.createElement('li'), d = document.createElement('div'), s = document.createElement('small'), b = document.createElement('button');
    d.textContent = p.title; s.textContent = `${p.date}, ${p.published ? 'published' : 'draft'}`; d.append(s); b.textContent = 'Edit'; b.onclick = () => edit(p); li.append(d, b); return li;
  }));
}
function edit(p) { open = p; $('#edit').hidden = false; $('#remove').hidden = !p; $('#title').value = p?.title || ''; $('#date').value = p?.date || new Date().toLocaleDateString('en-CA'); $('#text').value = p?.text || ''; $('#published').checked = p?.published || false; $('#title').focus(); }
const shut = () => { $('#edit').hidden = true; open = null; list(); };
$('#new').onclick = () => edit(null); $('#cancel').onclick = shut;
$('#show').onchange = e => { data.show = e.target.checked; dirty = true; say('Not saved yet.'); };
$('#edit').onsubmit = e => { e.preventDefault(); const p = { title: $('#title').value.trim(), date: $('#date').value, text: $('#text').value, published: $('#published').checked };
  open ? Object.assign(open, p) : data.posts.unshift(p); dirty = true; shut(); say('Kept here, but not on your site yet. Press Save to my site.'); };
$('#remove').onclick = () => { if (confirm(`Delete "${open.title}"?`)) { data.posts = data.posts.filter(p => p !== open); dirty = true; shut(); say('Not saved yet.'); } };
$('#file').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json()], { type: 'application/json' })); a.download = 'writing.json'; a.click(); say('Put this file in the content folder of your site.'); };
$('#save').onclick = async () => {
  if (!$('#edit').hidden) return say('Press Keep changes first.');
  const key = $('#key').value.trim(); if (!key) return say('Paste your GitHub key first.');
  const headers = { Authorization: 'Bearer ' + key, Accept: 'application/vnd.github+json' }; $('#save').disabled = true; say('Saving...');
  try {
    const now = await fetch(API, { headers, cache: 'no-store' }); if (!now.ok) throw now.status;
    const bytes = new TextEncoder().encode(json()); let bin = ''; bytes.forEach(b => { bin += String.fromCharCode(b); });
    const put = await fetch(API, { method: 'PUT', headers, body: JSON.stringify({ message: 'Update writing', content: btoa(bin), sha: (await now.json()).sha }) }); if (!put.ok) throw put.status;
    sessionStorage.setItem('gh', key); dirty = false; say('Saved. Your site updates in a minute or two.');
  } catch (e) { say(e === 401 || e === 403 || e === 404 ? "GitHub didn't accept that key. Check that it is for portfolio-website, with Contents set to Read and write." : "Couldn't save. Check your internet and try again."); }
  $('#save').disabled = false;
};
addEventListener('beforeunload', e => { if (dirty) e.preventDefault(); });
fetch('content/writing.json', { cache: 'no-store' }).then(r => r.json()).then(d => { data = d; list(); }).catch(() => say("Couldn't load your writing. Reload before you save anything."));
