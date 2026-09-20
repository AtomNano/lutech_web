/**
 * Utility function to print any HTML element cleanly across all browsers
 * (Chrome, Edge, Safari, Firefox, Mobile) without modal clipping, backdrop-blur
 * glitches, or blank pages.
 */
export const printElement = (element: HTMLElement | null, documentTitle: string = 'Dokumen LUTECH Padang') => {
  if (!element) {
    window.print();
    return;
  }

  // Create an invisible isolated iframe
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.visibility = 'hidden';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    window.print();
    return;
  }

  // Extract all existing CSS link and style tags to maintain 100% design fidelity
  const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
    .map(el => el.outerHTML)
    .join('\n');

  doc.open();
  doc.write(`
    <!DOCTYPE html>
    <html lang="id">
      <head>
        <meta charset="UTF-8">
        <title>${documentTitle}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        ${styles}
        <style>
          @page {
            margin: 8mm 10mm;
            size: A4 portrait;
          }
          *, *::before, *::after {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            box-sizing: border-box !important;
          }
          html, body {
            background: #ffffff !important;
            color: #111827 !important;
            padding: 0 !important;
            margin: 0 !important;
            overflow: visible !important;
            height: auto !important;
            min-height: 0 !important;
            font-family: 'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
            font-size: 11pt !important;
          }
          /* Force ALL content in isolated print frame to be 100% visible */
          html, body, body *, .isolated-print-wrapper, .isolated-print-wrapper * {
            visibility: visible !important;
          }
          .isolated-print-wrapper {
            width: 100% !important;
            max-width: 820px !important;
            margin: 0 auto !important;
            padding: 10px !important;
            background: #ffffff !important;
            color: #111827 !important;
            border: none !important;
            box-shadow: none !important;
          }
          table {
            width: 100% !important;
            border-collapse: collapse !important;
            page-break-inside: auto !important;
          }
          tr {
            page-break-inside: avoid !important;
            page-break-after: auto !important;
          }
          thead {
            display: table-header-group !important;
          }
          .print\\:hidden, .print-hidden {
            display: none !important;
            visibility: hidden !important;
          }
          @media print {
            body, body *, * {
              visibility: visible !important;
            }
          }
        </style>
      </head>
      <body>
        <div id="lutech-printable-report" class="isolated-print-wrapper printable-document">
          ${element.innerHTML}
        </div>
      </body>
    </html>
  `);
  doc.close();

  // Allow styles, fonts, and DOM layout to paint before triggering print dialog
  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch (err) {
      console.warn('Iframe print error, falling back to window.print()', err);
      window.print();
    } finally {
      setTimeout(() => {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      }, 1500);
    }
  }, 350);
};

/**
 * Open the printable report in a dedicated standalone browser tab
 * with full formatting and print button.
 */
export const openElementInNewTab = (element: HTMLElement | null, documentTitle: string = 'Dokumen LUTECH Padang') => {
  if (!element) return;

  const newWindow = window.open('', '_blank');
  if (!newWindow) {
    printElement(element, documentTitle);
    return;
  }

  const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
    .map(el => el.outerHTML)
    .join('\n');

  newWindow.document.open();
  newWindow.document.write(`
    <!DOCTYPE html>
    <html lang="id">
      <head>
        <meta charset="UTF-8">
        <title>${documentTitle}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        ${styles}
        <style>
          @page {
            margin: 8mm 10mm;
            size: A4 portrait;
          }
          *, *::before, *::after {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            box-sizing: border-box !important;
          }
          body {
            background: #f3f4f6;
            color: #111827;
            padding: 24px;
            font-family: 'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            font-size: 12px;
          }
          .toolbar {
            max-width: 820px;
            margin: 0 auto 16px auto;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
          .btn-print {
            background: #f59e0b;
            color: #000;
            border: none;
            padding: 9px 20px;
            font-weight: 800;
            font-size: 13px;
            border-radius: 8px;
            cursor: pointer;
            box-shadow: 0 2px 4px rgba(0,0,0,0.12);
            transition: all 0.2s;
          }
          .btn-print:hover {
            background: #d97706;
            color: #fff;
          }
          .paper-wrapper {
            max-width: 820px;
            margin: 0 auto;
            background: #ffffff;
            padding: 32px;
            border-radius: 12px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.06);
          }
          /* CRITICAL: Guarantee all content in standalone tab is visible when printing */
          @media print {
            html, body {
              background: #ffffff !important;
              color: #111827 !important;
              padding: 0 !important;
              margin: 0 !important;
            }
            body, body *, .paper-wrapper, .paper-wrapper *, * {
              visibility: visible !important;
            }
            .toolbar, .btn-print, .print-hidden, .print\\:hidden {
              display: none !important;
              visibility: hidden !important;
            }
            .paper-wrapper {
              box-shadow: none !important;
              border-radius: 0 !important;
              padding: 0 !important;
              max-width: 100% !important;
              width: 100% !important;
              margin: 0 !important;
            }
            table {
              width: 100% !important;
              page-break-inside: auto !important;
            }
            tr {
              page-break-inside: avoid !important;
              page-break-after: auto !important;
            }
            thead {
              display: table-header-group !important;
            }
          }
        </style>
      </head>
      <body>
        <div class="toolbar">
          <span style="font-weight:bold; color:#4b5563;">Pratinjau Cetak / PDF Laporan Resmi</span>
          <button class="btn-print" onclick="window.print()">🖨️ Cetak / Simpan PDF</button>
        </div>
        <div id="lutech-printable-report" class="paper-wrapper printable-document">
          ${element.innerHTML}
        </div>
      </body>
    </html>
  `);
  newWindow.document.close();
};
