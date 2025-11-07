import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import CompanyForm from './components/CompanyForm';
import SwotAnalysis from './components/SwotAnalysis';
import { CompanyInfo, SwotAnalysisResult } from './types';
import { generateSwotAnalysis } from './services/geminiService';
import { ExclamationCircleIcon } from '@heroicons/react/24/solid';

function App() {
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<SwotAnalysisResult | null>(null);
    const [companyName, setCompanyName] = useState('');
    const [error, setError] = useState<string | null>(null);

    const handleFormSubmit = useCallback(async (info: CompanyInfo) => {
        setIsLoading(true);
        setError(null);
        setCompanyName(info.name);
        try {
            const analysis = await generateSwotAnalysis(info);
            setResult(analysis);
        } catch (err) {
            setError("Si è verificato un errore durante la generazione dell'analisi. Riprova più tardi o verifica la tua connessione.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const handleReset = useCallback(() => {
        setResult(null);
        setCompanyName('');
        setError(null);
    }, []);

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <Header />

            <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 max-w-5xl">
                {error && (
                    <div className="mb-8 bg-red-50 border-l-4 border-red-500 p-4 rounded-md flex items-start gap-3">
                        <ExclamationCircleIcon className="h-6 w-6 text-red-500 flex-shrink-0" />
                        <div>
                            <h3 className="text-red-800 font-medium">Errore</h3>
                            <p className="text-red-700 mt-1 text-sm">{error}</p>
                        </div>
                    </div>
                )}

                {!result ? (
                    <div className="max-w-3xl mx-auto animate-fade-in-up">
                        <div className="text-center mb-10">
                            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
                                Comprendi i tuoi punti di forza. <br className="hidden md:block" />
                                <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-blue-500">
                                    Pianifica il tuo successo.
                                </span>
                            </h2>
                            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                                Genera un'analisi SWOT istantanea e professionale per qualsiasi azienda sfruttando la potenza dell'intelligenza artificiale avanzata.
                            </p>
                        </div>
                        <CompanyForm onSubmit={handleFormSubmit} isLoading={isLoading} />
                    </div>
                ) : (
                    <SwotAnalysis
                        result={result}
                        companyName={companyName}
                        onReset={handleReset}
                    />
                )}
            </main>

            <footer className="bg-white py-6 border-t border-slate-200 mt-auto">
                <div className="max-w-7xl mx-auto px-4 text-center text-slate-500 text-sm">
                    <p>© {new Date().getFullYear()} Analisi SWOT AI. Alimentato da Google Gemini.</p>
                </div>
            </footer>
        </div>
    );
}

export default App;