import { useState, useCallback } from 'react';
import type { PageBuilderState, BlockContent, ApprovedBlock, ContentSection } from '../types';
import { approvedBlocks as _approvedBlocks } from '../data/approvedBlocks';

const approvedBlocks = _approvedBlocks as ApprovedBlock[];

const initialState: PageBuilderState = {
  theme: null,
  pageType: null,
  selectedBlockIds: [],
  blockContent: {},
  publishingLocationId: null,
};

/** Build initial content for a block, pre-seeding defaultValues for non-repeatable fields. */
function buildInitialBlockContent(block: ApprovedBlock): BlockContent {
  const content: BlockContent = {};
  for (const group of block.editableGroups) {
    if (group.repeatable) continue;
    const groupContent: Record<string, string> = {};
    let hasDefault = false;
    for (const field of group.fields) {
      if (field.defaultValue !== undefined) {
        groupContent[field.id] = field.defaultValue;
        hasDefault = true;
      }
    }
    if (hasDefault) {
      content[group.id] = groupContent;
    }
  }
  return content;
}

/** Generalised "is this field value filled" check, matching the editor and validation. */
export function isFieldFilled(
  type: string,
  value: string | undefined,
  defaultValue: string | undefined
): boolean {
  const effective = value ?? '';
  if (type === 'sections') {
    try {
      const sections = JSON.parse(effective || '[]') as ContentSection[];
      return sections.length > 0 && sections.every(s => s.body.trim() !== '');
    } catch {
      return false;
    }
  }
  // For all other types: non-empty string, or fall back to defaultValue
  return effective.trim() !== '' || (defaultValue?.trim() ?? '') !== '';
}

export function usePageBuilder() {
  const [step, setStep] = useState(1);
  const [state, setState] = useState<PageBuilderState>(initialState);

  const setTheme = useCallback((theme: string) => {
    setState(prev => ({
      ...prev,
      theme,
      pageType: null,
      selectedBlockIds: [],
      blockContent: {},
    }));
  }, []);

  const setPageType = useCallback((pageType: string) => {
    setState(prev => ({
      ...prev,
      pageType,
      selectedBlockIds: [],
      blockContent: {},
    }));
  }, []);

  const toggleBlock = useCallback((blockId: string) => {
    setState(prev => {
      const already = prev.selectedBlockIds.includes(blockId);
      if (already) {
        const newIds = prev.selectedBlockIds.filter(id => id !== blockId);
        const newContent = { ...prev.blockContent };
        delete newContent[blockId];
        return { ...prev, selectedBlockIds: newIds, blockContent: newContent };
      }
      // Pre-seed content with defaults when adding a block
      const block = approvedBlocks.find(b => b.id === blockId);
      const seedContent = block ? buildInitialBlockContent(block) : {};
      return {
        ...prev,
        selectedBlockIds: [...prev.selectedBlockIds, blockId],
        blockContent: { ...prev.blockContent, [blockId]: seedContent },
      };
    });
  }, []);

  const moveBlock = useCallback((blockId: string, direction: 'up' | 'down') => {
    setState(prev => {
      const ids = [...prev.selectedBlockIds];
      const idx = ids.indexOf(blockId);
      if (idx === -1) return prev;
      const newIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (newIdx < 0 || newIdx >= ids.length) return prev;
      [ids[idx], ids[newIdx]] = [ids[newIdx], ids[idx]];
      return { ...prev, selectedBlockIds: ids };
    });
  }, []);

  const reorderBlocks = useCallback((fromIndex: number, toIndex: number) => {
    setState(prev => {
      const ids = [...prev.selectedBlockIds];
      if (
        fromIndex < 0 ||
        fromIndex >= ids.length ||
        toIndex < 0 ||
        toIndex >= ids.length ||
        fromIndex === toIndex
      ) {
        return prev;
      }
      const [moved] = ids.splice(fromIndex, 1);
      ids.splice(toIndex, 0, moved);
      return { ...prev, selectedBlockIds: ids };
    });
  }, []);

  const setBlockContent = useCallback((blockId: string, content: BlockContent) => {
    setState(prev => ({
      ...prev,
      blockContent: { ...prev.blockContent, [blockId]: content },
    }));
  }, []);

  const setPublishingLocation = useCallback((id: string) => {
    setState(prev => ({ ...prev, publishingLocationId: id }));
  }, []);

  const getAvailableBlocks = useCallback(() => {
    if (!state.theme || !state.pageType) return [];
    return approvedBlocks.filter(
      block =>
        block.allowedThemes.includes(state.theme!) &&
        block.allowedPageTypes.includes(state.pageType!)
    );
  }, [state.theme, state.pageType]);

  const canAdvance = useCallback((): boolean => {
    switch (step) {
      case 1:
        return state.theme !== null;
      case 2:
        return state.pageType !== null;
      case 3:
        return state.selectedBlockIds.length > 0;
      case 4: {
        for (const blockId of state.selectedBlockIds) {
          const block = approvedBlocks.find(b => b.id === blockId);
          if (!block) continue;
          const content = state.blockContent[blockId] ?? {};
          for (const group of block.editableGroups) {
            if (group.repeatable) {
              const items = (content[group.id] as Array<Record<string, string>> | undefined) ?? [];
              if (items.length === 0) {
                // Zero items: only block if no required fields (matches original behaviour)
                const hasRequired = group.fields.some(f => f.required);
                if (hasRequired) return false;
              }
              for (const item of items) {
                for (const field of group.fields) {
                  if (field.required && !isFieldFilled(field.type, item[field.id], field.defaultValue)) {
                    return false;
                  }
                }
              }
            } else {
              const groupContent = (content[group.id] as Record<string, string> | undefined) ?? {};
              for (const field of group.fields) {
                if (field.required && !isFieldFilled(field.type, groupContent[field.id], field.defaultValue)) {
                  return false;
                }
              }
            }
          }
        }
        return true;
      }
      case 5:
        return true;
      case 6:
        return false;
      default:
        return false;
    }
  }, [step, state]);

  const goNext = useCallback(() => {
    if (step < 6) setStep(s => s + 1);
  }, [step]);

  const goBack = useCallback(() => {
    if (step > 1) setStep(s => s - 1);
  }, [step]);

  return {
    step,
    state,
    setTheme,
    setPageType,
    toggleBlock,
    moveBlock,
    reorderBlocks,
    setBlockContent,
    setPublishingLocation,
    getAvailableBlocks,
    canAdvance,
    goNext,
    goBack,
  };
}
