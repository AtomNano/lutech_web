const fs = require('fs');
let code = fs.readFileSync('src/components/ServiceBookingForm.tsx', 'utf8');

// 1. Add customSymptom state
const stateTarget = `  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [problemDescription, setProblemDescription] = useState('');`;
const stateReplacement = `  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [customSymptom, setCustomSymptom] = useState('');
  const [problemDescription, setProblemDescription] = useState('');`;
code = code.replace(stateTarget, stateReplacement);

// 2. Add ticket limit check and customSymptom validation
const submitTarget = `  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim() || !deviceBrand.trim() || !problemDescription.trim()) {
      alert('Mohon lengkapi Nama, No. WhatsApp, Tipe/Merk Perangkat, dan Deskripsi Kendala.');
      return;
    }
    
    if (symptoms.includes('Lainnya (Wajib tulis detail di kolom Deskripsi)') && problemDescription.trim().length < 10) {
      alert('Anda memilih kendala "Lainnya". Mohon jelaskan detail kerusakan/keluhan di kolom Deskripsi Kendala dengan lebih lengkap (minimal 10 karakter).');
      return;
    }

    setIsSubmitting(true);`;

const submitReplacement = `  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Prevent abuse: limit active tickets per customer
    const existingTickets = StorageService.getTickets();
    const activeCustomerTickets = existingTickets.filter(t => 
      t.customerPhone === customerPhone.trim() && 
      ['pending', 'diagnosing', 'waiting_approval'].includes(t.status) &&
      !t.isDeleted
    );

    if (activeCustomerTickets.length >= 2) {
      alert(\`Maaf, Anda tidak dapat membuat tiket baru karena masih memiliki \${activeCustomerTickets.length} tiket servis yang sedang aktif/dalam antrean. Harap tunggu hingga servis sebelumnya selesai.\`);
      return;
    }

    if (!customerName.trim() || !customerPhone.trim() || !deviceBrand.trim() || !problemDescription.trim()) {
      alert('Mohon lengkapi Nama, No. WhatsApp, Tipe/Merk Perangkat, dan Deskripsi Kendala.');
      return;
    }
    
    const hasLainnya = symptoms.includes('Lainnya (Wajib tulis detail di kolom Deskripsi)');
    if (hasLainnya && customSymptom.trim().length < 5) {
      alert('Anda memilih kendala "Lainnya". Mohon isi detail keluhan pada kolom teks spesifik yang muncul (minimal 5 karakter).');
      return;
    }

    setIsSubmitting(true);
    
    const finalSymptoms = symptoms.map(s => 
      s === 'Lainnya (Wajib tulis detail di kolom Deskripsi)' ? \`Lainnya: \${customSymptom.trim()}\` : s
    );
`;
code = code.replace(submitTarget, submitReplacement);

// 3. Update the ticket payload to use finalSymptoms
const ticketPayloadTarget = `        symptoms,
        deliveryType,`;
const ticketPayloadReplacement = `        symptoms: finalSymptoms,
        deliveryType,`;
code = code.replace(ticketPayloadTarget, ticketPayloadReplacement);

const ticketPayloadNotifyTarget = `          symptoms: newTicket.symptoms,`;
const ticketPayloadNotifyReplacement = `          symptoms: newTicket.symptoms,`; // Already correct using newTicket.symptoms
code = code.replace(ticketPayloadNotifyTarget, ticketPayloadNotifyReplacement);


// 4. Render customSymptom input below the symptoms checklist
const renderTarget = `                })}
              </div>
            </div>`;
const renderReplacement = `                })}
              </div>
              {symptoms.includes('Lainnya (Wajib tulis detail di kolom Deskripsi)') && (
                <div className="mt-3 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/50 animate-in fade-in slide-in-from-top-2 duration-300">
                  <label className="block text-xs font-semibold text-amber-800 dark:text-amber-500 mb-2">Detail Keluhan Lainnya (Wajib Diisi)</label>
                  <input
                    type="text"
                    value={customSymptom}
                    onChange={(e) => setCustomSymptom(e.target.value)}
                    placeholder="Contoh: Bunyi bip 3 kali saat dinyalakan..."
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
                  />
                </div>
              )}
            </div>`;
code = code.replace(renderTarget, renderReplacement);

fs.writeFileSync('src/components/ServiceBookingForm.tsx', code);
