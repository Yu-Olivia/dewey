#!/usr/bin/env python3
"""Builds the site into docs/ from pages/*.md and nav.md, with --wiki also the GitHub wiki pages into wiki/.

    python3 build.py
    python3 build.py --wiki [--raw-urls USER/REPO]
"""
import html
import os
import re
import shutil
import struct
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SITE = 'Dewey Data at Duke Economics'
FOOTER = 'Maintained by Olivia Yu'


def read(path):
    return open(path, encoding='utf-8').read()


def slug(text):
    """GitHub's heading rule: lowercase, keep letters, digits, _ and -, drop the rest, a hyphen per space."""
    plain = html.unescape(re.sub(r'<[^>]+>', '', text)).lower()
    return re.sub(r'[^\w\s-]', '', plain).replace(' ', '-')


def href(page):
    return 'index.html' if page == 'Home' else page.lower() + '.html'


def image_size(path):
    with open(path, 'rb') as f:
        head = f.read(26)
        if head[:8] == b'\x89PNG\r\n\x1a\n':
            return struct.unpack('>II', head[16:24])
        f.seek(2)
        while True:
            marker, size = struct.unpack('>HH', f.read(4))
            if marker in (0xFFC0, 0xFFC1, 0xFFC2):
                h, w = struct.unpack('>xHH', f.read(5))
                return w, h
            f.seek(size - 2, 1)


# ---------------------------------------------------------------- nav

def parse_nav(text):
    """[{'title', 'page' or None, 'children': [...]}] from nav.md."""
    entries = []
    for line in text.split('\n'):
        m = re.match(r'^(\s*)- (.*)$', line)
        if not m:
            continue
        link = re.match(r'\[([^\]]+)\]\(([^)]+)\)', m.group(2))
        entry = {'title': link.group(1) if link else m.group(2), 'page': link.group(2) if link else None, 'children': []}
        (entries[-1]['children'] if m.group(1) else entries).append(entry)
    return entries


def nav_pages(entries):
    out = []
    for e in entries:
        if e['page']:
            out.append(e['page'])
        out += nav_pages(e['children'])
    return out


# ---------------------------------------------------------------- blocks

FENCE = re.compile(r'^```')
ITEM = re.compile(r'^(\d+)\. |^- ')


def parse(lines):
    blocks = []
    para = []
    i = 0

    def flush():
        if para:
            blocks.append({'t': 'p', 'text': ' '.join(x.strip() for x in para)})
            del para[:]

    while i < len(lines):
        line = lines[i]
        st = line.strip()
        if not st:
            flush()
            i += 1
        elif FENCE.match(st):
            flush()
            j = i + 1
            while j < len(lines) and not FENCE.match(lines[j].strip()):
                j += 1
            blocks.append({'t': 'pre', 'lang': st[3:].strip(), 'text': '\n'.join(lines[i + 1:j])})
            i = j + 1
        elif st.startswith('$$') and st.endswith('$$') and len(st) > 4:
            flush()
            blocks.append({'t': 'math', 'text': st[2:-2].strip()})
            i += 1
        elif st.startswith('#'):
            flush()
            m = re.match(r'(#+)\s+(.*)', st)
            blocks.append({'t': 'h', 'level': len(m.group(1)), 'text': m.group(2)})
            i += 1
        elif st.startswith('>'):
            flush()
            j = i
            inner = []
            while j < len(lines) and lines[j].strip().startswith('>'):
                inner.append(re.sub(r'^\s*> ?', '', lines[j]))
                j += 1
            blocks.append({'t': 'quote', 'blocks': parse(inner)})
            i = j
        elif st.startswith('!['):
            flush()
            images = []
            j = i
            while j < len(lines) and lines[j].strip().startswith('!['):
                m = re.match(r'!\[([^\]]*)\]\(([^)]+)\)', lines[j].strip())
                images.append((m.group(1), m.group(2)))
                j += 1
            cap = None
            if j < len(lines) and re.match(r'^\*[^*].*\*$', lines[j].strip()):
                cap = lines[j].strip()[1:-1]
                j += 1
            blocks.append({'t': 'fig', 'images': images, 'cap': cap})
            i = j
        elif st.startswith('<!--'):
            # <!-- widths: wide 1.7 2.7 * -->: column widths of the next table, cm of 16
            flush()
            m = re.match(r'<!--\s*widths:\s*(.*?)\s*-->', st)
            if m:
                widths = m.group(1).split()
                blocks.append({'t': 'widths', 'wide': 'wide' in widths, 'cm': [w for w in widths if w != 'wide']})
            i += 1
        elif st.startswith('|'):
            flush()
            j = i
            while j < len(lines) and lines[j].strip().startswith('|'):
                j += 1
            split = lambda r: [c.strip().replace('\\|', '|') for c in re.split(r'(?<!\\)\|', r.strip().strip('|'))]
            rows = [split(r) for r in lines[i:j]]
            head = []
            if len(rows) > 1 and all(re.match(r'^:?-+:?$', c) for c in rows[1]):
                head, rows = rows[0], rows[2:]
            widths = blocks.pop() if blocks and blocks[-1]['t'] == 'widths' else None
            blocks.append({'t': 'table', 'head': head, 'rows': rows, 'widths': widths})
            i = j
        elif ITEM.match(st) and not line.startswith(' '):
            flush()
            ordered = st[0].isdigit()
            start = int(st.split('.')[0]) if ordered else 1
            items = []
            j = i
            while j < len(lines):
                st = lines[j].strip()
                if not lines[j].startswith(' ') and ITEM.match(st) and st[0].isdigit() == ordered:
                    m = ITEM.match(st)
                    body = [st[m.end():]]
                    j += 1
                    # continuation lines
                    while j < len(lines) and (lines[j].startswith('  ') or (not lines[j].strip() and j + 1 < len(lines) and lines[j + 1].startswith('  '))):
                        body.append(re.sub(r'^ {1,%d}' % m.end(), '', lines[j]))
                        j += 1
                    items.append(parse(body))
                elif not st and j + 1 < len(lines) and not lines[j + 1].startswith(' ') and ITEM.match(lines[j + 1].strip()) and lines[j + 1].strip()[0].isdigit() == ordered:
                    j += 1
                else:
                    break
            blocks.append({'t': 'list', 'ordered': ordered, 'start': start, 'items': items})
            i = j
        else:
            para.append(line)
            i += 1
    flush()
    return blocks


# ---------------------------------------------------------------- html

class Page:
    def __init__(self, name, pages, wiki=False):
        self.name, self.pages, self.wiki = name, pages, wiki
        self.h2 = []  # [(slug, text, [(slug, text), ...])]
        self.ids = set()
        self.charts = 0
        self.specs = []
        self.math = False

    def link(self, m):
        text, target = m.group(1), m.group(2)
        page, _, anchor = target.partition('#')
        if page in self.pages:
            target = href(page) + ('#' + anchor if anchor else '')
        elif target.startswith('#') or page == '':
            target = '#' + anchor
        return '<a href="%s">%s</a>' % (target, text)

    def inline(self, s):
        # code spans first
        codes = []
        def keep(m):
            codes.append('<code>%s</code>' % html.escape(m.group(0).strip('`').strip(), quote=False))
            return '\x00%d\x00' % (len(codes) - 1)
        def keep_math(m):
            # $...$ is set by KaTeX from the raw LaTeX; GitHub renders the same text itself.
            self.math = True
            codes.append('<span class="tex">%s</span>' % html.escape(m.group(1), quote=False))
            return '\x00%d\x00' % (len(codes) - 1)
        t = re.sub(r'``.+?``|`[^`]*`', keep, s)
        t = re.sub(r'(?<![\\$])\$([^$\n]+?)\$', keep_math, t)
        t = html.escape(t, quote=False).replace('&lt;br&gt;', '<br>')  # <br> is the one tag allowed, for table cells
        t = re.sub(r'\[([^\]]+)\]\(([^)\s]+)\)', self.link, t)
        t = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)
        t = re.sub(r'(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?!\w)', r'<em>\1</em>', t)
        return re.sub(r'\x00(\d+)\x00', lambda m: codes[int(m.group(1))], t)

    def ident(self, text):
        base = slug(text) or 'section'
        s, k = base, 1
        while s in self.ids:
            s, k = '%s-%d' % (base, k), k + 1
        self.ids.add(s)
        return s

    def render(self, b):
        t = b['t']
        if t == 'h':
            text = self.inline(b['text'])
            s = self.ident(text)
            if b['level'] == 2:
                self.h2.append((s, text, []))
            if b['level'] == 3 and self.h2:
                self.h2[-1][2].append((s, text))
            if b['level'] <= 3:
                return '<h%d id="%s"><a href="#%s">%s</a></h%d>' % (b['level'], s, s, text, b['level'])
            return '<h4 id="%s">%s</h4>' % (s, text)
        if t == 'p':
            return '<p>%s</p>' % self.inline(b['text'])
        if t == 'math':
            self.math = True
            return '<div class="tex">%s</div>' % html.escape(b['text'], quote=False)
        if t == 'pre' and b.get('lang') == 'algorithm':
            # algorithm box: a caption line, then one step per line, two spaces per level
            lines = b['text'].split('\n')
            steps = []
            for line in lines[1:]:
                if not line.strip():
                    continue
                depth = (len(line) - len(line.lstrip(' '))) // 2
                st = line.strip()
                if st.startswith('$$') and st.endswith('$$'):
                    self.math = True
                    steps.append('  <div class="tex">%s</div>' % html.escape(st[2:-2].strip(), quote=False))
                    continue
                text = self.inline(st)
                text = re.sub(r'^(for|if|else|end for|end if|return)\b', r'<b>\1</b>', text)
                text = re.sub(r'\bthen$', '<b>then</b>', text)
                steps.append('  <p class="d%d">%s</p>' % (depth, text))
            return '<div class="algorithm">\n<p class="caption">%s</p>\n%s\n</div>' % (self.inline(lines[0].strip()), '\n'.join(steps))
        if t == 'pre':
            return '<pre><code>%s</code></pre>' % html.escape(b['text'], quote=False)
        if t == 'fig':
            parts = []
            for alt, src in b['images']:
                path = os.path.join(ROOT, src)
                if not os.path.exists(path):
                    raise SystemExit('%s: missing image %s' % (self.name, src))
                w, h = image_size(path)
                parts.append('  <img src="%s" alt="%s" width="%d" height="%d" loading="lazy">' % (src, html.escape(alt, quote=True), w, h))
            # a chart when data/<name>.json exists, the picture as the fallback
            for k, (alt, src) in enumerate(b['images']):
                base = os.path.splitext(os.path.basename(src))[0]
                data = os.path.join(ROOT, 'data', base + '.json')
                if os.path.exists(data):
                    self.charts += 1
                    self.specs.append((base, read(data).strip()))
                    parts[k] = '  <div class="chart" data-name="%s">\n  %s\n  </div>' % (base, parts[k].strip())
            if b['cap']:
                parts.append('  <figcaption>%s</figcaption>' % self.inline(b['cap']))
            # two pictures side by side
            return '<figure%s>\n%s\n</figure>' % (' class="pair"' if len(b['images']) == 2 else '', '\n'.join(parts))
        if t == 'quote':
            inner = b['blocks']
            # note box: a bold title first
            m = inner and inner[0]['t'] == 'p' and re.match(r'\*\*(.+?)\*\*\s*(.*)', inner[0]['text'], re.S)
            if not m:
                return '<blockquote>\n%s\n</blockquote>' % '\n'.join(self.render(x) for x in inner)
            first = '<p><strong>%s</strong>%s</p>' % (self.inline(m.group(1)), '<br>' + self.inline(m.group(2)) if m.group(2) else '')
            return '<div class="note">\n%s\n</div>' % '\n'.join([first] + [self.render(x) for x in inner[1:]])
        if t == 'table':
            def cell(c):
                # bullets in a cell
                parts = [x.strip() for x in c.split('<br>')]
                if parts and all(x.startswith('- ') for x in parts if x):
                    return '<ul>%s</ul>' % ''.join('<li>%s</li>' % self.inline(x[2:]) for x in parts if x)
                return self.inline(c)
            def row(cells, tag):
                # group row: an italic first cell only
                if tag == 'td' and len(cells) > 1 and re.match(r'^\*[^*].*\*$', cells[0]) and not any(cells[1:]):
                    return '    <tr class="group"><td colspan="%d">%s</td></tr>' % (len(cells), self.inline(cells[0][1:-1]))
                return '    <tr>%s</tr>' % ''.join('<%s%s>%s</%s>' % (tag, ' scope="col"' if tag == 'th' else '', cell(c), tag) for c in cells)
            widths = b.get('widths')
            parts = ['<div class="table-wrap%s"><table%s>' % (' wide' if widths and widths['wide'] else '', ' style="table-layout: fixed"' if widths else '')]
            if widths:
                # cm of the report's 16 cm text width
                parts.append('  <colgroup>%s</colgroup>' % ''.join('<col%s>' % ('' if w == '*' else ' style="width: %.1f%%"' % (100 * float(w) / 16)) for w in widths['cm']))
            if any(b['head']):
                parts += ['  <thead>', row(b['head'], 'th'), '  </thead>']
            parts += ['  <tbody>'] + [row(r, 'td') for r in b['rows']] + ['  </tbody>', '</table></div>']
            return '\n'.join(parts)
        if t == 'list':
            tag = 'ol' if b['ordered'] else 'ul'
            attr = ' start="%d"' % b['start'] if b['ordered'] and b['start'] != 1 else ''
            items = ['  <li>%s</li>' % self.inner(item) for item in b['items']]
            return '<%s%s>\n%s\n</%s>' % (tag, attr, '\n'.join(items), tag)
        raise ValueError(t)

    def inner(self, blocks):
        """A list item: the first paragraph runs on without <p>."""
        parts = []
        for k, b in enumerate(blocks):
            if b['t'] == 'p' and k == 0:
                parts.append(self.inline(b['text']))
            else:
                parts.append(self.render(b))
        return '\n'.join(parts)


def sidebar(h2):
    """The contents of this page: one <details> per h2 with its h3 links, as on the handbook page."""
    rows = []
    for slug, text, subs in h2:
        link = '<a href="#%s">%s</a>' % (slug, text)
        if not subs:
            rows.append('        <li>%s</li>' % link)
            continue
        rows.append('        <li><details><summary>%s</summary>' % link)
        rows.append('          <ol>')
        rows += ['            <li><a href="#%s">%s</a></li>' % x for x in subs]
        rows.append('          </ol>')
        rows.append('        </details></li>')
    return '\n'.join(rows)


PAGE = '''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>%(site)s \u2014 %(title)s</title>
  <link rel="stylesheet" href="style.css">
%(scripts)s</head>
<body class="guide">
  <a class="skip" href="#main">Skip to content</a>

  <nav class="site-nav" aria-label="Site">
%(topnav)s
  </nav>

  <header class="profile">
    <p class="name"><a href="index.html">%(site)s</a></p>
  </header>

  <div class="guide-layout">
    <div class="guide-nav">
      <nav aria-label="Contents">
        <ol>
%(sidebar)s
        </ol>
      </nav>
%(aside)s    </div>

    <main id="main">
<h1>%(title)s</h1>
%(meta)s%(body)s
    </main>
  </div>

  <footer>%(footer)s</footer>
%(specs)s
  <script>
  // Adds a Copy button to every code block. It adds a control and nothing else:
  // with no script there is no button and the code blocks are as they are.
  (function () {
    var blocks = document.querySelectorAll('main pre');
    for (var i = 0; i < blocks.length; i++) (function (pre) {
      var wrap = document.createElement('div');
      var button = document.createElement('button');
      wrap.className = 'code';
      button.type = 'button';
      button.textContent = 'Copy';
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);
      wrap.appendChild(button);
      button.addEventListener('click', function () {
        var text = pre.textContent;
        function done() {
          button.textContent = 'Copied';
          setTimeout(function () { button.textContent = 'Copy'; }, 1000);
        }
        function byHand() {
          var area = document.createElement('textarea');
          area.value = text;
          document.body.appendChild(area);
          area.select();
          try { if (document.execCommand('copy')) done(); } finally { document.body.removeChild(area); }
        }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, byHand);
        else byHand();
      });
    })(blocks[i]);
  })();
  </script>
</body>
</html>
<!--
Source: build.py
Run via: python3 build.py, from the folder that holds the script
Input:  nav.md, pages/%(name)s.md, images/, data/
Output: docs/%(file)s
-->
'''


def build_page(name, entries, pages, titles):
    blocks = parse(read(os.path.join(ROOT, 'pages', name + '.md')).split('\n'))
    if not blocks or blocks[0]['t'] != 'h' or blocks[0]['level'] != 1:
        raise SystemExit('%s: the page must start with # Title' % name)
    page = Page(name, pages)
    title = page.inline(blocks[0]['text'])
    meta = ''
    rest = blocks[1:]
    if rest and rest[0]['t'] == 'p':
        meta = '<p class="meta">%s</p>\n' % page.inline(rest[0]['text'])
        rest = rest[1:]
    body = '\n'.join(page.render(b) for b in rest)
    # site-nav
    topnav = '\n'.join('    <a href="%s"%s>%s</a>' % (href(p), ' aria-current="page"' if p == name else '', titles[p]) for p in pages)
    scripts = '  <script src="js/charts.js" defer></script>\n' if page.charts else ''
    if page.math:
        scripts += ('  <link rel="stylesheet" href="vendor/katex/katex.min.css">\n  <script defer src="vendor/katex/katex.min.js"></script>\n'
                    '  <script>window.addEventListener("DOMContentLoaded", function () { document.querySelectorAll(".tex").forEach(function (el) {'
                    ' katex.render(el.textContent, el, {displayMode: el.tagName === "DIV", throwOnError: false}); }); });</script>\n')
    aside = '      <aside class="lab-controls" aria-label="Choices" id="controls"></aside>\n' if any('"options"' in spec for _, spec in page.specs) else ''
    # JSON in the page, so file:// works
    specs = ''.join('  <script type="application/json" id="chart-%s">%s</script>\n' % x for x in page.specs)
    out = PAGE % {'site': SITE, 'title': title, 'topnav': topnav, 'sidebar': sidebar(page.h2), 'scripts': scripts, 'aside': aside, 'specs': specs,
                  'meta': meta, 'body': body, 'footer': FOOTER, 'name': name, 'file': href(name)}
    return out


def build(wiki=False, raw=None):
    entries = parse_nav(read(os.path.join(ROOT, 'nav.md')))
    pages = nav_pages(entries)
    on_disk = sorted(f[:-3] for f in os.listdir(os.path.join(ROOT, 'pages')) if f.endswith('.md'))
    for p in pages:
        if p not in on_disk:
            raise SystemExit('nav.md names a page that does not exist: pages/%s.md' % p)
    for p in on_disk:
        if p not in pages:
            raise SystemExit('pages/%s.md is not in nav.md' % p)
    titles = {}
    for p in pages:
        first = read(os.path.join(ROOT, 'pages', p + '.md')).split('\n', 1)[0]
        titles[p] = first.lstrip('# ').strip()
    docs = os.path.join(ROOT, 'docs')
    shutil.rmtree(docs, ignore_errors=True)
    os.makedirs(docs, exist_ok=True)  # Finder may put a .DS_Store back at once
    shutil.copytree(os.path.join(ROOT, 'images'), os.path.join(docs, 'images'), ignore=shutil.ignore_patterns('.DS_Store'))
    shutil.copy(os.path.join(ROOT, 'style.css'), docs)
    open(os.path.join(docs, '.nojekyll'), 'w').close()
    # allow, so that a crawler sees the noindex tag
    with open(os.path.join(docs, 'robots.txt'), 'w') as f:
        f.write('User-agent: *\nAllow: /\n')
    if os.path.isdir(os.path.join(ROOT, 'vendor')):
        shutil.copytree(os.path.join(ROOT, 'vendor'), os.path.join(docs, 'vendor'), ignore=shutil.ignore_patterns('.DS_Store'))
    # one plain script, runs from file://
    parts = []
    for name in ('math.js', 'controls.js', 'plot.js', 'charts.js'):
        text = read(os.path.join(ROOT, 'js', name))
        text = re.sub(r'^import .*\n', '', text, flags=re.M)
        text = re.sub(r'^export ', '', text, flags=re.M)
        parts.append('// ---- %s\n%s' % (name, text))
    os.makedirs(os.path.join(docs, 'js'))
    with open(os.path.join(docs, 'js', 'charts.js'), 'w', encoding='utf-8') as f:
        f.write('(function () {\n%s\n})();\n' % '\n'.join(parts))
    for p in pages:
        with open(os.path.join(docs, href(p)), 'w', encoding='utf-8') as f:
            f.write(build_page(p, entries, pages, titles))
    if wiki:
        w = os.path.join(ROOT, 'wiki')
        shutil.rmtree(w, ignore_errors=True)
        os.makedirs(w, exist_ok=True)
        shutil.copytree(os.path.join(ROOT, 'images'), os.path.join(w, 'images'), ignore=shutil.ignore_patterns('.DS_Store'))
        for p in pages:
            text = wiki_page(read(os.path.join(ROOT, 'pages', p + '.md')))
            if raw:
                text = text.replace('](images/', '](https://raw.githubusercontent.com/wiki/%s/images/' % raw)
            with open(os.path.join(w, p + '.md'), 'w', encoding='utf-8') as f:
                f.write(text)
        shutil.copy(os.path.join(ROOT, 'nav.md'), os.path.join(w, '_Sidebar.md'))
        with open(os.path.join(w, '_Footer.md'), 'w', encoding='utf-8') as f:
            f.write(FOOTER + '\n')


# ---------------------------------------------------------------- wiki

def wiki_algorithm(text):
    """An algorithm fence as the wiki shows it: a bold caption, one line per step."""
    lines = [l for l in text.split('\n') if l.strip()]
    out, para = ['**%s**' % lines[0].strip()], []
    for line in lines[1:]:
        depth = (len(line) - len(line.lstrip(' '))) // 2
        st = line.strip()
        if st.startswith('$$') and st.endswith('$$'):
            out.extend([' \\\n'.join(para), st])
            para = []
            continue
        st = re.sub(r'^(for|if|else|end for|end if|return)\b', r'**\1**', st)
        st = re.sub(r'\bthen$', '**then**', st)
        para.append('&nbsp;' * 4 * depth + st)
    out.append(' \\\n'.join(para))
    return '\n\n'.join(x for x in out if x)


def wiki_page(text):
    """The wiki copy of a page: no title line, a line of section links, algorithms as text."""
    text = re.sub(r'^# [^\n]*\n+', '', text)
    text = re.sub(r'```algorithm\n(.*?)```', lambda m: wiki_algorithm(m.group(1)), text, flags=re.S)
    ids, links = set(), []
    for h in re.findall(r'^## (.+)$', text, flags=re.M):
        s, k = slug(h), 1
        while s in ids:
            s, k = '%s-%d' % (slug(h), k), k + 1
        ids.add(s)
        links.append('[%s](#%s)' % (h, s))
    author, _, rest = text.partition('\n\n')
    return '%s\n\n%s\n\n%s' % (author, ' · '.join(links), rest)


if __name__ == '__main__':
    args = sys.argv[1:]
    raw = args[args.index('--raw-urls') + 1] if '--raw-urls' in args else None
    build(wiki='--wiki' in args, raw=raw)
