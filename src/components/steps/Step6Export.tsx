import { useState } from 'react';
import type { ApprovedBlock, BlockContent } from '../../types';
import { approvedBlocks as _approvedBlocks } from '../../data/approvedBlocks';

const approvedBlocks = _approvedBlocks as ApprovedBlock[];
import { publishingDestinations } from '../../data/publishingRegistry';
import { themes } from '../../data/themes';
import { pageTypes } from '../../data/pageTypes';
import { generateHtml } from '../../utils/generateHtml';
import { generateFigmaSpec } from '../../utils/generateFigmaSpec';
import { Button } from '../ui/Button';

interface Step6ExportProps {
  selectedTheme: string;
  selectedPageType: string;
  selectedBlockIds: string[];
  blockContent: Record<string, BlockContent>;
  publishingLocationId: string | null;
  onSetPublishingLocation: (id: string) => void;
}

function downloadFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function Step6Export({
  selectedTheme,
  selectedPageType,
  selectedBlockIds,
  blockContent,
  publishingLocationId,
  onSetPublishingLocation,
}: Step6ExportProps) {
  const [exported, setExported] = useState<string | null>(null);
  const [githubRepo, setGithubRepo] = useState('');
  const [repoError, setRepoError] = useState(false);
  const [figmaFileUrl, setFigmaFileUrl] = useState('');
  const [figmaFileError, setFigmaFileError] = useState(false);

  const theme = themes.find(t => t.id === selectedTheme);
  const pageType = pageTypes.find(p => p.id === selectedPageType);
  const blocks: ApprovedBlock[] = selectedBlockIds
    .map(id => approvedBlocks.find(b => b.id === id))
    .filter((b): b is ApprovedBlock => b !== undefined);

  const creationDate = new Date().toISOString();
  const toolVersion = '1.0.0';

  const selectedDest = publishingDestinations.find(d => d.id === publishingLocationId);

  if (!theme || !pageType) {
    return <p className="text-red-500">Missing theme or page type. Please go back.</p>;
  }

  /** Turn a repo URL like https://github.com/org/repo(.git) into its "create new file" page. */
  const buildGitHubNewFileUrl = (repoUrl: string): string => {
    let clean = repoUrl.trim().replace(/\.git$/, '').replace(/\/$/, '');
    return `${clean}/new/main`;
  };

  const handleHtmlExport = () => {
    if (!githubRepo.trim()) {
      setRepoError(true);
      return;
    }
    setRepoError(false);
    const html = generateHtml({ theme, pageType, blocks, blockContent, creationDate, toolVersion });
    const filename = `${selectedTheme.toLowerCase()}-${selectedPageType}-${Date.now()}.html`;
    downloadFile(filename, html, 'text/html');
    setExported('html');
  };

  const handlePushToGitHub = () => {
    if (!githubRepo.trim()) {
      setRepoError(true);
      return;
    }
    setRepoError(false);
    // Ensure the file is generated/downloaded first, then open GitHub's new-file page.
    handleHtmlExport();
    window.open(buildGitHubNewFileUrl(githubRepo), '_blank', 'noopener,noreferrer');
    setExported('html-push');
  };

  const handleFigmaExport = () => {
    const figmaDest = publishingDestinations.find(d => d.id === 'figma');
    const spec = generateFigmaSpec({
      theme,
      pageType,
      blocks,
      blockContent,
      creationDate,
      toolVersion,
      figmaProjectUrl: (figmaDest as { figmaProjectUrl?: string } | undefined)?.figmaProjectUrl,
    });
    const filename = `${selectedTheme.toLowerCase()}-${selectedPageType}-figma-spec-${Date.now()}.json`;
    downloadFile(filename, spec, 'application/json');
    setExported('figma');
  };

  const isFigmaFileUrl = (url: string): boolean =>
    /^https:\/\/(www\.)?figma\.com\/(file|design)\//.test(url.trim());

  const handleGenerateInFigma = () => {
    if (!isFigmaFileUrl(figmaFileUrl)) {
      setFigmaFileError(true);
      return;
    }
    setFigmaFileError(false);
    // Generate/download the spec first, then open the target Figma file the user created.
    handleFigmaExport();
    window.open(figmaFileUrl.trim(), '_blank', 'noopener,noreferrer');
    setExported('figma-generate');
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-1">Generate export</h2>
      <p className="text-gray-500 mb-6">
        Choose your output destination. Both formats include full governance metadata.
      </p>

      {/* Destination picker */}
      <div className="mb-6 rounded-lg border border-gray-200 p-5 bg-gray-50">
        <h3 className="text-sm font-semibold text-gray-700 mb-2">Output destination</h3>
        <p className="text-xs text-gray-500 mb-3">Select where your page will be sent or published.</p>
        <div className="space-y-2">
          {publishingDestinations.map(dest => (
            <label
              key={dest.id}
              className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors
                ${publishingLocationId === dest.id ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 bg-white hover:border-indigo-300'}`}
            >
              <input
                type="radio"
                name="publishingDestination"
                value={dest.id}
                checked={publishingLocationId === dest.id}
                onChange={() => { onSetPublishingLocation(dest.id); setExported(null); setRepoError(false); setFigmaFileError(false); }}
                className="text-indigo-600 mt-0.5"
              />
              <div>
                <p className="text-sm font-medium text-gray-800">{dest.label}</p>
                <p className="text-xs text-gray-500">{dest.description}</p>
                {dest.id === 'figma' && (
                  <p className="text-xs text-indigo-600 mt-1 font-mono break-all">
                    Project folder: {(dest as { figmaProjectUrl?: string }).figmaProjectUrl}
                  </p>
                )}
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* GitHub repo input (HTML destination) */}
      {selectedDest?.outputType === 'html' && (
        <div className="mb-6 rounded-lg border border-gray-200 p-5 bg-white">
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            GitHub repository URL <span className="text-red-500">*</span>
          </label>
          <p className="text-xs text-gray-500 mb-2">
            The repository where the generated HTML file will be pushed (e.g. https://github.com/org/repo).
          </p>
          <input
            type="url"
            className={`w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-colors
              ${repoError ? 'border-red-400 bg-red-50' : 'border-gray-300 bg-white'}`}
            placeholder="https://github.com/org/repository"
            value={githubRepo}
            onChange={e => { setGithubRepo(e.target.value); if (e.target.value.trim()) setRepoError(false); }}
          />
          {repoError && <p className="text-red-500 text-xs mt-1">GitHub repository URL is required</p>}
        </div>
      )}

      {/* Figma destination info + target file URL */}
      {selectedDest?.outputType === 'figma' && (
        <>
          <div className="mb-4 rounded-lg border border-indigo-100 p-5 bg-indigo-50">
            <h3 className="text-sm font-semibold text-indigo-800 mb-1">How Figma generation works</h3>
            <ol className="text-xs text-indigo-700 leading-relaxed list-decimal pl-4 space-y-1">
              <li>
                Create a new, blank design file in the{' '}
                <a
                  href={(selectedDest as { figmaProjectUrl?: string }).figmaProjectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-medium"
                >
                  Web-ODS project folder
                </a>{' '}
                and open it.
              </li>
              <li>Paste that file's URL below.</li>
              <li>
                Click <strong>Generate in Figma</strong> — the spec is exported and the file opens so the
                Figma plugin/MCP can build the page from the referenced Web-ODS components.
              </li>
            </ol>
          </div>
          <div className="mb-6 rounded-lg border border-gray-200 p-5 bg-white">
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Figma file URL <span className="text-red-500">*</span>
            </label>
            <p className="text-xs text-gray-500 mb-2">
              The blank Figma file you created in the project folder, where the page will be generated
              (e.g. https://www.figma.com/design/…).
            </p>
            <input
              type="url"
              className={`w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-colors
                ${figmaFileError ? 'border-red-400 bg-red-50' : 'border-gray-300 bg-white'}`}
              placeholder="https://www.figma.com/design/FILE_KEY/Page-name"
              value={figmaFileUrl}
              onChange={e => { setFigmaFileUrl(e.target.value); if (isFigmaFileUrl(e.target.value)) setFigmaFileError(false); }}
            />
            {figmaFileError && (
              <p className="text-red-500 text-xs mt-1">Enter a valid Figma file URL (figma.com/design/… or figma.com/file/…)</p>
            )}
          </div>
        </>
      )}

      {/* Export actions */}
      {selectedDest && (
        <div className="rounded-xl border border-gray-200 p-6 mb-6">
          {selectedDest.outputType === 'html' ? (
            <div className="flex flex-col gap-4">
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Publish HTML to GitHub</h3>
                <p className="text-sm text-gray-500">
                  Generates a complete, self-contained Web-ODS HTML page with semantic markup, brand styles,
                  Lexend font, and embedded governance metadata, then opens your repository's upload page so
                  you can commit it.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button onClick={handlePushToGitHub} className="w-full sm:w-auto">
                  Push to GitHub
                </Button>
                <Button variant="secondary" onClick={handleHtmlExport} className="w-full sm:w-auto">
                  Download HTML only
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Generate Figma design file</h3>
                <p className="text-sm text-gray-500">
                  Generates a structured JSON spec referencing Web-ODS Figma components with all authored
                  content, then opens the Figma file you specified above so you can build the page with the
                  Figma plugin or MCP integration.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button onClick={handleGenerateInFigma} className="w-full sm:w-auto">
                  Generate in Figma
                </Button>
                <Button variant="secondary" onClick={handleFigmaExport} className="w-full sm:w-auto">
                  Download spec only
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {!selectedDest && (
        <div className="rounded-xl border border-gray-100 p-6 mb-6 bg-gray-50 text-center text-sm text-gray-400">
          Select an output destination above to continue.
        </div>
      )}

      {/* Page metadata summary */}
      <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Export metadata (included in all outputs)</p>
        <pre className="text-xs text-gray-600 font-mono overflow-x-auto">
{JSON.stringify({
  theme: selectedTheme,
  pageType: selectedPageType,
  blockList: selectedBlockIds,
  publishingDestinationId: publishingLocationId,
  githubRepo: selectedDest?.outputType === 'html' ? githubRepo : undefined,
  figmaFileUrl: selectedDest?.outputType === 'figma' ? figmaFileUrl : undefined,
  toolVersion,
  creationDate,
}, null, 2)}
        </pre>
      </div>

      {exported && (
        <div className="mt-4 rounded-lg bg-green-50 border border-green-200 p-4 text-green-800 text-sm font-medium">
          {exported === 'html' &&
            'HTML file downloaded successfully. Push it to your GitHub repository.'}
          {exported === 'html-push' &&
            'HTML file downloaded and GitHub upload page opened in a new tab — drop the file in and commit it to your repository.'}
          {exported === 'figma' &&
            'Figma spec JSON downloaded. Open it with your Figma plugin or MCP integration to build the page.'}
          {exported === 'figma-generate' &&
            'Figma spec JSON downloaded and your Figma file opened in a new tab — use the Figma plugin or MCP integration to generate the page into it.'}
        </div>
      )}
    </div>
  );
}
