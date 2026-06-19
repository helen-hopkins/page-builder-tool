import React from 'react';

const STEPS = [
  { number: 1, label: 'Theme' },
  { number: 2, label: 'Page Type' },
  { number: 3, label: 'Blocks' },
  { number: 4, label: 'Content' },
  { number: 5, label: 'Preview' },
  { number: 6, label: 'Export' },
];

interface StepIndicatorProps {
  currentStep: number;
}

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <nav aria-label="Progress" className="mb-8">
      <ol className="flex items-center justify-center gap-0">
        {STEPS.map((step, idx) => {
          const isCompleted = currentStep > step.number;
          const isCurrent = currentStep === step.number;

          return (
            <React.Fragment key={step.number}>
              <li className="flex flex-col items-center">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-colors
                    ${isCompleted ? 'bg-indigo-600 border-indigo-600 text-white' : ''}
                    ${isCurrent ? 'bg-white border-indigo-600 text-indigo-600' : ''}
                    ${!isCompleted && !isCurrent ? 'bg-white border-gray-300 text-gray-400' : ''}
                  `}
                  aria-current={isCurrent ? 'step' : undefined}
                >
                  {isCompleted ? (
                    <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414L8.414 15l-4.707-4.707a1 1 0 011.414-1.414L8.414 12.172l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    step.number
                  )}
                </div>
                <span className={`mt-1.5 text-xs font-medium whitespace-nowrap
                  ${isCurrent ? 'text-indigo-600' : isCompleted ? 'text-gray-700' : 'text-gray-400'}
                `}>
                  {step.label}
                </span>
              </li>
              {idx < STEPS.length - 1 && (
                <div className={`h-0.5 w-12 mx-1 mt-[-18px] ${currentStep > step.number ? 'bg-indigo-600' : 'bg-gray-200'}`} />
              )}
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
