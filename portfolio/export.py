#!/usr/bin/env python3
"""Produce an editable offline portfolio and a source archive."""
import argparse
import base64
import mimetypes
from pathlib import Path
import re
import zipfile

ROOT = Path(__file__).resolve().parent
HTML_NAME = 'Eumo_Individual_Portfolio_Editable.html'
ZIP_NAME = 'Eumo_Individual_Portfolio.zip'


def data_uri(path: str) -> str:
    asset = ROOT / path
    mime = mimetypes.guess_type(asset.name)[0] or 'application/octet-stream'
    return f'data:{mime};base64,' + base64.b64encode(asset.read_bytes()).decode('ascii')


def standalone() -> str:
    page = (ROOT / 'index.html').read_text(encoding='utf-8')
    css = (ROOT / 'style.css').read_text(encoding='utf-8')
    script = (ROOT / 'portfolio.js').read_text(encoding='utf-8')
    walkthrough = (ROOT / 'walkthrough.js').read_text(encoding='utf-8')
    css = re.sub(r'url\("(assets/[^"]+)"\)', lambda match: f'url("{data_uri(match[1])}")', css)
    page = re.sub(r'(src|href)="(assets/[^"]+)"', lambda match: f'{match[1]}="{data_uri(match[2])}"', page)
    page = page.replace('<link rel="stylesheet" href="style.css">', f'<style>\n{css}</style>')
    page = page.replace('<body>', '<body data-local-editor>')
    page = page.replace('<script defer src="walkthrough.js" data-walkthrough-script></script>',
                        f'<script data-walkthrough-script>\n{walkthrough}</script>')
    return page.replace('<script defer src="portfolio.js"></script>', f'<script>\n{script}</script>')


def export(destination: Path) -> None:
    destination.mkdir(parents=True, exist_ok=True)
    html = destination / HTML_NAME
    html.write_text(standalone(), encoding='utf-8')
    with zipfile.ZipFile(destination / ZIP_NAME, 'w', zipfile.ZIP_DEFLATED) as archive:
        archive.write(html, HTML_NAME)
        archive.write(ROOT / 'README.md', 'README.md')
        for path in sorted(ROOT.rglob('*')):
            if path.is_file() and '__pycache__' not in path.parts:
                archive.write(path, 'portfolio/' + path.relative_to(ROOT).as_posix())
        assert archive.testzip() is None
    print(html)
    print(destination / ZIP_NAME)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('destination', type=Path)
    export(parser.parse_args().destination)
