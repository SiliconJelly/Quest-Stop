"""Assemble a single offline demo from the readable source and local assets."""
import base64
from pathlib import Path
import sys

root = Path(__file__).resolve().parent
page = (root / 'index.html').read_text()
css = (root / 'app.css').read_text()
for name, mime in [('Atkinson.ttf', 'font/ttf'), ('riverside.png', 'image/png')]:
    encoded = base64.b64encode((root / 'assets' / name).read_bytes()).decode()
    css = css.replace('assets/' + name, f'data:{mime};base64,{encoded}')
page = page.replace('<link rel="stylesheet" href="app.css">', f'<style>{css}</style>')
for file in ['vendor/icons.js', 'vendor/qr.js', 'pass.js', 'signals.js', 'app.js']:
    script = (root / file).read_text().replace('</script>', r'<\/script>')
    page = page.replace(f'<script src="{file}"></script>', '<script>\n' + script + '\n</script>')
for license_file in ['vendor/LUCIDE-LICENSE', 'assets/OFL.txt', 'vendor/QR-LICENSE']:
    page += '\n<!--\n' + (root / license_file).read_text().replace('--', '—') + '\n-->'
Path(sys.argv[1] if len(sys.argv)>1 else 'Quest-Stop.html').write_text(page)
