const fs = require('fs');
let code = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf8');

// Ensure icons are imported
if (!code.includes('Trash2')) {
  code = code.replace(/import \{([^}]+)\} from 'lucide-react';/, "import { $1, Trash2, RefreshCcw } from 'lucide-react';");
}

const functionsTarget = '  const handleOpenEdit = (ticket: ServiceTicket) => {';
const functionsReplacement = `  const handleSoftDeleteTicket = (ticket: ServiceTicket) => {
    if (window.confirm('Yakin ingin memindahkan tiket ini ke sampah? (Tiket dapat dipulihkan nanti)')) {
      import('../services/storage').then(mod => {
        mod.StorageService.updateTicket(ticket.id, { isDeleted: true, deletedAt: new Date().toISOString() });
      });
    }
  };

  const handleRestoreTicket = (ticket: ServiceTicket) => {
    import('../services/storage').then(mod => {
      mod.StorageService.updateTicket(ticket.id, { isDeleted: false, deletedAt: undefined });
    });
  };

  const handleHardDeleteTicket = (ticket: ServiceTicket) => {
    if (window.confirm('PERINGATAN: Yakin ingin menghapus tiket ini PERMANEN? Data tidak dapat dikembalikan!')) {
      import('../services/storage').then(mod => {
        mod.StorageService.deleteTicket(ticket.id);
      });
    }
  };

  const handleOpenEdit = (ticket: ServiceTicket) => {`;
code = code.replace(functionsTarget, functionsReplacement);

const actionsTarget = `                              {/* View Detail in Dashboard */}
                              <button
                                onClick={() => setViewingDetailTicket(ticket)}
                                title="Buka Detail Lengkap Tiket di Dashboard"
                                className="p-1.5 rounded-lg bg-neutral-800 text-neutral-300 hover:text-white hover:bg-neutral-700 transition-colors cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>`;

const actionsReplacement = `                              {/* View Detail in Dashboard */}
                              <button
                                onClick={() => setViewingDetailTicket(ticket)}
                                title="Buka Detail Lengkap Tiket di Dashboard"
                                className="p-1.5 rounded-lg bg-neutral-800 text-neutral-300 hover:text-white hover:bg-neutral-700 transition-colors cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              
                              {/* Soft Delete / Restore / Hard Delete */}
                              {ticket.isDeleted ? (
                                <>
                                  <button
                                    onClick={() => handleRestoreTicket(ticket)}
                                    title="Pulihkan Tiket"
                                    className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border border-emerald-500/30 transition-colors"
                                  >
                                    <RefreshCcw className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleHardDeleteTicket(ticket)}
                                    title="Hapus Permanen"
                                    className="p-1.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/30 transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              ) : (
                                <button
                                  onClick={() => handleSoftDeleteTicket(ticket)}
                                  title="Pindah ke Sampah"
                                  className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/30 transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>`;
code = code.replace(actionsTarget, actionsReplacement);

fs.writeFileSync('src/components/AdminDashboard.tsx', code);
