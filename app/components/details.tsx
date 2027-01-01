import React from 'react'
import {
    Accordion,
    AccordionContent,
    AccordionHeader,
    AccordionItem,
} from './Accordion'
import { cn } from '~/lib/utils'

interface Tip {
    type: 'good' | 'improve';
    tip: string;
    explanation: string;
}

interface ScoreBadgeProps {
    score: number;
}

const ScoreBadge = ({ score }: ScoreBadgeProps) => {
    const badgeStyles = score > 69
        ? {
            background: 'bg-badge-green',
            icon: '/icons/check.svg',
            text: 'text-green-600',
        }
        : score > 39
            ? {
                background: 'bg-badge-yellow',
                icon: null,
                text: 'text-yellow-600',
            }
            : {
                background: 'bg-badge-red',
                icon: null,
                text: 'text-red-600',
            };

    return (
        <div className={cn(
            'flex items-center gap-2 rounded-full px-3 py-1',
            badgeStyles.background,
        )}>
            {badgeStyles.icon && (
                <img src={badgeStyles.icon} alt="" className="w-4 h-4" />
            )}
            <span className={cn('text-sm font-semibold', badgeStyles.text)}>
                {score}/100
            </span>
        </div>
    )
}

interface CategoryHeaderProps {
    title: string;
    categoryScore: number;
}

const CategoryHeader = ({ title, categoryScore }: CategoryHeaderProps) => (
    <div className="flex items-center gap-3">
        <h3 className="text-lg font-semibold">{title}</h3>
        <ScoreBadge score={categoryScore} />
    </div>
)

interface CategoryContentProps {
    tips: Tip[];
}

const CategoryContent = ({ tips }: CategoryContentProps) => (
    <div className="flex flex-col gap-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {tips.map((tip, index) => (
                <div key={index} className="flex items-start gap-2">
                    <img
                        src={tip.type === 'good' ? '/icons/check.svg' : '/icons/warning.svg'}
                        alt=""
                        className="w-5 h-5 mt-0.5"
                    />
                    <p>{tip.tip}</p>
                </div>
            ))}
        </div>

        <div className="flex flex-col gap-3">
            {tips.map((tip, index) => (
                <div
                    key={index}
                    className={cn(
                        'rounded-xl border p-4',
                        tip.type === 'good'
                            ? 'bg-green-50 border-green-200'
                            : 'bg-yellow-50 border-yellow-200',
                    )}
                >
                    <p className="text-gray-600">{tip.explanation}</p>
                </div>
            ))}
        </div>
    </div>
)

const Details = ({ feedback }: { feedback: Feedback }) => {
    const categories = [
        {
            id: 'tone-and-style',
            title: 'Tone & Style',
            score: feedback.toneAndStyle.score,
            tips: feedback.toneAndStyle.tips,
        },
        {
            id: 'content',
            title: 'Content',
            score: feedback.content.score,
            tips: feedback.content.tips,
        },
        {
            id: 'structure',
            title: 'Structure',
            score: feedback.structure.score,
            tips: feedback.structure.tips,
        },
        {
            id: 'skills',
            title: 'Skills',
            score: feedback.skills.score,
            tips: feedback.skills.tips,
        },
    ];

    return (
        <Accordion defaultOpen="tone-and-style" allowMultiple>
            {categories.map((category) => (
                <AccordionItem key={category.id} id={category.id}>
                    <AccordionHeader itemId={category.id}>
                        <CategoryHeader
                            title={category.title}
                            categoryScore={category.score}
                        />
                    </AccordionHeader>
                    <AccordionContent itemId={category.id}>
                        <CategoryContent tips={category.tips} />
                    </AccordionContent>
                </AccordionItem>
            ))}
        </Accordion>
    )
}

export default Details;
