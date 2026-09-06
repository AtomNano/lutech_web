const fs = require('fs');
let code = fs.readFileSync('src/components/QrisPaymentModal.tsx', 'utf8');

const xenditHandler = `
  const handleXenditPayment = async () => {
    setIsProcessing(true);
    try {
      const res = await fetch('/api/xendit/invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId: ticket.id,
          amount: unpaidAmount,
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

code = code.replace("const handleSimulatePayment = () => {", xenditHandler + "\n  const handleSimulatePayment = () => {");

const xenditTab = `
            {/* Tab 3: Online Payment (Xendit) */}
            {paymentTab === 'online' && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-center space-y-3 shadow-sm">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-800/50 rounded-full flex items-center justify-center mx-auto mb-2">
                    <CreditCard className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <h4 className="font-bold text-blue-900 dark:text-blue-300 text-sm">Pembayaran Otomatis</h4>
                  <p className="text-[11px] text-blue-700 dark:text-blue-400 max-w-xs mx-auto">
                    Bayar menggunakan Virtual Account (BCA, Mandiri, BNI, BRI), E-Wallet, atau Kartu Kredit. Verifikasi lunas akan berjalan otomatis.
                  </p>
                </div>
              </div>
            )}
`;

code = code.replace("{/* Simulated instant confirmation action button */}", xenditTab + "\n            {/* Simulated instant confirmation action button */}");

const actionButtonReplacement = `
            {/* Action Buttons */}
            <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 space-y-2">
              {paymentTab === 'online' ? (
                <button
                  type="button"
                  onClick={handleXenditPayment}
                  disabled={isProcessing}
                  className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isProcessing ? (
                    <span>Membuat Invoice Pembayaran...</span>
                  ) : (
                    <>
                      <ArrowRight className="w-4 h-4" />
                      <span>Bayar Sekarang (Xendit)</span>
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSimulatePayment}
                  disabled={isProcessing}
                  className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-amber-500/20 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isProcessing ? (
                    <span>Memverifikasi Pembayaran...</span>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Saya Sudah Bayar (Konfirmasi Manual)</span>
                    </>
                  )}
                </button>
              )}
`;

code = code.replace(/\{\/\* Simulated instant confirmation action button \*\/\}[\s\S]*?<\/div>/m, actionButtonReplacement);

fs.writeFileSync('src/components/QrisPaymentModal.tsx', code);
