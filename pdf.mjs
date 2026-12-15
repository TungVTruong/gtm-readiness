const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 52;
const GREEN = [24 / 255, 87 / 255, 68 / 255];
const INK = [26 / 255, 44 / 255, 38 / 255];
const MUTED = [61 / 255, 82 / 255, 73 / 255];
const PAPER = [244 / 255, 243 / 255, 238 / 255];
const PALE = [231 / 255, 240 / 255, 234 / 255];
const CONTENT_W = PAGE_W - MARGIN * 2;

const GLYPH = {
  32: 278, 33: 278, 34: 355, 35: 556, 36: 556, 37: 889, 38: 667, 39: 191,
  40: 333, 41: 333, 42: 389, 43: 584, 44: 278, 45: 333, 46: 278, 47: 278,
  58: 278, 59: 278, 63: 556, 64: 1015, 73: 278, 74: 500, 77: 833, 87: 944,
  102: 278, 105: 278, 106: 278, 108: 278, 109: 833, 114: 333, 116: 278, 119: 722
};

function units(code) {
  if (GLYPH[code]) return GLYPH[code];
  if (code >= 48 && code <= 57) return 556;
  if (code >= 65 && code <= 90) return 667;
  if (code >= 97 && code <= 122) return 556;
  return 520;
}

function measure(text, size, font) {
  const scale = font === 'F2' ? 1.08 : 1;
  let width = 0;
  for (const code of winAnsi(text)) width += units(code) * scale;
  return width / 1000 * size;
}

function wrap(text, size, font, width) {
  const paragraphs = String(text || '').split(/\n/);
  const lines = [];
  for (const paragraph of paragraphs) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (!words.length) { lines.push(''); continue; }
    let line = '';
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure(next, size, font) > width) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    if (line) lines.push(line);
  }
  return lines.length ? lines : [''];
}

function winAnsi(text) {
  const map = {
    '\u2010': 0x2d, '\u2011': 0x2d, '\u2012': 0x2d, '\u2013': 0x96, '\u2014': 0x97,
    '\u2018': 0x91, '\u2019': 0x92, '\u201a': 0x82, '\u201c': 0x93, '\u201d': 0x94,
    '\u2022': 0x95, '\u2026': 0x85, '\u00a0': 0x20, '\u202f': 0x20, '\u00b7': 0xb7
  };
  const bytes = [];
  for (const ch of String(text ?? '')) {
    const code = ch.codePointAt(0);
    if (map[ch]) bytes.push(map[ch]);
    else if (code >= 32 && code <= 255 && code !== 127) bytes.push(code);
    else if (code === 10) bytes.push(10);
    else bytes.push(0x3f);
  }
  return bytes;
}

function pdfString(text) {
  let out = '(';
  for (const byte of winAnsi(text)) {
    if (byte === 0x28 || byte === 0x29 || byte === 0x5c) out += `\\${String.fromCharCode(byte)}`;
    else if (byte < 32 || byte > 126) out += `\\${byte.toString(8).padStart(3, '0')}`;
    else out += String.fromCharCode(byte);
  }
  return `${out})`;
}

function num(value) {
  return (Math.round(value * 100) / 100).toString();
}

function rgb(color) {
  return color.map(num).join(' ');
}

class Layout {
  constructor(report) {
    this.report = report;
    this.pages = [];
    this.page = null;
    this.y = 0;
  }

  command(line) { this.page.push(line); }

  addPage(cover) {
    this.page = [];
    this.pages.push(this.page);
    this.cover = cover;
    if (cover) {
      this.command(`${rgb(PAPER)} rg`);
      this.command(`0 0 ${num(PAGE_W)} ${num(PAGE_H)} re f`);
      this.y = PAGE_H;
      return;
    }
    this.command(`${rgb([1, 1, 1])} rg`);
    this.command(`0 0 ${num(PAGE_W)} ${num(PAGE_H)} re f`);
    this.command(`${rgb(GREEN)} rg`);
    this.command(`0 ${num(PAGE_H - 32)} ${num(PAGE_W)} 32 re f`);
    this.drawText('GTM READINESS', MARGIN, PAGE_H - 21, 9, 'F2', [1, 1, 1]);
    const headerName = this.report.name.length > 36 ? `${this.report.name.slice(0, 34)}...` : this.report.name;
    this.drawText(headerName, PAGE_W - MARGIN - measure(headerName, 9, 'F1'), PAGE_H - 21, 9, 'F1', [1, 1, 1]);
    this.y = PAGE_H - 64;
  }

  drawText(text, x, y, size, font, color) {
    this.command('BT');
    this.command(`${rgb(color)} rg`);
    this.command(`/${font} ${num(size)} Tf`);
    this.command(`${num(x)} ${num(y)} Td`);
    this.command(`${pdfString(text)} Tj`);
    this.command('ET');
  }

  need(height) {
    if (this.y - height < 56) this.addPage(false);
  }

  paragraph(text, { size = 11, font = 'F1', color = INK, gap = 4, before = 0, width = CONTENT_W, indent = 0 } = {}) {
    if (!text) return;
    this.y -= before;
    const lines = wrap(text, size, font, width);
    const leading = size + gap;
    this.need(leading * Math.min(lines.length, 2));
    for (const line of lines) {
      if (this.y - leading < 56) this.addPage(false);
      this.drawText(line, MARGIN + indent, this.y - size, size, font, color);
      this.y -= leading;
    }
  }

  heading(text) {
    this.y -= 16;
    this.need(36);
    this.drawText(text, MARGIN, this.y - 16, 16, 'F2', GREEN);
    this.y -= 24;
    this.command(`${rgb(GREEN)} rg`);
    this.command(`${num(MARGIN)} ${num(this.y)} 32 2.2 re f`);
    this.y -= 16;
  }

  rule() {
    this.y -= 6;
    this.command(`${rgb([0.85, 0.89, 0.86])} rg`);
    this.command(`${num(MARGIN)} ${num(this.y)} ${num(CONTENT_W)} 0.6 re f`);
    this.y -= 12;
  }

  cover() {
    const report = this.report;
    this.addPage(true);
    const nameLines = wrap(report.name, 32, 'F2', CONTENT_W).slice(0, 3);
    const nameStart = PAGE_H - (report.fictional ? 150 : 124);
    const dateY = nameStart - nameLines.length * 40 - 6;
    const greenBottom = dateY - 34;
    this.command(`${rgb(GREEN)} rg`);
    this.command(`0 ${num(greenBottom)} ${num(PAGE_W)} ${num(PAGE_H - greenBottom)} re f`);
    this.drawText('GTM READINESS', MARGIN, PAGE_H - 58, 11, 'F2', [0.83, 0.95, 0.65]);
    if (report.fictional) this.drawText('FICTIONAL EXAMPLE', MARGIN, PAGE_H - 78, 11, 'F2', [1, 1, 1]);
    let nameY = nameStart;
    for (const line of nameLines) {
      this.drawText(line, MARGIN, nameY, 32, 'F2', [1, 1, 1]);
      nameY -= 40;
    }
    this.drawText(report.date, MARGIN, dateY, 12, 'F1', [0.83, 0.95, 0.65]);
    this.y = greenBottom - 36;
    this.paragraph(report.scoreKind.toUpperCase(), { size: 10, font: 'F2', color: MUTED, gap: 2 });
    this.y -= 74;
    this.drawText(report.score, MARGIN, this.y, 64, 'F2', INK);
    this.drawText(`/ ${report.max}`, MARGIN + measure(report.score, 64, 'F2') + 12, this.y + 16, 16, 'F1', MUTED);
    this.y -= 18;
    this.drawText(report.band, MARGIN, this.y, 22, 'F2', GREEN);
    this.y -= 16;
    this.paragraph(report.bandNote, { size: 12, color: INK, gap: 4 });
    if (report.evidenceLine) this.paragraph(report.evidenceLine, { size: 11, color: MUTED, before: 8 });
    if (report.provisionalLine) this.paragraph(report.provisionalLine, { size: 11, color: MUTED, before: 8 });
    if (report.experiment) {
      this.y -= 16;
      const top = this.y;
      this.paragraph(report.experiment.title, { size: 14, font: 'F2' });
      this.paragraph(report.experiment.success, { size: 11, color: MUTED, before: 3 });
      this.command(`${rgb(GREEN)} rg`);
      this.command(`${num(MARGIN - 14)} ${num(this.y + 2)} 3 ${num(Math.max(18, top - this.y - 4))} re f`);
    }
    this.drawText("Informed by Galactic Horizon's GTM Strategy masterclass.", MARGIN, 36, 9, 'F1', MUTED);
  }

  compose() {
    const report = this.report;
    this.cover();
    this.addPage(false);
    if (report.weakest.length) {
      this.heading('Where the evidence is thinnest');
      report.weakest.forEach((area, index) => {
        this.paragraph(`${index + 1}.  ${area.name}`, { size: 13, font: 'F2', before: index ? 8 : 0 });
        this.paragraph(area.note, { size: 11, color: MUTED, before: 2 });
      });
    } else if (report.ready) {
      this.heading('Where the evidence is thinnest');
      this.paragraph('Nothing in the completed answers sat below the strongest description. This is a self-assessment, not a prediction.');
    }
    if (report.answers.length) {
      this.heading('What customers have done');
      for (const answer of report.answers) {
        this.paragraph(answer.name, { size: 12, font: 'F2', before: 8 });
        this.paragraph(`${answer.label}${answer.points ? ` · ${answer.points}` : ''}`, { size: 11, color: MUTED, before: 2 });
      }
    }
    this.heading('Your next experiment');
    this.paragraph(report.sourceLine, { size: 11, color: MUTED });
    if (report.experiment) {
      this.paragraph(report.experiment.title, { size: 14, font: 'F2', before: 12 });
      this.paragraph(report.experiment.why, { size: 11, color: MUTED, before: 4 });
      this.paragraph(report.experiment.detail, { size: 12, before: 8 });
      this.paragraph(`What counts as success. ${report.experiment.success}`, { size: 12, before: 8 });
      this.paragraph(report.experiment.timing, { size: 11, color: MUTED, before: 6 });
    } else {
      this.paragraph('No single gap stood out from the answers on this report.', { before: 10 });
    }
    this.heading('The four moves');
    for (const move of report.moves) {
      this.paragraph(`${move.number}.  ${move.title}`, { size: 13, font: 'F2', before: 10 });
      this.paragraph(move.text || 'Not written yet.', { size: 11, color: move.text ? INK : MUTED, before: 3 });
    }
    this.heading('90-day plan');
    for (const phase of report.phases) {
      this.paragraph(`${phase.days}  ·  ${phase.name}`, { size: 13, font: 'F2', before: 10 });
      this.paragraph(phase.workstreams, { size: 10, color: MUTED, before: 2 });
      this.paragraph(phase.text || 'Not written yet.', { size: 11, color: phase.text ? INK : MUTED, before: 3 });
    }
    if (report.categories.length) {
      this.heading(report.useFull ? '150-point scorecard' : 'Scorecard so far');
      if (!report.useFull) this.paragraph('A launch-readiness band is withheld until all 30 criteria are rated. A blank is unknown. A zero is an answer.', { size: 11, color: MUTED });
      for (const category of report.categories) {
        this.paragraph(`${category.title}   ${category.score} / ${category.max}`, { size: 12, font: 'F2', before: 8 });
        this.paragraph(`${category.rated} of 5 criteria rated`, { size: 10, color: MUTED, before: 2 });
      }
    }
    this.y -= 18;
    this.rule();
    this.paragraph('This is a self-assessment. It is not a prediction of commercial success, and nothing here was independently verified. The 150-point bands appear only when all 30 criteria are rated. The six-question score is a separate reading of those six answers.', { size: 9, color: MUTED });
    this.paragraph("Informed by Galactic Horizon's GTM Strategy masterclass.", { size: 9, color: MUTED, before: 6 });
    this.numberPages();
  }

  numberPages() {
    this.pages.forEach((commands, index) => {
      if (index === 0) return;
      const label = `${index + 1}`;
      commands.push('BT');
      commands.push(`${rgb(MUTED)} rg`);
      commands.push('/F1 9 Tf');
      commands.push(`${num(PAGE_W - MARGIN - measure(label, 9, 'F1'))} 36 Td`);
      commands.push(`${pdfString(label)} Tj`);
      commands.push('ET');
    });
  }

  bytes() {
    const objects = [];
    const add = body => { objects.push(body); return objects.length; };
    const font = base => add(`<< /Type /Font /Subtype /Type1 /BaseFont /${base} /Encoding /WinAnsiEncoding >>`);
    const regular = font('Helvetica');
    const bold = font('Helvetica-Bold');
    const oblique = font('Helvetica-Oblique');
    const pageIds = [];
    for (const commands of this.pages) {
      const stream = commands.join('\n');
      const contentId = add(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
      const pageId = add(`<< /Type /Page /Parent PAGES /MediaBox [0 0 ${num(PAGE_W)} ${num(PAGE_H)}] /Resources << /Font << /F1 ${regular} 0 R /F2 ${bold} 0 R /F3 ${oblique} 0 R >> >> /Contents ${contentId} 0 R >>`);
      pageIds.push(pageId);
    }
    const pagesId = add(`<< /Type /Pages /Count ${pageIds.length} /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] >>`);
    const catalogId = add(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);
    let body = '%PDF-1.4\n% GTM Readiness\n';
    const offsets = [0];
    const rendered = objects.map((entry, index) => {
      const id = index + 1;
      const text = entry.replace('Parent PAGES', `Parent ${pagesId} 0 R`);
      return `${id} 0 obj\n${text}\nendobj\n`;
    });
    for (const chunk of rendered) {
      offsets.push(body.length);
      body += chunk;
    }
    const xref = body.length;
    body += `xref\n0 ${objects.length + 1}\n`;
    body += `0000000000 65535 f \n`;
    for (let i = 1; i < offsets.length; i += 1) body += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    body += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xref}\n%%EOF`;
    return new TextEncoder().encode(body);
  }
}

export function buildPdf(report) {
  const layout = new Layout(report);
  layout.compose();
  return layout.bytes();
}
