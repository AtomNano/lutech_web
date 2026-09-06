const fs = require('fs');
let code = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf8');

const displayTarget = `                    <span className={\`font-bold px-2 py-0.5 rounded-md \${
                      viewingDetailTicket.paymentStatus === 'paid'
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                        : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-500/30'
                    }\`}>
                      {viewingDetailTicket.paymentStatus === 'paid' ? 'LUNAS (QRIS / Cash / Transfer)' : 'BELUM BAYAR'}
                    </span>`;

const displayReplacement = `                    <span className={\`font-bold px-2 py-0.5 rounded-md \${
                      viewingDetailTicket.paymentStatus === 'paid'
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                        : viewingDetailTicket.paymentStatus === 'pending_verification'
                        ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border border-blue-500/30'
                        : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-500/30'
                    }\`}>
                      {viewingDetailTicket.paymentStatus === 'paid' ? 'LUNAS' : viewingDetailTicket.paymentStatus === 'pending_verification' ? 'MENUNGGU VERIFIKASI' : 'BELUM BAYAR'}
                    </span>`;
code = code.replace(displayTarget, displayReplacement);

const proofTarget = `                      </a>
                    </div>
                  )}`;

const proofReplacement = `                      </a>
                      
                      {viewingDetailTicket.paymentStatus === 'pending_verification' && (
                        <div className="flex items-center gap-2 mt-3">
                          <button
                            onClick={() => {
                              const updated = StorageService.updateTicket(viewingDetailTicket.id, {
                                paymentStatus: 'paid',
                                paidAmount: viewingDetailTicket.totalFee
                              });
                              if (updated) {
                                setViewingDetailTicket(updated);
                                onRefreshData();
                              }
                            }}
                            className="flex-1 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold text-[11px] transition-colors"
                          >
                            Setujui (Lunas)
                          </button>
                          <button
                            onClick={() => {
                              const updated = StorageService.updateTicket(viewingDetailTicket.id, {
                                paymentStatus: 'unpaid',
                                paymentProof: undefined
                              });
                              if (updated) {
                                setViewingDetailTicket(updated);
                                onRefreshData();
                              }
                            }}
                            className="flex-1 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 font-bold text-[11px] transition-colors"
                          >
                            Tolak Bukti
                          </button>
                        </div>
                      )}
                    </div>
                  )}`;
code = code.replace(proofTarget, proofReplacement);

fs.writeFileSync('src/components/AdminDashboard.tsx', code);
