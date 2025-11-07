import React from 'react';
import { ChartBarSquareIcon } from '@heroicons/react/24/outline';

const Header: React.FC = () => {
    return (
        <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    <div className="bg-primary-600 p-2 rounded-lg">
                        <ChartBarSquareIcon className="h-6 w-6 text-white" />
                    </div>
                    <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                        Analisi SWOT <span className="text-primary-600">AI</span>
                    </h1>
                </div>
                <nav>
                    <span className="text-sm font-medium text-slate-500">
                        Consulente Strategico Virtuale
                    </span>
                </nav>
            </div>
        </header>
    );
};

export default Header;