from pathlib import Path
import types, json, shutil, subprocess, xml.etree.ElementTree as ET

WEB = Path(r'F:\CODEX\REPOS\SzkolneHiciory\www')
OUT = WEB/'design/muzyczna-iskra-v1'
STAGE = Path(__file__).resolve().parent
old = WEB/'design/papier-i-melodia-v1/sources/build_brand.py'
if not old.exists(): old=STAGE/'renderer-base.py'
source=old.read_text(encoding='utf-8')
source=source.replace('Papier i melodia','Muzyczna iskra').replace('papier-i-melodia-v1','muzyczna-iskra-v1')
source=source.replace('Kierunek 02 · zestaw do akceptacji','Muzyczna iskra · zestaw wykonawczy')
source=source.replace('Ikony papierowe + uproszczone ikony interfejsu','Ikony z iskrą + uproszczone ikony interfejsu')
source=source.replace('Kierunek 02 wybrany przez użytkownika. Wersja 1 wykonawcza, do akceptacji detali.', 'Wybrany przez użytkownika znak: Muzyczna iskra. Wersja wektorowa i eksporty do użycia.')
source=source.replace('svg(64,64,f\'<g transform="translate(-7 -3) scale(.46)">{mark(small=True)}</g>\'', 'svg(64,64,f\'<g transform="scale(.4)">{mark(small=True)}</g>\'')
source=source.replace('if __name__==\'__main__\':main()', '')
base=types.ModuleType('brand_renderer'); base.__file__=str(old)
exec(compile(source,str(old),'exec'),base.__dict__)
base.ROOT=OUT
PLUM,PEACH,SAGE,CREAM=base.PLUM,base.PEACH,base.SAGE,base.CREAM
outlines_path=STAGE/'wordmark-outlines.json'
if not outlines_path.exists(): outlines_path=STAGE/'sources/wordmark-outlines.json'
OUTLINES=json.loads(outlines_path.read_text(encoding='utf-8-sig'))
for glyph in OUTLINES.values():
    if isinstance(glyph['points'][0],(int,float)):
        glyph['points']=list(zip(glyph['points'][::2],glyph['points'][1::2]))

BURST='M70 12Q76 3 81 14L95 48Q98 55 105 52L138 44Q150 41 145 53L126 80Q122 85 127 90L150 114Q160 125 145 125L111 123Q103 123 102 131L99 150Q97 161 88 153L66 135Q61 131 55 135L26 149Q14 155 17 143L23 115Q25 108 18 106L8 103Q0 99 8 93L34 74Q40 70 37 63L29 36Q26 24 37 30L59 43Q65 46 68 36Z'
NOTE='M77 48Q77 42 84 45L110 58Q114 60 114 65V81Q114 87 108 84L88 74V113C86 135 54 144 45 130C34 113 57 97 76 105Z'

def mark(mono=False,reverse=False,small=False):
    ink=CREAM if reverse else PLUM
    rays='' if small else f'<path d="m102 33 10-25m4 28 16-14" fill="none" stroke="{ink if mono else SAGE}" stroke-width="8" stroke-linecap="round"/>'
    if mono:
        return f'<defs><mask id="iskra-cutout"><rect width="160" height="160" fill="white"/><path d="{NOTE}" fill="black"/></mask></defs><path d="{BURST}" fill="{ink}" mask="url(#iskra-cutout)"/>'+rays
    return f'<path d="{BURST}" fill="{PEACH}"/><path d="{NOTE}" fill="{PLUM}"/>'+rays
base.mark=mark

original_text=base.text
def outlined_path(word):
    data=OUTLINES[word]; p=data['points']; t=data['types']; commands=[]; i=0
    while i<len(p):
        x,y=p[i]; kind=t[i]&7
        if kind==0: commands.append(f'M{x:.3f} {y:.3f}')
        elif kind==1: commands.append(f'L{x:.3f} {y:.3f}')
        elif kind==3:
            commands.append(f'C{p[i][0]:.3f} {p[i][1]:.3f} {p[i+1][0]:.3f} {p[i+1][1]:.3f} {p[i+2][0]:.3f} {p[i+2][1]:.3f}')
            i+=2
        else: raise ValueError(kind)
        if t[i]&128: commands.append('Z')
        i+=1
    return ' '.join(commands)

def text(x,y,content,size=32,fill=PLUM,weight=800):
    if content not in OUTLINES:return original_text(x,y,content,size,fill,weight)
    data=OUTLINES[content]; scale=size/100
    return f'<g transform="translate({x} {y-size*.76}) scale({scale}) translate({-data["x"]} {-data["y"]})"><path fill="{fill}" stroke="{fill}" stroke-width="4.5" stroke-linejoin="round" fill-rule="evenodd" d="{outlined_path(content)}"/></g>'
base.text=text

def icon(name,tile=True):
    bg=f'<g transform="translate(1 1) scale(.39)"><path d="{BURST}" fill="{[PEACH,SAGE,CREAM][list(base.GLYPHS).index(name)%3]}"/></g>' if tile else ''
    return bg+f'<g fill="none" stroke="{PLUM if tile else "currentColor"}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">{base.GLYPHS[name]}</g>'
base.icon=icon

def raster(rel):
    """Render the authored SVG at native dimensions; no image-generation cropping."""
    path=OUT/rel; node=ET.parse(path).getroot(); w=int(node.attrib['width']); h=int(node.attrib['height'])
    wrapper=OUT/'_render.html'; png=path.with_suffix('.png')
    wrapper.write_text(f'<!doctype html><meta charset="utf-8"><style>html,body{{margin:0;background:transparent}}img{{display:block;width:{w}px;height:{h}px}}</style><img src="{rel}">',encoding='utf-8')
    cmd=[r'C:\Program Files\Google\Chrome\Application\chrome.exe','--headless','--disable-gpu','--no-first-run','--no-default-browser-check','--hide-scrollbars','--allow-file-access-from-files','--run-all-compositor-stages-before-draw','--virtual-time-budget=800','--default-background-color=00000000',f'--user-data-dir={OUT/"_chrome-profile"}',f'--window-size={w},{h}',f'--screenshot={png}',wrapper.as_uri()]
    r=subprocess.run(cmd,capture_output=True,timeout=45)
    if r.returncode or not png.exists():raise RuntimeError(r.stderr.decode(errors='replace')[-1500:])
    wrapper.unlink()

def main():
    base.main()
    # Ready-to-upload YouTube files are kept together, separate from archived drafts.
    for size in (800,1024):
        content=f'<rect width="{size}" height="{size}" fill="white"/>'+base.placed_mark(size*.14,size*.14,size*.72)
        base.write(f'youtube/profilowe-{size}.svg',base.svg(size,size,content,'Szkolne Hiciory — Muzyczna iskra'))
        raster(f'youtube/profilowe-{size}.svg')
    banner=f'<rect width="2560" height="1440" fill="white"/><circle cx="80" cy="720" r="270" fill="{CREAM}"/><path d="M2290 450Q2520 330 2560 530V1050Q2390 1010 2300 900Q2200 750 2290 450Z" fill="{SAGE}" opacity=".42"/>'
    banner+=f'<g transform="translate(555 675) scale(.65) rotate(-10 80 80)"><path d="{BURST}" fill="{PEACH}" opacity=".45"/></g>'
    banner+=f'<g transform="translate(1835 605) scale(.7) rotate(14 80 80)"><path d="{BURST}" fill="{SAGE}" opacity=".5"/></g>'
    banner+=f'<path d="M270 650q110-100 210-10M2070 825q130 100 260-10" fill="none" stroke="{PEACH}" stroke-width="8" stroke-linecap="round"/>'
    banner+=base.placed_mark(851,550,340)
    banner+=text(1266,701,'Szkolne',116)+text(1266,825,'Hiciory',116)
    base.write('youtube/baner-2560x1440.svg',base.svg(2560,1440,banner,'Szkolne Hiciory — baner YouTube'))
    raster('youtube/baner-2560x1440.svg')
    # Brand PNG exports with alpha, including full wordmarks.
    for rel in ['logo/znak.svg','logo/znak-jednokolorowy.svg','logo/znak-jasny.svg','logo/logo-poziome.svg','logo/logo-pionowe.svg','logo/logo-jasne.svg']:
        raster(rel)
    shutil.copyfile(OUT/'youtube/profilowe-800.png',OUT/'social/avatar.png')
    shutil.copyfile(OUT/'youtube/profilowe-800.svg',OUT/'social/avatar.svg')
    guide='''# Szkolne Hiciory · Muzyczna iskra

Aktualny znak wybrany przez użytkownika. Poprzedni znak z kartką w papier-i-melodia-v1 jest archiwalny.

## Do załadowania na YouTube
- youtube/profilowe-800.png — zalecany plik profilowy, kwadrat z białym tłem, sam znak z marginesem na okrągłe kadrowanie.
- youtube/profilowe-1024.png — większy wariant tego samego avatara.
- youtube/baner-2560x1440.png — baner z nazwą i hasłem w centralnym obszarze.

## Pozostałe pliki
logo/: znak i logo poziome/pionowe, kolorowe, jednokolorowe i jasne, SVG oraz PNG. Jasne wersje są do ciemnych teł. SVG z napisem marki mają litery zamienione na krzywe: nie wymagają zainstalowanej czcionki. Wersja wektorowa zachowuje wybrany motyw iskry i nuty; liternictwo jest uporządkowaną adaptacją kierunku z planszy, nie identycznym odwzorowaniem wygenerowanych liter.

icons/: sześć ikon na tle iskry oraz proste warianty UI w icons/ui/. Ikony UI wykorzystują currentColor, mają jednolity kontur. Favicony: SVG, PNG 16/32/48 px i ICO. social/: avatar, szablon posta, miniatura 1280×720 i podgląd linku. Szablony zawierają demonstracyjny tytuł „Mały wielki występ”.

Kolory: śliwka #533A71, brzoskwinia #FFB38A, szałwia #A8C6B0, krem #FFF7E8. Główne tło strony i profilówki jest białe. Teksty: #30243D. Nie używać brzoskwini i szałwii jako drobnego tekstu na białym tle. Na małych profilówkach używaj samego znaku, bez napisu. Nie rozciągaj logo, nie dodawaj cieni i pozostaw wokół niego wolne miejsce. Minimum pełnego logo: 190 px szerokości; poniżej użyj symbolu.

Tekst marki w SVG jest na krzywych na podstawie Arial Rounded MT Bold. Treści szablonów używają edytowalnego tekstu Lato z rezerwą Trebuchet/Arial; fontów nie dołączono. PNG zachowują gotowy wygląd.

Wymiary i kadrowanie banera oparte na dokumentacji YouTube: https://support.google.com/youtube/answer/10456525?hl=pl . To zestaw plików, bez publikacji ani zmiany ustawień kanału.

sources/: skrypt budujący zestaw, kod bazowego renderera i kontury liter. Obraz koncepcyjny znajduje się w ../proposals/logo-v2-kierunki.png. Nie używaj całej planszy jako avatara.
'''
    (OUT/'README.md').write_text(guide,encoding='utf-8')
    # Keep preview labels aligned with this package, remove stale paper-mark copy.
    p=OUT/'podglad.html'; s=p.read_text(encoding='utf-8').replace('Ikony papierowe + uproszczone ikony interfejsu','Ikony z iskrą + uproszczone ikony interfejsu').replace('Lato Bold / Regular','Logotyp na krzywych / treści Lato')
    p.write_text(s,encoding='utf-8')
    # Website and its asset preparation helper must both point at the active brand.
    for a,b in [('logo/logo-poziome.svg','logo.svg'),('logo/znak.svg','mark.svg'),('favicon/favicon.svg','favicon.svg'),('icons/sprite.svg','icons.svg')]:shutil.copyfile(OUT/a,WEB/'assets'/b)
    p=WEB/'tools/prepare_assets.py';s=p.read_text(encoding='utf-8').replace('papier-i-melodia-v1','muzyczna-iskra-v1');p.write_text(s,encoding='utf-8')
    p=WEB/'index.html';s=p.read_text(encoding='utf-8').replace('assets/logo.svg"','assets/logo.svg?v=iskra1"').replace('assets/mark.svg"','assets/mark.svg?v=iskra1"').replace('assets/favicon.svg"','assets/favicon.svg?v=iskra1"').replace('Papier i melodia</span>','Muzyczna iskra</span>');p.write_text(s,encoding='utf-8')
    p=WEB/'PROJECT.md'
    project=p.read_text(encoding='utf-8')
    if 'Aktualizacja identyfikacji: wybrana Muzyczna iskra' not in project:
        p.write_text(project+'\nAktualizacja identyfikacji: wybrana Muzyczna iskra zastępuje kartkę z nutą. Bieżący pakiet: design/muzyczna-iskra-v1. Pliki do YouTube: youtube/profilowe-800.png oraz youtube/baner-2560x1440.png. Stary pakiet pozostaje archiwalny.\n',encoding='utf-8')
    src=OUT/'sources';src.mkdir(exist_ok=True)
    shutil.copyfile(old,src/'renderer-base.py')
    if Path(__file__).resolve()!=(src/'build_iskra.py').resolve():shutil.copyfile(__file__,src/'build_iskra.py')
    shutil.copyfile(outlines_path,src/'wordmark-outlines.json')
    # The base renderer copies itself as build_brand.py; remove that misleading entry point.
    (src/'build_brand.py').unlink(missing_ok=True)
    profile=(OUT/'_chrome-profile').resolve()
    assert profile.parent==OUT.resolve() and profile.name=='_chrome-profile'
    if profile.exists():shutil.rmtree(profile)
    from PIL import Image
    files={}
    for p in OUT.rglob('*.svg'):ET.parse(p)
    for p in OUT.rglob('*.png'):
        with Image.open(p) as im:files[p.relative_to(OUT).as_posix()]={'size':list(im.size),'bytes':p.stat().st_size}
    assert files['youtube/profilowe-800.png']['size']==[800,800]
    assert files['youtube/baner-2560x1440.png']['size']==[2560,1440]
    assert files['youtube/baner-2560x1440.png']['bytes']<6*1024*1024
    (OUT/'verification.json').write_text(json.dumps({'png_files':files,'svg_parsed':True,'brand_lettering':'outlined paths','banner_essential_bounds':[851,550,1730,890]},ensure_ascii=False,indent=2),encoding='utf-8')
    archive=shutil.make_archive(str(OUT.parent/'szkolne-hiciory-muzyczna-iskra-v1'),'zip',OUT.parent,OUT.name)
    print(json.dumps({'avatar':str(OUT/'youtube/profilowe-800.png'),'banner':str(OUT/'youtube/baner-2560x1440.png'),'archive':archive,'png_count':len(files)},ensure_ascii=False))

if __name__=='__main__':main()
