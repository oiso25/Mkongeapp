import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

@Injectable({
  providedIn: 'root'
})
export class PdfExportService {

  constructor() { }

  /**
   * Export a specific element as PDF
   */
  async exportElementAsPDF(elementId: string, filename: string = 'report.pdf'): Promise<void> {
    try {
      const element = document.getElementById(elementId);
      if (!element) {
        throw new Error(`Element with id '${elementId}' not found`);
      }

      // Show loading indicator
      this.showLoadingIndicator();

      // Create canvas from element
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      // Get image data
      const imgData = canvas.toDataURL('image/png');
      
      // Create PDF
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      // Add first page
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      // Add additional pages if needed
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      // Save PDF
      pdf.save(filename);
      
      // Hide loading indicator
      this.hideLoadingIndicator();
      
    } catch (error) {
      console.error('Error exporting PDF:', error);
      this.hideLoadingIndicator();
      throw error;
    }
  }

  /**
   * Export multiple charts as a comprehensive report
   */
  async exportDashboardReport(filename: string = 'sisal-dashboard-report.pdf'): Promise<void> {
    try {
      this.showLoadingIndicator();

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      let yPosition = 20;

      // Add title
      pdf.setFontSize(20);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Sisal Farm Management Dashboard Report', pageWidth / 2, yPosition, { align: 'center' });
      
      // Add date
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      yPosition += 10;
      pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, pageWidth / 2, yPosition, { align: 'center' });
      
      yPosition += 20;

      // Capture and add each chart
      const chartElements = [
        { id: 'harvest-trends-chart', title: 'Harvest Production Trends' },
        { id: 'farm-size-chart', title: 'Farm Size Distribution' },
        { id: 'process-status-chart', title: 'Process Status Overview' },
        { id: 'harvest-quality-chart', title: 'Harvest Quality Analysis' }
      ];

      for (const chart of chartElements) {
        const element = document.querySelector(`app-harvest-trends-chart, app-farm-size-distribution-chart, app-process-status-chart, app-harvest-quality-chart`);
        
        if (element && element instanceof HTMLElement) {
          // Check if we need a new page
          if (yPosition > pageHeight - 100) {
            pdf.addPage();
            yPosition = 20;
          }

          // Add chart title
          pdf.setFontSize(14);
          pdf.setFont('helvetica', 'bold');
          pdf.text(chart.title, 20, yPosition);
          yPosition += 15;

          // Capture chart
          const canvas = await html2canvas(element, {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff'
          });

          const imgData = canvas.toDataURL('image/png');
          const imgWidth = pageWidth - 40; // Leave margins
          const imgHeight = (canvas.height * imgWidth) / canvas.width;

          // Add image if it fits on the page
          if (yPosition + imgHeight > pageHeight - 20) {
            pdf.addPage();
            yPosition = 20;
          }

          pdf.addImage(imgData, 'PNG', 20, yPosition, imgWidth, imgHeight);
          yPosition += imgHeight + 20;
        }
      }

      // Add summary statistics
      if (yPosition > pageHeight - 60) {
        pdf.addPage();
        yPosition = 20;
      }

      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Summary Statistics', 20, yPosition);
      yPosition += 15;

      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      
      // Get current statistics from the dashboard
      const stats = this.getDashboardStats();
      
      const summaryText = [
        `Total Farmers: ${stats.totalFarmers}`,
        `Total Farms: ${stats.totalFarms}`,
        `Total Acres: ${stats.totalAcres}`,
        `Total Harvests: ${stats.totalHarvests}`,
        `Active Processes: ${stats.activeProcesses}`,
        `Total Production: ${stats.totalProduction} tons`
      ];

      summaryText.forEach(text => {
        pdf.text(text, 25, yPosition);
        yPosition += 8;
      });

      // Save PDF
      pdf.save(filename);
      this.hideLoadingIndicator();

    } catch (error) {
      console.error('Error exporting dashboard report:', error);
      this.hideLoadingIndicator();
      throw error;
    }
  }

  /**
   * Export a single chart with enhanced formatting
   */
  async exportChartAsPDF(chartElement: HTMLElement, title: string, filename: string): Promise<void> {
    try {
      this.showLoadingIndicator();

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      
      // Add title
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text(title, pageWidth / 2, 20, { align: 'center' });
      
      // Add date
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Generated: ${new Date().toLocaleDateString()}`, pageWidth / 2, 30, { align: 'center' });

      // Capture chart
      const canvas = await html2canvas(chartElement, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      const imgWidth = pageWidth - 40; // Leave margins
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      // Add image
      pdf.addImage(imgData, 'PNG', 20, 40, imgWidth, imgHeight);

      // Save PDF
      pdf.save(filename);
      this.hideLoadingIndicator();

    } catch (error) {
      console.error('Error exporting chart PDF:', error);
      this.hideLoadingIndicator();
      throw error;
    }
  }

  private getDashboardStats(): any {
    // This would typically get stats from your dashboard component
    // For now, return placeholder data
    return {
      totalFarmers: 0,
      totalFarms: 0,
      totalAcres: 0,
      totalHarvests: 0,
      activeProcesses: 0,
      totalProduction: 0
    };
  }

  private showLoadingIndicator(): void {
    // Create or show loading indicator
    let loader = document.getElementById('pdf-loader');
    if (!loader) {
      loader = document.createElement('div');
      loader.id = 'pdf-loader';
      loader.innerHTML = `
        <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
                    background: rgba(0,0,0,0.5); display: flex; align-items: center; 
                    justify-content: center; z-index: 9999;">
          <div style="background: white; padding: 20px; border-radius: 8px; text-align: center;">
            <div style="font-size: 18px; margin-bottom: 10px;">Generating PDF Report...</div>
            <div style="color: #666;">Please wait, this may take a moment.</div>
          </div>
        </div>
      `;
      document.body.appendChild(loader);
    }
  }

  private hideLoadingIndicator(): void {
    const loader = document.getElementById('pdf-loader');
    if (loader) {
      document.body.removeChild(loader);
    }
  }
}
