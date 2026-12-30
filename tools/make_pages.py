"""Makes every page except admin.html. Change the words here, then run: python3 tools/make_pages.py"""
import html, json, pathlib, re
from struct import unpack
ROOT = pathlib.Path(__file__).resolve().parent.parent
P = [
 dict(slug='fleet-ops', repo='fleetops', name='Fleet Ops', tile='burst', film='fleet.mp4', still='fleet-overview.webp',
  lead='A website for transport companies, from the first booking to the last invoice.',
  body=[('What it does', 'Customers book online and see the price at once. The office approves the trip, and the best free vehicle and driver are already chosen. The driver follows the stops on a phone, and the invoice is ready at the end.'),
        ('The hard part', 'Many companies share one installation and must never see each other. Every page runs with the rights of the person signed in, so the rules sit in the data and not only in the menu. Owners can also make their own roles with 15 switches.'),
        ('No double bookings', 'One check looks at trips, workshop times and driving licences. It runs when a customer books, when the office approves and again when the trip starts.')],
  pics=[('fleet-map.webp', 'The live map: find a vehicle by plate or driver'), ('fleet-booking.webp', 'Booking: times first, so a busy vehicle cannot be chosen'), ('fleet-approvals.webp', 'Approvals: a free vehicle and driver are already picked')],
  made='Odoo 19, Python, PostgreSQL, Docker', note='All people, companies and numbers in the film and pictures are made up.'),
 dict(slug='pipeline', repo='fleetops-pipeline', name='Fleet Ops pipeline', tile='chips', pic='pipe.webp',
  lead='Everything needed to test, release, watch and back up Fleet Ops.',
  body=[('Releases that undo themselves', 'A backup is taken first. Then the new version starts, and a script opens the real pages to see if they work. If they do not, the old version and the backup are put back.'),
        ('Backups that are proven', 'A backup you never tried is only a hope. The drill restores the newest one into a new database, opens it with Odoo and compares every uploaded file.'),
        ('Tests before anything ships', 'All 202 Fleet Ops tests run on the exact image that will be released, followed by a scan for known security holes.')],
  pics=[], made='GitHub Actions, Docker, Caddy, Prometheus, Grafana', note='The red in the picture is real: it shows visitors who got the "back soon" page during four test releases in a row.'),
 dict(slug='log-watch', repo='log-watch', name='log-watch', tile='rain', film='log-demo.mp4', still='log.webp',
  lead='Reads server logs and spots attacks while they happen.',
  body=[('What it does', 'It understands SSH logins, web servers, PostgreSQL and Odoo. It catches password guessing, scanning and injection, and sends an alert. It only watches: it never blocks anyone.'),
        ('How well it works', 'I made 20 days of sample logs with every attack labelled. It found all 520 clear attacks, and 81 of 160 that were slow, small or hidden on purpose. There were about four false alarms a day.'),
        ('What it misses', 'Very slow page scans and some disguised injections get past it. The README lists them, because a security tool should say what it cannot see.')],
  pics=[('log.webp', 'The dashboard, with three weeks of alerts'), ('log-report.webp', 'A report made from the sample logs')],
  made='Python, with nothing else to install', note='All attacks and logs shown here are made up.'),
 dict(slug='old-scanner-rescue', repo='old-scanner-rescue', name='Old Scanner Rescue', tile='bands', film='scan-demo.mp4', still='scan-after.webp',
  lead='Saves boxes of family photos with a scanner its maker gave up on.',
  body=[('Why', 'It was made to get a Canon CanoScan LiDE 25, from the Windows Vista days, working on a newer Mac.'),
        ('What it does', 'Put several photos on the glass and press Scan. Each one is found, cut out, straightened, turned upright, numbered and saved. A horn tells you when to swap in the next ones.'),
        ('More than pictures', 'It can record somebody telling the story of a photo, read the writing on the back, and bring faded colours back. The originals are kept, and nothing leaves your computer.')],
  pics=[], made='Python, macOS', note='The pictures in the film are drawings made for it, not real photos.'),
 dict(slug='futsalktm', repo='futsalktm', name='FutsalKTM', tile='stars', pic='futsal.webp',
  lead='Find, compare and book futsal courts around the Kathmandu Valley.',
  body=[('What it does', 'Pick your area and see which courts are near, what they cost and which hours are free. Book, pay a deposit and get a receipt with a QR code. Court owners and admins have their own pages.'),
        ('Two people, one hour', 'If two people book the same hour at the same moment, the database accepts one and tells the other that the slot was just taken.')],
  pics=[('futsal-courts.webp', 'Courts with prices and distances'), ('futsal-details.webp', 'One court up close')],
  made='React, TypeScript, Supabase', note='A finished student project. The payments are pretend, and the courts are samples.'),
 dict(slug='movielog', repo='personal-movie-database', name='MovieLog', tile='spiral',
  term='======= MOVIELOG CLI =======\nYour personal movie logger. (2 movies loaded)\n\n  1.  Log a New Movie\n  2.  Browse \'To-Watch\' List\n  3.  View Stats Dashboard\n  4.  Search Your Collection\n  q.  Quit',
  lead='A diary of the films you watch, in your terminal.',
  body=[('What it does', 'Type a title and pick the film. The director, cast, genres and length are filled in for you, and you add a rating and notes.'),
        ('Files you own', 'Every film is one plain text file. You can read, edit or move your collection without this program.')],
  pics=[], made='Python, Markdown, TMDB', note=''),
 dict(slug='video-streamer', repo='java-video-streamer', name='Video streamer', tile='blocks',
  term='VideoServer starting on port 5001...\nVideoServer is running. Waiting for client connections...',
  lead='A server that sends video to many players at once.',
  body=[('What it does', 'The player shows a library of videos from a database. Click one and it streams from the server, with play, pause, seek and volume.'),
        ('How it works', 'The server gives every viewer their own thread from a pool and sends the video in small pieces over a plain socket.')],
  pics=[], made='Java, JavaFX, MySQL', note='A college project.'),
 dict(slug='shopeasy', repo='ShopEasy', name='ShopEasy', tile='weave',
  lead='A small online shop, built to learn how one works.',
  body=[('What it does', 'Browse and search products, fill a cart, sign up, check out and see past orders. The owner has a page to manage products, customers and orders.'),
        ('Its weak spots', 'The README lists them, such as trusting the browser with the price. It is for learning, not for real sales.')],
  pics=[], made='PHP, MySQL, JavaScript', note='The payments are pretend.'),
 dict(slug='dotfiles', repo='dotfiles', name='dotfiles', tile='herring',
  term='Ctrl+A  |        split side by side\nCtrl+A  -        split top and bottom\nCtrl+A  h j k l  resize the pane\nCtrl+A  m        zoom the pane, and back\nCtrl+A  r        load the settings again',
  lead='My terminal, the way I like it.',
  body=[('What is inside', 'Settings for Zsh, tmux and WezTerm: the prompt, colours, keys and a plain window without tabs.'),
        ('Easy to move', 'GNU Stow links everything into place on a new Mac and never overwrites a file.')],
  pics=[], made='Zsh, tmux, WezTerm, GNU Stow', note=''),
]
def size(f):
    b = (ROOT / 'assets/work' / f).read_bytes()[:40]
    if b[12:16] == b'VP8 ': return unpack('<HH', b[26:30])
    if b[12:16] == b'VP8X': return tuple(int.from_bytes(b[i:i+3], 'little') + 1 for i in (24, 27))
    n = int.from_bytes(b[21:25], 'little'); return (n & 0x3fff) + 1, (n >> 14 & 0x3fff) + 1
e = html.escape
CARD = {  # the short words on the home and Work pages
 'fleet-ops': 'A website for transport companies: book online, plan the trip, deliver, send the invoice.',
 'pipeline': 'Tests, releases, watches and backs up Fleet Ops. A bad release undoes itself.',
 'log-watch': 'Reads server logs and spots attacks while they happen.',
 'old-scanner-rescue': 'Gets an unsupported scanner working again, then finds, cuts and repairs every old photo.',
 'futsalktm': 'Find and book futsal courts around the Kathmandu Valley.',
 'movielog': 'A film diary in the terminal, kept as plain text.',
 'video-streamer': 'A server that sends video to many players at once.',
 'shopeasy': 'A practice online shop with a cart and an admin page.',
 'dotfiles': 'My terminal, the way I like it.'}
STILL = {'fleet-ops': 'fleet-overview.webp', 'log-watch': 'log-report.webp'}  # their films start on an empty screen
SITE = json.loads((ROOT / 'content/site.json').read_text())
MENU = [('work', 'Work', 'work.html'), ('posters', 'Posters', 'posters.html'), ('about', 'About', 'about.html'), ('contact', 'Contact', 'contact.html')]

def top(r='', here=''):
    links = ''.join(f'\n    <a href="{r}{u}" data-show="{k}"{" aria-current=page" if k == here else ""}>{n}</a>' for k, n, u in MENU)
    return f"""<a class="skip" href="#main">Skip to the page</a>
<header class="top">
  <a class="mark" href="{r or './'}">Diwas Khanal</a>
  <button class="burger" aria-expanded="false" aria-controls="menu">Menu</button>
  <nav id="menu" aria-label="Main">{links}
  </nav>
</header>"""

def foot(r=''):
    links = ''.join(f'<li data-show="{k}"><a href="{r}{u}">{n}</a></li>' for k, n, u in MENU)
    return f"""<footer class="foot">
  <div class="cols">
    <div class="sum"><p class="name">Diwas Khanal</p><p>Web apps, the systems that keep them running, and posters. Based in Kathmandu, Nepal.</p></div>
    <div><h2>Pages</h2><ul class="pages"><li><a href="{r or './'}">Home</a></li>{links}</ul></div>
    <div><h2>Find me</h2><ul><li><a href="mailto:diwaskhanal@pm.me">diwaskhanal@pm.me</a></li><li><a href="https://github.com/diwaskhanal">GitHub</a></li><li><a href="https://www.linkedin.com/in/diwaskhanal">LinkedIn</a></li></ul></div>
    <img src="{r}assets/art/ufo.webp" alt="" aria-hidden="true" loading="lazy">
  </div>
  <p class="base"><span>© 2026 Diwas Khanal</span> <a href="#main">Back to the top</a></p>
</footer>"""

def page(path, title, desc, main, here='', cls='page', extra='', scripts='', index=True, data=''):
    r = '../' * path.count('/'); url = '' if path == 'index.html' else path
    out = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#e5e6e3">
{f'<link rel="canonical" href="https://diwaskhanal.com.np/{url}">' if index else '<meta name="robots" content="noindex">'}
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="https://diwaskhanal.com.np/assets/art/share.jpg">
<link rel="icon" href="{r}assets/art/icon.png">
<link rel="preload" href="{r}assets/fonts/darker.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{r}style.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body class="{cls}"{data}>
{top(r, here)}
{extra}
<main id="main">
{main}
</main>
{foot(r)}
<script src="{r}script.js" defer></script>{scripts}
</body>
</html>
"""
    (ROOT / path).parent.mkdir(exist_ok=True); (ROOT / path).write_text(re.sub(r'\n\s*\n', '\n', out))

def img(f, alt, r='', lazy=True):
    w, h = size(f); return f'<img {"loading=lazy " if lazy else ""}src="{r}assets/work/{f}" width="{w}" height="{h}" alt="{e(alt)}">'
def look(p):
    if p['slug'] in STILL: return img(STILL[p['slug']], p['name'])
    if p['slug'] == 'old-scanner-rescue': return f'<video src="assets/work/{p["film"]}" muted loop playsinline preload="metadata" aria-label="A short film of {e(p["name"])}"></video>'
    if p.get('film'): return f'<video src="assets/work/{p["film"]}" poster="assets/work/{p["still"]}" muted loop playsinline preload="none" aria-label="A short film of {e(p["name"])}"></video>'
    if p.get('pic'): return img(p['pic'], p['name'])
    if p.get('term'): return f'<pre aria-hidden="true">{e(p["term"])}</pre>'
    return f'<img class="art" loading="lazy" src="assets/art/tile-{p["tile"]}.webp" alt="">'
def card(p, home=False):
    c = SITE['projects'].get(p['slug'], {}); off = not c.get('show', True) or (home and not c.get('home'))
    return f"""    <article class="card" data-p="{p['slug']}"{' hidden' if off else ''}>
      <div class="shot">{look(p)}</div>
      <h3><a href="work/{p['slug']}.html">{e(p['name'])}</a></h3>
      <p>{e(CARD[p['slug']])}</p>
      <p class="with">{e(p['made'])}</p>
    </article>
"""
def poster(p, home=False):
    return f'    <button class="poster"{" hidden" if not p["show"] or (home and not p["home"]) else ""}><img loading="lazy" src="{p["file"]}" alt="{e(p["title"])}"><span>{e(p["title"])}</span></button>\n'

cards = lambda home: ''.join(card(p, home) for p in P)
wall = lambda home: ''.join(poster(p, home) for p in SITE['posters'])
BIG = '<dialog class="big"><form method="dialog"><button>Close</button></form><img alt=""></dialog>'

page('index.html', 'Diwas Khanal: web apps, servers and posters', 'Diwas Khanal builds web apps and the systems that keep them running. Final-year computer science student in Kathmandu, Nepal.', f"""
  <section class="hero">
    <div class="ink" aria-hidden="true">
      <img src="assets/art/ink.webp" srcset="assets/art/ink-small.webp 900w, assets/art/ink.webp 1700w" sizes="(max-width: 800px) 100vw, 65vw" alt="">
      <canvas></canvas>
    </div>
    <div class="hello">
      <h1>Diwas<br>Khanal</h1>
      <p>I build web apps, and the systems that keep them running. I'm a final-year computer science student in Kathmandu.</p>
      <p class="go"><a class="btn" href="work.html" data-show="work">See my work</a> <a href="contact.html" data-show="contact">Contact me</a></p>
    </div>
  </section>
  <section class="part" data-show="work">
    <div class="head"><h2>Work</h2><a class="all" href="work.html">See all my work</a></div>
    <div class="cards home">
{cards(True)}    </div>
  </section>
  <section class="part" data-show="posters">
    <div class="head"><h2>Posters</h2><a class="all" href="posters.html">See all posters</a></div>
    <div class="wall home">
{wall(True)}    </div>
  </section>
  <section class="part" id="notebook" hidden>
    <div class="head"><h2>Notebook</h2></div>
    <ul class="rooms"></ul>
  </section>
  <section class="part short" data-show="about">
    <h2>About</h2>
    <div>
      <p class="lead">I'm a final-year student who builds web apps, looks after servers and draws with a pen. Most of my projects start with a real problem.</p>
      <p class="go"><a class="btn" href="about.html">More about me</a></p>
    </div>
  </section>
""", cls='front', extra='<img class="rocket" src="assets/art/rocket.webp" alt="" aria-hidden="true">', scripts='\n' + BIG)

page('work.html', 'Work, by Diwas Khanal', 'Every project by Diwas Khanal: web apps, servers, security and small tools.', f"""
  <div class="head first"><h1>Work</h1><p class="lead">Everything I've built, the bigger projects first. Open one to see how it works.</p></div>
  <div class="cards">
{cards(False)}  </div>
""", 'work')
page('posters.html', 'Posters, by Diwas Khanal', 'Posters by Diwas Khanal.', f"""
  <div class="head first"><h1>Posters</h1><p class="lead">Press one to see it large.</p></div>
  <div class="wall">
{wall(False)}  </div>
""", 'posters', scripts='\n' + BIG)

bio = ''.join(f'<p>{e(x, quote=False)}</p>' for x in SITE['about'].strip().split('\n\n'))
page('about.html', 'About Diwas Khanal', 'Final-year computer science student in Kathmandu. Web apps, the systems that keep them running, and posters.', f"""
  <h1>About me</h1>
  <div class="me">
    <div class="bio" id="bio">{bio}</div>
    <aside class="now">
      <h2>Right now</h2>
      <dl>
        <div><dt>Studying</dt><dd>B.Sc. CSIT, final year, St. Lawrence College</dd></div>
        <div><dt>Working on</dt><dd><a href="work/fleet-ops.html">Fleet Ops</a>, built with Odoo 19</dd></div>
        <div><dt>Based in</dt><dd>Kathmandu, Nepal</dd></div>
      </dl>
      <a class="btn" href="contact.html" data-show="contact">Contact me</a>
    </aside>
  </div>
  <img class="strip" src="assets/art/ink-small.webp" srcset="assets/art/ink-small.webp 900w, assets/art/ink.webp 1700w" sizes="100vw" width="900" height="806" alt="A pen drawing by Diwas: black shapes, stars and small patterns, with a few red marks">
  <section class="line">
    <h2>So far</h2>
    <ol>
      <li><span>2026</span><div><h3>Web development internship</h3><p>Building with Odoo 19.</p></div></li>
      <li><span>2025 to 2026</span><div><h3>President, Lawrence IT Club</h3><p>Ran workshops and events at St. Lawrence College.</p></div></li>
      <li><span>2025</span><div><h3>Linux system administration</h3><p>40 hours of hands-on training at Wepro Technology.</p></div></li>
      <li><span>Until 2027</span><div><h3>B.Sc. CSIT, Tribhuvan University</h3><p>Final year, at St. Lawrence College, Kathmandu.</p></div></li>
    </ol>
  </section>
  <section class="line">
    <h2>What I use</h2>
    <div class="uses">
      <div><h3>Web apps</h3><p>Python, Odoo, PostgreSQL, JavaScript, React</p></div>
      <div><h3>Keeping them running</h3><p>Linux, Docker, GitHub Actions, Prometheus, Grafana</p></div>
    </div>
  </section>
""", 'about')

page('contact.html', 'Contact Diwas Khanal', 'Send Diwas Khanal a message about work, a project or a poster.', """
  <div class="reach">
    <div class="side">
      <h1>Contact</h1>
      <p class="lead">Have a job, a project or a question? Fill in the form and I'll write back.</p>
      <ul class="ways">
        <li><span>Email</span><a href="mailto:diwaskhanal@pm.me">diwaskhanal@pm.me</a> <button type="button" class="copy" data-copy="diwaskhanal@pm.me">Copy</button></li>
        <li><span>GitHub</span><a href="https://github.com/diwaskhanal">github.com/diwaskhanal</a></li>
        <li><span>LinkedIn</span><a href="https://www.linkedin.com/in/diwaskhanal">linkedin.com/in/diwaskhanal</a></li>
        <li><span>Place</span>Kathmandu, Nepal</li>
      </ul>
    </div>
    <form class="write" id="write">
      <h2>Send me a message</h2>
      <div class="pair">
        <label>Name<input type="text" name="name" autocomplete="name" maxlength="100" placeholder="Your name" required></label>
        <label>Email<input type="email" name="email" autocomplete="email" maxlength="200" placeholder="you@example.com" required></label>
      </div>
      <fieldset><legend>What is it about?</legend>
        <label><input type="radio" name="about" value="A job" checked><span>A job</span></label>
        <label><input type="radio" name="about" value="A project"><span>A project</span></label>
        <label><input type="radio" name="about" value="A poster"><span>A poster</span></label>
        <label><input type="radio" name="about" value="Something else"><span>Something else</span></label>
      </fieldset>
      <label>Message<textarea name="message" rows="7" maxlength="5000" placeholder="Write your message here" required></textarea></label>
      <input class="trap" type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true">
      <button class="btn">Send message</button>
      <p class="said" role="status"></p>
    </form>
  </div>
""", 'contact')

page('content/page-template.html', '__TITLE__', '__INTRO__', '', scripts='')
t = (ROOT / 'content/page-template.html').read_text().replace('href="../"', 'href="./"').replace('../', '').replace('content/page-template.html', '__SLUG__.html').replace('<body class="page">', '<body class="page" data-page="__SLUG__">').replace('<main id="main">', '<main id="main"><h1>__TITLE__</h1>').replace('<script src="script.js" defer></script>', '<script src="script.js" defer></script>\n<script src="page.js" defer></script>')
(ROOT / 'content/page-template.html').write_text(t)
page('preview.html', 'Preview', 'Preview', '', index=False, scripts='\n<script src="page.js" defer></script>')
(ROOT / 'projects.html').write_text('<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Diwas Khanal</title><link rel="canonical" href="https://diwaskhanal.com.np/work.html"><meta http-equiv="refresh" content="0; url=work.html"><a href="work.html">This page moved</a></html>\n')

for i, p in enumerate(P):
    n = P[(i + 1) % len(P)]; r = '../'
    if p.get('film'): show = f'<div class="shot film"><video src="../assets/work/{p["film"]}"{"" if p["slug"] == "old-scanner-rescue" else f""" poster="../assets/work/{p["still"]}" """} muted loop playsinline controls preload="metadata" aria-label="A short film of {e(p["name"])}"></video></div>'
    elif p.get('pic'): show = f'<div class="shot">{img(p["pic"], p["name"], r, False)}</div>'
    elif p.get('term'): show = f'<pre class="term" tabindex="0">{e(p["term"])}</pre>'
    else: show = ''
    pics = ''.join(f'<figure><div class="shot">{img(f, t, r)}</div><figcaption>{e(t)}</figcaption></figure>' for f, t in p['pics'])
    if p['slug'] == 'old-scanner-rescue': pics = f'<figure><div class="shot compare" style="--at:50%">{img("scan-after.webp", "A sample picture after repair, with strong colours", r)}{img("scan-before.webp", "The same picture before, faded and dusty", r).replace("<img ", "<img class=before ")}<input type="range" min="0" max="100" value="50" aria-label="Slide between before and after"></div><figcaption>Before and after. Drag to compare.</figcaption></figure>'
    page(f'work/{p["slug"]}.html', f'{e(p["name"])}, by Diwas Khanal', e(p['lead']), f"""
  <p class="crumb"><a href="../work.html">All work</a></p>
  <div class="intro">
    <img class="stamp" src="../assets/art/tile-{p["tile"]}.webp" alt="">
    <div><h1>{e(p["name"])}</h1><p class="lead">{e(p["lead"])}</p>
    <p class="go"><a class="btn" href="https://github.com/diwaskhanal/{p["repo"]}">See the code</a> <span class="with">{e(p["made"])}</span></p></div>
  </div>
  {show}
  <div class="tell">{''.join(f"<section><h2>{e(a)}</h2><p>{e(b)}</p></section>" for a, b in p["body"])}</div>
  {f'<div class="pics">{pics}</div>' if pics else ''}
  {f'<p class="with note">{e(p["note"])}</p>' if p["note"] else ''}
  <nav class="next" aria-label="More projects"><a href="../work.html">All my work</a><a class="on" href="{n["slug"]}.html"><span>Next</span><b>{e(n["name"])}</b><img src="../assets/art/tile-{n["tile"]}.webp" alt=""></a></nav>
""", 'work')
print(len(P), 'project pages')
