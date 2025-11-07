import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { SwotAnalysisResult, SwotPoint } from '../types';

export const generatePDF = (result: SwotAnalysisResult, companyName: string) => {
    // Create new document (A4 by default)
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;

    // --- HEADER ---
    doc.setFillColor(59, 130, 246); // Primary blue color
    doc.rect(0, 0, pageWidth, 40, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text(`Analisi SWOT: ${companyName}`, 14, 20);

    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Generato il: ${new Date().toLocaleDateString('it-IT')}`, 14, 32);

    // --- HELPER FOR SECTIONS ---
    let currentY = 50;

    const addSwotSection = (title: string, points: SwotPoint[], headerColor: [number, number, number]) => {
        // Section Title using autoTable for consistent spacing before the list
        autoTable(doc, {
            startY: currentY,
            head: [[title.toUpperCase()]],
            body: [],
            theme: 'plain',
            headStyles: {
                fillColor: headerColor,
                textColor: [255, 255, 255],
                fontSize: 14,
                fontStyle: 'bold',
                halign: 'left',
                cellPadding: 8
            },
            margin: { top: 10 }
        });

        // @ts-ignore - lastAutoTable is added by the plugin
        currentY = doc.lastAutoTable.finalY + 2;

        // Points List
        const tableBody = points.map(point => [
            { content: point.title, styles: { fontStyle: 'bold', fontSize: 11 } },
            { content: point.description, styles: { fontSize: 10, textColor: 80 } }
        ]);

        autoTable(doc, {
            startY: currentY,
            body: tableBody.flatMap(row => [
                [row[0]], // Title row
                [row[1]]  // Description row
            ]),
            theme: 'grid',
            styles: {
                cellPadding: 4,
                lineColor: [230, 230, 230],
                lineWidth: 0.1,
            },
            columnStyles: {
                0: { cellWidth: 'auto' }
            },
            // Use 'drawRow' hook to add spacing between items if needed, or just rely on standard rows
            didParseCell: (data) => {
                 // Optional: remove borders for a cleaner look if desired
                 // data.cell.styles.lineWidth = 0;
            }
        });

        // @ts-ignore
        currentY = doc.lastAutoTable.finalY + 15;
    };

    // --- SWOT QUADRANTS ---
    // Green for Strengths
    addSwotSection('Punti di Forza (Strengths)', result.strengths, [22, 163, 74]);
    // Red for Weaknesses
    addSwotSection('Punti di Debolezza (Weaknesses)', result.weaknesses, [220, 38, 38]);
    
    // Check if we need a new page for Opportunities/Threats
    if (currentY > 200) {
        doc.addPage();
        currentY = 20;
    }

    // Blue for Opportunities
    addSwotSection('Opportunità (Opportunities)', result.opportunities, [37, 99, 235]);
    // Orange for Threats
    addSwotSection('Minacce (Threats)', result.threats, [217, 119, 6]);

    // --- SUMMARY SECTION ---
    if (currentY > 220) {
        doc.addPage();
        currentY = 20;
    }

    autoTable(doc, {
        startY: currentY,
        head: [['SINTESI STRATEGICA E CONSIGLI']],
        body: [[result.summary]],
        theme: 'plain',
        headStyles: {
            fillColor: [15, 23, 42], // Slate 900
            textColor: [255, 255, 255],
            fontSize: 14,
            fontStyle: 'bold',
            halign: 'center',
            cellPadding: 10
        },
        bodyStyles: {
            fillColor: [241, 245, 249], // Slate 100
            textColor: [51, 65, 85], // Slate 700
            fontSize: 11,
            fontStyle: 'normal',
            cellPadding: 12,
            lineHeight: 1.5
        }
    });

    // --- FOOTER ---
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(9);
        doc.setTextColor(150);
        doc.text(`Pagina ${i} di ${pageCount} - Analisi generata con AI`, pageWidth / 2, doc.internal.pageSize.height - 10, { align: 'center' });
    }

    // Save the PDF
    doc.save(`Analisi_SWOT_${companyName.replace(/\s+/g, '_')}.pdf`);
};