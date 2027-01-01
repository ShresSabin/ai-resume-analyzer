interface ScoreBadgeProps {
    score: number;
}

const ScoreBadge = ({ score }: ScoreBadgeProps) => {
    const { backgroundColor, label, textColor } = score > 70
        ? {
            backgroundColor: 'bg-badge-green',
            label: 'Strong',
            textColor: 'text-green-600',
        }
        : score > 49
            ? {
                backgroundColor: 'bg-badge-yellow',
                label: 'Good Start',
                textColor: 'text-yellow-600',
            }
            : {
                backgroundColor: 'bg-badge-red',
                label: 'Needs Work',
                textColor: 'text-red-600',
            };

    return (
        <div className={`flex items-center justify-center py-1 px-2 rounded-full ${backgroundColor}`}>
            <p className={`text-sm font-medium ${textColor}`}>{label}</p>
        </div>
    )
}

export default ScoreBadge;