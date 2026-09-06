const fs = require('fs');
let code = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf8');

// 1. Add 'sampah' to status filters
const filterTarget = `                  <option value="cancelled">Dibatalkan</option>
                </select>
              </div>
            </div>`;
const filterReplacement = `                  <option value="cancelled">Dibatalkan</option>
                  <option value="sampah">Sampah (Terhapus)</option>
                </select>
              </div>
            </div>`;
code = code.replace(filterTarget, filterReplacement);

// 2. Modify filteredTickets logic to handle 'sampah' and hide deleted tickets from other views
const filteredTicketsTarget = `  const filteredTickets = tickets.filter(t => {
    const matchSearch = 
      t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.customerPhone.includes(searchQuery) ||
      t.deviceBrand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.deviceModel || '').toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchStatus = statusFilter === 'all' || t.status === statusFilter;
    
    return matchSearch && matchStatus;
  });`;

const filteredTicketsReplacement = `  const filteredTickets = tickets.filter(t => {
    const matchSearch = 
      t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.customerPhone.includes(searchQuery) ||
      t.deviceBrand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.deviceModel || '').toLowerCase().includes(searchQuery.toLowerCase());
    
    const isTrash = statusFilter === 'sampah';
    const isDeleted = !!t.isDeleted;
    
    if (isTrash) {
       return matchSearch && isDeleted;
    }
    
    const matchStatus = statusFilter === 'all' || t.status === statusFilter;
    return matchSearch && matchStatus && !isDeleted;
  });`;
code = code.replace(filteredTicketsTarget, filteredTicketsReplacement);

// 3. Fix Active/Completed metrics to ignore deleted tickets
const metricsTarget = `  const totalRevenue = tickets
    .filter(t => t.paymentStatus === 'paid')
    .reduce((sum, t) => sum + (t.totalFee || 0), 0);

  const totalSparepartCost = tickets
    .filter(t => t.paymentStatus === 'paid')
    .reduce((sum, t) => sum + (t.sparepartCost || 0), 0);

  const netProfit = totalRevenue - totalSparepartCost;

  const activeServices = tickets.filter(t => t.status !== 'completed' && t.status !== 'cancelled').length;
  const completedServices = tickets.filter(t => t.status === 'completed').length;
  const readyPickup = tickets.filter(t => t.status === 'ready_for_pickup').length;`;

const metricsReplacement = `  const activeTickets = tickets.filter(t => !t.isDeleted);
  const totalRevenue = activeTickets
    .filter(t => t.paymentStatus === 'paid')
    .reduce((sum, t) => sum + (t.totalFee || 0), 0);

  const totalSparepartCost = activeTickets
    .filter(t => t.paymentStatus === 'paid')
    .reduce((sum, t) => sum + (t.sparepartCost || 0), 0);

  const netProfit = totalRevenue - totalSparepartCost;

  const activeServices = activeTickets.filter(t => t.status !== 'completed' && t.status !== 'cancelled').length;
  const completedServices = activeTickets.filter(t => t.status === 'completed').length;
  const readyPickup = activeTickets.filter(t => t.status === 'ready_for_pickup').length;`;
code = code.replace(metricsTarget, metricsReplacement);

// 4. Update the dashboard counts to ignore deleted tickets
code = code.replace(
  /{ label: 'Laptop', count: tickets.filter\(t => t.category === 'laptop'\).length, color: 'text-amber-600 dark:text-amber-500' },/g,
  "{ label: 'Laptop', count: activeTickets.filter(t => t.category === 'laptop').length, color: 'text-amber-600 dark:text-amber-500' },"
);
code = code.replace(
  /{ label: 'PC Desktop', count: tickets.filter\(t => t.category === 'pc_desktop'\).length, color: 'text-amber-600 dark:text-amber-500' },/g,
  "{ label: 'PC Desktop', count: activeTickets.filter(t => t.category === 'pc_desktop').length, color: 'text-amber-600 dark:text-amber-500' },"
);
code = code.replace(
  /{ label: 'Rakit PC Gaming', count: tickets.filter\(t => t.category === 'pc_assembly'\).length, color: 'text-neutral-800 dark:text-neutral-200' },/g,
  "{ label: 'Rakit PC Gaming', count: activeTickets.filter(t => t.category === 'pc_assembly').length, color: 'text-neutral-800 dark:text-neutral-200' },"
);
code = code.replace(
  /{ label: 'Konsultasi IT', count: tickets.filter\(t => t.category === 'consultation'\).length, color: 'text-amber-500' },/g,
  "{ label: 'Konsultasi IT', count: activeTickets.filter(t => t.category === 'consultation').length, color: 'text-amber-500' },"
);

code = code.replace(
  /<span className="font-mono font-bold text-neutral-900 dark:text-white">\{tickets.filter\(t => t.status === 'pending'\).length\}<\/span>/g,
  '<span className="font-mono font-bold text-neutral-900 dark:text-white">{activeTickets.filter(t => t.status === \'pending\').length}</span>'
);
code = code.replace(
  /<span className="font-mono font-bold text-neutral-900 dark:text-white">\{tickets.filter\(t => t.status === 'repairing'\).length\}<\/span>/g,
  '<span className="font-mono font-bold text-neutral-900 dark:text-white">{activeTickets.filter(t => t.status === \'repairing\').length}</span>'
);


fs.writeFileSync('src/components/AdminDashboard.tsx', code);
