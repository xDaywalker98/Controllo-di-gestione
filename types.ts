export interface CompanyInfo {
    name: string;
    industry: string;
    description: string;
    website?: string;
    balanceSheetData?: string; // Base64 encoded data
    balanceSheetMimeType?: string;
}

export interface SwotPoint {
    title: string;
    description: string;
}

export interface SwotAnalysisResult {
    strengths: SwotPoint[];
    weaknesses: SwotPoint[];
    opportunities: SwotPoint[];
    threats: SwotPoint[];
    summary: string;
}

export enum SwotType {
    STRENGTH = 'strength',
    WEAKNESS = 'weakness',
    OPPORTUNITY = 'opportunity',
    THREAT = 'threat'
}