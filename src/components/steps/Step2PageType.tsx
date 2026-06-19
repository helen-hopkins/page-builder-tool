import { pageTypes } from '../../data/pageTypes';
import { Card } from '../ui/Card';

interface Step2PageTypeProps {
  selectedPageType: string | null;
  onSelect: (id: string) => void;
}

export function Step2PageType({ selectedPageType, onSelect }: Step2PageTypeProps) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-1">Choose a page type</h2>
      <p className="text-gray-500 mb-6">Select the type of page you are building. This determines which approved blocks are available.</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {pageTypes.map(pt => (
          <Card
            key={pt.id}
            as="button"
            selected={selectedPageType === pt.id}
            onClick={() => onSelect(pt.id)}
          >
            <div className="flex items-center gap-2 py-1">
              <span className="font-semibold text-gray-800 text-sm">{pt.label}</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
