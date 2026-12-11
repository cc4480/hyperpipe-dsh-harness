#!/usr/bin/env python3
"""Render docs/*.md into branded static HTML under site/docs/."""
import re, shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
OUT = ROOT / "site" / "docs"

TEMPLATE = """<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} — Anything</title>
<style>
:root{{--ink:#0B0F14;--panel:#10161D;--signal:#3DF5A3;--fog:#E8EEF4;--muted:#8A9AA8;--line:rgba(255,255,255,.08)}}
*{{box-sizing:border-box}} body{{margin:0;background:var(--ink);color:var(--fog);font:15px/1.65 "Inter","Segoe UI",system-ui,sans-serif}}
.wrap{{max-width:900px;margin:0 auto;padding:0 28px}}
header{{border-bottom:1px solid var(--line);background:rgba(11,15,20,.9);position:sticky;top:0;backdrop-filter:blur(10px)}}
nav{{display:flex;gap:20px;align-items:center;height:60px;font-size:14px}}
nav a{{color:var(--muted);text-decoration:none}} nav a:hover{{color:var(--fog)}}
.brand{{display:flex;gap:9px;align-items:center;color:var(--fog);font-weight:600;margin-right:auto}}
.brand svg{{width:24px;height:24px}}
main{{padding:44px 0 80px}}
h1{{letter-spacing:-.02em}} h2{{letter-spacing:-.01em;margin-top:2em}}
a{{color:var(--signal)}} code{{background:#161E27;padding:.12em .35em;border-radius:4px;font-size:.92em}}
pre{{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:16px;overflow:auto}}
pre code{{background:none;padding:0}}
table{{border-collapse:collapse;width:100%;margin:1em 0;font-size:14px}} th,td{{border:1px solid var(--line);padding:8px 10px;text-align:left}} th{{background:var(--panel)}}
blockquote{{margin:1em 0;padding:.4em 1em;border-left:3px solid var(--signal);color:var(--muted)}}
img{{max-width:100%}}
footer{{border-top:1px solid var(--line);padding:24px 0;color:var(--muted);font-size:13px}}
</style></head><body>
<header><div class="wrap"><nav>
<a class="brand" href="/site/index.html"><svg viewBox="0 0 512 512"><g stroke="#3DF5A3" stroke-width="44" stroke-linecap="round"><line x1="256" y1="256" x2="256" y2="106"/><line x1="256" y1="256" x2="386" y2="181"/><line x1="256" y1="256" x2="386" y2="331"/><line x1="256" y1="256" x2="256" y2="406"/><line x1="256" y1="256" x2="126" y2="331"/><line x1="256" y1="256" x2="126" y2="181"/></g></svg>anything</a>
<a href="/site/docs/index.html">Overview</a><a href="/site/docs/quickstart.html">Quickstart</a><a href="/site/docs/apps/README.html">Apps</a><a href="/site/docs/use-cases.html">Use cases</a><a href="/site/docs/autonomy.html">Autonomy</a><a href="/site/index.html">Landing</a>
</nav></div></header>
<main class="wrap">{body}</main>
<footer class="wrap">Anything · the open-source capability layer for agents · powered by DSH</footer>
</body></html>"""

def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")

def inline(s):
    codes = []
    def keep(m):
        codes.append(m.group(1)); return "\x00%d\x00" % (len(codes) - 1)
    s = re.sub(r"`([^`]+)`", keep, s)
    s = re.sub(r"!\[([^\]]*)\]\(([^)]+)\)", r'<img alt="\1" src="\2">', s)
    s = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r'<a href="\2">\1</a>', s)
    s = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"(?<![\w*])\*([^*]+)\*(?![\w*])", r"<em>\1</em>", s)
    for i, code in enumerate(codes):
        s = s.replace("\x00%d\x00" % i, "<code>" + esc(code) + "</code>")
    return s

def render_md(text):
    lines = text.splitlines()
    out, i = [], 0
    para = []
    def flush():
        if para:
            out.append("<p>" + inline(" ".join(para).strip()) + "</p>")
            para.clear()
    while i < len(lines):
        line = lines[i]
        if line.startswith("```"):
            flush(); lang = line[3:].strip(); buf = []; i += 1
            while i < len(lines) and not lines[i].startswith("```"):
                buf.append(lines[i]); i += 1
            out.append('<pre><code class="language-%s">%s</code></pre>' % (lang, esc("\n".join(buf))))
            i += 1; continue
        if line.strip().startswith("<"):
            flush(); buf = [line]; i += 1
            while i < len(lines) and lines[i].strip() and lines[i].strip().startswith("<"):
                buf.append(lines[i]); i += 1
            out.append("\n".join(buf)); continue
        if re.match(r"^#{1,6}\s", line):
            flush(); level = len(line) - len(line.lstrip("#")); out.append("<h%d>%s</h%d>" % (level, inline(line[level:].strip()), level)); i += 1; continue
        if re.match(r"^\s*---\s*$", line):
            flush(); out.append("<hr>"); i += 1; continue
        if line.strip().startswith(">"):
            flush(); buf = []
            while i < len(lines) and lines[i].strip().startswith(">"):
                buf.append(lines[i].strip()[1:].strip()); i += 1
            out.append("<blockquote>%s</blockquote>" % render_md("\n".join(buf))); continue
        if re.match(r"^\s*[-*]\s+", line):
            flush(); items = []
            while i < len(lines) and re.match(r"^\s*[-*]\s+", lines[i]):
                items.append(re.sub(r"^\s*[-*]\s+", "", lines[i])); i += 1
            out.append("<ul>" + "".join("<li>%s</li>" % inline(x) for x in items) + "</ul>"); continue
        if re.match(r"^\s*\d+\.\s+", line):
            flush(); items = []
            while i < len(lines) and re.match(r"^\s*\d+\.\s+", lines[i]):
                items.append(re.sub(r"^\s*\d+\.\s+", "", lines[i])); i += 1
            out.append("<ol>" + "".join("<li>%s</li>" % inline(x) for x in items) + "</ol>"); continue
        if "|" in line and i + 1 < len(lines) and re.match(r"^\s*\|[\s:|-]+\|\s*$", lines[i + 1]):
            flush(); header = [c.strip() for c in line.strip().strip("|").split("|")]; i += 2; rows = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                rows.append([c.strip() for c in lines[i].strip().strip("|").split("|")]); i += 1
            out.append("<table><thead><tr>" + "".join("<th>%s</th>" % inline(c) for c in header) + "</tr></thead><tbody>" +
                       "".join("<tr>" + "".join("<td>%s</td>" % inline(c) for c in row) + "</tr>" for row in rows) + "</tbody></table>"); continue
        if not line.strip():
            flush(); i += 1; continue
        para.append(line.strip()); i += 1
    flush()
    return "\n".join(out)

def convert(md_path: Path, out_path: Path):
    text = md_path.read_text()
    text = re.sub(r'\]\((?!https?://|/|#)([^)]+)\.md(#[^)]*)?\)',
                  lambda m: "](" + m.group(1) + ".html" + (m.group(2) or "") + ")", text)
    text = text.replace('src="../brand/', 'src="/brand/').replace('src="../../brand/', 'src="/brand/')
    body = render_md(text)
    title = re.search(r"^#\s+(.+)$", text, re.M)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(TEMPLATE.format(title=title.group(1) if title else "Docs", body=body))

if OUT.exists(): shutil.rmtree(OUT)
for md in list(DOCS.glob("*.md")) + list((DOCS / "apps").glob("*.md")):
    rel = md.relative_to(DOCS).with_suffix(".html")
    convert(md, OUT / rel)
print("rendered", len(list(OUT.rglob("*.html"))), "pages into", OUT)
