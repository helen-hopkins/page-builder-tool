export interface Theme {
  id: string;
  label: string;
  primaryColor: string;
}

export interface PageType {
  id: string;
  label: string;
}

export type FieldType =
  | 'text'
  | 'textarea'
  | 'url'
  | 'image' // file upload or URL → stored as data URL / URL string
  | 'number'
  | 'icon' // Web-ODS icon id, chosen from the icon library
  | 'sections'; // JSON string: Array<{ subheading: string; body: string }>

export interface Field {
  id: string;
  label: string;
  type: FieldType;
  required: boolean;
  defaultValue?: string;
  helpText?: string;
  readOnly?: boolean;
}

// One sub-section of a rich, multi-part body (e.g. expanded accordion card).
export interface ContentSection {
  subheading: string;
  body: string;
}

export interface EditableGroup {
  id: string;
  label: string;
  level: 'pattern' | 'molecule';
  repeatable?: boolean;
  fields: Field[];
}

export interface ApprovedBlock {
  id: string;
  label: string;
  description: string;
  category: string;
  status: string;
  allowedThemes: string[];
  allowedPageTypes: string[];
  figmaUrl: string;
  figmaComponentName: string;
  storybookPath: string;
  editableGroups: EditableGroup[];
}

export interface PublishingLocation {
  id: string;
  label: string;
  outputType: string;
  repository: string;
  path: string;
  allowedThemes: string[];
}

// groupId -> fieldId -> string value (or array of string maps for repeatable)
export type BlockContent = Record<string, Record<string, string> | Array<Record<string, string>>>;

export interface PageBuilderState {
  theme: string | null;
  pageType: string | null;
  selectedBlockIds: string[];
  blockContent: Record<string, BlockContent>;
  publishingLocationId: string | null;
}
