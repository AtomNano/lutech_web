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
        description: `[Konsultasi AI Lutek]\nGejala: ${selectedSymptoms.join(', ')}\nDetail: ${description}\nEstimasi AI: ${result.estimatedCostRange}`
      });
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-6">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-heading font-bold text-lg text-white">Lutek AI Tech Diagnostic</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-neutral-900 text-amber-500 border border-neutral-700">
                  Gemini Powered
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Konsultasi & estimasi kerusakan laptop/PC sebelum datang ke workshop
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          
          <form onSubmit={handleConsult} className="space-y-4">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Tipe Perangkat</label>
                <select
                  value={deviceType}
                  onChange={(e) => setDeviceType(e.target.value as DeviceType)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs focus:border-amber-500 focus:outline-none"
                >
                  <option value="laptop">Laptop / Notebook / Macbook</option>
                  <option value="pc">PC Desktop Kantor / Gaming</option>
                  <option value="custom_pc">Custom PC Rakitan</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">Merk & Model (Opsional)</label>
                <input
                  type="text"
                  placeholder="Contoh: Asus TUF A15 / Lenovo Thinkpad"
                  value={brandModel}
                  onChange={(e) => setBrandModel(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Quick Symptom Chips */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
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
                          ? 'bg-amber-500/20 border-amber-500 text-neutral-200 font-medium' 
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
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
              <label className="block text-xs font-semibold text-slate-300">
                Ceritakan Kronologi / Pertanyaan Tambahan:
              </label>
              <textarea
                rows={2}
                placeholder="Misal: Tadi sore laptop kena cipratan air, terus mati mendadak dan ada bau gosong dikit..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs placeholder-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-[#FFC107] hover:bg-[#ffcd38] text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-amber-900/20 transition-all disabled:opacity-50"
            >
              {isLoading ? (
                <span>Menganalisa Gejala dengan AI...</span>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Dapatkan Diagnosa & Estimasi Sekarang</span>
                </>
              )}
            </button>
          </form>

          {/* Diagnostic Result View */}
          {result && (
            <div className="mt-4 p-5 rounded-xl bg-slate-950 border border-amber-500/40 space-y-4 animate-in fade-in duration-300">
              
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Bot className="w-4 h-4 text-amber-500" />
                  <h4 className="font-heading font-bold text-sm text-white">Hasil Analisa Lutek AI:</h4>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                  result.urgency.toLowerCase().includes('critical') || result.urgency.toLowerCase().includes('high')
                    ? 'bg-neutral-900 text-neutral-300 border border-neutral-700'
                    : 'bg-amber-950 text-amber-300 border border-amber-800'
                }`}>
                  Tingkat Urgensi: {result.urgency}
                </span>
              </div>

              {/* Analysis Text */}
              <div className="space-y-1 text-xs">
                <span className="text-slate-400 font-semibold">Kemungkinan Penyebab:</span>
                <p className="text-slate-200 leading-relaxed bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                  {result.analysis}
                </p>
              </div>

              {/* Cost & Recommended Action Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="text-slate-400 block mb-1">Estimasi Biaya Servis:</span>
                  <span className="font-mono font-bold text-amber-500 text-sm">
                    {result.estimatedCostRange}
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="text-slate-400 block mb-1">Rekomendasi Langkah:</span>
                  <span className="text-amber-500 font-medium">
                    {result.recommendedAction}
                  </span>
                </div>
              </div>

              {/* Precautions Checklist */}
              {result.precautions && result.precautions.length > 0 && (
                <div className="space-y-1 text-xs">
                  <span className="text-amber-400 font-semibold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Hal yang Harus Diperhatikan:</span>
                  </span>
                  <ul className="space-y-1 pl-1 text-slate-300">
                    {result.precautions.map((p, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-slate-500">•</span>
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
                  className="w-full py-2.5 px-4 rounded-xl bg-[#FFC107] hover:bg-[#ffcd38] text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-900/20 transition-all"
                >
                  <Wrench className="w-4 h-4" />
                  <span>Daftarkan Servis dengan Data Diagnosa Ini</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
};
