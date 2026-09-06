import React, { useState } from 'react';
import { 
  Bot, 
  Sparkles, 
  Send, 
  Laptop, 
  AlertTriangle, 
  ShieldAlert, 
  Wrench, 
  X, 
  CheckCircle2, 
  Clock, 
  ArrowRight,
  HelpCircle,
  Cpu
} from 'lucide-react';
import { DeviceType, ServiceCategory } from '../types';

interface AiConsultantProps {
  isOpen: boolean;
  onClose: () => void;
  onProceedToBooking: (prefillData: {
    deviceType: DeviceType;
    deviceBrand: string;
    description: string;
  }) => void;
}

interface DiagnosticResult {
  analysis: string;
  estimatedCostRange: string;
  recommendedAction: string;
  urgency: string;
  precautions: string[];
}

export const AiConsultant: React.FC<AiConsultantProps> = ({
  isOpen,
  onClose,
  onProceedToBooking,
}) => {
  const [deviceType, setDeviceType] = useState<DeviceType>('laptop');
  const [brandModel, setBrandModel] = useState('');
  const [description, setDescription] = useState('');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<DiagnosticResult | null>(null);

  if (!isOpen) return null;

  const quickSymptoms = [
    'Mati total / tidak nyala sama sekali',
    'Lampu charger nyala tapi layar tidak tampil (Blank)',
    'Kena tumpahan air / teh / kopi',
    'Kipas berisik & panas berlebih (Overheat)',
    'Bunyi tit-tit (Beep code) saat dinyalakan',
    'Engsel patah / casing retak',
    'Sering restart sendiri saat main game / render',
    'Layar bergaris / flickering kedip-kedip'
  ];

  const toggleSymptom = (s: string) => {
    if (selectedSymptoms.includes(s)) {
      setSelectedSymptoms(selectedSymptoms.filter(item => item !== s));
    } else {
      setSelectedSymptoms([...selectedSymptoms, s]);
    }
  };

  const handleConsult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() && selectedSymptoms.length === 0) {
      alert('Pilih minimal satu gejala atau jelaskan kendala laptop Anda.');
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/consult-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceType,
          brandModel,
          symptoms: selectedSymptoms,
          description
        })
      });

      const data = await response.json();
      setResult(data);
    } catch (err) {
      console.error('Error fetching AI consultation:', err);
      // Fallback
      setResult({
        analysis: 'Berdasarkan gejala yang dipilih, terdapat indikasi permasalahan pada jalur supply daya atau manajemen termal perangkat. Disarankan segera diperiksa oleh teknisi LUTECH Padang agar kerusakan tidak merembet ke chipset.',
        estimatedCostRange: 'Rp 85.000 - Rp 250.000',
        recommendedAction: 'Bawa ke workshop LUTECH Padang di Jl. Jayapura No. F19 (Ulak Karang Selatan, Padang Utara) untuk pengecekan awal & konsultasi teknisi.',
        urgency: 'Medium',
        precautions: [
          'Jangan gunakan adaptor non-original bila output voltase tidak sesuai',
          'Hindari pemakaian di atas kasur/karpet tebal'
        ]
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyToBooking = () => {
    if (result) {
      onProceedToBooking({
        deviceType,
        deviceBrand: brandModel || 'Laptop / PC',
        description: `[Konsultasi AI LUTECH]\nGejala: ${selectedSymptoms.join(', ')}\nDetail: ${description}\nEstimasi AI: ${result.estimatedCostRange}`
      });
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-neutral-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 touch-pan-y">
      <div className="relative w-full max-w-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)] flex flex-col">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/80 dark:bg-neutral-950/50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 flex items-center justify-center shrink-0 shadow-sm">
              <Sparkles className="w-5 h-5 text-amber-600 dark:text-amber-500" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-heading font-bold text-base sm:text-lg text-neutral-950 dark:text-white">LUTECH AI Tech Diagnostic</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-neutral-900 text-amber-800 dark:text-amber-500 border border-amber-300 dark:border-neutral-700">
                  Gemini Powered
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-neutral-600 dark:text-neutral-400">
                Konsultasi & estimasi kerusakan laptop/PC sebelum datang ke workshop
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-neutral-500 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto overscroll-contain flex-1 touch-pan-y">
          
          <form onSubmit={handleConsult} className="space-y-4">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Tipe Perangkat</label>
                <select
                  value={deviceType}
                  onChange={(e) => setDeviceType(e.target.value as DeviceType)}
                  className="w-full px-3 py-2 rounded-lg bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-800 text-neutral-900 dark:text-white text-xs focus:border-amber-500 focus:outline-none"
                >
                  <option value="laptop">Laptop / Notebook / Macbook</option>
                  <option value="pc">PC Desktop Kantor / Gaming</option>
                  <option value="custom_pc">Custom PC Rakitan</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Merk & Model (Opsional)</label>
                <input
                  type="text"
                  placeholder="Contoh: Asus TUF A15 / Lenovo Thinkpad"
                  value={brandModel}
                  onChange={(e) => setBrandModel(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-800 text-neutral-900 dark:text-white text-xs focus:border-amber-500 focus:outline-none placeholder-neutral-400 dark:placeholder-neutral-500"
                />
              </div>
            </div>

            {/* Quick Symptom Chips */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Pilih Gejala yang Sesuai:
              </label>
              <div className="flex flex-wrap gap-1.5">
                {quickSymptoms.map((sym) => {
                  const active = selectedSymptoms.includes(sym);
                  return (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => toggleSymptom(sym)}
                      className={`text-xs px-2.5 py-1.5 rounded-lg border transition-colors ${
                        active 
                          ? 'bg-amber-100 dark:bg-amber-500/20 border-amber-500 text-amber-950 dark:text-neutral-200 font-semibold shadow-sm' 
                          : 'bg-neutral-50 dark:bg-neutral-950 border-neutral-300 dark:border-neutral-800 text-neutral-700 dark:text-neutral-400 hover:border-amber-400'
                      }`}
                    >
                      {sym}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Text description */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Ceritakan Kronologi / Pertanyaan Tambahan:
              </label>
              <textarea
                rows={2}
                placeholder="Misal: Tadi sore laptop kena cipratan air, terus mati mendadak dan ada bau gosong dikit..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-800 text-neutral-900 dark:text-white text-xs placeholder-neutral-400 dark:placeholder-neutral-500 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-amber-500/20 transition-all disabled:opacity-50"
            >
              {isLoading ? (
                <span>Menganalisa Gejala dengan AI...</span>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-neutral-950" />
                  <span>Dapatkan Diagnosa & Estimasi Sekarang</span>
                </>
              )}
            </button>
          </form>

          {/* Diagnostic Result View */}
          {result && (
            <div className="mt-4 p-5 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-amber-400 dark:border-amber-500/40 space-y-4 animate-in fade-in duration-300 shadow-sm">
              
              <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
                <div className="flex items-center gap-2">
                  <Bot className="w-4 h-4 text-amber-600 dark:text-amber-500" />
                  <h4 className="font-heading font-bold text-sm text-neutral-950 dark:text-white">Hasil Analisa LUTECH AI:</h4>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                  result.urgency.toLowerCase().includes('critical') || result.urgency.toLowerCase().includes('high')
                    ? 'bg-neutral-200 dark:bg-neutral-900 text-neutral-800 dark:text-neutral-300 border border-neutral-300 dark:border-neutral-700'
                    : 'bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                }`}>
                  Tingkat Urgensi: {result.urgency}
                </span>
              </div>

              {/* Analysis Text */}
              <div className="space-y-1 text-xs">
                <span className="text-neutral-600 dark:text-neutral-400 font-semibold">Kemungkinan Penyebab:</span>
                <p className="text-neutral-800 dark:text-neutral-200 leading-relaxed bg-white dark:bg-neutral-900/80 p-3 rounded-lg border border-neutral-200 dark:border-neutral-800 shadow-sm">
                  {result.analysis}
                </p>
              </div>

              {/* Cost & Recommended Action Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-sm">
                  <span className="text-neutral-600 dark:text-neutral-400 block mb-1">Estimasi Biaya Servis:</span>
                  <span className="font-mono font-bold text-amber-600 dark:text-amber-500 text-sm">
                    {result.estimatedCostRange}
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-sm">
                  <span className="text-neutral-600 dark:text-neutral-400 block mb-1">Rekomendasi Langkah:</span>
                  <span className="text-amber-700 dark:text-amber-500 font-medium">
                    {result.recommendedAction}
                  </span>
                </div>
              </div>

              {/* Precautions Checklist */}
              {result.precautions && result.precautions.length > 0 && (
                <div className="space-y-1 text-xs">
                  <span className="text-amber-700 dark:text-amber-400 font-semibold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Hal yang Harus Diperhatikan:</span>
                  </span>
                  <ul className="space-y-1 pl-1 text-neutral-700 dark:text-neutral-300">
                    {result.precautions.map((p, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-amber-500">•</span>
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* CTA to auto-fill Booking Form */}
              <div className="pt-2">
                <button
                  onClick={handleApplyToBooking}
                  className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-amber-500/20 transition-all"
                >
                  <Wrench className="w-4 h-4 text-neutral-950" />
                  <span>Daftarkan Servis dengan Data Diagnosa Ini</span>
                  <ArrowRight className="w-3.5 h-3.5 text-neutral-950" />
                </button>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
};
