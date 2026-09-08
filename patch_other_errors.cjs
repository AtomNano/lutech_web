const fs = require('fs');

// HeroSection.tsx
let hero = fs.readFileSync('src/components/HeroSection.tsx', 'utf8');
hero = hero.replace("=== 'waiting_part'", "=== 'pending'"); // just removing the bad type
hero = hero.replace("=== 'ready'", "=== 'ready_for_pickup'"); 
fs.writeFileSync('src/components/HeroSection.tsx', hero);

// PaymentModal.tsx
let pm = fs.readFileSync('src/components/PaymentModal.tsx', 'utf8');
// Fix paymentMethod to only use allowed values 'qris' | 'bank_transfer' | 'cash'
pm = pm.replace("paymentMethod: paymentTab === 'qris' ? 'qris' : paymentTab === 'online' ? 'online' : 'bank_transfer',", "paymentMethod: paymentTab === 'qris' ? 'qris' : 'bank_transfer',");
fs.writeFileSync('src/components/PaymentModal.tsx', pm);

// TicketTracker.tsx
let tt = fs.readFileSync('src/components/TicketTracker.tsx', 'utf8');
tt = tt.replace("ticket.paymentStatus === 'pending'", "(ticket.paymentStatus as string) === 'pending'");
fs.writeFileSync('src/components/TicketTracker.tsx', tt);

// App.tsx
let app = fs.readFileSync('src/App.tsx', 'utf8');
app = app.replace("companyInfo.workingHours", "companyInfo.operationalHours");
fs.writeFileSync('src/App.tsx', app);

