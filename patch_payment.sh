#!/bin/bash
sed -i 's/text-emerald-400/text-amber-500/g' src/components/PaymentModal.tsx
sed -i 's/bg-emerald-500\/10/bg-amber-500\/10/g' src/components/PaymentModal.tsx
sed -i 's/border-emerald-500\/30/border-amber-500\/30/g' src/components/PaymentModal.tsx
sed -i 's/bg-emerald-600 hover:bg-emerald-500 text-white/bg-amber-500 hover:bg-amber-400 text-slate-950/g' src/components/PaymentModal.tsx
sed -i 's/bg-gradient-to-r from-cyan-950\/40 via-slate-900 to-blue-950\/40 border border-cyan-500\/30/bg-neutral-900 border border-neutral-800/g' src/components/PaymentModal.tsx
sed -i 's/text-cyan-300/text-neutral-300/g' src/components/PaymentModal.tsx
sed -i 's/bg-emerald-500\/15 border-emerald-500 text-emerald-300/bg-amber-500\/10 border border-amber-500 text-amber-500/g' src/components/PaymentModal.tsx
sed -i 's/bg-cyan-500\/15 border-cyan-500 text-cyan-300/bg-neutral-800 border border-neutral-700 text-neutral-300/g' src/components/PaymentModal.tsx
sed -i 's/text-cyan-400/text-amber-500/g' src/components/PaymentModal.tsx
sed -i 's/bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 shadow-lg shadow-emerald-950\/40/bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-900\/20/g' src/components/PaymentModal.tsx

# InvoicePrintModal
sed -i 's/text-cyan-400/text-amber-500/g' src/components/InvoicePrintModal.tsx
sed -i 's/bg-cyan-500 hover:bg-cyan-400 text-slate-950/bg-amber-500 hover:bg-amber-400 text-slate-950/g' src/components/InvoicePrintModal.tsx
sed -i 's/text-cyan-600/text-amber-600/g' src/components/InvoicePrintModal.tsx
sed -i 's/bg-emerald-100 text-emerald-800 border-emerald-300/bg-amber-100 text-amber-800 border-amber-300/g' src/components/InvoicePrintModal.tsx
sed -i 's/text-emerald-700/text-amber-700/g' src/components/InvoicePrintModal.tsx
