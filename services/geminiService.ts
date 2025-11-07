import { GoogleGenAI, Type, Schema } from "@google/genai";
import { CompanyInfo, SwotAnalysisResult } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const swotPointSchema: Schema = {
    type: Type.OBJECT,
    properties: {
        title: { type: Type.STRING, description: "Titolo conciso del punto (max 5-7 parole)" },
        description: { type: Type.STRING, description: "Spiegazione dettagliata del punto (1-2 frasi)" },
    },
    required: ["title", "description"],
};

const analysisSchema: Schema = {
    type: Type.OBJECT,
    properties: {
        strengths: {
            type: Type.ARRAY,
            items: swotPointSchema,
            description: "Elenco dei punti di forza (interni, positivi). Almeno 3 punti."
        },
        weaknesses: {
            type: Type.ARRAY,
            items: swotPointSchema,
            description: "Elenco dei punti di debolezza (interni, negativi). Almeno 3 punti."
        },
        opportunities: {
            type: Type.ARRAY,
            items: swotPointSchema,
            description: "Elenco delle opportunità (esterni, positivi). Almeno 3 punti."
        },
        threats: {
            type: Type.ARRAY,
            items: swotPointSchema,
            description: "Elenco delle minacce (esterni, negativi). Almeno 3 punti."
        },
        summary: {
            type: Type.STRING,
            description: "Una sintesi strategica professionale e consigli azionabili basati sull'analisi SWOT (circa 150 parole). Se è stato fornito un bilancio, includi considerazioni finanziarie, indicatori chiave e un rating bancario sintetico se possibile."
        }
    },
    required: ["strengths", "weaknesses", "opportunities", "threats", "summary"],
};

export const generateSwotAnalysis = async (info: CompanyInfo): Promise<SwotAnalysisResult> => {
    // Use Gemini 2.5 Pro with max thinking budget for deep analysis
    const modelId = 'gemini-2.5-pro';
    const systemInstruction = `Sei un esperto consulente aziendale senior specializzato in analisi strategiche e finanziarie.
Il tuo compito è generare un'analisi SWOT (Strengths, Weaknesses, Opportunities, Threats) dettagliata, professionale e realistica basata sulle informazioni fornite dall'utente.
Se viene fornito un sito web, utilizzalo per inferire il modello di business e il posizionamento.
Se viene fornito un documento finanziario (bilancio):
1. Analizza lo Stato Patrimoniale e il Conto Economico concentrandoti sugli ultimi 3 anni disponibili.
2. Se presente un Budget, considera le proiezioni per la fine dell'anno corrente (spesso in colonna O).
3. Calcola e includi indicatori finanziari rilevanti (es. ROI, ROS, EBITDA margin, rapporto di indebitamento) e stima un rating bancario sintetico (es. AAA, BBB, ecc.) se i dati sono sufficienti.
Usa un linguaggio business appropriato in Italiano. Sii specifico e non generico.`;

    let userPrompt = `Genera un'analisi SWOT per la seguente azienda:
Nome Azienda: ${info.name}
Settore Industriale: ${info.industry}
${info.website ? `Sito Web: ${info.website} (IMPORTANTE: Analizza questo sito se rientra nella tua conoscenza per estrarre dettagli specifici)` : ''}
Descrizione/Note: ${info.description || "Nessuna descrizione fornita, basati sulle altre info."}

Assicurati che i punti siano rilevanti per il settore specificato.`;

    const parts: any[] = [];

    // Handle file attachment
    if (info.balanceSheetData && info.balanceSheetMimeType) {
        userPrompt += `\n\nNOTA: È stato allegato un documento finanziario. Usa i dati contenuti per arricchire l'analisi SWOT. Concentrati su Stato Patrimoniale (ultimi 3 anni), Conto Economico (ultimi 3 anni) e Budget (proiezione fine anno, controlla colonna O se in Excel). Ignora Vendite dettagliate o Cash flow se presenti.`;

        if (info.balanceSheetMimeType === 'text/plain') {
            // For text-based formats (including converted Excel), append directly to prompt
            try {
                const decodedText = new TextDecoder().decode(
                    Uint8Array.from(atob(info.balanceSheetData), c => c.charCodeAt(0))
                );
                userPrompt += `\n\n--- INIZIO CONTENUTO DOCUMENTO ---\n${decodedText}\n--- FINE CONTENUTO DOCUMENTO ---`;
            } catch (e) {
                console.warn("Fallback: could not decode text cleanly, using raw append if possible or ignoring.", e);
                userPrompt += `\n(Errore nella decodifica del documento testuale allegato)`;
            }
        } else {
            // For binary formats like PDF, use inlineData
            parts.push({
                inlineData: {
                    mimeType: info.balanceSheetMimeType,
                    data: info.balanceSheetData
                }
            });
        }
    }

    // Add the main prompt text as the first part
    parts.unshift({ text: userPrompt });

    try {
        const response = await ai.models.generateContent({
            model: modelId,
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: "application/json",
                responseSchema: analysisSchema,
                temperature: 0.4,
                // Enable maximum thinking budget for deepest analysis
                thinkingConfig: { thinkingBudget: 32768 },
            },
            contents: [{ role: 'user', parts: parts }],
        });

        const text = response.text;
        if (!text) {
            throw new Error("Nessuna risposta generata dal modello.");
        }

        return JSON.parse(text) as SwotAnalysisResult;
    } catch (error) {
        console.error("Errore dettagliato API Gemini:", error);
        throw error;
    }
};
