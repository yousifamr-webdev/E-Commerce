import React from "react";
import { Check } from "lucide-react";

const RECOVERY_STEPS = [
  { step: 1, label: "Email" },
  { step: 2, label: "Verify Code" },
  { step: 3, label: "New Password" },
];

interface RecoveryStepperProps {
  currentStep: 1 | 2 | 3;
}

/** 3-step progress indicator for the forgot-password recovery flow. */
export default function RecoveryStepper({ currentStep }: RecoveryStepperProps) {
  return (
    <nav aria-label="Password recovery steps" className="w-full">
      <ol className="flex items-center justify-between gap-2">
        {RECOVERY_STEPS.map(({ step, label }, index) => {
          const isCompleted = step < currentStep;
          const isActive = step === currentStep;
          const isLast = index === RECOVERY_STEPS.length - 1;

          return (
            <React.Fragment key={step}>
              <li className="flex items-center gap-2">
                <span
                  className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                    isCompleted
                      ? "bg-primary text-primary-foreground"
                      : isActive
                        ? "border-2 border-primary bg-secondary text-primary"
                        : "border border-gray-200 bg-gray-50 text-muted-foreground"
                  }`}
                >
                  {isCompleted ? <Check className="size-3.5" /> : step}
                </span>
                <span
                  className={`text-xs font-semibold ${
                    isActive || isCompleted
                      ? "text-foreground"
                      : "text-muted-foreground"
                  }`}
                >
                  {label}
                </span>
              </li>

              {!isLast && (
                <li
                  aria-hidden="true"
                  className={`h-0.5 flex-1 rounded-full ${
                    isCompleted ? "bg-primary" : "bg-gray-200"
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
