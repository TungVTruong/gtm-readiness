const encoder = new TextEncoder();

function xmlText(value) {
  return String(value).replace(/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD]/gu, '')
    .replace(/[&<>]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[char]));
}

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function concat(parts) {
  const length = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(length);
  let offset = 0;
  for (const part of parts) { out.set(part, offset); offset += part.length; }
  return out;
}

export function zipStored(files) {
  const locals = [];
  const directory = [];
  let offset = 0;
  for (const [path, text] of Object.entries(files)) {
    const name = encoder.encode(path);
    const bytes = encoder.encode(text);
    const checksum = crc32(bytes);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(12, 33, true);
    local.setUint32(14, checksum, true);
    local.setUint32(18, bytes.length, true);
    local.setUint32(22, bytes.length, true);
    local.setUint16(26, name.length, true);
    const localBytes = new Uint8Array(local.buffer);
    locals.push(localBytes, name, bytes);
    const entry = new DataView(new ArrayBuffer(46));
    entry.setUint32(0, 0x02014b50, true);
    entry.setUint16(4, 20, true);
    entry.setUint16(6, 20, true);
    entry.setUint16(14, 33, true);
    entry.setUint32(16, checksum, true);
    entry.setUint32(20, bytes.length, true);
    entry.setUint32(24, bytes.length, true);
    entry.setUint16(28, name.length, true);
    entry.setUint32(42, offset, true);
    directory.push(new Uint8Array(entry.buffer), name);
    offset += localBytes.length + name.length + bytes.length;
  }
  const directoryBytes = concat(directory);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, Object.keys(files).length, true);
  end.setUint16(10, Object.keys(files).length, true);
  end.setUint32(12, directoryBytes.length, true);
  end.setUint32(16, offset, true);
  return concat([...locals, directoryBytes, new Uint8Array(end.buffer)]);
}

export function reportBlocks(report) {
  const blocks = [];
  const add = (type, text) => { if (text) blocks.push({ type, text: String(text) }); };
  add('title', report.fictional ? 'GTM Readiness report · Fictional example' : 'GTM Readiness report');
  add('text', `${report.name} · ${report.date}`);
  if (report.fictional) add('text', 'Fictional example. WattWise is not a real company. These answers were made up to show the report.');
  add('section', report.scoreKind);
  add('text', `${report.score} of ${report.max} · ${report.band}`);
  add('text', report.bandNote);
  add('text', report.evidenceLine);
  add('text', report.provisionalLine);
  if (report.weakest.length) {
    add('section', 'Where the evidence is thinnest');
    report.weakest.forEach((area, index) => add('item', `${index + 1}. ${area.name} — ${area.note}`));
  }
  if (report.answers.length) {
    add('section', 'What customers have done');
    for (const answer of report.answers) add('item', `${answer.name}: ${answer.label}${answer.points ? ` (${answer.points})` : ''}`);
  }
  add('section', 'Your next experiment');
  add('text', report.sourceLine);
  if (report.experiment) {
    add('subsection', report.experiment.title);
    add('text', report.experiment.why);
    add('text', report.experiment.detail);
    add('text', `What counts as success: ${report.experiment.success}`);
    add('text', report.experiment.timing);
  }
  add('section', 'The four moves');
  for (const move of report.moves) add('item', `${move.number}. ${move.title}: ${move.text || 'Not written yet.'}`);
  add('section', '90-day plan');
  for (const phase of report.phases) add('item', `${phase.days} · ${phase.name}: ${phase.text || 'Not written yet.'}`);
  if (report.categories.length) {
    add('section', report.useFull ? '150-point scorecard' : 'Scorecard so far');
    for (const category of report.categories) add('item', `${category.title}: ${category.score} of ${category.max} (${category.rated} of 5 rated)`);
  }
  add('text', 'This is a self-assessment. It is not a prediction of commercial success. The 150-point band appears only when all 30 criteria are rated.');
  add('text', "Informed by Galactic Horizon's GTM Strategy masterclass.");
  return blocks;
}

export function markdown(report) {
  const prefix = { title: '# ', section: '\n## ', subsection: '### ', item: '- ', text: '' };
  return `${reportBlocks(report).map(({ type, text }) => `${prefix[type] ?? ''}${text}`).join('\n')}\n`;
}

export function docx(report) {
  const w = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const relationships = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const packageRelationships = 'http://schemas.openxmlformats.org/package/2006/relationships';
  const styles = { title: 'Title', section: 'Heading1', subsection: 'Heading2' };
  const paragraphs = reportBlocks(report).map(({ type, text }) => {
    const style = styles[type];
    const display = type === 'item' ? `• ${text}` : text;
    const runs = xmlText(display).split(/\n/).map(line => `<w:t xml:space="preserve">${line}</w:t>`).join('<w:br/>');
    return `<w:p>${style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : ''}<w:r>${runs}</w:r></w:p>`;
  }).join('');
  const styleXml = [['Title', 'Title', 42], ['Heading1', 'heading 1', 30, 0], ['Heading2', 'heading 2', 24, 1]]
    .map(([id, name, size, level]) => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:before="240" w:after="80"/>${level === undefined ? '' : `<w:outlineLvl w:val="${level}"/>`}</w:pPr><w:rPr><w:b/><w:sz w:val="${size}"/></w:rPr></w:style>`).join('');
  return zipStored({
    '[Content_Types].xml': '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>',
    '_rels/.rels': `<Relationships xmlns="${packageRelationships}"><Relationship Id="rId1" Type="${relationships}/officeDocument" Target="word/document.xml"/></Relationships>`,
    'word/_rels/document.xml.rels': `<Relationships xmlns="${packageRelationships}"><Relationship Id="rId1" Type="${relationships}/styles" Target="styles.xml"/></Relationships>`,
    'word/document.xml': `<w:document xmlns:w="${w}"><w:body>${paragraphs}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/></w:sectPr></w:body></w:document>`,
    'word/styles.xml': `<w:styles xmlns:w="${w}"><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:rPr><w:sz w:val="22"/></w:rPr></w:style>${styleXml}</w:styles>`
  });
}
