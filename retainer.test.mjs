import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { BOOKING_LINK } from './site.mjs';
import { RETAINER, formatAud, priceLine, renderRetainer } from './offer.mjs';

test('retainer tiers use the draft AUD prices, excluding GST', () => {
  assert.equal(RETAINER.currency, 'AUD');
  assert.equal(RETAINER.taxLabel, 'ex GST');
  assert.deepEqual(RETAINER.tiers.map(tier => [tier.name, tier.price]), [['Starter', 1500], ['Growth', 2500]]);
  assert.equal(priceLine(1500), 'A$1,500/month ex GST');
  assert.equal(priceLine(2500), 'A$2,500/month ex GST');
  assert.equal(formatAud(RETAINER.sprint.price), 'A$4,500');
});

test('the retainer call to action uses the single booking link', () => {
  assert.equal(BOOKING_LINK, '{{BookingLink}}');
  assert.equal(RETAINER.cta.href, BOOKING_LINK);
  assert.equal(RETAINER.cta.label, 'Book a free 20-min GTM score call');
  const html = renderRetainer();
  const links = html.match(/href="[^"]+"/g);
  assert.ok(links.includes(`href="${BOOKING_LINK}"`));
  assert.equal(html.split(RETAINER.cta.label).length - 1, 2);
  assert.match(html, /A\$1,500/);
  assert.match(html, /A\$2,500/);
  assert.match(html, /A\$4,500/);
  assert.match(html, /Starter/);
  assert.match(html, /Growth/);
  assert.match(html, /ex GST/);
  assert.match(html, /You approve every AI draft before anything is sent/);
  assert.ok(RETAINER.faq.every(item => item.answer === 'To be confirmed on the call.' || !/minimum term|cancel/i.test(item.question)));
  assert.match(html, /To be confirmed on the call/);
});

test('the retainer copy does not invent proof', () => {
  const html = renderRetainer().toLowerCase();
  for (const word of ['testimonial', 'case study', 'guarantee', 'roi', 'client logo', 'hours saved', '%']) {
    assert.equal(html.includes(word), false, word);
  }
});

test('the retainer view is in the sitemap and the app route', async () => {
  const sitemap = await readFile(new URL('./sitemap.xml', import.meta.url), 'utf8');
  const app = await readFile(new URL('./app.mjs', import.meta.url), 'utf8');
  assert.match(sitemap, /#retainer/);
  assert.match(app, /retainer/);
  assert.match(app, /renderRetainer/);
});
