import React from 'react';
import { SwotPoint, SwotType } from '../types';
import { CheckCircleIcon, XCircleIcon, LightBulbIcon, ExclamationTriangleIcon } from '@heroicons/react/24/solid';

interface SwotCardProps {
    type: SwotType;
    points: SwotPoint[];
}

const SwotCard: React.FC<SwotCardProps> = ({ type, points }) => {
    let title = '';
    let icon = null;
    let headerBg = '';
    let borderColor = '';
    let iconColor = '';

    switch (type) {
        case SwotType.STRENGTH:
            title = 'Punti di Forza (Strengths)';
            icon = <CheckCircleIcon className="h-6 w-6" />;
            headerBg = 'bg-green-50';
            borderColor = 'border-green-200';
            iconColor = 'text-green-600';
            break;
        case SwotType.WEAKNESS:
            title = 'Punti di Debolezza (Weaknesses)';
            icon = <XCircleIcon className="h-6 w-6" />;
            headerBg = 'bg-red-50';
            borderColor = 'border-red-200';
            iconColor = 'text-red-600';
            break;
        case SwotType.OPPORTUNITY:
            title = 'Opportunità (Opportunities)';
            icon = <LightBulbIcon className="h-6 w-6" />;
            headerBg = 'bg-blue-50';
            borderColor = 'border-blue-200';
            iconColor = 'text-blue-600';
            break;
        case SwotType.THREAT:
            title = 'Minacce (Threats)';
            icon = <ExclamationTriangleIcon className="h-6 w-6" />;
            headerBg = 'bg-amber-50';
            borderColor = 'border-amber-200';
            iconColor = 'text-amber-600';
            break;
    }

    return (
        <div className={`bg-white rounded-xl shadow-sm border ${borderColor} overflow-hidden flex flex-col h-full`}>
            <div className={`${headerBg} px-5 py-4 flex items-center gap-3 border-b ${borderColor}`}>
                <span className={`${iconColor}`}>{icon}</span>
                <h3 className={`font-bold text-lg ${iconColor.replace('text-', 'text-slate-')}`}>{title}</h3>
            </div>
            <div className="p-5 flex-grow">
                <ul className="space-y-4">
                    {points.map((point, index) => (
                        <li key={index} className="group">
                            <div className="flex gap-3">
                                <span className={`flex-shrink-0 w-1.5 h-1.5 mt-2 rounded-full ${iconColor.replace('text-', 'bg-')}`}></span>
                                <div>
                                    <h4 className="font-semibold text-slate-900 group-hover:text-primary-700 transition-colors">
                                        {point.title}
                                    </h4>
                                    <p className="text-slate-600 text-sm mt-1 leading-relaxed">
                                        {point.description}
                                    </p>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

export default SwotCard;