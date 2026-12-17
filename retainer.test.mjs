import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { BOOKING_LINK } from './site.mjs';
import { RETAINER, visiblePrice, credibilityHtml, renderRetainer } from './offer.mjs';

test('retainer prices stay hidden', () => {
  assert.equal(RETAINER.showPrices, false);
  assert.equal(RETAINER.sprint.price, null);
  assert.deepEqual(RETAINER.tiers.map(tier => [tier.name, tier.price]), [['Starter', null], ['Growth', null]]);
  assert.equal(visiblePrice(1500, 'month'), '');
  assert.equal(visiblePrice(4500), '');
  const html = renderRetainer();
  assert.doesNotMatch(html, /1,500|2,500|4,500|ex GST/);
  assert.equal(RETAINER.minimumTerm, "3-month minimum, then 30 days' notice");
  assert.equal(RETAINER.assessmentPrice, 'A$1,000 + GST assessment, credited to your first month');
  assert.match(html, /3-month minimum, then 30 days&#39; notice/);
  assert.equal(html.match(/A\$1,000 \+ GST assessment, credited to your first month/g).length, 2);
  assert.doesNotMatch(RETAINER.path[1].text, /A\$1,000/);
  assert.match(html, /credited to your first month\. The assessment looks at/);
  assert.match(html, /Starter/);
  assert.match(html, /Growth/);
  assert.match(html, /3 AI skills set up and running/);
  assert.match(html, /6 AI skills set up and running/);
});

test('the Growth tier includes a monthly tune-up before the numbers review', () => {
  const html = renderRetainer();
  const growth = html.match(/<h3>Growth<\/h3><ul>(.*?)<\/ul>/)[1];
  assert.match(growth, /<li>6 AI skills set up and running for your business<\/li><li>A monthly tune-up<\/li><li>A monthly numbers review<\/li><li>Priority support<\/li>/);
});

test('each tier and the page ask to book a call for pricing', () => {
  assert.equal(BOOKING_LINK, '{{BookingLink}}');
  assert.equal(RETAINER.cta.href, BOOKING_LINK);
  assert.equal(RETAINER.cta.label, 'Book a call for pricing');
  assert.equal(RETAINER.scoreCall.label, 'Book a free 20-min GTM score call');
  assert.equal(RETAINER.scoreCall.href, BOOKING_LINK);
  const html = renderRetainer();
  assert.equal(html.split('Book a call for pricing').length - 1, 4);
  assert.equal(html.match(/href="\{\{BookingLink\}\}"/g).length, 4);
  assert.match(html, /You approve every AI draft before anything is sent/);
  assert.doesNotMatch(html, /To be confirmed on the call/);
});

test('an empty credibility slot renders nothing', () => {
  assert.equal(RETAINER.credibility.line, '');
  assert.deepEqual(RETAINER.credibility.clients, []);
  assert.equal(credibilityHtml(RETAINER), '');
  assert.equal(credibilityHtml({ credibility: { line: '  ', clients: [{ name: '  ', logo: '' }], attribution: { label: '', href: '' } } }), '');
  assert.doesNotMatch(renderRetainer(), /credibility|GoFetch/);
});

test('the retainer copy does not invent proof', () => {
  const html = renderRetainer().toLowerCase();
  for (const word of ['testimonial', 'case study', 'guarantee', 'roi', 'client logo', 'hours saved', '%', 'gofetch']) {
    assert.equal(html.includes(word), false, word);
  }
});

test('the retainer view is in the sitemap and the app route', async () => {
  const sitemap = await readFile(new URL('./sitemap.xml', import.meta.url), 'utf8');
  const app = await readFile(new URL('./app.mjs', import.meta.url), 'utf8');
  const offer = await readFile(new URL('./offer.mjs', import.meta.url), 'utf8');
  assert.match(sitemap, /#retainer/);
  assert.match(app, /renderRetainer/);
  assert.match(app, /Book a free 20-min GTM score call|scoreCall/);
  assert.doesNotMatch(offer, /GoFetch/);
});
