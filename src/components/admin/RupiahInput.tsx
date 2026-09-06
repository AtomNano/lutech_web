import React from 'react';

interface RupiahInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
  value: number;
  onChange: (value: number) => void;
}

export const RupiahInput: React.FC<RupiahInputProps> = ({ value, onChange, className, ...props }) => {
  // Hanya menampilkan angka format, saat 0 tampilkan string kosong agar mudah diketik
  const displayValue = value ? value.toLocaleString('id-ID') : '';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const numericStr = e.target.value.replace(/\D/g, '');
    const num = numericStr ? parseInt(numericStr, 10) : 0;
    onChange(num);
  };

  return (
    <div className="relative w-full">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <span className="text-neutral-500 font-semibold text-xs sm:text-sm">Rp</span>
      </div>
      <input
        type="text"
        inputMode="numeric"
        value={displayValue}
        onChange={handleChange}
        className={`pl-9 ${className || 'w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-white font-mono text-xs focus:outline-none focus:border-amber-500'}`}
        {...props}
      />
    </div>
  );
};
