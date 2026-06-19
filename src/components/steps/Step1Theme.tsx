import { themes } from '../../data/themes';
import { Card } from '../ui/Card';

interface Step1ThemeProps {
  selectedTheme: string | null;
  onSelect: (id: string) => void;
}

export function Step1Theme({ selectedTheme, onSelect }: Step1ThemeProps) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-1">Choose a theme</h2>
      <p className="text-gray-500 mb-6">Select the brand this page belongs to. Only approved blocks for that brand will be available in later steps.</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {themes.map(theme => (
          <Card
            key={theme.id}
            as="button"
            selected={selectedTheme === theme.id}
            onClick={() => onSelect(theme.id)}
          >
            <div className="flex flex-col items-center gap-3 py-2">
              <div
                className="w-10 h-10 rounded-full border-2 border-white shadow"
                style={{ backgroundColor: theme.primaryColor }}
                aria-hidden="true"
              />
              <span className="font-semibold text-gray-800">{theme.label}</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
