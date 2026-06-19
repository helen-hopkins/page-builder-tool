// Editable field groups mirror the real anatomy of each Web ODS LifeLock
// Library component in Figma (and, later, Storybook). Group + field structure
// follows the component's pattern/molecule breakdown so authored content maps
// 1:1 onto the design-system block.

export const approvedBlocks = [
  {
    id: "product-hero",
    label: "Product Hero",
    description: "Product page hero pairing a media + key-features column with a plan configurator card.",
    category: "Hero",
    status: "approved",
    allowedThemes: ["LifeLock"],
    allowedPageTypes: ["product-page"],
    figmaUrl:
      "https://www.figma.com/design/VrMgkdttPOpQANo2GKoPYP/Web-ODS-LifeLock-Library?node-id=47-3786&p=f&m=dev",
    figmaComponentName: "Web ODS LifeLock Library / Product Hero",
    storybookPath: "Coming later",
    editableGroups: [
      {
        id: "hero-media",
        label: "Hero media",
        level: "molecule",
        fields: [
          { id: "heroImage", label: "Hero image", type: "image", required: true },
          { id: "imageAlt", label: "Hero image alt text", type: "text", required: true }
        ]
      },
      {
        id: "hero-summary",
        label: "Product summary",
        level: "pattern",
        fields: [
          { id: "title", label: "Product name", type: "text", required: true },
          { id: "body", label: "Product description", type: "textarea", required: true }
        ]
      },
      {
        id: "hero-key-features",
        label: "Key features",
        level: "molecule",
        repeatable: true,
        fields: [
          { id: "featureLabel", label: "Feature label", type: "text", required: true },
          { id: "featureIcon", label: "Icon", type: "icon", required: false }
        ]
      },
      {
        id: "configurator-overview",
        label: "Plan configurator — overview",
        level: "molecule",
        fields: [
          { id: "eyebrow", label: "Product caption", type: "text", required: true },
          { id: "planName", label: "Plan name", type: "text", required: true },
          { id: "badgeText", label: "Badge text", type: "text", required: false },
          { id: "ratingValue", label: "Rating value", type: "number", required: false },
          { id: "reviewCount", label: "Review count", type: "text", required: false },
          { id: "planDescription", label: "Plan description", type: "textarea", required: false }
        ]
      },
      {
        id: "configurator-plan-options",
        label: "Plan options",
        level: "molecule",
        repeatable: true,
        fields: [
          { id: "optionIcon", label: "Icon", type: "icon", required: false },
          { id: "optionTitle", label: "Option title", type: "text", required: true },
          { id: "optionDescription", label: "Option description", type: "text", required: false }
        ]
      },
      {
        id: "configurator-billing-options",
        label: "Billing options",
        level: "molecule",
        repeatable: true,
        fields: [
          { id: "billingTitle", label: "Billing title", type: "text", required: true },
          { id: "billingBadge", label: "Billing badge", type: "text", required: false },
          { id: "price", label: "Price", type: "text", required: true },
          { id: "period", label: "Billing period", type: "text", required: true }
        ]
      },
      {
        id: "configurator-cta",
        label: "Call to action",
        level: "molecule",
        fields: [
          { id: "ctaLabel", label: "CTA label", type: "text", required: true },
          { id: "ctaUrl", label: "CTA URL", type: "url", required: false },
          { id: "legalText", label: "Legal text", type: "textarea", required: false }
        ]
      }
    ]
  },

  {
    id: "accordion-card",
    label: "Accordion (card)",
    description: "Card-style expandable content section, commonly used for product features or supporting information",
    category: "Content",
    status: "approved",
    allowedThemes: ["LifeLock"],
    allowedPageTypes: ["product-page"],
    figmaUrl:
      "https://www.figma.com/design/VrMgkdttPOpQANo2GKoPYP/Web-ODS-LifeLock-Library?node-id=98-1568&m=dev",
    figmaComponentName: "Web ODS LifeLock Library / Accordion (Card)",
    storybookPath: "Coming later",
    editableGroups: [
      {
        id: "accordion-header",
        label: "Section intro",
        level: "pattern",
        fields: [
          { id: "sectionTitle", label: "Section title", type: "text", required: false },
          { id: "sectionIntro", label: "Intro copy", type: "textarea", required: false }
        ]
      },
      {
        id: "accordion-cards",
        label: "Accordion cards",
        level: "molecule",
        repeatable: true,
        fields: [
          { id: "cardIcon", label: "Leading icon", type: "icon", required: false },
          { id: "cardTitle", label: "Card title", type: "text", required: true },
          { id: "cardContent", label: "Expanded content", type: "sections", required: true }
        ]
      }
    ]
  },

  {
    id: "accordion-list",
    label: "Accordion (list)",
    description: "List-style expandable content section, commonly used for FAQs",
    category: "Content",
    status: "approved",
    allowedThemes: ["LifeLock"],
    allowedPageTypes: ["product-page"],
    figmaUrl:
      "https://www.figma.com/design/VrMgkdttPOpQANo2GKoPYP/Web-ODS-LifeLock-Library?node-id=98-1568&m=dev",
    figmaComponentName: "Web ODS LifeLock Library / Accordion (List)",
    storybookPath: "Coming later",
    editableGroups: [
      {
        id: "accordion-header",
        label: "Section intro",
        level: "pattern",
        fields: [
          { id: "sectionTitle", label: "Section title", type: "text", required: true },
          { id: "sectionIntro", label: "Intro copy", type: "textarea", required: false }
        ]
      },
      {
        id: "accordion-items",
        label: "Accordion items",
        level: "molecule",
        repeatable: true,
        fields: [
          { id: "itemTitle", label: "Item header", type: "text", required: true },
          { id: "itemBody", label: "Item content", type: "textarea", required: true }
        ]
      }
    ]
  },

  {
    id: "card-stepper",
    label: "Card Stepper",
    description: "Stacked numbered steps; each step is an icon + title + short description card connected by an indicator line.",
    category: "Process",
    status: "approved",
    allowedThemes: ["LifeLock"],
    allowedPageTypes: ["product-page"],
    figmaUrl:
      "https://www.figma.com/design/VrMgkdttPOpQANo2GKoPYP/Web-ODS-LifeLock-Library?node-id=117-6964&p=f&m=dev",
    figmaComponentName: "Web ODS LifeLock Library / Card Stepper",
    storybookPath: "Coming later",
    editableGroups: [
      {
        id: "stepper-steps",
        label: "Steps",
        level: "molecule",
        repeatable: true,
        fields: [
          { id: "stepTitle", label: "Step title", type: "text", required: true },
          { id: "stepBody", label: "Step description", type: "textarea", required: true },
          { id: "stepIcon", label: "Icon", type: "icon", required: false }
        ]
      }
    ]
  },

  {
    id: "trustpilot",
    label: "Trustpilot",
    description: "Review section with a section heading + section-level rating teaser and a grid of individual review cells.",
    category: "Social proof",
    status: "approved",
    allowedThemes: ["LifeLock"],
    allowedPageTypes: ["product-page"],
    figmaUrl:
      "https://www.figma.com/design/VrMgkdttPOpQANo2GKoPYP/Web-ODS-LifeLock-Library?node-id=3-158&p=f&m=dev",
    figmaComponentName: "Web ODS LifeLock Library / Trustpilot",
    storybookPath: "Coming later",
    editableGroups: [
      {
        id: "trustpilot-header",
        label: "Section header",
        level: "pattern",
        fields: [
          { id: "heading", label: "Section heading", type: "text", required: true },
          { id: "subcopy", label: "Section subcopy", type: "textarea", required: false }
        ]
      },
      {
        id: "trustpilot-source",
        label: "Trustpilot data source",
        level: "pattern",
        fields: [
          {
            id: "businessUnitId",
            label: "Trustpilot business unit ID",
            type: "text",
            required: false,
            readOnly: true,
            defaultValue: "55723e2b0000ff00057ff9d1",
            helpText: "LifeLock business unit. Overall rating, review count and review cells are fetched from the Trustpilot API at publish time."
          },
          {
            id: "reviewPageUrl",
            label: "Trustpilot review page",
            type: "url",
            required: false,
            readOnly: true,
            defaultValue: "https://www.trustpilot.com/review/lifelock.com"
          }
        ]
      }
    ]
  }
];
