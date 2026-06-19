import { StepIndicator } from './components/StepIndicator';
import { Step1Theme } from './components/steps/Step1Theme';
import { Step2PageType } from './components/steps/Step2PageType';
import { Step3Blocks } from './components/steps/Step3Blocks';
import { Step4Content, triggerStep4Validation } from './components/steps/Step4Content';
import { Step5Preview } from './components/steps/Step5Preview';
import { Step6Export } from './components/steps/Step6Export';
import { Button } from './components/ui/Button';
import { usePageBuilder } from './hooks/usePageBuilder';

export default function App() {
  const {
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
  } = usePageBuilder();

  const handleNext = () => {
    if (step === 4) {
      triggerStep4Validation();
    }
    if (canAdvance()) {
      goNext();
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return <Step1Theme selectedTheme={state.theme} onSelect={setTheme} />;
      case 2:
        return <Step2PageType selectedPageType={state.pageType} onSelect={setPageType} />;
      case 3:
        return (
          <Step3Blocks
            availableBlocks={getAvailableBlocks()}
            selectedBlockIds={state.selectedBlockIds}
            onToggle={toggleBlock}
            onMove={moveBlock}
            onReorder={reorderBlocks}
          />
        );
      case 4:
        return (
          <Step4Content
            selectedBlockIds={state.selectedBlockIds}
            blockContent={state.blockContent}
            onChangeBlockContent={setBlockContent}
          />
        );
      case 5:
        return (
          <Step5Preview
            selectedTheme={state.theme!}
            selectedPageType={state.pageType!}
            selectedBlockIds={state.selectedBlockIds}
            blockContent={state.blockContent}
          />
        );
      case 6:
        return (
          <Step6Export
            selectedTheme={state.theme!}
            selectedPageType={state.pageType!}
            selectedBlockIds={state.selectedBlockIds}
            blockContent={state.blockContent}
            publishingLocationId={state.publishingLocationId}
            onSetPublishingLocation={setPublishingLocation}
          />
        );
      default:
        return null;
    }
  };

  const isLastStep = step === 6;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <span className="font-bold text-gray-900 text-lg">Design System</span>
            <span className="ml-1 font-light text-gray-400 text-lg">Web Page Builder</span>
          </div>
          <span className="text-xs text-gray-400 font-mono">v1.0.0</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8">
        <StepIndicator currentStep={step} />

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 mb-6">
          {renderStep()}
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center">
          <Button
            variant="secondary"
            onClick={goBack}
            disabled={step === 1}
          >
            ← Back
          </Button>

          {!isLastStep && (
            <Button
              onClick={handleNext}
              disabled={!canAdvance()}
            >
              {step === 5 ? 'Go to Export →' : 'Continue →'}
            </Button>
          )}
        </div>

        {!canAdvance() && step < 6 && (
          <p className="text-center text-sm text-gray-400 mt-3">
            {step === 1 && 'Select a theme to continue.'}
            {step === 2 && 'Select a page type to continue.'}
            {step === 3 && 'Add at least one block to continue.'}
            {step === 4 && 'Fill in all required fields to continue.'}
          </p>
        )}
      </main>
    </div>
  );
}
