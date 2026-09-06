const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const xenditEndpoint = `
  // Xendit Create Invoice Endpoint
  app.post('/api/xendit/invoice', async (req, res) => {
    try {
      const { ticketId, amount, customerName, customerEmail } = req.body;
      const apiKey = process.env.XENDIT_API_KEY;

      if (!apiKey) {
        return res.status(500).json({ error: 'XENDIT_API_KEY is not configured on the server.' });
      }

      const encodedKey = Buffer.from(apiKey + ':').toString('base64');

      const response = await fetch('https://api.xendit.co/v2/invoices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': \`Basic \${encodedKey}\`
        },
        body: JSON.stringify({
          external_id: \`INV-\${ticketId}-\${Date.now()}\`,
          amount: amount,
          payer_email: customerEmail || 'customer@lutechpadang.com',
          description: \`Pembayaran Servis LUTECH Padang - Tiket \${ticketId}\`,
          customer: {
            given_names: customerName || 'Pelanggan LUTECH'
          },
          success_redirect_url: \`\${process.env.APP_URL || 'http://localhost:3000'}/\`,
          failure_redirect_url: \`\${process.env.APP_URL || 'http://localhost:3000'}/\`
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Gagal membuat invoice Xendit');
      }

      res.json({
        success: true,
        invoiceUrl: data.invoice_url,
        invoiceId: data.id
      });
    } catch (error: any) {
      console.error('Xendit Error:', error);
      res.status(500).json({ error: error.message || 'Internal server error saat menghubungi Xendit' });
    }
  });
`;

code = code.replace("// Vite middleware for dev or static serving for prod", xenditEndpoint + "\n\n  // Vite middleware for dev or static serving for prod");
fs.writeFileSync('server.ts', code);
