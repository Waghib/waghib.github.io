# Waghib Ahmad — Portfolio

[![Live site](https://img.shields.io/badge/Live-waghib.com-success)](https://waghib.com)
[![GitHub Last Commit](https://img.shields.io/github/last-commit/waghib/waghib.github.io)](https://github.com/waghib/waghib.github.io/commits/main)

Personal portfolio of **Waghib Ahmad** — software engineer working on scalable APIs,
database performance, and AI-powered automation.

**Live:** [waghib.com](https://waghib.com)

## Built With

- HTML5 / CSS3 / vanilla JavaScript (no framework, no build step)
- [AOS](https://michalsnik.github.io/aos/) 2.3.4 for scroll animations
- Hosted on [Netlify](https://netlify.com), DNS via Cloudflare

## Running Locally

```bash
git clone https://github.com/waghib/waghib.github.io.git
cd waghib.github.io
python3 -m http.server 8000   # or: npx serve .
```

Then open <http://localhost:8000>.

Opening `index.html` directly via `file://` also mostly works, but a local server is
recommended so relative asset paths and the theme-preference script behave correctly.

## Structure

```
index.html      all page markup (single page)
style.css       all styles, including light/dark theme variables
main.js         theme toggle, nav, marquee, project cards, text rotation
src/            images (webp/png), icons, svg, CV
sitemap.xml     search engine sitemap
robots.txt      crawler directives
```

## Get in Touch

- Email: waghibahmad30@gmail.com
- LinkedIn: [waghibahmad](https://www.linkedin.com/in/waghibahmad/)
- GitHub: [waghib](https://github.com/waghib)

## License

[MIT](LICENSE)
