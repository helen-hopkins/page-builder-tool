import type { ApprovedBlock, BlockContent, ContentSection, Theme, PageType } from '../types';
import { getIconSvg } from '../data/icons';

interface HtmlGeneratorInput {
  theme: Theme;
  pageType: PageType;
  blocks: ApprovedBlock[];
  blockContent: Record<string, BlockContent>;
  creationDate: string;
  toolVersion: string;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseSections(raw: string): ContentSection[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as ContentSection[];
  } catch { /* ignore */ }
  return [];
}

function renderIcon(id: string): string {
  if (!id) return '';
  const svg = getIconSvg(id);
  if (svg) {
    return `<span class="ods-icon" data-icon="${escapeHtml(id)}" role="img" aria-label="${escapeHtml(id)}">${svg}</span>`;
  }
  // Fallback: keep the data-icon hook so the published page can resolve artwork.
  return `<span class="ods-icon" data-icon="${escapeHtml(id)}" aria-label="${escapeHtml(id)}" role="img"></span>`;
}

function g(content: BlockContent, groupId: string): Record<string, string> {
  return (content[groupId] as Record<string, string> | undefined) ?? {};
}

function items(content: BlockContent, groupId: string): Array<Record<string, string>> {
  return (content[groupId] as Array<Record<string, string>> | undefined) ?? [];
}

function renderStars(rating: number): string {
  const full = Math.round(Math.max(0, Math.min(5, rating)));
  return Array.from({ length: 5 }, (_, i) =>
    `<span class="star ${i < full ? 'star--filled' : 'star--empty'}">★</span>`
  ).join('');
}

// ---------------------------------------------------------------------------
// Block renderers
// ---------------------------------------------------------------------------

function renderProductHero(block: ApprovedBlock, content: BlockContent): string {
  const media = g(content, 'hero-media');
  const summary = g(content, 'hero-summary');
  const configOverview = g(content, 'configurator-overview');
  const cta = g(content, 'configurator-cta');
  const keyFeatures = items(content, 'hero-key-features');
  const planOptions = items(content, 'configurator-plan-options');
  const billingOptions = items(content, 'configurator-billing-options');

  const heroImg = media.heroImage
    ? `<img src="${escapeHtml(media.heroImage)}" alt="${escapeHtml(media.imageAlt ?? '')}" class="hero-image" />`
    : '';

  const featureChips = keyFeatures.map(f =>
    `<span class="feature-chip">${renderIcon(f.featureIcon ?? '')}${escapeHtml(f.featureLabel ?? '')}</span>`
  ).join('');

  const planOptionsList = planOptions.map(opt =>
    `<div class="plan-option">
      ${opt.optionIcon ? `<div class="plan-option__icon">${renderIcon(opt.optionIcon)}</div>` : ''}
      <div>
        <p class="plan-option__title">${escapeHtml(opt.optionTitle ?? '')}</p>
        ${opt.optionDescription ? `<p class="plan-option__desc">${escapeHtml(opt.optionDescription)}</p>` : ''}
      </div>
    </div>`
  ).join('');

  const billingList = billingOptions.map(b =>
    `<div class="billing-option">
      <span class="billing-option__title">${escapeHtml(b.billingTitle ?? '')}</span>
      ${b.billingBadge ? `<span class="badge">${escapeHtml(b.billingBadge)}</span>` : ''}
      <span class="billing-option__price">${escapeHtml(b.price ?? '')}</span>
      <span class="billing-option__period">${escapeHtml(b.period ?? '')}</span>
    </div>`
  ).join('');

  const ratingValue = parseFloat(configOverview.ratingValue ?? '0');
  const ratingHtml = ratingValue > 0
    ? `<div class="rating">${renderStars(ratingValue)}<span class="rating__value">${escapeHtml(String(ratingValue))}</span>${configOverview.reviewCount ? `<span class="rating__count">(${escapeHtml(configOverview.reviewCount)})</span>` : ''}</div>`
    : '';

  return `
  <section class="page-block hero-block" data-block-id="${block.id}" data-block-category="${escapeHtml(block.category)}">
    <div class="block-inner hero-inner">
      <div class="hero-left">
        ${heroImg}
        ${featureChips ? `<div class="hero-features">${featureChips}</div>` : ''}
        ${summary.title ? `<h1 class="hero-product-name">${escapeHtml(summary.title)}</h1>` : ''}
        ${summary.body ? `<p class="hero-body">${escapeHtml(summary.body)}</p>` : ''}
      </div>
      <div class="hero-right">
        <div class="configurator-card">
          ${configOverview.eyebrow ? `<p class="configurator-caption">${escapeHtml(configOverview.eyebrow)}</p>` : ''}
          ${configOverview.planName ? `<h2 class="configurator-plan-name">${escapeHtml(configOverview.planName)}</h2>` : ''}
          ${configOverview.badgeText ? `<span class="badge">${escapeHtml(configOverview.badgeText)}</span>` : ''}
          ${ratingHtml}
          ${configOverview.planDescription ? `<p class="configurator-desc">${escapeHtml(configOverview.planDescription)}</p>` : ''}
          ${planOptionsList ? `<div class="plan-options">${planOptionsList}</div>` : ''}
          ${billingList ? `<div class="billing-options">${billingList}</div>` : ''}
          ${cta.ctaLabel ? `<a class="cta-button" href="${escapeHtml(cta.ctaUrl ?? '#')}">${escapeHtml(cta.ctaLabel)}</a>` : ''}
          ${cta.legalText ? `<p class="legal-text">${escapeHtml(cta.legalText)}</p>` : ''}
        </div>
      </div>
    </div>
  </section>`;
}

function renderAccordionCard(block: ApprovedBlock, content: BlockContent): string {
  const header = g(content, 'accordion-header');
  const cards = items(content, 'accordion-cards');

  const cardItems = cards.map(card => {
    const sections = parseSections(card.cardContent ?? '');
    const sectionsHtml = sections.map(s =>
      `${s.subheading ? `<p class="accordion-subheading">${escapeHtml(s.subheading)}</p>` : ''}
       <p class="accordion-body">${escapeHtml(s.body)}</p>`
    ).join('');
    return `
    <details class="accordion-card-item">
      <summary class="accordion-card-summary">
        ${card.cardIcon ? `<span class="accordion-icon">${renderIcon(card.cardIcon)}</span>` : ''}
        <span>${escapeHtml(card.cardTitle ?? '')}</span>
      </summary>
      <div class="accordion-card-content">${sectionsHtml}</div>
    </details>`;
  }).join('');

  return `
  <section class="page-block accordion-block" data-block-id="${block.id}" data-block-category="${escapeHtml(block.category)}">
    <div class="block-inner">
      ${header.sectionTitle ? `<h2 class="section-title">${escapeHtml(header.sectionTitle)}</h2>` : ''}
      ${header.sectionIntro ? `<p class="section-intro">${escapeHtml(header.sectionIntro)}</p>` : ''}
      <div class="accordion-list">${cardItems}</div>
    </div>
  </section>`;
}

function renderAccordionList(block: ApprovedBlock, content: BlockContent): string {
  const header = g(content, 'accordion-header');
  const listItems = items(content, 'accordion-items');

  const listHtml = listItems.map(item =>
    `<details class="accordion-list-item">
      <summary class="accordion-list-summary">${escapeHtml(item.itemTitle ?? '')}</summary>
      <div class="accordion-list-content"><p>${escapeHtml(item.itemBody ?? '')}</p></div>
    </details>`
  ).join('');

  return `
  <section class="page-block accordion-block" data-block-id="${block.id}" data-block-category="${escapeHtml(block.category)}">
    <div class="block-inner">
      ${header.sectionTitle ? `<h2 class="section-title">${escapeHtml(header.sectionTitle)}</h2>` : ''}
      ${header.sectionIntro ? `<p class="section-intro">${escapeHtml(header.sectionIntro)}</p>` : ''}
      <div class="accordion-list">${listHtml}</div>
    </div>
  </section>`;
}

function renderCardStepper(block: ApprovedBlock, content: BlockContent): string {
  const steps = items(content, 'stepper-steps');

  const stepsHtml = steps.map((step, idx) =>
    `<div class="stepper-step">
      <div class="stepper-indicator">
        <span class="stepper-number">${idx + 1}</span>
        ${step.stepIcon ? `<span class="stepper-icon">${renderIcon(step.stepIcon)}</span>` : ''}
      </div>
      <div class="stepper-content">
        <p class="stepper-title">${escapeHtml(step.stepTitle ?? '')}</p>
        <p class="stepper-body">${escapeHtml(step.stepBody ?? '')}</p>
      </div>
    </div>`
  ).join('');

  return `
  <section class="page-block stepper-block" data-block-id="${block.id}" data-block-category="${escapeHtml(block.category)}">
    <div class="block-inner">
      <div class="stepper-list">${stepsHtml}</div>
    </div>
  </section>`;
}

function renderTrustpilot(block: ApprovedBlock, content: BlockContent): string {
  const header = g(content, 'trustpilot-header');
  const source = g(content, 'trustpilot-source');
  const businessUnitId = source.businessUnitId || '55723e2b0000ff00057ff9d1';
  const reviewPageUrl = source.reviewPageUrl || 'https://www.trustpilot.com/review/lifelock.com';

  return `
  <section class="page-block trustpilot-block" data-block-id="${block.id}" data-block-category="${escapeHtml(block.category)}">
    <div class="block-inner">
      ${header.heading ? `<h2 class="section-title">${escapeHtml(header.heading)}</h2>` : ''}
      ${header.subcopy ? `<p class="section-intro">${escapeHtml(header.subcopy)}</p>` : ''}
      <div id="tp-reviews-${escapeHtml(block.id)}" class="tp-reviews-grid">
        <!-- Trustpilot reviews load here via the script below -->
        <noscript>
          <p>See our reviews on <a href="${escapeHtml(reviewPageUrl)}" target="_blank" rel="noopener noreferrer">Trustpilot</a>.</p>
        </noscript>
      </div>
    </div>
    <script>
    (function() {
      // Replace 'YOUR_TRUSTPILOT_API_KEY' with your actual Trustpilot API key.
      var TRUSTPILOT_API_KEY = 'YOUR_TRUSTPILOT_API_KEY';
      var businessUnitId = '${escapeHtml(businessUnitId)}';
      var reviewPageUrl = '${escapeHtml(reviewPageUrl)}';
      var container = document.getElementById('tp-reviews-${escapeHtml(block.id)}');

      if (!TRUSTPILOT_API_KEY || TRUSTPILOT_API_KEY === 'YOUR_TRUSTPILOT_API_KEY') {
        container.innerHTML = '<p class="tp-fallback">See our reviews on <a href="' + reviewPageUrl + '" target="_blank" rel="noopener noreferrer">Trustpilot</a>.</p>';
        return;
      }

      // Fetch overall rating
      fetch('https://api.trustpilot.com/v1/business-units/' + businessUnitId, {
        headers: { apikey: TRUSTPILOT_API_KEY }
      })
      .then(function(r) { return r.json(); })
      .then(function(data) {
        var score = (data.score && data.score.trustScore) ? data.score.trustScore.toFixed(1) : '';
        var count = (data.numberOfReviews && data.numberOfReviews.total) ? data.numberOfReviews.total.toLocaleString() : '';
        var stars = '';
        var full = Math.round(parseFloat(score) || 0);
        for (var i = 0; i < 5; i++) { stars += '<span class="star ' + (i < full ? 'star--filled' : 'star--empty') + '">&#9733;</span>'; }
        var header = '<div class="tp-overall"><div class="tp-stars">' + stars + '</div><span class="tp-score">' + score + '</span><span class="tp-count">' + count + ' reviews</span></div>';
        container.insertAdjacentHTML('afterbegin', header);
      })
      .catch(function() {});

      // Fetch recent reviews
      fetch('https://api.trustpilot.com/v1/business-units/' + businessUnitId + '/reviews?perPage=6', {
        headers: { apikey: TRUSTPILOT_API_KEY }
      })
      .then(function(r) { return r.json(); })
      .then(function(data) {
        if (!data.reviews || !data.reviews.length) return;
        var html = '<div class="tp-cards">';
        data.reviews.forEach(function(review) {
          var stars = '';
          var full = review.stars || 0;
          for (var i = 0; i < 5; i++) { stars += '<span class="star ' + (i < full ? 'star--filled' : 'star--empty') + '">&#9733;</span>'; }
          html += '<div class="tp-card">'
            + '<div class="tp-card-stars">' + stars + '</div>'
            + '<p class="tp-card-title">' + (review.title || '') + '</p>'
            + '<p class="tp-card-body">' + (review.text || '') + '</p>'
            + '<p class="tp-card-reviewer">' + (review.consumer && review.consumer.displayName ? review.consumer.displayName : 'Verified customer') + '</p>'
            + '</div>';
        });
        html += '</div>';
        container.insertAdjacentHTML('beforeend', html);
      })
      .catch(function() {
        container.insertAdjacentHTML('beforeend', '<p class="tp-fallback">See our reviews on <a href="' + reviewPageUrl + '" target="_blank" rel="noopener noreferrer">Trustpilot</a>.</p>');
      });
    })();
    </script>
  </section>`;
}

function renderBlock(block: ApprovedBlock, content: BlockContent): string {
  switch (block.id) {
    case 'product-hero':      return renderProductHero(block, content);
    case 'accordion-card':    return renderAccordionCard(block, content);
    case 'accordion-list':    return renderAccordionList(block, content);
    case 'card-stepper':      return renderCardStepper(block, content);
    case 'trustpilot':        return renderTrustpilot(block, content);
    default: {
      // Generic fallback
      const parts: string[] = [];
      for (const group of block.editableGroups) {
        if (group.repeatable) {
          const groupItems = (content[group.id] as Array<Record<string, string>> | undefined) ?? [];
          for (const item of groupItems) {
            for (const field of group.fields) {
              const val = item[field.id];
              if (!val) continue;
              parts.push(`<p class="block-field" data-field="${escapeHtml(field.id)}"><strong>${escapeHtml(field.label)}:</strong> ${escapeHtml(val)}</p>`);
            }
          }
        } else {
          const gc = (content[group.id] as Record<string, string> | undefined) ?? {};
          for (const field of group.fields) {
            const val = gc[field.id];
            if (!val) continue;
            parts.push(`<p class="block-field" data-field="${escapeHtml(field.id)}"><strong>${escapeHtml(field.label)}:</strong> ${escapeHtml(val)}</p>`);
          }
        }
      }
      return `
  <section class="page-block" data-block-id="${escapeHtml(block.id)}" data-block-category="${escapeHtml(block.category)}">
    <div class="block-inner">${parts.join('')}</div>
  </section>`;
    }
  }
}

export function generateHtml(input: HtmlGeneratorInput): string {
  const { theme, pageType, blocks, blockContent, creationDate, toolVersion } = input;

  const metadata = {
    theme: theme.id,
    pageType: pageType.id,
    blockList: blocks.map(b => b.id),
    creationDate,
    toolVersion,
  };

  const sections = blocks.map(block => renderBlock(block, blockContent[block.id] ?? {})).join('\n');
  const pc = theme.primaryColor;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="${escapeHtml(pageType.label)} page — ${escapeHtml(theme.label)}" />
  <title>${escapeHtml(pageType.label)} — ${escapeHtml(theme.label)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <script type="application/json" id="page-metadata">
${JSON.stringify(metadata, null, 2)}
  </script>
  <style>
    /* Web-ODS design tokens */
    :root {
      --color-primary:   ${pc};
      --color-primary-light: ${pc}22;
      --color-text:      #2f303c;
      --color-secondary: #0d4137;
      --color-surface:   #ffffff;
      --color-border:    #e4e7ec;
      --color-muted:     #6b7280;
      --color-star:      #00b67a;
      --radius-sm:       6px;
      --radius-md:       12px;
      --radius-lg:       20px;
      --spacing-section: 72px;
    }
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Lexend', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      color: var(--color-text);
      background: var(--color-surface);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
    }
    .page-block {
      padding: var(--spacing-section) 24px;
      border-bottom: 1px solid var(--color-border);
    }
    .block-inner {
      max-width: 1100px;
      margin: 0 auto;
    }

    /* Section titles / intros */
    .section-title {
      font-size: 1.875rem;
      font-weight: 700;
      color: var(--color-primary);
      margin-bottom: 12px;
      line-height: 1.2;
    }
    .section-intro {
      font-size: 1rem;
      color: var(--color-muted);
      margin-bottom: 32px;
      max-width: 640px;
    }

    /* Badge */
    .badge {
      display: inline-block;
      font-size: 0.75rem;
      font-weight: 600;
      padding: 3px 10px;
      border-radius: 999px;
      background: var(--color-primary-light);
      color: var(--color-primary);
      letter-spacing: 0.02em;
      vertical-align: middle;
    }

    /* Stars */
    .star { font-size: 1.1em; }
    .star--filled { color: var(--color-star); }
    .star--empty  { color: #d5d5d5; }

    /* Icons */
    .ods-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 1.5em;
      height: 1.5em;
      color: var(--color-primary);
      vertical-align: middle;
    }
    .ods-icon > svg { width: 100%; height: 100%; }
    /* Text fallback only when no inline SVG artwork is present */
    .ods-icon:empty {
      width: 1.25em;
      height: 1.25em;
      border-radius: 4px;
      background: var(--color-primary-light);
      font-size: 0.65em;
      font-weight: 700;
    }
    .ods-icon:empty::after { content: attr(data-icon); }

    /* Hero */
    .hero-inner {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 48px;
      align-items: start;
    }
    @media (max-width: 768px) {
      .hero-inner { grid-template-columns: 1fr; }
    }
    .hero-image {
      width: 100%;
      border-radius: var(--radius-md);
      object-fit: cover;
      max-height: 400px;
    }
    .hero-features {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin: 16px 0;
    }
    .feature-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.8rem;
      font-weight: 500;
      background: var(--color-primary-light);
      color: var(--color-secondary);
      border-radius: 999px;
      padding: 4px 12px;
    }
    .hero-product-name {
      font-size: 2rem;
      font-weight: 700;
      color: var(--color-primary);
      margin: 12px 0 8px;
      line-height: 1.2;
    }
    .hero-body {
      color: var(--color-muted);
      font-size: 0.95rem;
    }

    /* Configurator card */
    .configurator-card {
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      padding: 28px;
      box-shadow: 0 4px 24px rgba(0,0,0,0.07);
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .configurator-caption {
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--color-primary);
    }
    .configurator-plan-name {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--color-text);
    }
    .configurator-desc {
      font-size: 0.9rem;
      color: var(--color-muted);
    }
    .rating {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.85rem;
    }
    .rating__value { font-weight: 700; color: var(--color-text); }
    .rating__count { color: var(--color-muted); }
    .plan-options { display: flex; flex-direction: column; gap: 8px; }
    .plan-option {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 10px 12px;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-sm);
      font-size: 0.9rem;
    }
    .plan-option__icon { flex-shrink: 0; margin-top: 2px; }
    .plan-option__title { font-weight: 600; }
    .plan-option__desc { color: var(--color-muted); font-size: 0.8rem; }
    .billing-options { display: flex; flex-direction: column; gap: 6px; }
    .billing-option {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.9rem;
      flex-wrap: wrap;
    }
    .billing-option__title { font-weight: 600; }
    .billing-option__price { font-size: 1.1rem; font-weight: 700; color: var(--color-primary); }
    .billing-option__period { color: var(--color-muted); font-size: 0.8rem; }
    .cta-button {
      display: block;
      text-align: center;
      background: var(--color-primary);
      color: #fff;
      padding: 14px 24px;
      border-radius: var(--radius-sm);
      text-decoration: none;
      font-weight: 700;
      font-size: 1rem;
      margin-top: 4px;
      transition: opacity 0.15s;
    }
    .cta-button:hover { opacity: 0.88; }
    .legal-text {
      font-size: 0.72rem;
      color: var(--color-muted);
      line-height: 1.5;
    }

    /* Accordion */
    .accordion-list { display: flex; flex-direction: column; gap: 8px; }
    details.accordion-card-item,
    details.accordion-list-item {
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      overflow: hidden;
    }
    .accordion-card-summary,
    .accordion-list-summary {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 16px 20px;
      font-weight: 600;
      cursor: pointer;
      list-style: none;
      background: var(--color-surface);
      user-select: none;
    }
    .accordion-card-summary:hover,
    .accordion-list-summary:hover { background: #f9fafb; }
    details[open] .accordion-card-summary,
    details[open] .accordion-list-summary { border-bottom: 1px solid var(--color-border); }
    .accordion-card-content,
    .accordion-list-content {
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .accordion-subheading {
      font-weight: 700;
      font-size: 0.95rem;
      color: var(--color-secondary);
      margin-bottom: -8px;
    }
    .accordion-body { font-size: 0.9rem; color: var(--color-muted); }
    .accordion-icon { flex-shrink: 0; }

    /* Card Stepper */
    .stepper-list { display: flex; flex-direction: column; gap: 0; }
    .stepper-step {
      display: flex;
      gap: 20px;
      position: relative;
      padding-bottom: 32px;
    }
    .stepper-step:last-child { padding-bottom: 0; }
    .stepper-step:not(:last-child)::before {
      content: '';
      position: absolute;
      left: 19px;
      top: 44px;
      bottom: 0;
      width: 2px;
      background: var(--color-border);
    }
    .stepper-indicator {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    .stepper-number {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: var(--color-primary);
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 1rem;
    }
    .stepper-icon { color: var(--color-primary); }
    .stepper-content { padding-top: 8px; }
    .stepper-title { font-weight: 700; font-size: 1rem; margin-bottom: 4px; }
    .stepper-body { font-size: 0.9rem; color: var(--color-muted); }

    /* Trustpilot */
    .tp-overall {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 24px;
    }
    .tp-score { font-size: 1.5rem; font-weight: 700; }
    .tp-count { color: var(--color-muted); font-size: 0.9rem; }
    .tp-cards {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 16px;
    }
    .tp-card {
      background: #fff;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      box-shadow: 0 1px 6px rgba(0,0,0,0.05);
    }
    .tp-card-stars { font-size: 1.1rem; }
    .tp-card-title { font-weight: 700; font-size: 0.95rem; }
    .tp-card-body { font-size: 0.85rem; color: var(--color-muted); flex: 1; }
    .tp-card-reviewer { font-size: 0.75rem; color: var(--color-muted); font-weight: 600; }
    .tp-fallback { font-size: 0.9rem; color: var(--color-muted); }
    .tp-fallback a { color: var(--color-primary); }
  </style>
</head>
<body>
${sections}
</body>
</html>`;
}
