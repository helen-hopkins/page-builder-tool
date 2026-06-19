export const publishingDestinations = [
  {
    id: 'figma',
    label: 'Figma design file',
    outputType: 'figma',
    figmaProjectUrl: 'https://www.figma.com/files/951186696813109306/project/612775174?fuid=1511398845993811782',
    description: 'Create a new Figma design page in the Web-ODS project folder, linked to the Web-ODS library files.',
  },
  {
    id: 'github-html',
    label: 'HTML file → GitHub repository',
    outputType: 'html',
    description: 'Generate a Web-ODS HTML page and push it to a GitHub repository you specify.',
  },
];

// Legacy export kept for any existing importers
export const publishingLocations = [
  {
    id: "lifelock-product-pages",
    label: "LifeLock Product Pages",
    outputType: "html",
    repository: "lifelock-marketing-site",
    path: "/product-pages/",
    allowedThemes: ["LifeLock"]
  },
  {
    id: "lifelock-campaigns",
    label: "LifeLock Campaign Pages",
    outputType: "html",
    repository: "lifelock-marketing-site",
    path: "/campaigns/",
    allowedThemes: ["LifeLock"]
  }
];
