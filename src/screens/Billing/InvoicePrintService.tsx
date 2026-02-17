import * as Print from 'expo-print';
import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';

export const printInvoice = async (invoice: any) => {
  let logoBase64 = '';

  try {
    const asset = Asset.fromModule(require('../../assets/images/onboarding/logoicon.png'));
    await asset.downloadAsync();
    const uri = asset.localUri || asset.uri;

    if (uri) {
      logoBase64 = await FileSystem.readAsStringAsync(uri, {
        encoding: 'base64',
      });
      logoBase64 = logoBase64.replace(/(\r\n|\n|\r)/gm, "").trim();
    }
  } catch (e) {
    console.warn("Logo load failed:", e);
  }

  const formatNum = (num: any) => (num?.toLocaleString() ?? '0');

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Helvetica', Arial, sans-serif; padding: 30px; color: #000000; line-height: 1.4; }
          
          /* Centered Header */
          .header-center { text-align: center; border-bottom: 2px solid #000; padding-bottom: 20px; margin-bottom: 30px; }
          .logo { width: 90px; height: 90px; object-fit: contain; margin-bottom: 10px; }
          .brand-title { margin: 0; font-size: 24px; font-weight: 900; text-transform: uppercase; }
          .invoice-label { font-size: 14px; font-weight: 400; color: #555; margin-top: 5px; }

          /* Metadata Grid */
          .info-grid { display: flex; justify-content: space-between; margin-bottom: 30px; }
          .info-column { width: 48%; }
          .detail-item { margin-bottom: 12px; }
          .label { font-size: 10px; font-weight: 700; color: #666; text-transform: uppercase; display: block; }
          .value { font-size: 13px; font-weight: 600; color: #000; }

          /* Table Style */
          .table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          .table th { text-align: left; padding: 12px; font-size: 11px; text-transform: uppercase; border-bottom: 2px solid #000; }
          .table td { padding: 12px; border-bottom: 1px solid #eee; font-size: 13px; }

          /* Summary Section */
          .summary-wrapper { display: flex; justify-content: flex-end; margin-top: 30px; }
          .summary-table { width: 260px; }
          .summary-row { display: flex; justify-content: space-between; padding: 5px 0; font-size: 13px; }
          .total-box { 
            margin-top: 15px; 
            padding-top: 15px; 
            border-top: 2px solid #000; 
            display: flex; 
            justify-content: space-between; 
            align-items: center;
          }
          .total-label { font-size: 14px; font-weight: 900; }
          .total-amount { font-size: 20px; font-weight: 900; }
          
          .divider { height: 1px; background: #eee; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="header-center">
          ${logoBase64 ? `<img src="data:image/png;base64,${logoBase64}" class="logo" />` : ''}
          <h1 class="brand-title">Confido Client Portal</h1>
          <div class="invoice-label">OFFICIAL TAX INVOICE</div>
        </div>

        <div class="info-grid">
          <div class="info-column">
            <div class="detail-item">
              <span class="label">Client Name</span>
              <span class="value">${invoice.client}</span>
            </div>
            <div class="detail-item">
              <span class="label">Invoice ID</span>
              <span class="value">#${invoice.ID}</span>
            </div>
             <div class="detail-item">
              <span class="label">Status</span>
              <span class="value" style="text-transform: uppercase;">${invoice.status}</span>
            </div>
          </div>
          <div class="info-column" style="text-align: right;">
            <div class="detail-item">
              <span class="label">Invoice Date</span>
              <span class="value">${invoice.invoice_date}</span>
            </div>
            <div class="detail-item">
              <span class="label">Currency</span>
              <span class="value">${invoice.currency}</span>
            </div>
          </div>
        </div>

        <table class="table">
          <thead>
            <tr>
              <th>Description</th>
              <th style="text-align: right;">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Invoice Services for ID #${invoice.ID}</td>
              <td style="text-align: right;">${invoice.currency} ${formatNum(invoice.sub_total)}</td>
            </tr>
          </tbody>
        </table>

        <div class="summary-wrapper">
          <div class="summary-table">
            <div class="summary-row">
              <span class="label">Sub Total</span>
              <span class="value">${invoice.currency} ${formatNum(invoice.sub_total)}</span>
            </div>
            <div class="summary-row">
              <span class="label">Sub Discount</span>
              <span class="value">- ${invoice.currency} ${formatNum(invoice.sub_discount)}</span>
            </div>
            <div class="summary-row">
              <span class="label">Tax Amount (${invoice.sub_tax}%)</span>
              <span class="value">${invoice.currency} ${formatNum(invoice.tax_amount)}</span>
            </div>
            <div class="summary-row">
              <span class="label">Discount Amt</span>
              <span class="value">- ${invoice.currency} ${formatNum(invoice.discount_amount)}</span>
            </div>
            <div class="summary-row" style="margin-top: 5px; font-weight: bold;">
              <span class="label">Net Amount</span>
              <span class="value">${invoice.currency} ${formatNum(invoice.net_amount)}</span>
            </div>

            <div class="total-box">
              <span class="total-label">TOTAL</span>
              <span class="total-amount">${invoice.currency} ${formatNum(invoice.total_amount)}</span>
            </div>
          </div>
        </div>

        <div style="margin-top: 80px; text-align: center; font-size: 10px; color: #666; border-top: 1px solid #eee; padding-top: 20px;">
          Thank you for choosing Confido.<br/>
          This is a computer-generated document. No signature required.
        </div>
      </body>
    </html>
  `;

  try {
    const { uri: tempUri } = await Print.printToFileAsync({ html });
    const finalUri = FileSystem.documentDirectory + `Invoice_${invoice.ID}.pdf`;
    
    await FileSystem.copyAsync({
      from: tempUri,
      to: finalUri
    });

    await Print.printAsync({ 
      uri: finalUri 
    });

  } catch (error) {
    console.error("Final Print Error:", error);
  }
};