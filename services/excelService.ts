import ExcelJS from 'exceljs';
import saveAs from 'file-saver';
import { SwotAnalysisResult, SwotPoint } from '../types';

export const generateExcel = async (result: SwotAnalysisResult, companyName: string) => {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Analisi SWOT AI';
    workbook.created = new Date();

    const worksheet = workbook.addWorksheet('Analisi SWOT');

    // Define columns
    worksheet.columns = [
        { header: '', key: 'A', width: 5 },
        { header: '', key: 'B', width: 45 }, // Left quadrant width
        { header: '', key: 'C', width: 5 },  // Spacer
        { header: '', key: 'D', width: 45 }, // Right quadrant width
    ];

    // Title
    worksheet.mergeCells('B2:D2');
    const titleCell = worksheet.getCell('B2');
    titleCell.value = `Analisi SWOT: ${companyName}`;
    titleCell.font = { name: 'Arial', size: 18, bold: true, color: { argb: 'FF1E293B' } };
    titleCell.alignment = { horizontal: 'center' };

    // Date
    worksheet.mergeCells('B3:D3');
    const dateCell = worksheet.getCell('B3');
    dateCell.value = `Generato il: ${new Date().toLocaleDateString('it-IT')}`;
    dateCell.font = { name: 'Arial', size: 10, italic: true, color: { argb: 'FF64748B' } };
    dateCell.alignment = { horizontal: 'center' };

    // Helper to write a quadrant
    const writeQuadrant = (
        startRow: number,
        startCol: string, // 'B' or 'D'
        title: string,
        points: SwotPoint[],
        headerColor: string,
        titleColor: string
    ) => {
        const headerCell = worksheet.getCell(`${startCol}${startRow}`);
        headerCell.value = title.toUpperCase();
        headerCell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: headerColor }
        };
        headerCell.font = { name: 'Arial', size: 12, bold: true, color: { argb: titleColor } };
        headerCell.border = {
            top: { style: 'medium', color: { argb: titleColor } },
            left: { style: 'medium', color: { argb: titleColor } },
            right: { style: 'medium', color: { argb: titleColor } },
            bottom: { style: 'thin', color: { argb: titleColor } }
        };
        headerCell.alignment = { horizontal: 'center', vertical: 'middle' };

        let currentRow = startRow + 1;
        points.forEach((point, index) => {
            const titleCell = worksheet.getCell(`${startCol}${currentRow}`);
            titleCell.value = `• ${point.title}`;
            titleCell.font = { name: 'Arial', size: 11, bold: true };
            titleCell.alignment = { wrapText: true, vertical: 'top' };
            titleCell.border = {
                 left: { style: 'medium', color: { argb: titleColor } },
                 right: { style: 'medium', color: { argb: titleColor } }
            };

            currentRow++;
            const descCell = worksheet.getCell(`${startCol}${currentRow}`);
            descCell.value = point.description;
            descCell.font = { name: 'Arial', size: 10, color: { argb: 'FF374151' } };
            descCell.alignment = { wrapText: true, vertical: 'top' };
            descCell.border = {
                left: { style: 'medium', color: { argb: titleColor } },
                right: { style: 'medium', color: { argb: titleColor } }
           };
            
            currentRow++;
            // Add a small spacer row between points if not last
            if (index < points.length - 1) {
                 const spacerCell = worksheet.getCell(`${startCol}${currentRow}`);
                 spacerCell.value = '';
                 spacerCell.border = {
                    left: { style: 'medium', color: { argb: titleColor } },
                    right: { style: 'medium', color: { argb: titleColor } }
               };
                 currentRow++;
            }
        });

        // Close bottom border of the quadrant
        const lastCell = worksheet.getCell(`${startCol}${currentRow - 1}`);
        lastCell.border = {
            ...lastCell.border,
             bottom: { style: 'medium', color: { argb: titleColor } }
        };

        return currentRow;
    };

    // Layout Quadrants (2x2 roughly)
    // Row 5 starts Strengths (B) & Weaknesses (D)
    const sEndRow = writeQuadrant(6, 'B', 'Punti di Forza (Strengths)', result.strengths, 'FFDCFCE7', 'FF166534'); // Green
    const wEndRow = writeQuadrant(6, 'D', 'Punti di Debolezza (Weaknesses)', result.weaknesses, 'FFFEE2E2', 'FF991B1B'); // Red

    const secondRowStart = Math.max(sEndRow, wEndRow) + 2;

    // Row X starts Opportunities (B) & Threats (D)
    const oEndRow = writeQuadrant(secondRowStart, 'B', 'Opportunità (Opportunities)', result.opportunities, 'FFDBEAFE', 'FF1E40AF'); // Blue
    const tEndRow = writeQuadrant(secondRowStart, 'D', 'Minacce (Threats)', result.threats, 'FFFFEDD5', 'FF9A3412'); // Orange

    // Summary Section
    const summaryStartRow = Math.max(oEndRow, tEndRow) + 3;
    worksheet.mergeCells(`B${summaryStartRow}:D${summaryStartRow}`);
    const summaryHeader = worksheet.getCell(`B${summaryStartRow}`);
    summaryHeader.value = 'SINTESI STRATEGICA';
    summaryHeader.font = { name: 'Arial', size: 14, bold: true, color: { argb: 'FFFFFFFF' } };
    summaryHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } }; // Slate 900
    summaryHeader.alignment = { horizontal: 'center', vertical: 'middle' };

    worksheet.mergeCells(`B${summaryStartRow + 1}:D${summaryStartRow + 4}`);
    const summaryContent = worksheet.getCell(`B${summaryStartRow + 1}`);
    summaryContent.value = result.summary;
    summaryContent.font = { name: 'Arial', size: 11 };
    summaryContent.alignment = { wrapText: true, vertical: 'top', horizontal: 'left' };
    summaryContent.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } }; // Slate 100

    // Generate Buffer
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, `Analisi_SWOT_${companyName.replace(/\s+/g, '_')}.xlsx`);
};