import type { ApprovedBlock, BlockContent, ContentSection, Field } from '../../types';
import { approvedBlocks as _approvedBlocks } from '../../data/approvedBlocks';

const approvedBlocks = _approvedBlocks as ApprovedBlock[];
import { themes } from '../../data/themes';
import { pageTypes } from '../../data/pageTypes';
import { getIconLabel, getIconSvg } from '../../data/icons';
import { isFieldFilled } from '../../hooks/usePageBuilder';

interface Step5PreviewProps {
  selectedTheme: string;
  selectedPageType: string;
  selectedBlockIds: string[];
  blockContent: Record<string, BlockContent>;
}

function parseSections(raw: string): ContentSection[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as ContentSection[];
  } catch { /* ignore */ }
  return [];
}

function displayFieldValue(field: Field, val: string | undefined): string | null {
  const effective = val ?? field.defaultValue ?? '';
  if (!effective.trim()) return null;

  if (field.type === 'icon') {
    return getIconLabel(effective);
  }
  if (field.type === 'image') {
    if (effective.startsWith('data:')) return '[Uploaded image]';
    return effective;
  }
  if (field.type === 'sections') {
    const sections = parseSections(effective);
    if (sections.length === 0) return null;
    return sections
      .map((s, i) => s.subheading ? `${i + 1}. ${s.subheading}: ${s.body}` : `${i + 1}. ${s.body}`)
      .join(' | ');
  }
  return effective;
}

function getMissingRequiredFields(block: ApprovedBlock, content: BlockContent): string[] {
  const missing: string[] = [];
  for (const group of block.editableGroups) {
    if (group.repeatable) {
      const items = (content[group.id] as Array<Record<string, string>> | undefined) ?? [];
      items.forEach((item, idx) => {
        group.fields.forEach(field => {
          if (field.required && !isFieldFilled(field.type, item[field.id], field.defaultValue)) {
            missing.push(`${group.label} — Item ${idx + 1} — ${field.label}`);
          }
        });
      });
    } else {
      const groupContent = (content[group.id] as Record<string, string> | undefined) ?? {};
      group.fields.forEach(field => {
        if (field.required && !isFieldFilled(field.type, groupContent[field.id], field.defaultValue)) {
          missing.push(`${group.label} — ${field.label}`);
        }
      });
    }
  }
  return missing;
}

function ContentSummary({ block, content }: { block: ApprovedBlock; content: BlockContent }) {
  const rows: Array<{ label: string; value: string; iconId?: string }> = [];

  for (const group of block.editableGroups) {
    if (group.repeatable) {
      const items = (content[group.id] as Array<Record<string, string>> | undefined) ?? [];
      items.forEach((item, idx) => {
        group.fields.forEach(field => {
          const display = displayFieldValue(field, item[field.id]);
          if (display) rows.push({
            label: `${group.label} ${idx + 1} — ${field.label}`,
            value: display,
            iconId: field.type === 'icon' ? (item[field.id] || field.defaultValue) : undefined,
          });
        });
      });
    } else {
      const groupContent = (content[group.id] as Record<string, string> | undefined) ?? {};
      group.fields.forEach(field => {
        const display = displayFieldValue(field, groupContent[field.id]);
        if (display) rows.push({
          label: field.label,
          value: display,
          iconId: field.type === 'icon' ? (groupContent[field.id] || field.defaultValue) : undefined,
        });
      });
    }
  }

  if (rows.length === 0) return <p className="text-gray-400 text-sm italic">No content entered</p>;

  return (
    <dl className="divide-y divide-gray-100">
      {rows.map((row, i) => (
        <div key={i} className="py-2 flex gap-3">
          <dt className="text-xs font-medium text-gray-500 w-36 flex-shrink-0">{row.label}</dt>
          <dd className="text-sm text-gray-800 break-words min-w-0 flex-1 flex items-center gap-2">
            {row.iconId && getIconSvg(row.iconId) && (
              <span
                className="inline-flex items-center justify-center w-5 h-5 text-gray-700 flex-shrink-0 [&>svg]:w-5 [&>svg]:h-5"
                aria-hidden="true"
                dangerouslySetInnerHTML={{ __html: getIconSvg(row.iconId)! }}
              />
            )}
            <span>{row.value}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function Step5Preview({ selectedTheme, selectedPageType, selectedBlockIds, blockContent }: Step5PreviewProps) {
  const theme = themes.find(t => t.id === selectedTheme);
  const pageType = pageTypes.find(p => p.id === selectedPageType);
  const blocks = selectedBlockIds
    .map(id => approvedBlocks.find(b => b.id === id))
    .filter((b): b is ApprovedBlock => b !== undefined);

  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  const allMissing = blocks.flatMap(block => {
    const missing = getMissingRequiredFields(block, blockContent[block.id] ?? {});
    return missing.map(m => `${block.label}: ${m}`);
  });

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-1">Preview</h2>
      <p className="text-gray-500 mb-6">Review your page before generating the export.</p>

      {/* Summary card */}
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-5 mb-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div>
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1">Theme</p>
          <p className="font-semibold text-gray-900">{theme?.label ?? selectedTheme}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1">Page type</p>
          <p className="font-semibold text-gray-900">{pageType?.label ?? selectedPageType}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1">Blocks</p>
          <p className="font-semibold text-gray-900">{blocks.length}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1">Created</p>
          <p className="font-semibold text-gray-900">{today}</p>
        </div>
      </div>

      {/* Warnings */}
      {allMissing.length > 0 && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 mb-6">
          <p className="font-semibold text-amber-800 mb-2">Missing required fields</p>
          <ul className="list-disc list-inside space-y-1">
            {allMissing.map((m, i) => (
              <li key={i} className="text-amber-700 text-sm">{m}</li>
            ))}
          </ul>
          <p className="text-amber-600 text-xs mt-2">Go back to Step 4 and fill in these fields before exporting.</p>
        </div>
      )}

      {/* Block-by-block preview */}
      <div className="space-y-4">
        {blocks.map((block, idx) => (
          <div key={block.id} className="rounded-xl border border-gray-200 overflow-hidden">
            <div className="flex items-center gap-3 bg-white border-b border-gray-100 px-5 py-3">
              <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center">
                {idx + 1}
              </span>
              <span className="font-semibold text-gray-900 text-sm">{block.label}</span>
              <span className="ml-auto text-xs text-gray-400">{block.category}</span>
            </div>
            <div className="px-5 py-4 bg-white">
              <ContentSummary block={block} content={blockContent[block.id] ?? {}} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
