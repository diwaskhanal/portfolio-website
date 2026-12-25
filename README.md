# Portfolio website

My personal website, live at **[diwaskhanal.com.np](https://diwaskhanal.com.np)**.

It is plain HTML and CSS, with no framework and no build step. The typing effect on the home page uses
[Typed.js](https://github.com/mattboldt/typed.js).

| File | What it is |
| --- | --- |
| `index.html` | Home page |
| `about.html`, `projects.html`, `contact.html` | The other pages |
| `style.css` | The look of every page |
| `images/` | Pictures and icons |
| `CNAME` | Tells GitHub Pages which web address to use. Do not delete it |

## Change it

```bash
git clone https://github.com/diwaskhanal/portfolio-website.git
cd portfolio-website
python3 -m http.server 8000
```

Open <http://localhost:8000> to see it. GitHub Pages updates the live site a minute or two after a push.
