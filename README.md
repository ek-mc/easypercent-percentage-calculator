# EasyPercent - Percentage Calculator

Live demo: https://easypercent.eu/


Simple, fast percentage calculator with instant updates (no submit buttons).

🌐 Live version: https://easypercent.eu

![EasyPercent Screenshot](./assets/screenshot.jpg)

## Features

- What is X% of Y
- X is what percent of Y
- Increase / Decrease (absolute + %)
- Add / Subtract percentage from a base value
- Instant calculations while typing

## Run locally

```bash
cd percent-calculator-live
python3 -m http.server 8787
```

Open: http://localhost:8787

## Deploy

This is a static HTML app (`index.html`), so it can be deployed to:

- GitHub Pages
- Netlify
- Vercel (static)
- Any basic web server

## License

This project is released under **CC0 1.0 Universal**. No copyright intended.

## Changelog

See [CHANGELOG.md](CHANGELOG.md).

## Support

For issues, use [GitHub Issues](https://github.com/ek-mc/easypercent-percentage-calculator/issues).

## Automation

This repository uses GitHub Actions workflows:
- `ci.yml`

### Local checks

No package installation or generated build is required for this static app. Run `node --test tests/*.test.cjs` to exercise the shipped inline calculator and static assets. Browser/clipboard smoke checks are verified separately.
