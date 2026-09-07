const fs = require('fs');
let code = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf8');

const target = `                  <p className="text-neutral-600 dark:text-neutral-400">
                    Teknisi Bertugas: <strong className="text-amber-600 dark:text-amber-400">{viewingDetailTicket.assignedTechnician || 'Belum Ditugaskan'}</strong>
                  </p>`;

const replacement = `                  <div className="flex items-center gap-2 mt-1 mb-1">
                    <span className="text-neutral-600 dark:text-neutral-400">Teknisi Bertugas:</span>
                    <select
                      value={viewingDetailTicket.assignedTechnician || ''}
                      onChange={(e) => {
                        const newTech = e.target.value;
                        const updated = StorageService.updateTicket(viewingDetailTicket.id, { 
                          assignedTechnician: newTech,
                          technicianName: newTech || 'Tim Teknisi LUTECH'
                        });
                        if (updated) {
                          setViewingDetailTicket(updated);
                          onRefreshData();
                        }
                      }}
                      className="px-2 py-1 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-md text-[11px] text-amber-600 dark:text-amber-400 font-bold focus:outline-none focus:border-amber-500 cursor-pointer"
                    >
                      <option value="">-- Pilih Teknisi --</option>
                      {StorageService.getStaffUsers().map(u => (
                        <option key={u.id} value={u.name}>{u.name} ({u.roleLabel})</option>
                      ))}
                    </select>
                  </div>`;

code = code.replace(target, replacement);

fs.writeFileSync('src/components/AdminDashboard.tsx', code);
