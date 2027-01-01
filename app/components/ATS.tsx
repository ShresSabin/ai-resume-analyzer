import React from 'react'

interface Suggestion {
  type: 'good' | 'improve';
  tip: string;
}

interface ATSProps {
  score: number;
  suggestions: Suggestion[];
}

const ATS = ({ score, suggestions }: ATSProps) => {
  const gradientColor = score > 69
    ? 'from-green-100'
    : score > 49
      ? 'from-yellow-100'
      : 'from-red-100';

  const scoreIcon = score > 69
    ? '/icons/ats-good.svg'
    : score > 49
      ? '/icons/ats-warning.svg'
      : '/icons/ats-bad.svg';

  return (
    <div className={`bg-gradient-to-b ${gradientColor} to-white rounded-2xl shadow-md w-full p-5`}>
      <div className="flex flex-row gap-4 items-center">
        <img src={scoreIcon} alt="ATS score status" className="w-10 h-10" />
        <h2 className="text-2xl font-bold">ATS Score - {score}/100</h2>
      </div>

      <div className="flex flex-col gap-4 mt-6">
        <h3 className="text-lg font-semibold">
          How well your resume passes Applicant Tracking Systems
        </h3>
        <p className="text-gray-500">
          Your ATS score reflects how easily an applicant tracking system can
          read, understand, and match your resume to a job description.
        </p>

        <div className="flex flex-col gap-3">
          {suggestions.map((suggestion, index) => (
            <div key={index} className="flex flex-row gap-2 items-start">
              <img
                src={suggestion.type === 'good' ? '/icons/check.svg' : '/icons/warning.svg'}
                alt=""
                className="w-5 h-5 mt-0.5"
              />
              <p>{suggestion.tip}</p>
            </div>
          ))}
        </div>

        <p className="font-medium">
          Keep improving your resume to increase your chances of reaching the
          interview stage.
        </p>
      </div>
    </div>
  )
}

export default ATS;
