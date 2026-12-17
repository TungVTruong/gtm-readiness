import { BOOKING_LINK } from './site.mjs';

export const MINIMUM_TERM = "3-month minimum, then 30 days' notice";
export const ASSESSMENT_PRICE = 'A$1,000 + GST assessment, credited to your first month';

/**
 * Draft AI Ops Retainer copy. Tom: edit tiers, wording and, later, prices here.
 * showPrices is false and each price is null, so no amount is rendered.
 * credibility stays empty until a line or a client list is added.
 * Nothing on this page is a result claim, a testimonial, or a guarantee.
 */
export const RETAINER = {
  draft: true,
  draftNote: 'Draft. Wording, prices and what is included can still change.',
  title: 'AI Ops Retainer',
  pageTitle: 'AI Ops Retainer',
  socialTitle: 'AI Ops Retainer for Australian businesses',
  socialDescription: 'A monthly retainer that sets up AI skills for repetitive work. You approve every draft before it is sent. Delivered remotely.',
  kicker: 'Monthly help, delivered remotely',
  audience: 'For Australian small businesses and startup founders.',
  lede: 'A monthly retainer that sets up a small set of AI skills for repetitive work in your business, then keeps them tuned. You stay in charge of anything a customer would see.',
  pathHeading: 'How the work is sequenced',
  path: [
    {
      title: 'Free 20-minute GTM and AI score call',
      text: 'We look at your go-to-market score and which repetitive work is a candidate for an AI skill.'
    },
    {
      title: 'A paid assessment, or the sprint',
      text: 'You choose one next step. They are alternatives, not a bundle. The assessment fee is credited to your first month.'
    },
    {
      title: 'Monthly AI Ops Retainer',
      text: 'If you want those skills kept running, you move onto a monthly retainer.'
    }
  ],
  assessment: {
    name: 'AI process assessment',
    text: 'The assessment looks at 2 to 5 manual, repetitive processes. It maps each one to a reusable AI skill, includes an estimate of time that process may save, and proposes a retainer. The estimate is for your processes. It is not a promised result.'
  },
  sprint: {
    name: 'GTM + AI sprint',
    price: null,
    text: 'A fixed piece of GTM and AI work, instead of the assessment. Pricing is covered on the call.'
  },
  tiersHeading: 'Monthly retainer',
  minimumTerm: MINIMUM_TERM,
  assessmentPrice: ASSESSMENT_PRICE,
  showPrices: false,
  tiers: [
    {
      id: 'starter',
      name: 'Starter',
      price: null,
      period: 'month',
      points: [
        '3 AI skills set up and running for your business',
        'A monthly tune-up'
      ]
    },
    {
      id: 'growth',
      name: 'Growth',
      price: null,
      period: 'month',
      points: [
        '6 AI skills set up and running for your business',
        'A monthly tune-up',
        'A monthly numbers review',
        'Priority support'
      ]
    }
  ],
  currency: 'AUD',
  taxNote: '+ GST',
  credibility: {
    line: '',
    clients: [],
    attribution: { label: '', href: '' }
  },
  approval: 'You approve every AI draft before anything is sent.',
  skillsHeading: 'Examples of skills you can choose',
  skillsIntro: 'These are examples from the skill library, not a list everyone receives. We pick a few that match the work you actually do.',
  skills: [
    'Draft replies to new leads and enquiries',
    'Draft replies to common customer questions',
    'Draft responses to Google reviews',
    'Draft reminders for unpaid invoices',
    'Build quotes and estimates',
    'Draft proposals',
    'Plan scheduling and dispatch',
    'Draft job ads and a first screen of candidates',
    'Turn a voice memo into a standard operating procedure',
    'Draft a weekly numbers report'
  ],
  scoreCall: {
    label: 'Book a free 20-min GTM score call',
    href: BOOKING_LINK
  },
  cta: {
    label: 'Book a call for pricing',
    href: BOOKING_LINK
  },
  secondaryLabel: 'AI Ops Retainer',
  navLabel: 'Retainer',
  nudge: 'Want these skills running in the business? The retainer is the monthly option after the call.',
  faqHeading: 'Questions',
  faq: [
    {
      question: 'Is there a minimum term?',
      answer: MINIMUM_TERM
    },
    {
      question: 'How do I cancel?',
      answer: MINIMUM_TERM
    },
    {
      question: 'What does the assessment cost?',
      answer: ASSESSMENT_PRICE
    },
    {
      question: 'Where are the prices?',
      answer: 'Pricing is covered on the call.'
    },
    {
      question: 'Where is the work delivered?',
      answer: 'Remotely, for Australian small businesses and startup founders.'
    }
  ]
};

export function formatAud(amount) {
  return `A$${Number(amount).toLocaleString('en-AU')}`;
}

export function visiblePrice(amount, period) {
  if (!RETAINER.showPrices || amount == null || amount === '') return '';
  const formatted = formatAud(amount);
  return period ? `${formatted} a ${period} ${RETAINER.taxNote}` : `${formatted} ${RETAINER.taxNote}`;
}

export function credibilityHtml(offer) {
  const slot = offer.credibility || {};
  const line = (slot.line || '').trim();
  const clients = Array.isArray(slot.clients) ? slot.clients.filter(client => (client?.name || '').trim() || (client?.logo || '').trim()) : [];
  if (!line && !clients.length) return '';
  const names = clients.map(client => {
    const name = escape((client.name || '').trim());
    const logo = (client.logo || '').trim();
    const mark = logo ? `<img src="${escape(logo)}" alt="">` : '';
    return `<li>${mark}${name}</li>`;
  }).join('');
  const source = slot.attribution || {};
  const attribution = (source.label || '').trim() && (source.href || '').trim()
    ? `<p><a href="${escape(source.href)}">${escape(source.label)}</a></p>`
    : '';
  return `<section class="credibility">${line ? `<p>${escape(line)}</p>` : ''}${names ? `<ul>${names}</ul>` : ''}${attribution}</section>`;
}

const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

export function renderRetainer() {
  const offer = RETAINER;
  const cta = `<a class="btn primary" href="${escape(offer.cta.href)}">${escape(offer.cta.label)}</a>`;
  const steps = offer.path.map(step => `<li><strong>${escape(step.title)}</strong><span>${escape(step.text)}</span></li>`).join('');
  const tiers = offer.tiers.map(tier => {
    const price = visiblePrice(tier.price, tier.period);
    return `<article class="tier"><h3>${escape(tier.name)}</h3>${price ? `<p class="price">${escape(price)}</p>` : ''}<ul>${tier.points.map(point => `<li>${escape(point)}</li>`).join('')}</ul><div class="actions">${cta}</div></article>`;
  }).join('');
  const skills = offer.skills.map(skill => `<li>${escape(skill)}</li>`).join('');
  const faq = offer.faq.map(item => `<h3>${escape(item.question)}</h3><p>${escape(item.answer)}</p>`).join('');
  const sprintPrice = visiblePrice(offer.sprint.price);
  return `<article class="offer"><p class="kicker">${escape(offer.kicker)}</p><h1 id="page-title" tabindex="-1">${escape(offer.title)}</h1><p class="dek">${escape(offer.lede)}</p><p>${escape(offer.audience)} ${escape(offer.draftNote)}</p>${credibilityHtml(offer)}<div class="actions">${cta}</div><section><h2>${escape(offer.pathHeading)}</h2><ol class="path">${steps}</ol><h3>${escape(offer.assessment.name)}</h3><p>${escape(offer.assessmentPrice)}. ${escape(offer.assessment.text)}</p><h3>${escape(offer.sprint.name)}</h3><p>${escape(offer.sprint.text)}${sprintPrice ? ` ${escape(sprintPrice)}.` : ''}</p></section><section><h2>${escape(offer.tiersHeading)}</h2><p>${escape(offer.minimumTerm)}</p><div class="tiers">${tiers}</div></section><section><h2>${escape(offer.skillsHeading)}</h2><p>${escape(offer.skillsIntro)}</p><p class="approval">${escape(offer.approval)}</p><ul class="skills">${skills}</ul></section><section><h2>${escape(offer.faqHeading)}</h2>${faq}</section><div class="actions">${cta}</div></article>`;
}
