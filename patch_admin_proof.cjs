const fs = require('fs');
let code = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf8');

const target = `                  <div className="flex justify-between items-center pt-1 text-[11px]">
                    <span className="text-neutral-500">Status Pembayaran:</span>
                    <span className={\`font-bold px-2 py-0.5 rounded-md \${
                      viewingDetailTicket.paymentStatus === 'paid'
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                        : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-500/30'
                    }\`}>
                      {viewingDetailTicket.paymentStatus === 'paid' ? 'LUNAS (QRIS / Cash / Transfer)' : 'BELUM BAYAR'}
                    </span>
                  </div>`;

const replacement = `                  <div className="flex justify-between items-center pt-1 text-[11px]">
                    <span className="text-neutral-500">Status Pembayaran:</span>
                    <span className={\`font-bold px-2 py-0.5 rounded-md \${
                      viewingDetailTicket.paymentStatus === 'paid'
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                        : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-500/30'
                    }\`}>
                      {viewingDetailTicket.paymentStatus === 'paid' ? 'LUNAS (QRIS / Cash / Transfer)' : 'BELUM BAYAR'}
                    </span>
                  </div>
                  {viewingDetailTicket.paymentProof && (
                    <div className="pt-2 border-t border-amber-500/20">
                      <span className="text-neutral-500 block mb-1">Bukti Pembayaran:</span>
                      <a href={viewingDetailTicket.paymentProof} target="_blank" rel="noreferrer" className="block relative aspect-video rounded-lg overflow-hidden border border-neutral-800 group cursor-pointer hover:border-amber-500 transition-colors">
                        <img src={viewingDetailTicket.paymentProof} alt="Bukti Pembayaran" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <span className="text-white text-xs font-semibold px-3 py-1.5 rounded-lg bg-black/60 backdrop-blur-sm">Lihat Full Size</span>
                        </div>
                      </a>
                    </div>
                  )}
`;

code = code.replace(target, replacement);
fs.writeFileSync('src/components/AdminDashboard.tsx', code);
