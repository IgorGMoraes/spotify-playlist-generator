"use client";

interface StepIndicatorProps {
  steps: string[];
  currentStep: number;
}

export default function StepIndicator({ steps, currentStep }: StepIndicatorProps) {
  return (
    <div className="flex items-center justify-center gap-2 mb-8">
      {steps.map((label, index) => {
        const stepNumber = index + 1;
        const isActive = stepNumber === currentStep;
        const isCompleted = stepNumber < currentStep;

        return (
          <div key={label} className="flex items-center gap-2">
            {index > 0 && (
              <div
                className={`h-0.5 w-8 sm:w-16 ${
                  isCompleted ? "bg-[#1DB954]" : "bg-gray-600"
                }`}
              />
            )}
            <div className="flex flex-col items-center gap-1">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold transition-colors ${
                  isActive
                    ? "bg-[#1DB954] text-white"
                    : isCompleted
                      ? "bg-[#1DB954]/20 text-[#1DB954]"
                      : "bg-gray-700 text-gray-400"
                }`}
              >
                {isCompleted ? "✓" : stepNumber}
              </div>
              <span
                className={`text-xs hidden sm:block ${
                  isActive ? "text-white font-medium" : "text-gray-400"
                }`}
              >
                {label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
