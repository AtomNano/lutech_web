const fs = require('fs');
let code = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf8');

const emptyTrashFn = `
  const handleEmptyTrash = () => {
    if (window.confirm('PERINGATAN: Yakin ingin menghapus SEMUA tiket di sampah secara permanen? Data tidak dapat dikembalikan!')) {
      const trashTickets = tickets.filter(t => t.isDeleted);
      import('../services/storage').then(mod => {
        trashTickets.forEach(t => mod.StorageService.deleteTicket(t.id));
      });
    }
  };

  const handleSoftDeleteTicket = (ticket: ServiceTicket) => {`;
code = code.replace("  const handleSoftDeleteTicket = (ticket: ServiceTicket) => {", emptyTrashFn);

const filterTarget = `                  <option value="cancelled">Dibatalkan</option>
                  <option value="sampah">Sampah (Terhapus)</option>
                </select>
              </div>
            </div>`;
const filterReplacement = `                  <option value="cancelled">Dibatalkan</option>
                  <option value="sampah">Sampah (Terhapus)</option>
                </select>
              </div>
              {statusFilter === 'sampah' && (
                <button
                  type="button"
                  onClick={handleEmptyTrash}
                  className="px-4 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold text-xs flex items-center gap-2 shadow-sm transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Kosongkan Sampah</span>
                </button>
              )}
            </div>`;
code = code.replace(filterTarget, filterReplacement);

fs.writeFileSync('src/components/AdminDashboard.tsx', code);
