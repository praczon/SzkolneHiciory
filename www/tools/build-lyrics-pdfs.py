"""Build printable A4 lyrics from the lyrics on the song pages.

Run with Python + reportlab + fonttools. Source text and repeated choruses are preserved.
The generated PDFs are checked in; the normal website build needs no Python.
"""
from html import escape
from html.parser import HTMLParser
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import re
import argparse

from reportlab.graphics import renderPDF
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph
from fontTools.ttLib import TTFont as FontToolsFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "assets" / "lyrics"
PLUM = colors.HexColor("#533A71")
INK = colors.HexColor("#30243D")
MUTED = colors.HexColor("#62596A")
PEACH = colors.HexColor("#FFB38A")
LINE = colors.HexColor("#DED7E3")
SONGS = [
    ("zostaw-nam-po-prostu-czas", "Zostaw nam po prostu czas", 14.3, 20.2),
    ("mikolaju-wskakuj-w-sanie", "Mikołaju, wskakuj w sanie!", 13, 18.2),
    ("dla-kogo-swieci-ta-gwiazda", "Dla kogo świeci ta gwiazda?", 12.5, 17.5, 3),
    ("wspolny-stol", "Wspólny stół", 10.6, 13.3, 3),
]


class LyricsParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.sections = []
        self.current = None
        self.depth = 0
        self.capture = None
        self.buffer = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "div":
            if self.current is not None:
                self.depth += 1
            elif "song-lyric-part" in attrs.get("class", "").split():
                self.current = {"heading": "", "paragraphs": [], "chorus": "is-chorus" in attrs.get("class", "").split()}
                self.depth = 1
        if self.current is not None and tag in ("h3", "p"):
            self.capture = tag
            self.buffer = []
        if self.capture == "p" and tag == "br":
            self.buffer.append("\n")

    def handle_data(self, data):
        if self.capture is not None:
            self.buffer.append(data)

    def handle_endtag(self, tag):
        if self.current is None:
            return
        if self.capture == tag:
            lines = [re.sub(r"\s+", " ", line).strip() for line in "".join(self.buffer).splitlines()]
            text = "\n".join(line for line in lines if line)
            if tag == "h3":
                self.current["heading"] = text
            elif tag == "p":
                self.current["paragraphs"].append(text)
            self.capture = None
        if tag == "div":
            self.depth -= 1
            if self.depth == 0:
                self.sections.append(self.current)
                self.current = None


def section_layout(section, width, body_style):
    parts = []
    for text in section["paragraphs"]:
        paragraph = Paragraph("<br/>".join(escape(line) for line in text.splitlines()), body_style)
        _, height = paragraph.wrap(width, 1000)
        parts.append((paragraph, height))
    return parts, 24 + sum(height for _, height in parts) + max(0, len(parts) - 1) * 9


def make_pdf(slug, title, size, leading, split_index=None):
    parser = LyricsParser()
    source = ROOT / "piosenki" / f"{slug}.html"
    if not source.exists():
        source = ROOT / "drafts" / f"{slug}.html"
    parser.feed(source.read_text(encoding="utf-8"))
    sections = parser.sections
    assert len(sections) in (4, 5, 6), f"Unexpected section count: {slug}"
    split = split_index if split_index is not None else next(i for i, section in enumerate(sections) if section["heading"] == "Zwrotka 2")
    columns = [sections[:split], sections[split:]]
    width, height = A4
    margin, gutter = 44, 32
    column_width = (width - 2 * margin - gutter) / 2
    page = canvas.Canvas(str(OUTPUT / f"{slug}-tekst.pdf"), pagesize=A4, pageCompression=1, invariant=1)
    page.setTitle(f"{title} - tekst piosenki | Szkolne Hiciory")
    page.setAuthor("Szkolne Hiciory")
    page.setSubject("Tekst piosenki do wspólnego śpiewania i wydruku A4")
    page.setCreator("Szkolne Hiciory")
    page.drawImage(str(ROOT / "design" / "muzyczna-iskra-v1" / "logo" / "logo-poziome.png"), margin, height - 90, width=145, height=51.8, mask="auto")
    page.setFillColor(MUTED)
    page.setFont("Nunito", 9)
    page.drawRightString(width - margin, height - 59, "TEKST PIOSENKI")
    page.drawRightString(width - margin, height - 74, "Do wspólnego śpiewania")
    title_style = ParagraphStyle("title", fontName="NunitoBold", fontSize=26, leading=31, textColor=PLUM)
    title_paragraph = Paragraph(escape(title), title_style)
    _, title_height = title_paragraph.wrap(width - 2 * margin, 100)
    title_top = height - 117
    title_paragraph.drawOn(page, margin, title_top - title_height)
    rule_y = title_top - title_height - 18
    page.setStrokeColor(PEACH)
    page.setLineWidth(2)
    page.line(margin, rule_y, width - margin, rule_y)
    body_top = rule_y - 27
    body_style = ParagraphStyle("lyrics", fontName="Nunito", fontSize=size, leading=leading, textColor=INK, splitLongWords=False)
    bottoms = []
    for number, column in enumerate(columns):
        x = margin + number * (column_width + gutter)
        y = body_top
        for section in column:
            paragraphs, section_height = section_layout(section, column_width - 10, body_style)
            if section["chorus"]:
                page.setStrokeColor(PEACH)
                page.setLineWidth(2)
                page.line(x - 9, y + 1, x - 9, y - section_height + 5)
            page.setFillColor(PLUM)
            page.setFont("NunitoBold", 10)
            page.drawString(x, y - 10, section["heading"].upper())
            y -= 24
            for index, (paragraph, paragraph_height) in enumerate(paragraphs):
                paragraph.drawOn(page, x, y - paragraph_height)
                y -= paragraph_height
                if index + 1 < len(paragraphs):
                    y -= 9
            y -= 22
        bottoms.append(round(y, 2))
    assert min(bottoms) > 102, f"Lyrics overlap footer: {slug} {bottoms}"
    footer_y = 82
    page.setStrokeColor(LINE)
    page.setLineWidth(.6)
    page.line(margin, footer_y, width - margin, footer_y)
    page.setFillColor(PLUM)
    page.setFont("Nunito", 10)
    page.drawString(margin, 61, "Szkolne Hiciory")
    page.setFillColor(MUTED)
    page.setFont("Nunito", 9)
    page.drawString(margin, 46, "szkolnehiciory.pl")
    page.linkURL("https://szkolnehiciory.pl/", (margin, 42, margin + 100, 57), relative=0)
    page.drawRightString(width - margin - 48, 61, "Posłuchaj z karaoke")
    url = f"https://szkolnehiciory.pl/piosenki/{slug}"
    qr = QrCodeWidget(url)
    x1, y1, x2, y2 = qr.getBounds()
    qr_size = 43
    drawing = Drawing(qr_size, qr_size, transform=[qr_size / (x2-x1), 0, 0, qr_size / (y2-y1), 0, 0])
    drawing.add(qr)
    renderPDF.draw(drawing, page, width - margin - qr_size, 31)
    page.linkURL(url, (width - margin - qr_size, 31, width - margin, 31 + qr_size), relative=0)
    page.showPage()
    page.save()
    return {"slug": slug, "sections": len(sections), "lines": sum(len(p.splitlines()) for s in sections for p in s["paragraphs"]), "bottoms": bottoms}


if __name__ == "__main__":
    arguments = argparse.ArgumentParser(description=__doc__)
    arguments.add_argument("--song", choices=[song[0] for song in SONGS], help="Regenerate one song only")
    selected = arguments.parse_args().song
    OUTPUT.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(prefix="szkolne-pdf-fonts-") as temporary:
        for name, weight in [("Nunito", 500), ("NunitoBold", 800)]:
            source = FontToolsFont(ROOT / "assets" / "fonts" / "nunito-variable.ttf")
            font = instantiateVariableFont(source, {"wght": weight}, updateFontNames=True)
            target = Path(temporary) / f"{name}.ttf"
            font.save(target)
            pdfmetrics.registerFont(TTFont(name, str(target)))
        for song in SONGS:
            if selected is None or song[0] == selected:
                print(json.dumps(make_pdf(*song), ensure_ascii=False))
