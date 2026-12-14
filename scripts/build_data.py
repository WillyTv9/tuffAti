#!/usr/bin/env python3
"""Costruisce src/data/questions.json e public/pages.json dai PDF FIN.
Uso: python3 scripts/build_data.py <domande.pdf> <correttore.pdf> <dispense.pdf>"""
import re, sys, json, math, subprocess, collections

dom, cor, dis = sys.argv[1:4]
txt = lambda f: subprocess.run(['pdftotext', '-layout', f, '-'], capture_output=True, text=True).stdout

# ---------- correttore
ans = {int(m.group(1)): m.group(2) for m in re.finditer(r'(?<!\d)(\d{1,4})\s+([A-D])(?![A-Za-z])', txt(cor))}
assert len(ans) == 1000, len(ans)

# ---------- domande
t = txt(dom)
CAT = r'(Attività speciali|Bio\w+|Fitness in acqua|La cultura|La cutura|La scuola nuoto|Metodologia|Psicopedagogia)'
NORM = {'Attività speciali': 'attivita', 'Biofiosiologia': 'biofisiologia', 'Biofisiologia': 'biofisiologia',
        'Fitness in acqua': 'fitness', 'La cultura': 'cultura', 'La cutura': 'cultura',
        'La scuola nuoto': 'scuola', 'Metodologia': 'metodologia', 'Psicopedagogia': 'psico'}
starts = list(re.finditer(r'^\s*(\d{1,4})\s{2,}' + CAT + r'\s{2,}', t, re.M))
assert len(starts) == 1000
clean = lambda s: re.sub(r'\s+', ' ', s).strip()
Q = []
for i, m in enumerate(starts):
    end = starts[i + 1].start() if i + 1 < len(starts) else len(t)
    lines = t[m.start():end].split('\n')
    lines = [l for j, l in enumerate(lines) if j == 0 or ('FEDERAZIONE ITALIANA' not in l and 'ISTRUTTORE DI NUOTO IN 1000' not in l and not re.fullmatch(r'\s*\d{1,3}\s*', l))]
    col = next(re.search(r'\[\s*A\s*\]', l).start() for l in lines if re.search(r'\[\s*A\s*\]', l))
    q, opts, cur, pre = [], {}, None, []
    for j, l in enumerate(lines):
        left, right = l[:col - 1], (l[col - 1:] if len(l) > col - 1 else '')
        if j == 0: left = left[m.end() - m.start():]
        q.append(left.strip())
        r = right.strip()
        k = re.match(r'\[\s*([A-D])\s*\]\s*(.*)', r)
        if k: cur = k.group(1); opts[cur] = k.group(2)
        elif r and cur: opts[cur] += ' ' + r
        elif r: pre.append(r)   # testo orfano prima della opzione A
    n = int(m.group(1))
    o = [clean(opts[k]) for k in 'ABCD' if k in opts]
    qt = re.sub(r'^(\d+\s+)?' + CAT + r'\s*', '', clean(' '.join(q)))
    Q.append([n, NORM[m.group(2)], qt, o, ans[n], pre])

# ---------- correzioni manuali ai refusi/errori della fonte
FIX = {}
for n, area, q, o, a, pre in Q:
    notes = []
    if n == 833:   # opzione D senza etichetta nel PDF
        o[2], d = o[2].split(' Apprendimento ', 1); o.append('Apprendimento ' + d); notes.append('opzione D ricostruita')
    if n == 964:   # opzione senza etichetta nel PDF, correttore vuoto: la risposta corretta è quella sulla frustrazione
        o.append(pre[0]); a = 'C'; notes.append('correttore vuoto nel PDF: risposta dedotta (C)')
    if n == 568: notes.append('domanda con sole 3 opzioni')
    FIX[n] = (q, o, a, notes)

# ---------- dispense: pagine, sezioni, testo
pages = txt(dis).split('\f')[:386]
SEC = {'1': ('cultura', 'La cultura dell’acqua'), '2': ('psico', 'Psicopedagogia'), '3': ('biofisiologia', 'Biofisiologia'),
       '4': ('scuola', 'La scuola nuoto'), '5': ('metodologia', 'Metodologia'), '6': ('attivita', 'Attività speciali'),
       '7': ('fitness', 'Fitness in acqua'), '8': ('mappe', 'Mappe cognitive')}
cur, page_sec = '8', []
for p in pages:
    m = re.search(r'^\s*([1-8])\.\s+[^\n]+?\s+–\s+versione', p, re.M)
    if m: cur = m.group(1)
    page_sec.append(SEC[cur][0])
sections = []
for i, s in enumerate(page_sec, 1):
    if sections and sections[-1]['id'] == s: sections[-1]['to'] = i
    else: sections.append({'id': s, 'title': next(v[1] for v in SEC.values() if v[0] == s), 'from': i, 'to': i})
page_txt = [clean(p) for p in pages]
json.dump([[i + 1, page_sec[i], page_txt[i]] for i in range(386)], open('public/pages.json', 'w'), ensure_ascii=False, separators=(',', ':'))

# ---------- abbinamento domanda -> pagina (BM25 nella sezione dell'area)
STOP = set('il lo la i gli le un uno una di a da in con su per tra fra e o ma che chi cui non è sono del dello della dei degli delle al allo alla ai agli alle dal dallo dalla dai dagli dalle nel nello nella nei negli nelle sul sullo sulla sui sugli sulle come più se si anche tutte tutti delle quale quali qual cosa cos'.split())
tok = lambda s: [w for w in re.findall(r'[a-zàèéìòù]{3,}', s.lower()) if w not in STOP]
docs = [collections.Counter(tok(x)) for x in page_txt]
N = len(docs); df = collections.Counter(w for d in docs for w in d)
avg = sum(sum(d.values()) for d in docs) / N
def bm25(qt, i, k=1.4, b=.75):
    d = docs[i]; L = sum(d.values()); s = 0
    for w in set(qt):
        f = d.get(w, 0)
        if f: s += math.log(1 + (N - df[w] + .5) / (df[w] + .5)) * f * (k + 1) / (f + k * (1 - b + b * L / avg))
    return s
AREA_SEC = {'attivita': 'attivita', 'biofisiologia': 'biofisiologia', 'fitness': 'fitness', 'cultura': 'cultura', 'scuola': 'scuola', 'metodologia': 'metodologia', 'psico': 'psico'}
out = []
for n, area, q, o, a, pre in Q:
    q2, o2, a2, notes = FIX[n]
    ci = 'ABCD'.index(a2)
    qt = tok(q2) * 2 + tok(o2[ci]) * 2
    cand = [i for i in range(N) if page_sec[i] in (AREA_SEC[area], 'mappe') and i > 8 or page_sec[i] == AREA_SEC[area]]
    best = max(cand, key=lambda i: bm25(qt, i)); sc = bm25(qt, best)
    out.append({'id': n, 'a': area, 'q': q2, 'o': o2, 'c': ci, 'p': best + 1 if sc > 8 else 0, **({'n': notes} if notes else {})})
json.dump(out, open('src/data/questions.json', 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(sections, open('src/data/sections.json', 'w'), ensure_ascii=False)
print(len(out), collections.Counter(x['a'] for x in out), sum(1 for x in out if x['p']), sections)
