// src/pages/host/components/StepProgressBar.jsx
import { Check } from 'lucide-react'

const STEPS = [
  { number: 1, label: 'Basic Information'    },
  { number: 2, label: 'Pricing & Availability' },
  { number: 3, label: 'Location & Settings' },
  { number: 4, label: 'Review & Publish'    },
]

export default function StepProgressBar({ currentStep, onStepClick }) {
  return (
    <div className="flex items-start gap-0 w-full">
      {STEPS.map((step, index) => {
        const isCompleted = currentStep > step.number
        const isActive    = currentStep === step.number
        const isLast      = index === STEPS.length - 1

        return (
          <div key={step.number} className="flex items-start flex-1">

            {/* Step circle + label */}
            <div className="flex flex-col items-center gap-2 flex-shrink-0">
              <button
                onClick={() => isCompleted && onStepClick?.(step.number)}
                disabled={!isCompleted}
                className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-200 ${
                  isCompleted
                    ? 'bg-[#08B63E] border-[#08B63E] text-white cursor-pointer hover:bg-[#069A34]'
                    : isActive
                    ? 'bg-white border-[#08B63E] text-[#08B63E]'
                    : 'bg-white border-[#D0D5DD] text-[#98A2B3]'
                }`}
              >
                {isCompleted ? <Check className="w-4 h-4" /> : step.number}
              </button>

              <span className={`text-xs font-semibold text-center leading-tight whitespace-nowrap ${
                isActive    ? 'text-[#08B63E]'  :
                isCompleted ? 'text-[#344054]'  :
                              'text-[#98A2B3]'
              }`}>
                {step.label}
              </span>
            </div>

            {/* Connector line between steps */}
            {!isLast && (
              <div className="flex-1 h-[2px] mt-[17px] mx-1 rounded-full transition-all duration-300"
                style={{
                  background: isCompleted ? '#08B63E' : '#EAECF0'
                }}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}