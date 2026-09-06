const fs = require('fs');
let code = fs.readFileSync('src/components/QrisPaymentModal.tsx', 'utf8');

// Add proofImage state
code = code.replace(
  "const [paymentTab, setPaymentTab] = useState<'qris' | 'transfer' | 'online'>('qris');",
  "const [paymentTab, setPaymentTab] = useState<'qris' | 'transfer' | 'online'>('qris');\n  const [proofImage, setProofImage] = useState<string | null>(null);"
);

// Add handleSimulateProofUpload
const functionsToInsert = `
  const handleSimulateProofUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProofImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
`;
code = code.replace("const handleXenditPayment = async () => {", functionsToInsert + "\n  const handleXenditPayment = async () => {");

// Change handleSimulatePayment to submit proofImage and set status to pending_verification
const simulatePaymentTarget = `  const handleSimulatePayment = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const updated = StorageService.updateTicket(ticket.id, {
        paymentStatus: 'paid',
        paidAmount: ticket.totalFee,
        paymentMethod: paymentTab === 'qris' ? 'qris' : 'bank_transfer',
        paymentDate: new Date().toISOString().replace('T', ' ').slice(0, 16),
        status: ticket.status === 'ready_for_pickup' ? 'ready_for_pickup' : ticket.status
      });`;

const simulatePaymentReplacement = `  const handleSimulatePayment = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const updated = StorageService.updateTicket(ticket.id, {
        paymentStatus: 'pending_verification',
        paymentProof: proofImage || undefined,
        paymentMethod: paymentTab === 'qris' ? 'qris' : 'bank_transfer',
        paymentDate: new Date().toISOString().replace('T', ' ').slice(0, 16)
      });`;
code = code.replace(simulatePaymentTarget, simulatePaymentReplacement);

// Add the upload field before Action Buttons
const actionButtonsTarget = `            {/* Action Buttons */}
            <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 space-y-2">`;

const actionButtonsReplacement = `            {/* Optional Proof Upload */}
            {paymentTab !== 'online' && (
              <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-dashed border-neutral-300 dark:border-neutral-800 space-y-2 text-xs">
                <label className="block text-neutral-700 dark:text-neutral-300 font-medium">
                  Upload Bukti Transfer / Screenshot (WAJIB)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleSimulateProofUpload}
                  className="w-full text-neutral-600 dark:text-neutral-400 text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-neutral-200 file:text-neutral-800 dark:file:bg-neutral-800 dark:file:text-neutral-200 hover:file:bg-neutral-300 dark:hover:file:bg-neutral-700 cursor-pointer"
                />
                {proofImage && (
                  <div className="flex items-center gap-2 text-amber-600 dark:text-amber-500 text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Foto bukti siap dikirimkan</span>
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 space-y-2">`;

code = code.replace(actionButtonsTarget, actionButtonsReplacement);

// Disable the Saya Sudah Bayar button if no proofImage
const simulatePaymentBtnTarget = `                <button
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
                </button>`;

const simulatePaymentBtnReplacement = `                <button
                  type="button"
                  onClick={handleSimulatePayment}
                  disabled={isProcessing || !proofImage}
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
                </button>`;
code = code.replace(simulatePaymentBtnTarget, simulatePaymentBtnReplacement);

fs.writeFileSync('src/components/QrisPaymentModal.tsx', code);
