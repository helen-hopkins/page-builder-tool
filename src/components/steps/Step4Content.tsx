import React, { useCallback, useRef, useState, useEffect } from 'react';
import type { ApprovedBlock, BlockContent, ContentSection, EditableGroup, Field } from '../../types';
import { approvedBlocks as _approvedBlocks } from '../../data/approvedBlocks';
import { webOdsIcons, getIconLabel, getIconSvg } from '../../data/icons';
import { isFieldFilled } from '../../hooks/usePageBuilder';

const approvedBlocks = _approvedBlocks as ApprovedBlock[];
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

// ---------------------------------------------------------------------------
// Helper: parse/serialise ContentSection[]
// ---------------------------------------------------------------------------
function parseSections(raw: string): ContentSection[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as ContentSection[];
  } catch {
    // ignore
  }
  return [];
}

// ---------------------------------------------------------------------------
// SectionsEditor – nested repeatable sub-heading + body
// ---------------------------------------------------------------------------
function SectionsEditor({
  value,
  onChange,
  showError,
  field,
}: {
  value: string;
  onChange: (v: string) => void;
  showError: boolean;
  field: Field;
}) {
  const sections = parseSections(value);

  const update = (updated: ContentSection[]) => onChange(JSON.stringify(updated));

  const addSection = () => update([...sections, { subheading: '', body: '' }]);
  const removeSection = (idx: number) => update(sections.filter((_, i) => i !== idx));
  const moveSection = (idx: number, dir: 'up' | 'down') => {
    const newIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (newIdx < 0 || newIdx >= sections.length) return;
    const arr = [...sections];
    [arr[idx], arr[newIdx]] = [arr[newIdx], arr[idx]];
    update(arr);
  };
  const updateSection = (idx: number, key: keyof ContentSection, val: string) => {
    const arr = sections.map((s, i) => (i === idx ? { ...s, [key]: val } : s));
    update(arr);
  };

  const inputBase =
    'w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-colors border-gray-300 bg-white';

  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {field.label}
        {field.required && <span className="text-red-500 ml-1" aria-label="required">*</span>}
      </label>
      {field.helpText && <p className="text-xs text-gray-500 mb-2">{field.helpText}</p>}

      {sections.length === 0 && (
        <p className="text-gray-400 text-sm italic mb-3">No sections yet. Add one below.</p>
      )}

      {sections.map((section, idx) => (
        <div key={idx} className="mb-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Section {idx + 1}</span>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => moveSection(idx, 'up')}
                disabled={idx === 0}
                className="px-2 py-0.5 text-xs rounded border border-gray-300 bg-white disabled:opacity-30 hover:bg-gray-100"
                aria-label="Move up"
              >↑</button>
              <button
                type="button"
                onClick={() => moveSection(idx, 'down')}
                disabled={idx === sections.length - 1}
                className="px-2 py-0.5 text-xs rounded border border-gray-300 bg-white disabled:opacity-30 hover:bg-gray-100"
                aria-label="Move down"
              >↓</button>
              <button
                type="button"
                onClick={() => removeSection(idx)}
                className="px-2 py-0.5 text-xs rounded border border-red-200 text-red-600 bg-white hover:bg-red-50"
                aria-label="Remove section"
              >Remove</button>
            </div>
          </div>
          <div className="mb-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">Sub-heading (optional)</label>
            <input
              type="text"
              className={inputBase}
              value={section.subheading}
              onChange={e => updateSection(idx, 'subheading', e.target.value)}
              placeholder="e.g. How it works"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Body text <span className="text-red-500">*</span>
            </label>
            <textarea
              className={`${inputBase} resize-y min-h-[72px] ${showError && !section.body.trim() ? 'border-red-400 bg-red-50' : ''}`}
              value={section.body}
              onChange={e => updateSection(idx, 'body', e.target.value)}
              placeholder="Enter body text…"
            />
            {showError && !section.body.trim() && (
              <p className="text-red-500 text-xs mt-1">Body text is required for each section</p>
            )}
          </div>
        </div>
      ))}

      <Button variant="secondary" size="sm" onClick={addSection}>
        + Add section
      </Button>

      {showError && sections.length === 0 && field.required && (
        <p className="text-red-500 text-xs mt-2">{field.label} requires at least one section</p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// IconPicker
// ---------------------------------------------------------------------------
function IconPicker({
  value,
  onChange,
  showError,
  field,
}: {
  value: string;
  onChange: (v: string) => void;
  showError: boolean;
  field: Field;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  const filtered = query.trim()
    ? webOdsIcons.filter(icon => {
        const q = query.toLowerCase();
        return (
          icon.label.toLowerCase().includes(q) ||
          icon.id.toLowerCase().includes(q) ||
          icon.keywords.some(k => k.includes(q))
        );
      })
    : webOdsIcons;

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const selectedLabel = value ? getIconLabel(value) : null;

  return (
    <div className="mb-4" ref={containerRef}>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {field.label}
        {field.required && <span className="text-red-500 ml-1" aria-label="required">*</span>}
      </label>
      {field.helpText && <p className="text-xs text-gray-500 mb-2">{field.helpText}</p>}

      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen(o => !o)}
          className={`w-full text-left rounded-md border px-3 py-2 text-sm flex items-center justify-between gap-2 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-colors
            ${showError ? 'border-red-400 bg-red-50' : 'border-gray-300 bg-white hover:border-indigo-400'}`}
        >
          {selectedLabel ? (
            <span className="flex items-center gap-2">
              <span
                className="inline-flex items-center justify-center w-6 h-6 text-indigo-700 [&>svg]:w-5 [&>svg]:h-5"
                data-icon={value}
                aria-hidden="true"
                dangerouslySetInnerHTML={{ __html: getIconSvg(value) ?? '' }}
              />
              <span>{selectedLabel}</span>
              <span className="text-xs text-gray-400 font-mono">({value})</span>
            </span>
          ) : (
            <span className="text-gray-400">Choose icon…</span>
          )}
          <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {open && (
          <div className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg">
            <div className="p-2 border-b border-gray-100">
              <input
                autoFocus
                type="text"
                placeholder="Search icons…"
                className="w-full rounded border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
            </div>
            <div className="max-h-52 overflow-y-auto py-1">
              {!field.required && (
                <button
                  type="button"
                  onClick={() => { onChange(''); setOpen(false); setQuery(''); }}
                  className="w-full text-left px-3 py-2 text-sm text-gray-500 hover:bg-gray-50 italic"
                >
                  None / clear
                </button>
              )}
              {filtered.length === 0 && (
                <p className="px-3 py-2 text-sm text-gray-400 italic">No icons match "{query}"</p>
              )}
              {filtered.map(icon => (
                <button
                  key={icon.id}
                  type="button"
                  onClick={() => { onChange(icon.id); setOpen(false); setQuery(''); }}
                  className={`w-full text-left px-3 py-2 text-sm hover:bg-indigo-50 flex items-center gap-2
                    ${value === icon.id ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-gray-800'}`}
                >
                  <span
                    className="inline-flex items-center justify-center w-6 h-6 text-gray-700 flex-shrink-0 [&>svg]:w-5 [&>svg]:h-5"
                    data-icon={icon.id}
                    aria-hidden="true"
                    dangerouslySetInnerHTML={{ __html: getIconSvg(icon.id) ?? '' }}
                  />
                  <span className="flex-1">{icon.label}</span>
                  <span className="text-xs text-gray-400 font-mono truncate max-w-[120px]">{icon.id}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {showError && field.required && !value && (
        <p className="text-red-500 text-xs mt-1">{field.label} is required</p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// ImageInput – file upload + URL input + thumbnail preview
// ---------------------------------------------------------------------------
function ImageInput({
  value,
  onChange,
  showError,
  field,
}: {
  value: string;
  onChange: (v: string) => void;
  showError: boolean;
  field: Field;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const inputBase = 'w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-colors';
  const errorCls = showError ? 'border-red-400 bg-red-50' : 'border-gray-300 bg-white';

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      if (typeof ev.target?.result === 'string') onChange(ev.target.result);
    };
    reader.readAsDataURL(file);
  };

  const isDataUrl = value.startsWith('data:');
  const isUrl = !isDataUrl && value.trim() !== '';

  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {field.label}
        {field.required && <span className="text-red-500 ml-1" aria-label="required">*</span>}
      </label>
      {field.helpText && <p className="text-xs text-gray-500 mb-2">{field.helpText}</p>}

      {/* Thumbnail preview */}
      {(isDataUrl || isUrl) && (
        <div className="mb-2">
          <img
            src={value}
            alt="Preview"
            className="h-24 rounded border border-gray-200 object-cover"
            onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
        </div>
      )}

      {/* URL / asset reference input */}
      <input
        type="text"
        className={`${inputBase} ${errorCls} mb-2`}
        value={isDataUrl ? '' : value}
        onChange={e => onChange(e.target.value)}
        placeholder="Paste image URL or design-system asset reference"
        aria-required={field.required}
      />

      {/* File upload */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-md border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-400"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          {isDataUrl ? 'Replace file…' : 'Upload file…'}
        </button>
        {isDataUrl && (
          <span className="text-xs text-green-700 font-medium">File uploaded</span>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFile}
        />
      </div>

      {showError && (
        <p className="text-red-500 text-xs mt-1">{field.label} is required</p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// FieldInput – dispatcher for all field types
// ---------------------------------------------------------------------------
function FieldInput({
  field,
  value,
  onChange,
  showError,
}: {
  field: Field;
  value: string;
  onChange: (v: string) => void;
  showError: boolean;
}) {
  const effectiveValue = value || field.defaultValue || '';
  const filled = isFieldFilled(field.type, value, field.defaultValue);
  const displayError = showError && field.required && !filled;

  if (field.type === 'icon') {
    return (
      <IconPicker
        field={field}
        value={effectiveValue}
        onChange={onChange}
        showError={displayError}
      />
    );
  }

  if (field.type === 'image') {
    return (
      <ImageInput
        field={field}
        value={effectiveValue}
        onChange={onChange}
        showError={displayError}
      />
    );
  }

  if (field.type === 'sections') {
    return (
      <SectionsEditor
        field={field}
        value={value}
        onChange={onChange}
        showError={displayError}
      />
    );
  }

  const base =
    'w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-colors';
  const errorCls = displayError
    ? 'border-red-400 bg-red-50 focus:ring-red-400'
    : 'border-gray-300 bg-white';

  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {field.label}
        {field.required && <span className="text-red-500 ml-1" aria-label="required">*</span>}
      </label>
      {field.helpText && <p className="text-xs text-gray-500 mb-2">{field.helpText}</p>}

      {field.type === 'textarea' ? (
        <textarea
          className={`${base} ${errorCls} resize-y min-h-[80px]`}
          value={effectiveValue}
          onChange={e => onChange(e.target.value)}
          placeholder={field.defaultValue ? field.defaultValue : `Enter ${field.label.toLowerCase()}`}
          aria-required={field.required}
          disabled={field.readOnly}
        />
      ) : (
        <input
          type={
            field.type === 'url'
              ? 'url'
              : field.type === 'number'
                ? 'number'
                : 'text'
          }
          step={field.type === 'number' ? 'any' : undefined}
          className={`${base} ${errorCls} ${field.readOnly ? 'bg-gray-50 text-gray-500 cursor-not-allowed' : ''}`}
          value={effectiveValue}
          onChange={e => onChange(e.target.value)}
          placeholder={
            field.defaultValue
              ? field.defaultValue
              : field.type === 'url'
                ? 'https://'
                : field.type === 'number'
                  ? 'e.g. 4.5'
                  : `Enter ${field.label.toLowerCase()}`
          }
          aria-required={field.required}
          disabled={field.readOnly}
          readOnly={field.readOnly}
        />
      )}

      {displayError && (
        <p className="text-red-500 text-xs mt-1">{field.label} is required</p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// RepeatableGroupEditor – with Move up / Move down
// ---------------------------------------------------------------------------
function RepeatableGroupEditor({
  group,
  items,
  showErrors,
  onChange,
}: {
  group: EditableGroup;
  items: Array<Record<string, string>>;
  showErrors: boolean;
  onChange: (items: Array<Record<string, string>>) => void;
}) {
  const addItem = () => onChange([...items, {}]);
  const removeItem = (idx: number) => onChange(items.filter((_, i) => i !== idx));
  const moveItem = (idx: number, dir: 'up' | 'down') => {
    const newIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (newIdx < 0 || newIdx >= items.length) return;
    const arr = [...items];
    [arr[idx], arr[newIdx]] = [arr[newIdx], arr[idx]];
    onChange(arr);
  };
  const updateItem = (idx: number, fieldId: string, value: string) => {
    onChange(items.map((item, i) => (i === idx ? { ...item, [fieldId]: value } : item)));
  };

  return (
    <div>
      {items.length === 0 && (
        <p className="text-gray-400 text-sm italic mb-3">No items yet. Add one below.</p>
      )}
      {items.map((item, idx) => (
        <div key={idx} className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Item {idx + 1}</span>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => moveItem(idx, 'up')}
                disabled={idx === 0}
                className="px-2 py-0.5 text-xs rounded border border-gray-300 bg-white disabled:opacity-30 hover:bg-gray-100"
                aria-label="Move up"
              >↑</button>
              <button
                type="button"
                onClick={() => moveItem(idx, 'down')}
                disabled={idx === items.length - 1}
                className="px-2 py-0.5 text-xs rounded border border-gray-300 bg-white disabled:opacity-30 hover:bg-gray-100"
                aria-label="Move down"
              >↓</button>
              <Button variant="ghost" size="sm" onClick={() => removeItem(idx)} className="text-red-500 hover:text-red-700 hover:bg-red-50 ml-1">
                Remove
              </Button>
            </div>
          </div>
          {group.fields.map(field => (
            <FieldInput
              key={field.id}
              field={field}
              value={item[field.id] ?? ''}
              onChange={v => updateItem(idx, field.id, v)}
              showError={showErrors && field.required && !isFieldFilled(field.type, item[field.id], field.defaultValue)}
            />
          ))}
        </div>
      ))}
      <Button variant="secondary" size="sm" onClick={addItem}>
        + Add {group.label} item
      </Button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// BlockEditor
// ---------------------------------------------------------------------------
function BlockEditor({
  block,
  content,
  showErrors,
  onChange,
}: {
  block: ApprovedBlock;
  content: BlockContent;
  showErrors: boolean;
  onChange: (content: BlockContent) => void;
}) {
  const updateGroupField = useCallback(
    (groupId: string, fieldId: string, value: string) => {
      const existing = (content[groupId] as Record<string, string> | undefined) ?? {};
      onChange({ ...content, [groupId]: { ...existing, [fieldId]: value } });
    },
    [content, onChange]
  );

  const updateRepeatableGroup = useCallback(
    (groupId: string, items: Array<Record<string, string>>) => {
      onChange({ ...content, [groupId]: items });
    },
    [content, onChange]
  );

  return (
    <div className="mb-8 rounded-xl border border-gray-200 overflow-hidden">
      <div className="bg-gray-50 border-b border-gray-200 px-5 py-4 flex items-center gap-3">
        <Badge>{block.category}</Badge>
        <h3 className="font-semibold text-gray-900">{block.label}</h3>
      </div>
      <div className="px-5 py-5 space-y-6">
        {block.editableGroups.map(group => {
          const groupContent = content[group.id];
          return (
            <div key={group.id}>
              <div className="flex items-center gap-2 mb-3">
                <h4 className="text-sm font-semibold text-gray-700">{group.label}</h4>
                <span className="text-xs px-2 py-0.5 rounded bg-gray-100 text-gray-500">{group.level}</span>
              </div>
              {group.repeatable ? (
                <RepeatableGroupEditor
                  group={group}
                  items={(groupContent as Array<Record<string, string>> | undefined) ?? []}
                  showErrors={showErrors}
                  onChange={items => updateRepeatableGroup(group.id, items)}
                />
              ) : (
                group.fields.map(field => {
                  const fieldVal = ((groupContent as Record<string, string> | undefined) ?? {})[field.id] ?? '';
                  return (
                    <FieldInput
                      key={field.id}
                      field={field}
                      value={fieldVal}
                      onChange={v => updateGroupField(group.id, field.id, v)}
                      showError={showErrors && field.required && !isFieldFilled(field.type, fieldVal, field.defaultValue)}
                    />
                  );
                })
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Step4Content
// ---------------------------------------------------------------------------
interface Step4ContentProps {
  selectedBlockIds: string[];
  blockContent: Record<string, BlockContent>;
  onChangeBlockContent: (blockId: string, content: BlockContent) => void;
}

export function Step4Content({ selectedBlockIds, blockContent, onChangeBlockContent }: Step4ContentProps) {
  const [showErrors, setShowErrors] = React.useState(false);

  const blocks = selectedBlockIds
    .map(id => approvedBlocks.find(b => b.id === id))
    .filter((b): b is ApprovedBlock => b !== undefined);

  React.useEffect(() => {
    setShowErrors(false);
  }, [selectedBlockIds]);

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-1">Enter content</h2>
      <p className="text-gray-500 mb-6">
        Fill in the content for each block. Fields marked with <span className="text-red-500 font-semibold">*</span> are required before you can continue.
      </p>
      {blocks.map(block => (
        <BlockEditor
          key={block.id}
          block={block}
          content={blockContent[block.id] ?? {}}
          showErrors={showErrors}
          onChange={content => onChangeBlockContent(block.id, content)}
        />
      ))}
      <button
        type="button"
        className="hidden"
        id="trigger-validation"
        onClick={() => setShowErrors(true)}
      />
    </div>
  );
}

export function triggerStep4Validation() {
  document.getElementById('trigger-validation')?.click();
}
