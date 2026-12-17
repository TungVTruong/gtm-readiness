import { BOOKING_LINK } from './site.mjs';

/**
 * Draft AI Ops Retainer copy. Tom: edit prices, tiers and wording here.
 * Prices are Australian dollars, excluding GST. Nothing on this page is a
 * result claim, a testimonial, or a guarantee.
 */
export const RETAINER = {
  draft: true,
  draftNote: 'Draft. Wording, prices and what is included can still change.',
  title: 'AI Ops Retainer',
  pageTitle: 'AI Ops Retainer',
  socialTitle: 'AI Ops Retainer for Australian businesses',
  socialDescription: 'A monthly retainer that sets up AI skills for repetitive work. You approve every draft before it is sent. Australian dollars, excluding GST. Delivered remotely.',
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
      text: 'You choose one next step. They are alternatives, not a bundle.'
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
    price: 4500,
    text: 'A fixed piece of GTM and AI work, instead of the assessment.'
  },
  tiersHeading: 'Monthly retainer',
  tiers: [
    {
      id: 'starter',
      name: 'Starter',
      price: 1500,
      period: 'month',
      points: [
        '3 AI skills set up and running for your business',
        'A monthly tune-up'
      ]
    },
    {
      id: 'growth',
      name: 'Growth',
      price: 2500,
      period: 'month',
      points: [
        '6 AI skills set up and running for your business',
        'A monthly numbers review',
        'Priority support'
      ]
    }
  ],
  currency: 'AUD',
  taxLabel: 'ex GST',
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
  cta: {
    label: 'Book a free 20-min GTM score call',
    href: BOOKING_LINK
  },
  secondaryLabel: 'AI Ops Retainer',
  navLabel: 'Retainer',
  nudge: 'Want these skills running in the business? The retainer is the monthly option after the call.',
  faqHeading: 'Questions',
  faq: [
    {
      question: 'Is there a minimum term?',
      answer: 'To be confirmed on the call.'
    },
    {
      question: 'How do I cancel?',
      answer: 'To be confirmed on the call.'
    },
    {
      question: 'Do the prices include GST?',
      answer: 'No. Prices are in Australian dollars and exclude GST.'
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

export function priceLine(amount, period = 'month') {
  return `${formatAud(amount)}/${period} ${RETAINER.taxLabel}`;
}

const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

export function renderRetainer() {
  const offer = RETAINER;
  const cta = `<a class="btn primary" href="${escape(offer.cta.href)}">${escape(offer.cta.label)}</a>`;
  const steps = offer.path.map(step => `<li><strong>${escape(step.title)}</strong><span>${escape(step.text)}</span></li>`).join('');
  const tiers = offer.tiers.map(tier => `<article class="tier"><h3>${escape(tier.name)}</h3><p class="price">${escape(formatAud(tier.price))}<span>/${escape(tier.period)} ${escape(offer.taxLabel)}</span></p><ul>${tier.points.map(point => `<li>${escape(point)}</li>`).join('')}</ul></article>`).join('');
  const skills = offer.skills.map(skill => `<li>${escape(skill)}</li>`).join('');
  const faq = offer.faq.map(item => `<h3>${escape(item.question)}</h3><p>${escape(item.answer)}</p>`).join('');
  return `<article class="offer"><p class="kicker">${escape(offer.kicker)}</p><h1 id="page-title" tabindex="-1">${escape(offer.title)}</h1><p class="dek">${escape(offer.lede)}</p><p>${escape(offer.audience)} ${escape(offer.draftNote)}</p><div class="actions">${cta}</div><section><h2>${escape(offer.pathHeading)}</h2><ol class="path">${steps}</ol><h3>${escape(offer.assessment.name)}</h3><p>${escape(offer.assessment.text)}</p><h3>${escape(offer.sprint.name)}</h3><p>${escape(offer.sprint.text)} ${escape(formatAud(offer.sprint.price))} ${escape(offer.taxLabel)}.</p></section><section><h2>${escape(offer.tiersHeading)}</h2><div class="tiers">${tiers}</div></section><section><h2>${escape(offer.skillsHeading)}</h2><p>${escape(offer.skillsIntro)}</p><p class="approval">${escape(offer.approval)}</p><ul class="skills">${skills}</ul></section><section><h2>${escape(offer.faqHeading)}</h2>${faq}</section><div class="actions">${cta}</div></article>`;
}
