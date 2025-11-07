import React, { useState } from 'react';
import { SwotAnalysisResult, SwotType } from '../types';
import SwotCard from './SwotCard';
import { ArrowPathIcon, DocumentChartBarIcon, ArrowDownTrayIcon, DocumentTextIcon } from '@heroicons/react/24/outline';
import { generateExcel } from '../services/excelService';
import { generatePDF } from '../services/pdfService';

interface SwotAnalysisProps {
    result: SwotAnalysisResult;
    companyName: string;
    onReset: () => void;
}

const SwotAnalysis: React.FC<SwotAnalysisProps> = ({ result, companyName, onReset }) => {
    const [isDownloadingExcel, setIsDownloadingExcel] = useState(false);
    const [isDownloadingPDF, setIsDownloadingPDF] = useState(false);

    const handleDownloadExcel = async () => {
        setIsDownloadingExcel(true);
        try {
            await generateExcel(result, companyName);
        } catch (error) {
            console.error("Errore durante la generazione dell'Excel:", error);
            alert("Impossibile generare il file Excel. Riprova.");
        } finally {
            setIsDownloadingExcel(false);
        }
    };

    const handleDownloadPDF = async () => {
        setIsDownloadingPDF(true);
        try {
            generatePDF(result, companyName);
        } catch (error) {
            console.error("Errore durante la generazione del PDF:", error);
            alert("Impossibile generare il file PDF. Riprova.");
        } finally {
            setIsDownloadingPDF(false);
        }
    };

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-slate-200 pb-6">
                <div>
                    <h2 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
                        <DocumentChartBarIcon className="h-8 w-8 text-primary-600" />
                         Analisi: {companyName}
                    </h2>
                    <p className="text-slate-500 mt-2">Analisi strategica generata dall'IA</p>
                </div>
                <div className="flex flex-wrap gap-3">
                     <button
                        onClick={handleDownloadExcel}
                        disabled={isDownloadingExcel || isDownloadingPDF}
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-all disabled:opacity-70 shadow-sm"
                        title="Scarica in formato Excel (.xlsx)"
                    >
                        {isDownloadingExcel ? (
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        ) : (
                            <ArrowDownTrayIcon className="h-5 w-5" />
                        )}
                        Excel
                    </button>
                    <button
                        onClick={handleDownloadPDF}
                        disabled={isDownloadingExcel || isDownloadingPDF}
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-all disabled:opacity-70 shadow-sm"
                         title="Scarica in formato PDF (.pdf)"
                    >
                        {isDownloadingPDF ? (
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        ) : (
                            <DocumentTextIcon className="h-5 w-5" />
                        )}
                        PDF
                    </button>
                    <button
                        onClick={onReset}
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-700 font-medium hover:bg-slate-50 hover:border-slate-400 transition-all shadow-sm ml-auto xl:ml-0"
                    >
                        <ArrowPathIcon className="h-5 w-5" />
                        Nuova Analisi
                    </button>
                </div>
            </div>

            {/* SWOT Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SwotCard type={SwotType.STRENGTH} points={result.strengths} />
                <SwotCard type={SwotType.WEAKNESS} points={result.weaknesses} />
                <SwotCard type={SwotType.OPPORTUNITY} points={result.opportunities} />
                <SwotCard type={SwotType.THREAT} points={result.threats} />
            </div>

            {/* Summary Section */}
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 md:p-8 text-white shadow-xl">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-primary-400">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                    </svg>
                    Sintesi Strategica e Consigli
                </h3>
                <div className="prose prose-invert max-w-none">
                    <p className="leading-relaxed text-slate-300 whitespace-pre-line">
                        {result.summary}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default SwotAnalysis;