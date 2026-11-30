from pathlib import Path
import html, json, subprocess, time, xml.etree.ElementTree as ET, shutil
from PIL import Image

ROOT = Path(r'F:\CODEX\REPOS\SzkolneHiciory\www\design\papier-i-melodia-v1')
PLUM, PEACH, SAGE, CREAM, INK = '#533A71', '#FFB38A', '#A8C6B0', '#FFF7E8', '#30243D'
FONT = 'Lato, Trebuchet MS, Arial, sans-serif'

def svg(w, h, body, title):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-labelledby="title"><title id="title">{html.escape(title)}</title>{body}</svg>'

def text(x, y, content, size=32, fill=PLUM, weight=800):
    return f'<text x="{x}" y="{y}" font-family="{FONT}" font-size="{size}" font-weight="{weight}" fill="{fill}">{html.escape(content)}</text>'

def mark(mono=False, reverse=False, small=False):
    main = CREAM if reverse else PLUM
    accent = main if mono else PEACH
    note = PLUM if reverse else CREAM
    back = '' if mono or small else f'<path d="M13 59 92 35 124 126 37 151Z" fill="{SAGE}"/>'
    rays = '' if small else f'<path d="m22 28-7-10m25 2-2-13M13 46 3 43" fill="none" stroke="{accent}" stroke-width="7" stroke-linecap="round"/>'
    paper = 'M48 18 115 10 145 42 134 137 39 148Z'
    notes = 'M76 64 119 55 116 106C115 122 92 123 92 110C92 101 102 96 109 98L112 69 83 75 80 113C78 129 56 130 56 117C56 108 66 103 73 105Z'
    if mono:
        return f'<defs><mask id="note-cutout"><rect width="160" height="160" fill="white"/><path d="{notes}" fill="black"/></mask></defs><path d="{paper}" fill="{main}" mask="url(#note-cutout)"/>' + rays
    return back + f'<path d="{paper}" fill="{main}"/>' + f'<path d="m115 10-4 36 34-4Z" fill="{accent}"/>' + f'<path d="{notes}" fill="{note}"/>' + rays

def placed_mark(x, y, size, **kw):
    return f'<g transform="translate({x} {y}) scale({size/160})">{mark(**kw)}</g>'

def logo(reverse=False):
    c = CREAM if reverse else PLUM
    return placed_mark(0, 2, 136, reverse=reverse) + text(158, 66, 'Szkolne', 55, c) + text(158, 124, 'Hiciory', 55, c)

GLYPHS = {
    'piosenki': '<path d="M25 42V20l23-5v23M25 26l23-5"/><ellipse cx="19" cy="43" rx="6" ry="4"/><ellipse cx="42" cy="39" rx="6" ry="4"/>',
    'teksty': '<path d="M19 12h20l9 9v31H19Z M39 12v10h9 M25 30h16 M25 37h16 M25 44h10"/>',
    'karaoke': '<rect x="24" y="11" width="17" height="26" rx="8.5"/><path d="M18 29v3a14.5 14.5 0 0 0 29 0v-3M32.5 47v7M25 54h15 M29 18h7 M29 24h7"/>',
    'pobieranie': '<path d="M32 13v28 M22 31l10 10 10-10 M15 41v11h34V41"/>',
    'kalendarz': '<rect x="13" y="17" width="38" height="35" rx="4"/><path d="M13 28h38 M23 11v12M41 11v12 M23 36h3M36 36h3M23 44h3M36 44h3"/>',
    'wideo': '<rect x="11" y="17" width="42" height="32" rx="6"/><path d="m27 25 13 8-13 8Z"/>',
}

def icon(name, tile=True):
    bg = f'<path d="M7 9 49 5 59 17 55 56 9 59 4 21Z" fill="{[SAGE, PEACH, CREAM][list(GLYPHS).index(name)%3]}"/>' if tile else ''
    return bg + f'<g fill="none" stroke="{PLUM if tile else "currentColor"}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">{GLYPHS[name]}</g>'

FILES = {}
def write(rel, content):
    path = ROOT / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding='utf-8')
    FILES[rel] = path

def social(w, h, title, subtitle, label):
    # Layouts remain fully editable SVG; illustrative copy is not a published song.
    square = w == h
    b = f'<rect width="{w}" height="{h}" fill="{CREAM}"/>'
    b += f'<path d="M0 {h*.76} {w*.38} {h*.67} {w*.52} {h}H0Z" fill="{SAGE}"/>'
    b += f'<path d="M{w*.72} 0H{w}V{h*.38}L{w*.64} {h*.24}Z" fill="{PEACH}"/>'
    size = 142 if square else 94
    b += placed_mark(58, 43, size)
    b += text(58+size+20, 87 if not square else 105, 'Szkolne Hiciory', 30 if not square else 38)
    px, py = (64, 300) if square else (64, 280)
    b += text(px, py-(100 if square else 80), label.upper(), 23, PLUM, 700)
    for i, line in enumerate(title):
        b += text(px, py+i*(105 if square else 94), line, 88 if square else 80)
    sy = py + len(title)*(105 if square else 94)+8
    b += text(px, sy, subtitle, 29 if square else 27, INK, 400)
    bx, by, bs = (640, 660, 340) if square else (w-350, h-285, 240)
    b += placed_mark(bx, by, bs)
    b += text(64, h-58, 'PIOSENKI · TEKSTY · KARAOKE', 22, PLUM, 700)
    return svg(w, h, b, 'Szkolne Hiciory — szablon '+label)

def contrast(a,b):
    def lum(h):
        v=[int(h[i:i+2],16)/255 for i in (1,3,5)]
        v=[n/12.92 if n<=.04045 else ((n+.055)/1.055)**2.4 for n in v]
        return sum(n*k for n,k in zip(v,[.2126,.7152,.0722]))
    a,b=sorted([lum(a),lum(b)])
    return round((b+.05)/(a+.05),2)

def main():
    ROOT.mkdir(parents=True, exist_ok=True)
    write('logo/znak.svg',svg(160,160,mark(),'Szkolne Hiciory — znak'))
    write('logo/znak-jednokolorowy.svg',svg(160,160,mark(mono=True),'Szkolne Hiciory — znak jednokolorowy'))
    write('logo/znak-jasny.svg',svg(160,160,mark(mono=True,reverse=True),'Szkolne Hiciory — jasny znak na ciemne tło'))
    write('logo/logo-poziome.svg',svg(420,150,logo(),'Szkolne Hiciory'))
    write('logo/logo-jasne.svg',svg(420,150,logo(reverse=True),'Szkolne Hiciory — jasne logo na ciemne tło'))
    write('logo/logo-pionowe.svg',svg(400,410,placed_mark(100,15,200)+text(52,299,'Szkolne',76)+text(75,379,'Hiciory',76),'Szkolne Hiciory'))
    write('social/avatar.svg',svg(512,512,f'<rect width="512" height="512" fill="{CREAM}"/>'+placed_mark(100,100,312),'Szkolne Hiciory — avatar'))
    write('favicon/favicon.svg',svg(64,64,f'<g transform="translate(-7 -3) scale(.46)">{mark(small=True)}</g>','Szkolne Hiciory'))
    for name in GLYPHS:
        write(f'icons/{name}.svg',svg(64,64,icon(name),name.capitalize()))
        write(f'icons/ui/{name}.svg',svg(64,64,icon(name,False),name.capitalize()))
    symbols=''.join(f'<symbol id="{name}" viewBox="0 0 64 64">{icon(name,False)}</symbol>' for name in GLYPHS)
    write('icons/sprite.svg',f'<svg xmlns="http://www.w3.org/2000/svg">{symbols}</svg>')
    write('social/post-1080.svg',social(1080,1080,['Mały wielki','występ'],'Muzyka na szkolne chwile','Inspiracje'))
    write('social/miniatura-1280x720.svg',social(1280,720,['Mały wielki','występ'],'Zaśpiewajmy razem','Piosenki'))
    write('social/og-1200x630.svg',social(1200,630,['Szkolne Hiciory'],'Piosenki, teksty i karaoke','Papier i melodia'))
    tokens={ 'colors':{'plum':PLUM,'peach':PEACH,'sage':SAGE,'cream':CREAM,'ink':INK},'font':FONT,'radii':{'card':'20px','button':'12px'},'direction':'Papier i melodia'}
    write('brand-tokens.json',json.dumps(tokens,ensure_ascii=False,indent=2))
    write('brand-tokens.css',':root {\n'+''.join(f'  --sh-{k}: {v};\n' for k,v in tokens['colors'].items())+f'  --sh-font: {FONT};\n  --sh-radius-card: 20px;\n  --sh-radius-button: 12px;\n}}\n')
    guide='''# Szkolne Hiciory · Papier i melodia

Kierunek 02 wybrany przez użytkownika. Wersja 1 wykonawcza, do akceptacji detali. Geometryczna adaptacja wybranego pomysłu, narysowana od nowa w SVG. Nie jest automatycznym obrysem planszy AI.

## Znak i logo
Kartka z zagiętym rogiem oraz białą parą nut, szałwiowa kartka w tle, trzy brzoskwiniowe kreski akcentu. Avatar zawiera sam znak. Favicon ma uproszczoną wersję bez tła i kresek. Jasne pliki logo służą do użycia na śliwkowym tle. Wariant jednokolorowy nie wymaga kolorowych akcentów.

Zostaw wokół znaku wolne miejsce o szerokości przynajmniej 1/8 jego wysokości. Pełne logo: zalecane minimum 190 px szerokości; poniżej użyj symbolu. Nie rozciągaj, nie dodawaj cienia i nie zmieniaj osobno kolorów elementów. Nie umieszczaj logo bezpośrednio na nieczytelnym zdjęciu.

## Kolory i typografia
Śliwka #533A71: marka, przyciski, nagłówki. Krem #FFF7E8: tła. Brzoskwinia #FFB38A i szałwia #A8C6B0: dekoracje i podkłady. Ciemny tekst #30243D: długie teksty i teksty piosenek. Jasne akcenty nie służą jako drobny tekst na kremowym tle.

Typografia: Lato Bold dla marki i nagłówków, Lato Regular dla treści; rezerwa Trebuchet MS i Arial. SVG zawierają edytowalny tekst, nie krzywe: do identycznego wyglądu potrzebna jest czcionka Lato. PNG mają utrwalony wygląd. Czcionki nie są dołączone. Przed wdrożeniem WWW należy osobno dostarczyć pliki fontów wraz z licencją lub wybrać stos systemowy i zaakceptować różnicę wyglądu. Do druku lub przekazania logo wykonawcy zamień tekst na krzywe.

## Ikony
Sześć funkcji: piosenki, teksty, karaoke, pobieranie, kalendarz, wideo. Kolorowe warianty papierowe od 40 px; proste warianty UI od 24 px. UI używają currentColor i jednolitej kreski. Nie używaj ikon bez opisów tam, gdzie funkcja może być niejasna. Przy ikonie z widoczną etykietą ustaw aria-hidden="true"; sam przycisk ikonowy wymaga dostępnej nazwy. Sprite: <svg aria-hidden="true"><use href="icons/sprite.svg#piosenki"/></svg>. Osadź sprite lokalnie lub sprawdź obsługę zewnętrznych use w docelowym środowisku.

## Social media
Avatar: 512 × 512, znak ze strefą bezpieczną na okrągłe kadrowanie. Post: 1080 × 1080. Miniatura: 1280 × 720. Podgląd linku: 1200 × 630. Przykładowe hasło „Mały wielki występ” jest treścią demonstracyjną, nie ogłoszeniem istniejącego utworu. Szablony SVG są edytowalne, PNG to gotowe podglądy. Rozmieszczenie elementów utrzymuj stałe; zmieniaj tytuł, etykietę oraz ilustrację. Podgląd z tytułem dłuższym niż wzorcowy wymaga ponownego sprawdzenia składu.

## Pliki i wdrożenie
logo/: wektory i podglądy. icons/: kolorowe ilustracje ikon; icons/ui/: ikony interfejsu; sprite.svg: sześć symboli UI. favicon/: SVG, PNG 16/32/48 i ICO. social/: avatar oraz szablony. brand-tokens.css/json: paleta i podstawowe wartości. podglad.html i plansza.png: przegląd zestawu. sources/build_brand.py: skrypt odtwarzający pliki; wymaga Windows, Chrome, Python i Pillow.

To pakiet identyfikacji: nie wdraża jeszcze strony ani nie publikuje materiałów. Przed publikacją pozostaje akceptacja szczegółów znaku i finalnych treści. Oryginalna plansza koncepcyjna i prompt są w ../proposals/.
'''
    ratios={'plum_on_cream':contrast(PLUM,CREAM),'ink_on_cream':contrast(INK,CREAM),'plum_on_peach':contrast(PLUM,PEACH),'plum_on_sage':contrast(PLUM,SAGE)}
    write('README.md',guide+'\n## Weryfikacja kontrastu\n'+''.join(f'- {k}: {v}:1\n' for k,v in ratios.items()))
    cards=''.join(f'<div class="ic"><img src="icons/{n}.svg"><span>{n}</span><img class="ui" src="icons/ui/{n}.svg"></div>' for n in GLYPHS)
    swatches=''.join(f'<div class="swatch" style="background:{c};color:{PLUM if n!="Śliwka" else CREAM}"><b>{n}</b><span>{c}</span></div>' for n,c in [('Śliwka',PLUM),('Brzoskwinia',PEACH),('Szałwia',SAGE),('Krem',CREAM)])
    page='''<!doctype html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Szkolne Hiciory · Papier i melodia</title><style>
    *{box-sizing:border-box}body{margin:0;background:#eee9e1;color:#30243D;font-family:Lato,'Trebuchet MS',Arial,sans-serif}main{width:1440px;margin:auto;padding:46px 56px}header{display:flex;justify-content:space-between;align-items:center;margin-bottom:24px}.eyebrow{font-size:13px;letter-spacing:2px;font-weight:700;color:#533A71}h1{font-size:38px;margin:8px 0 0}p{line-height:1.55}.badge{border:1px solid #c5b8cf;border-radius:24px;padding:10px 18px;font-size:14px}.top{display:grid;grid-template-columns:1.65fr 1fr;gap:20px}.panel{background:#FFF7E8;border-radius:22px;padding:24px}.hero{display:flex;align-items:center;justify-content:center;min-height:230px}.hero img{width:430px}.samples{display:flex;gap:18px;align-items:center;justify-content:center}.avatar{width:136px;border-radius:50%}.mono{width:87px}.dark{background:#533A71;border-radius:16px;padding:12px;display:flex;align-items:center}.dark img{width:80px}.pal{display:flex;gap:12px;margin:20px 0}.swatch{flex:1;border:1px solid #ded5c7;border-radius:16px;padding:16px;display:flex;justify-content:space-between;align-items:center}.swatch span{font-size:14px}h2{font-size:20px;margin:0 0 15px}.icons{display:flex;justify-content:space-between;gap:16px}.ic{display:flex;align-items:center;flex-direction:column;gap:9px;font-size:14px}.ic img{width:64px;height:64px}.ic img.ui{width:24px;height:24px;color:#533A71}.bottom{display:grid;grid-template-columns:310px 1fr 1fr;gap:20px;margin-top:20px}.bottom img{width:100%;display:block;border-radius:12px}.type p{margin:10px 0}.type .display{font-weight:900;font-size:32px;color:#533A71}.type .copy{font-size:17px}.footer{display:flex;justify-content:space-between;margin-top:20px;color:#675a71;font-size:13px}.tiny{display:flex;align-items:center;gap:12px;margin-top:15px}.tiny img{width:auto;border-radius:0}.caption{font-size:13px;color:#675a71;margin:10px 0 0}
    </style><main><header><div><div class="eyebrow">SZKOLNE HICIORY / IDENTYFIKACJA 01</div><h1>Papier i melodia</h1></div><div class="badge">Kierunek 02 · zestaw do akceptacji</div></header><div class="top"><section class="panel hero"><img src="logo/logo-poziome.svg" alt="Szkolne Hiciory"></section><section class="panel"><h2>Jeden znak, różne zastosowania</h2><div class="samples"><img class="avatar" src="social/avatar.svg" alt="Avatar"><img class="mono" src="logo/znak-jednokolorowy.svg" alt="Jednokolorowy znak"><div class="dark"><img src="logo/znak-jasny.svg" alt="Jasny znak"></div></div><div class="tiny"><span>Favicon</span><img src="favicon/favicon.svg" width="16" height="16"><img src="favicon/favicon.svg" width="32" height="32"><img src="favicon/favicon.svg" width="48" height="48"></div></section></div><div class="pal">'''+swatches+'''</div><section class="panel"><h2>Ikony papierowe + uproszczone ikony interfejsu</h2><div class="icons">'''+cards+'''</div></section><div class="bottom"><section class="panel type"><h2>Typografia</h2><p class="display">Mały wielki<br>występ.</p><p class="copy">Piosenki na szkolne chwile.<br>Teksty, karaoke i inspiracje<br>dla nauczycieli.</p><p class="caption">Lato Bold / Regular<br>Polskie znaki: ąćęłńóśźż</p></section><section class="panel"><h2>Post · 1080 × 1080</h2><img style="width:240px;margin:auto" src="social/post-1080.svg" alt="Wzorzec posta"><p class="caption">Stały znak, duży tytuł, papierowe akcenty.</p></section><section class="panel"><h2>Miniatura · 1280 × 720</h2><img src="social/miniatura-1280x720.svg" alt="Wzorzec miniatury"><h2 style="margin-top:18px">Strona i podgląd linku</h2><img src="social/og-1200x630.svg" alt="Podgląd linku"></section></div><div class="footer"><span>Wersja 1 · przykładowe treści · edytowalne pliki SVG</span><span>Muzyka. Twórczość. Szkolne chwile.</span></div></main></html>'''
    write('podglad.html',page)
    # One browser sheet yields consistent transparent PNG exports without SVG dependencies.
    raster=[]
    for rel in ['logo/znak.svg','logo/znak-jednokolorowy.svg','logo/logo-poziome.svg','logo/logo-pionowe.svg','social/avatar.svg','social/post-1080.svg','social/miniatura-1280x720.svg','social/og-1200x630.svg']+[f'icons/{n}.svg' for n in GLYPHS]:
        node=ET.fromstring(FILES[rel].read_text(encoding='utf-8'))
        raster.append((rel,int(node.attrib['width']),int(node.attrib['height'])))
    rows=[]; ypos=0
    for rel,w,h in raster:
        rows.append(f'<img src="{rel}" style="position:absolute;left:0;top:{ypos}px;width:{w}px;height:{h}px">')
        ypos+=h
    write('_export.html','<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:transparent}</style>'+''.join(rows))
    chrome=Path(r'C:\Program Files\Google\Chrome\Application\chrome.exe')
    def screenshot(src,dst,w,h,transparent=False):
        cmd=[str(chrome),'--headless','--disable-gpu','--no-first-run','--no-default-browser-check','--hide-scrollbars','--allow-file-access-from-files','--run-all-compositor-stages-before-draw','--virtual-time-budget=1500',f'--user-data-dir={ROOT / "_chrome-profile"}',f'--window-size={w},{h}',f'--screenshot={dst}']
        if transparent: cmd+=['--default-background-color=00000000']
        result=subprocess.run(cmd+[src.as_uri()],capture_output=True,timeout=60)
        if result.returncode or not dst.exists(): raise RuntimeError(result.stderr.decode(errors='replace')[-2000:])
    sheet=ROOT/'_export.png'
    screenshot(ROOT/'_export.html',sheet,1400,ypos,True)
    with Image.open(sheet) as im:
        y=0
        for rel,w,h in raster:
            im.crop((0,y,w,y+h)).save(ROOT/rel.replace('.svg','.png'))
            y+=h
    # Render the simplified favicon at native 64px before downsampling.
    write('_favicon.html','<!doctype html><style>body{margin:0;background:transparent}img{width:64px;height:64px}</style><img src="favicon/favicon.svg">')
    screenshot(ROOT/'_favicon.html',ROOT/'_favicon.png',200,200,True)
    with Image.open(ROOT/'_favicon.png') as im:
        fav=im.crop((0,0,64,64))
        for size in (16,32,48): fav.resize((size,size),Image.Resampling.LANCZOS).save(ROOT/f'favicon/favicon-{size}.png')
        fav.save(ROOT/'favicon/favicon.ico',sizes=[(16,16),(32,32),(48,48)])
    screenshot(ROOT/'podglad.html',ROOT/'plansza.png',1440,1480)
    xmlcount=0
    for p in ROOT.rglob('*.svg'): ET.parse(p); xmlcount+=1
    dims={}
    for p in ROOT.rglob('*.png'):
        if not p.name.startswith('_'):
            with Image.open(p) as im: dims[str(p.relative_to(ROOT))]=list(im.size)
    report={'svg_parsed':xmlcount,'png_dimensions':dims,'contrast':ratios,'notes':['SVG wordmarks contain editable text; Lato required for identical appearance.','PNG exports generated from the same SVG assets.','Artwork and copy awaiting detailed user approval.']}
    write('verification.json',json.dumps(report,ensure_ascii=False,indent=2))
    for p in (ROOT/'_export.html',ROOT/'_export.png',ROOT/'_favicon.html',ROOT/'_favicon.png'): p.unlink()
    profile=(ROOT/'_chrome-profile').resolve()
    if profile.parent != ROOT.resolve() or profile.name != '_chrome-profile':
        raise RuntimeError('Unexpected browser profile directory')
    if profile.exists(): shutil.rmtree(profile)
    (ROOT/'sources').mkdir(exist_ok=True)
    source=ROOT/'sources/build_brand.py'
    if source.resolve()!=Path(__file__).resolve(): shutil.copyfile(__file__,source)
    shutil.make_archive(str(ROOT.parent/'szkolne-hiciory-papier-i-melodia-v1'),'zip',ROOT.parent,ROOT.name)
    print(json.dumps({'root':str(ROOT),'svg_count':xmlcount,'png_count':len(dims),'contrast':ratios},ensure_ascii=False))

if __name__=='__main__':main()
