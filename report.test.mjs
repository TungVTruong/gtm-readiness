import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { demoState, reportPayload } from './model.mjs';
import { buildPdf } from './pdf.mjs';
import { markdown, docx } from './export.mjs';
import { BOOKING_LINK, SITE_URL } from './site.mjs';

const data = JSON.parse(await readFile(new URL('./data.json', import.meta.url)));

test('the booking link and the public URL each have one source', async () => {
  assert.equal(BOOKING_LINK, '{{BookingLink}}');
  assert.equal(SITE_URL, 'https://gtm-fieldwork.vercel.app/');
  const app = await readFile(new URL('./app.mjs', import.meta.url), 'utf8');
  const html = await readFile(new URL('./index.html', import.meta.url), 'utf8');
  const robots = await readFile(new URL('./robots.txt', import.meta.url), 'utf8');
  assert.equal(app.includes('{{BookingLink}}'), false);
  assert.match(app, /BOOKING_LINK/);
  assert.match(html, /https:\/\/gtm-fieldwork\.vercel\.app\//);
  assert.match(html, /og:image/);
  assert.match(html, /twitter:card/);
  assert.match(robots, /sitemap\.xml/);
});

test('the sample report is a real PDF plus markdown and a word file', () => {
  const report = reportPayload(demoState(data), data, '15 December 2026');
  report.fictional = true;
  const pdf = Buffer.from(buildPdf(report));
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
  assert.ok(pdf.includes(Buffer.from('Momentum Building')));
  assert.ok(pdf.includes(Buffer.from('Wattwise')));
  assert.ok(pdf.includes(Buffer.from('four moves')) || pdf.includes(Buffer.from('The four moves')));
  assert.ok(pdf.includes(Buffer.from('90-day')));
  const text = markdown(report);
  assert.match(text, /104 of 150/);
  assert.match(text, /Test your price with five buyers/);
  assert.match(text, /Fictional example/);
  assert.match(text, /Galactic Horizon/);
  const word = Buffer.from(docx(report));
  assert.equal(word.subarray(0, 2).toString(), 'PK');
});
