"""Makes the page of every project in work/. Change the words here, then run: python3 tools/make_pages.py"""
import html, pathlib, re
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
top = re.search(r'<header class="top">.*?</header>', (ROOT / 'index.html').read_text(), re.S)[0].replace('href="#', 'href="../#').replace('href="about', 'href="../about').replace('href="contact', 'href="../contact')
def img(f, alt, lazy=True):
    w, h = size(f); return f'<img {"loading=lazy " if lazy else ""}src="../assets/work/{f}" width="{w}" height="{h}" alt="{e(alt)}">'
for i, p in enumerate(P):
    n = P[(i + 1) % len(P)]
    if p.get('film'): show = f'<div class="shot film"><video src="../assets/work/{p["film"]}" poster="../assets/work/{p["still"]}" muted loop playsinline controls preload="metadata" aria-label="A short film of {e(p["name"])}"></video></div>'
    elif p.get('pic'): show = f'<div class="shot">{img(p["pic"], p["name"], False)}</div>'
    elif p.get('term'): show = f'<pre class="term" tabindex="0">{e(p["term"])}</pre>'
    else: show = ''
    pics = ''.join(f'<figure><div class="shot">{img(f, t)}</div><figcaption>{e(t)}</figcaption></figure>' for f, t in p['pics'])
    out = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(p["name"])}, by Diwas Khanal</title>
<meta name="description" content="{e(p["lead"])}">
<meta name="theme-color" content="#e5e6e3">
<link rel="canonical" href="https://diwaskhanal.com.np/work/{p["slug"]}.html">
<link rel="icon" href="../assets/art/icon.png">
<link rel="stylesheet" href="../style.css">
</head>
<body class="page">
{top}
<main>
  <div class="intro">
    <img class="stamp" src="../assets/art/tile-{p["tile"]}.webp" alt="">
    <div><h1>{e(p["name"])}</h1><p class="lead">{e(p["lead"])}</p>
    <p class="go"><a class="btn" href="https://github.com/diwaskhanal/{p["repo"]}">See the code</a> <span class="with">{e(p["made"])}</span></p></div>
  </div>
  {show}
  <div class="tell">{''.join(f"<section><h2>{e(a)}</h2><p>{e(b)}</p></section>" for a, b in p["body"])}</div>
  {f'<div class="pics">{pics}</div>' if pics else ''}
  {f'<p class="with note">{e(p["note"])}</p>' if p["note"] else ''}
  <nav class="next" aria-label="More projects"><a href="../#work">All my work</a><a class="on" href="{n["slug"]}.html"><span>Next</span><b>{e(n["name"])}</b><img src="../assets/art/tile-{n["tile"]}.webp" alt=""></a></nav>
</main>
<script src="../script.js" defer></script>
</body>
</html>
'''
    (ROOT / 'work' / f'{p["slug"]}.html').write_text(re.sub(r'\n\s*\n', '\n', out))
print(len(P), 'pages')
