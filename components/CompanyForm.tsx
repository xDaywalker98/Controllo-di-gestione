import React, { useState, useRef } from 'react';
import { CompanyInfo } from '../types';
import { BuildingOffice2Icon, TagIcon, DocumentTextIcon, SparklesIcon, GlobeAltIcon, PaperClipIcon, XMarkIcon } from '@heroicons/react/24/outline';
import ExcelJS from 'exceljs';

interface CompanyFormProps {
    onSubmit: (info: CompanyInfo) => void;
    isLoading: boolean;
}

const CompanyForm: React.FC<CompanyFormProps> = ({ onSubmit, isLoading }) => {
    const [name, setName] = useState('');
    const [industry, setIndustry] = useState('');
    const [description, setDescription] = useState('');
    const [website, setWebsite] = useState('');
    const [balanceSheetData, setBalanceSheetData] = useState<string | undefined>(undefined);
    const [balanceSheetMimeType, setBalanceSheetMimeType] = useState<string | undefined>(undefined);
    const [fileName, setFileName] = useState<string | null>(null);
    const [isReadingFile, setIsReadingFile] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            
            // Basic validation for size
            if (file.size > 10 * 1024 * 1024) {
                alert("Il file è troppo grande. La dimensione massima è 10MB.");
                if (fileInputRef.current) fileInputRef.current.value = '';
                return;
            }

            setFileName(file.name);
            setIsReadingFile(true);

            try {
                // Check if it's an Excel file
                if (file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || 
                    file.type === 'application/vnd.ms-excel' || 
                    file.name.endsWith('.xlsx') || 
                    file.name.endsWith('.xls')) {
                    
                    // Parse Excel client-side and convert to text
                    const workbook = new ExcelJS.Workbook();
                    const arrayBuffer = await file.arrayBuffer();
                    await workbook.xlsx.load(arrayBuffer);
                    
                    let textContent = '';
                    workbook.eachSheet((worksheet) => {
                        const lowerName = worksheet.name.toLowerCase();
                        // Filter out unwanted sheets as requested
                        if (lowerName.includes('vendite') || lowerName.includes('cash flow') || lowerName.includes('cash_flow')) {
                            return; // Skip this sheet
                        }

                        textContent += `\n--- FOGLIO EXCEL: ${worksheet.name} ---\n`;
                        worksheet.eachRow((row) => {
                            // Provide a text representation of the row
                            // @ts-ignore
                            const rowValues = Array.isArray(row.values) ? row.values.map(val => val ? val.toString().trim() : '').join(' | ') : '';
                            if (rowValues.trim()) {
                                textContent += rowValues + '\n';
                            }
                        });
                    });

                    // Convert the text content to base64 to maintain consistent interface
                    const blob = new Blob([textContent], { type: 'text/plain; charset=utf-8' });
                    const reader = new FileReader();
                    reader.onloadend = () => {
                        const base64String = (reader.result as string).split(',')[1];
                        setBalanceSheetData(base64String);
                        setBalanceSheetMimeType('text/plain');
                        setIsReadingFile(false);
                    };
                    reader.readAsDataURL(blob);

                } else {
                    // Standard handling for PDF, TXT, CSV
                    const reader = new FileReader();
                    reader.onloadend = () => {
                        const base64String = (reader.result as string).split(',')[1];
                        setBalanceSheetData(base64String);
                        // Force text/plain for CSV to be safe, otherwise trust browser
                        const mimeType = file.name.endsWith('.csv') ? 'text/plain' : (file.type || 'text/plain');
                        setBalanceSheetMimeType(mimeType);
                        setIsReadingFile(false);
                    };
                    reader.readAsDataURL(file);
                }
            } catch (error) {
                console.error("Errore lettura file:", error);
                alert("Errore durante la lettura del file. Riprova.");
                clearFile();
                setIsReadingFile(false);
            }
        }
    };

    const clearFile = () => {
        setFileName(null);
        setBalanceSheetData(undefined);
        setBalanceSheetMimeType(undefined);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim() && industry.trim()) {
            onSubmit({
                name,
                industry,
                description,
                website: website.trim() || undefined,
                balanceSheetData,
                balanceSheetMimeType
            });
        }
    };

    const isBusy = isLoading || isReadingFile;

    return (
        <div className="bg-white shadow-xl shadow-slate-200/50 rounded-2xl p-6 md:p-8 border border-slate-100">
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Dati Aziendali</h2>
                <p className="text-slate-600">
                    Inserisci i dettagli dell'azienda per permettere all'IA di generare un'analisi strategica accurata.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label htmlFor="name" className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                            <BuildingOffice2Icon className="h-4 w-4 text-slate-400" />
                            Nome Azienda <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="name"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg border-slate-300 border focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all shadow-sm placeholder:text-slate-400"
                            placeholder="Es. TechNova Solutions"
                            disabled={isBusy}
                        />
                    </div>

                    <div>
                        <label htmlFor="industry" className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                            <TagIcon className="h-4 w-4 text-slate-400" />
                            Settore Industriale <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="industry"
                            required
                            value={industry}
                            onChange={(e) => setIndustry(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg border-slate-300 border focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all shadow-sm placeholder:text-slate-400"
                            placeholder="Es. SaaS, Ristorazione..."
                            disabled={isBusy}
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="website" className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                        <GlobeAltIcon className="h-4 w-4 text-slate-400" />
                        Sito Web Aziendale (Opzionale)
                    </label>
                    <input
                        type="url"
                        id="website"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        className="w-full px-4 py-3 rounded-lg border-slate-300 border focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all shadow-sm placeholder:text-slate-400"
                        placeholder="https://www.esempio.it"
                        disabled={isBusy}
                    />
                </div>

                <div>
                    <label htmlFor="description" className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                        <DocumentTextIcon className="h-4 w-4 text-slate-400" />
                        Descrizione e Contesto (Opzionale)
                    </label>
                    <textarea
                        id="description"
                        rows={3}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full px-4 py-3 rounded-lg border-slate-300 border focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all shadow-sm placeholder:text-slate-400 resize-y"
                        placeholder="Aggiungi dettagli: target, competitor, sfide attuali..."
                        disabled={isBusy}
                    />
                </div>

                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                        <PaperClipIcon className="h-4 w-4 text-slate-400" />
                        Documento Bilancio/Finanziario (Opzionale)
                    </label>
                    <p className="text-xs text-slate-500 mb-3">
                        Carica un file (PDF, Excel, CSV) per includere un'analisi finanziaria di base.
                    </p>
                    
                    {!fileName ? (
                        <div className="flex items-center justify-center w-full">
                            <label htmlFor="dropzone-file" className={`flex flex-col items-center justify-center w-full h-32 border-2 border-slate-300 border-dashed rounded-lg cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors ${isBusy ? 'opacity-50 cursor-not-allowed' : ''}`}>
                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                    <PaperClipIcon className="w-8 h-8 mb-3 text-slate-400" />
                                    <p className="mb-2 text-sm text-slate-500"><span className="font-semibold">Clicca per caricare</span> o trascina qui</p>
                                    <p className="text-xs text-slate-500">PDF, XLSX, CSV, TXT (MAX. 10MB)</p>
                                </div>
                                <input 
                                    id="dropzone-file" 
                                    type="file" 
                                    className="hidden" 
                                    // Accept common document formats
                                    accept=".pdf,.csv,.xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv,application/pdf,text/plain"
                                    onChange={handleFileChange}
                                    disabled={isBusy}
                                    ref={fileInputRef}
                                />
                            </label>
                        </div>
                    ) : (
                        <div className={`flex items-center justify-between p-3 bg-primary-50 border border-primary-100 rounded-lg text-primary-700 ${isReadingFile ? 'animate-pulse' : ''}`}>
                            <div className="flex items-center gap-2 overflow-hidden">
                                {isReadingFile ? (
                                     <svg className="animate-spin h-5 w-5 text-primary-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                ) : (
                                    <DocumentTextIcon className="h-5 w-5 flex-shrink-0" />
                                )}
                                <span className="text-sm font-medium truncate">
                                    {fileName}
                                    {isReadingFile && " (Elaborazione...)"}
                                </span>
                            </div>
                            <button 
                                type="button" 
                                onClick={clearFile}
                                disabled={isBusy}
                                className="p-1 hover:bg-primary-100 rounded-full transition-colors flex-shrink-0 text-primary-700 disabled:opacity-50"
                                title="Rimuovi file"
                            >
                                <XMarkIcon className="h-5 w-5" />
                            </button>
                        </div>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={isBusy || !name.trim() || !industry.trim()}
                    className={`w-full flex items-center justify-center gap-2 py-4 px-6 rounded-xl text-white font-semibold text-lg transition-all ${
                        isBusy || !name.trim() || !industry.trim()
                            ? 'bg-slate-400 cursor-not-allowed'
                            : 'bg-primary-600 hover:bg-primary-700 shadow-lg shadow-primary-600/30 hover:shadow-primary-600/40 active:scale-[0.98]'
                    }`}
                >
                    {isLoading ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Analisi in corso...
                        </>
                    ) : (
                        <>
                            <SparklesIcon className="h-6 w-6" />
                            Genera Analisi SWOT
                        </>
                    )}
                </button>
            </form>
        </div>
    );
};

export default CompanyForm;