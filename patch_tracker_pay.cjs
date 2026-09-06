const fs = require('fs');
let code = fs.readFileSync('src/components/TicketTracker.tsx', 'utf8');

const target = `                {ticket.paymentStatus !== 'paid' && ticket.paymentStatus !== 'pending_verification' && (
                  <button
                    id="pay-ticket-qris-btn"
                    onClick={() => handlePayment(ticket)}
                    className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-sm shadow-md flex items-center justify-center gap-2 active:scale-95 transition-all"
                  >
                    <QrCode className="w-4 h-4 text-neutral-950" />
                    <span>Bayar via QRIS / Transfer / Xendit</span>
                  </button>
                )}`;

const replacement = `                {ticket.paymentStatus !== 'paid' && ticket.paymentStatus !== 'pending_verification' && (
                  <>
                    {(ticket.totalFee || 0) > 0 ? (
                      <button
                        id="pay-ticket-qris-btn"
                        onClick={() => handlePayment(ticket)}
                        className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-sm shadow-md flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer"
                      >
                        <QrCode className="w-4 h-4 text-neutral-950" />
                        <span>Bayar via QRIS / Transfer / Xendit</span>
                      </button>
                    ) : (
                      <div className="text-center p-3 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-500 dark:text-neutral-400">
                        <Clock className="w-4 h-4 mx-auto mb-1 opacity-50" />
                        <span>Menunggu pengecekan teknisi untuk total tagihan.</span>
                      </div>
                    )}
                  </>
                )}`;

code = code.replace(target, replacement);
fs.writeFileSync('src/components/TicketTracker.tsx', code);
