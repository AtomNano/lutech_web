const fs = require('fs');
let code = fs.readFileSync('src/components/PaymentModal.tsx', 'utf8');

const typeReplacement = `  const [selectedMethod, setSelectedMethod] = useState<'qris' | 'bank_transfer' | 'online'>('qris');`;
code = code.replace(/  const \[selectedMethod, setSelectedMethod\] = useState<PaymentMethod>\('qris'\);/, typeReplacement);

const xenditHandler = `
  const handleXenditPayment = async () => {
    setIsProcessing(true);
    try {
      const res = await fetch('/api/xendit/invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId: ticket.id,
          amount: ticket.totalFee,
          customerName: ticket.customerName
        })
      });
      const data = await res.json();
      if (data.success && data.invoiceUrl) {
         window.location.href = data.invoiceUrl;
      } else {
         alert("Gagal memproses pembayaran otomatis: " + (data.error || "Coba lagi nanti."));
         setIsProcessing(false);
      }
    } catch (e) {
      console.error(e);
      alert("Terjadi kesalahan jaringan.");
      setIsProcessing(false);
    }
  };
`;
code = code.replace("const handleConfirmPayment = () => {", xenditHandler + "\n  const handleConfirmPayment = () => {");

const xenditTabButton = `
              <button
                type="button"
                onClick={() => setSelectedMethod('online')}
                className={\`py-2.5 px-4 rounded-xl flex flex-col items-center gap-1.5 transition-all \${
                  selectedMethod === 'online'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-blue-400 hover:text-blue-500'
                }\`}
              >
                <Sparkles className="w-5 h-5" />
                <span className="text-[11px] font-bold">Xendit (Otomatis)</span>
              </button>
            </div>
`;
code = code.replace(/              <\/button>\n            <\/div>/g, xenditTabButton);

const xenditTabContent = `
            {selectedMethod === 'online' && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-center space-y-3 shadow-sm">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-800/50 rounded-full flex items-center justify-center mx-auto mb-2">
                    <CreditCard className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <h4 className="font-bold text-blue-900 dark:text-blue-300 text-sm">Pembayaran Otomatis via Xendit</h4>
                  <p className="text-[11px] text-blue-700 dark:text-blue-400 max-w-xs mx-auto">
                    Anda akan diarahkan ke halaman pembayaran Xendit. Tersedia metode Virtual Account, E-Wallet, dan Kartu Kredit.
                  </p>
                </div>
              </div>
            )}
`;
code = code.replace(/            \{selectedMethod === 'qris' \? \(/, xenditTabContent + "\n            {selectedMethod === 'qris' ? (");

const xenditSubmitButton = `
            {selectedMethod === 'online' ? (
              <button
                type="button"
                onClick={handleXenditPayment}
                disabled={isProcessing}
                className="w-full py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer"
              >
                {isProcessing ? (
                  <span>Membuat Invoice Pembayaran...</span>
                ) : (
                  <>
                    <CreditCard className="w-5 h-5" />
                    <span>Lanjutkan Pembayaran (Xendit)</span>
                  </>
                )}
              </button>
            ) : (
`;
code = code.replace(/            <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 space-y-2">\n              <button/, '            <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 space-y-2">\n' + xenditSubmitButton + '              <button');

const xenditSubmitClose = `
              </button>
            )}
`;
code = code.replace(/                \)\}\n              <\/button>\n              <p/, '                )}\n              </button>\n            )}\n              <p');


fs.writeFileSync('src/components/PaymentModal.tsx', code);
