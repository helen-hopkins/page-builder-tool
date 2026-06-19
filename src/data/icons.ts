// Curated set of Web-ODS icons used by icon-picker fields. The ids match the
// Web-ODS Icons Figma library naming (LifeLock theme) and each one has real
// bundled artwork in `odsIconSvgs.ts`, exported directly from the library:
// https://www.figma.com/design/7NjgRv0ac9SNpgwEO7wmfe/Web-ODS-Icons
//
// Only icons that have artwork are listed here, so the picker can always
// render the real glyph rather than a text fallback.

import { odsIconSvgs, getIconSvg } from './odsIconSvgs';

export interface WebOdsIcon {
  id: string;
  label: string;
  keywords: string[];
}

export const webOdsIcons: WebOdsIcon[] = [
  { id: 'shield', label: 'Shield', keywords: ['protect', 'security', 'safe'] },
  { id: 'lock', label: 'Lock', keywords: ['secure', 'block', 'privacy'] },
  { id: 'password', label: 'Password', keywords: ['credential', 'secure', 'login', 'key'] },
  { id: 'fingerprint', label: 'Fingerprint', keywords: ['biometric', 'identity', 'security'] },
  { id: 'vpnProtection', label: 'VPN protection', keywords: ['network', 'privacy', 'secure', 'vpn'] },
  { id: 'monitoring', label: 'Monitoring', keywords: ['watch', 'screen', 'observe', 'eye'] },
  { id: 'notification', label: 'Notification', keywords: ['alert', 'bell', 'warning'] },
  { id: 'checkmark', label: 'Checkmark', keywords: ['tick', 'done', 'success', 'check'] },
  { id: 'star', label: 'Star', keywords: ['favorite', 'rating', 'review'] },
  { id: 'account', label: 'Account', keywords: ['user', 'person', 'profile'] },
  { id: 'profilePeople', label: 'People', keywords: ['users', 'group', 'family'] },
  { id: 'productFamilySpace', label: 'Family', keywords: ['household', 'group', 'people'] },
  { id: 'cashProtection', label: 'Cash protection', keywords: ['money', 'coin', 'dollar', 'finance'] },
  { id: 'creditCard', label: 'Credit card', keywords: ['payment', 'card', 'finance', 'bank'] },
  { id: 'debt', label: 'Debt', keywords: ['money', 'loan', 'ledger', 'finance'] },
  { id: 'insurance', label: 'Insurance', keywords: ['cover', 'protect', 'policy', 'shield'] },
  { id: 'support', label: 'Support', keywords: ['help', 'headset', 'service', 'contact'] },
  { id: 'settings', label: 'Settings', keywords: ['gear', 'preferences', 'cog', 'config'] },
  { id: 'calendar', label: 'Calendar', keywords: ['date', 'schedule', 'event'] },
  { id: 'wifi', label: 'Wi-Fi', keywords: ['network', 'connection', 'wireless'] },
  { id: 'mail', label: 'Mail', keywords: ['email', 'envelope', 'message'] },
];

export function getIconLabel(id: string): string {
  return webOdsIcons.find(i => i.id === id)?.label ?? id;
}

// Re-export the SVG helpers so consumers can render the real artwork.
export { getIconSvg, odsIconSvgs };
