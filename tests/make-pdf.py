#!/usr/bin/env python3
"""Markdown -> styled HTML -> PDF via headless Chrome. Needs `pip install markdown`."""
import markdown, subprocess, sys, pathlib, tempfile, os
ROOT = pathlib.Path(__file__).resolve().parent.parent
CHROME = os.environ.get('CHROME', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
CSS = """@page{size:A4;margin:16mm 14mm}body{font:11px/1.55 -apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#1a2433}
h1{font-size:22px;border-bottom:3px solid #0f766e;padding-bottom:6px;color:#0f766e}h2{font-size:15px;margin-top:20px;color:#0f766e;border-bottom:1px solid #d9e2ec;padding-bottom:3px}
h3{font-size:12.5px;margin-top:14px}table{border-collapse:collapse;width:100%;margin:8px 0;font-size:10px}th,td{border:1px solid #d9e2ec;padding:3px 6px;text-align:left;vertical-align:top}
th{background:#eef6f5}code{background:#f1f5f9;padding:1px 4px;border-radius:3px;font-size:10px}pre{background:#f1f5f9;padding:8px;border-radius:5px;overflow:auto;white-space:pre-wrap}
pre code{background:none;padding:0}blockquote{border-left:4px solid #e0a100;background:#fff8e6;margin:8px 0;padding:6px 10px}tr{page-break-inside:avoid}h2,h3{page-break-after:avoid}
.part{page-break-before:always}"""
def render(files, out, title):
    parts = []
    for i, f in enumerate(files):
        h = markdown.markdown((ROOT / f).read_text(), extensions=['tables', 'fenced_code'])
        parts.append(f'<div class="{"part" if i else ""}">{h}</div>')
    html = f'<!doctype html><meta charset="utf-8"><title>{title}</title><style>{CSS}</style>' + ''.join(parts)
    with tempfile.TemporaryDirectory() as d:
        p = pathlib.Path(d) / 'doc.html'; p.write_text(html)
        subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--no-pdf-header-footer', f'--print-to-pdf={ROOT / out}', f'file://{p}'], check=True, capture_output=True)
    print('wrote', out)
render(['README.md', 'docs/USER_GUIDE.md', 'docs/API.md', 'docs/ARCHITECTURE.md', 'docs/QUESTION_BANK.md'], 'docs/NetPrep-Documentation.pdf', 'NetPrep Documentation')
render(['docs/TEST_REPORT.md'], 'docs/NetPrep-Test-Report.pdf', 'NetPrep Test Report')
