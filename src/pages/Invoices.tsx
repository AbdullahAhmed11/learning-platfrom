import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FileText, Download, FileSpreadsheet, FileDown } from 'lucide-react';

interface Invoice {
  id: string;
  invoiceNumber: string;
  date: string;
  customerName: string;
  customerEmail: string;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  total: number;
  status: 'paid' | 'pending' | 'overdue';
}

interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export default function Invoices() {
  const { t } = useTranslation();
  
  // Sample invoice data - in a real app, this would come from an API
  const [invoices] = useState<Invoice[]>([
    {
      id: '1',
      invoiceNumber: 'INV-2024-001',
      date: '2024-01-15',
      customerName: 'Ahmed Ali',
      customerEmail: 'ahmed.ali@example.com',
      items: [
        { description: 'Course Subscription - Premium', quantity: 1, unitPrice: 299.99, total: 299.99 },
        { description: 'Additional Materials', quantity: 2, unitPrice: 49.99, total: 99.98 },
      ],
      subtotal: 399.97,
      tax: 40.00,
      total: 439.97,
      status: 'paid',
    },
    {
      id: '2',
      invoiceNumber: 'INV-2024-002',
      date: '2024-01-20',
      customerName: 'Fatima Hassan',
      customerEmail: 'fatima.hassan@example.com',
      items: [
        { description: 'Course Subscription - Basic', quantity: 1, unitPrice: 199.99, total: 199.99 },
      ],
      subtotal: 199.99,
      tax: 20.00,
      total: 219.99,
      status: 'pending',
    },
    {
      id: '3',
      invoiceNumber: 'INV-2024-003',
      date: '2024-01-10',
      customerName: 'Mohamed Ibrahim',
      customerEmail: 'mohamed.ibrahim@example.com',
      items: [
        { description: 'Course Subscription - Premium', quantity: 1, unitPrice: 299.99, total: 299.99 },
        { description: 'Tutoring Session', quantity: 5, unitPrice: 75.00, total: 375.00 },
      ],
      subtotal: 674.99,
      tax: 67.50,
      total: 742.49,
      status: 'overdue',
    },
  ]);

  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'overdue':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'paid':
        return t('invoices.paid');
      case 'pending':
        return t('invoices.pending');
      case 'overdue':
        return t('invoices.overdue');
      default:
        return status;
    }
  };

  const exportToPDF = (invoice: Invoice) => {
    // Create a new window for printing
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Invoice ${invoice.invoiceNumber}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 40px;
              max-width: 800px;
              margin: 0 auto;
            }
            .header {
              border-bottom: 2px solid #333;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .invoice-info {
              display: flex;
              justify-content: space-between;
              margin-bottom: 30px;
            }
            .info-section {
              flex: 1;
            }
            .info-section h3 {
              margin-top: 0;
              color: #333;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin: 20px 0;
            }
            th, td {
              padding: 12px;
              text-align: left;
              border-bottom: 1px solid #ddd;
            }
            th {
              background-color: #f5f5f5;
              font-weight: bold;
            }
            .text-right {
              text-align: right;
            }
            .totals {
              margin-top: 20px;
              margin-left: auto;
              width: 300px;
            }
            .totals-row {
              display: flex;
              justify-content: space-between;
              padding: 8px 0;
            }
            .totals-row.total {
              font-weight: bold;
              font-size: 1.2em;
              border-top: 2px solid #333;
              padding-top: 10px;
              margin-top: 10px;
            }
            .status {
              display: inline-block;
              padding: 4px 12px;
              border-radius: 4px;
              font-weight: bold;
              margin-top: 10px;
            }
            .status.paid { background-color: #d4edda; color: #155724; }
            .status.pending { background-color: #fff3cd; color: #856404; }
            .status.overdue { background-color: #f8d7da; color: #721c24; }
            @media print {
              body { padding: 20px; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${t('invoices.invoice')}</h1>
            <p><strong>${t('invoices.invoiceNumber')}:</strong> ${invoice.invoiceNumber}</p>
            <p><strong>${t('invoices.date')}:</strong> ${new Date(invoice.date).toLocaleDateString()}</p>
            <span class="status ${invoice.status}">${getStatusText(invoice.status)}</span>
          </div>
          
          <div class="invoice-info">
            <div class="info-section">
              <h3>${t('invoices.billTo')}</h3>
              <p><strong>${invoice.customerName}</strong></p>
              <p>${invoice.customerEmail}</p>
            </div>
          </div>
          
          <table>
            <thead>
              <tr>
                <th>${t('invoices.description')}</th>
                <th class="text-right">${t('invoices.quantity')}</th>
                <th class="text-right">${t('invoices.unitPrice')}</th>
                <th class="text-right">${t('invoices.total')}</th>
              </tr>
            </thead>
            <tbody>
              ${invoice.items.map(item => `
                <tr>
                  <td>${item.description}</td>
                  <td class="text-right">${item.quantity}</td>
                  <td class="text-right">$${item.unitPrice.toFixed(2)}</td>
                  <td class="text-right">$${item.total.toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          
          <div class="totals">
            <div class="totals-row">
              <span>${t('invoices.subtotal')}</span>
              <span>$${invoice.subtotal.toFixed(2)}</span>
            </div>
            <div class="totals-row">
              <span>${t('invoices.tax')}</span>
              <span>$${invoice.tax.toFixed(2)}</span>
            </div>
            <div class="totals-row total">
              <span>${t('invoices.total')}</span>
              <span>$${invoice.total.toFixed(2)}</span>
            </div>
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
    
    // Wait for content to load, then print
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  const exportToExcel = (invoice: Invoice) => {
    // Create CSV content (Excel can open CSV files)
    const csvRows: string[] = [];
    
    // Header
    csvRows.push('Invoice Details');
    csvRows.push(`Invoice Number,${invoice.invoiceNumber}`);
    csvRows.push(`Date,${invoice.date}`);
    csvRows.push(`Customer Name,${invoice.customerName}`);
    csvRows.push(`Customer Email,${invoice.customerEmail}`);
    csvRows.push(`Status,${getStatusText(invoice.status)}`);
    csvRows.push('');
    
    // Items header
    csvRows.push('Items');
    csvRows.push('Description,Quantity,Unit Price,Total');
    
    // Items
    invoice.items.forEach(item => {
      csvRows.push(`${item.description},${item.quantity},${item.unitPrice},${item.total}`);
    });
    
    csvRows.push('');
    csvRows.push('Summary');
    csvRows.push(`Subtotal,${invoice.subtotal}`);
    csvRows.push(`Tax,${invoice.tax}`);
    csvRows.push(`Total,${invoice.total}`);
    
    // Create blob and download
    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `Invoice_${invoice.invoiceNumber}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportAllToExcel = () => {
    // Create CSV content for all invoices
    const csvRows: string[] = [];
    
    // Header
    csvRows.push('Invoice Number,Date,Customer Name,Customer Email,Status,Subtotal,Tax,Total');
    
    // Data rows
    invoices.forEach(invoice => {
      csvRows.push(
        `${invoice.invoiceNumber},${invoice.date},${invoice.customerName},${invoice.customerEmail},${getStatusText(invoice.status)},${invoice.subtotal},${invoice.tax},${invoice.total}`
      );
    });
    
    // Create blob and download
    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `All_Invoices_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <FileText className="text-blue-600" size={28} />
          <h1 className="text-2xl font-bold">{t('invoices.title')}</h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={exportAllToExcel}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
          >
            <FileSpreadsheet size={18} />
            {t('invoices.exportAllToExcel')}
          </button>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('invoices.invoiceNumber')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('invoices.date')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('invoices.customer')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('invoices.total')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('invoices.status')}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('invoices.actions')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {invoices.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{invoice.invoiceNumber}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {new Date(invoice.date).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{invoice.customerName}</div>
                    <div className="text-sm text-gray-500">{invoice.customerEmail}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">${invoice.total.toFixed(2)}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(
                        invoice.status
                      )}`}
                    >
                      {getStatusText(invoice.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setSelectedInvoice(invoice)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        {t('invoices.view')}
                      </button>
                      <button
                        onClick={() => exportToPDF(invoice)}
                        className="text-red-600 hover:text-red-900 flex items-center gap-1"
                        title={t('invoices.exportToPDF')}
                      >
                        <FileDown size={16} />
                      </button>
                      <button
                        onClick={() => exportToExcel(invoice)}
                        className="text-green-600 hover:text-green-900 flex items-center gap-1"
                        title={t('invoices.exportToExcel')}
                      >
                        <FileSpreadsheet size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Detail Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  {t('invoices.invoice')} {selectedInvoice.invoiceNumber}
                </h3>
                <button
                  onClick={() => setSelectedInvoice(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-6 mb-6">
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-2">{t('invoices.billTo')}</h4>
                  <p className="text-sm font-medium text-gray-900">{selectedInvoice.customerName}</p>
                  <p className="text-sm text-gray-600">{selectedInvoice.customerEmail}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-2">{t('invoices.invoiceDetails')}</h4>
                  <p className="text-sm text-gray-900">
                    <strong>{t('invoices.invoiceNumber')}:</strong> {selectedInvoice.invoiceNumber}
                  </p>
                  <p className="text-sm text-gray-900">
                    <strong>{t('invoices.date')}:</strong> {new Date(selectedInvoice.date).toLocaleDateString()}
                  </p>
                  <span
                    className={`mt-2 inline-block px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                      selectedInvoice.status
                    )}`}
                  >
                    {getStatusText(selectedInvoice.status)}
                  </span>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <h4 className="text-sm font-medium text-gray-900 mb-4">{t('invoices.items')}</h4>
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t('invoices.description')}
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                        {t('invoices.quantity')}
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                        {t('invoices.unitPrice')}
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                        {t('invoices.total')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {selectedInvoice.items.map((item, index) => (
                      <tr key={index}>
                        <td className="px-4 py-3 text-sm text-gray-900">{item.description}</td>
                        <td className="px-4 py-3 text-sm text-gray-900 text-right">{item.quantity}</td>
                        <td className="px-4 py-3 text-sm text-gray-900 text-right">
                          ${item.unitPrice.toFixed(2)}
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900 text-right">
                          ${item.total.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="mt-6 flex justify-end">
                  <div className="w-64">
                    <div className="flex justify-between py-2">
                      <span className="text-sm text-gray-600">{t('invoices.subtotal')}</span>
                      <span className="text-sm text-gray-900">${selectedInvoice.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-sm text-gray-600">{t('invoices.tax')}</span>
                      <span className="text-sm text-gray-900">${selectedInvoice.tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between py-3 border-t border-gray-200">
                      <span className="text-base font-medium text-gray-900">{t('invoices.total')}</span>
                      <span className="text-base font-bold text-gray-900">
                        ${selectedInvoice.total.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-3">
                  <button
                    onClick={() => exportToPDF(selectedInvoice)}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
                  >
                    <Download size={18} />
                    {t('invoices.exportPDF')}
                  </button>
                  <button
                    onClick={() => exportToExcel(selectedInvoice)}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
                  >
                    <FileSpreadsheet size={18} />
                    {t('invoices.exportExcel')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

