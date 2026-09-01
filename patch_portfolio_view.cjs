const fs = require('fs');
let content = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf8');

const portfolioView = `
        {/* VIEW: PORTFOLIO */}
        {activeTab === 'portfolio' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="font-heading font-extrabold text-xl sm:text-2xl text-white">Manajemen Portofolio</h2>
              <button
                onClick={() => { resetPortfolioForm(); setIsAddingPortfolio(true); }}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-md shadow-amber-900/20"
              >
                <Plus className="w-4 h-4" />
                Tambah Konten
              </button>
            </div>

            {isAddingPortfolio && (
              <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-white">{editingPortfolioId ? 'Edit Portofolio' : 'Tambah Portofolio Baru'}</h3>
                  <button onClick={() => { setIsAddingPortfolio(false); resetPortfolioForm(); }} className="text-neutral-400 hover:text-white"><X className="w-5 h-5" /></button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-neutral-400 font-medium mb-1">Judul Portofolio</label>
                    <input type="text" value={portTitle} onChange={(e) => setPortTitle(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white focus:outline-none focus:border-amber-500" placeholder="Contoh: Restorasi Asus TUF" />
                  </div>
                  <div>
                    <label className="block text-neutral-400 font-medium mb-1">Kategori</label>
                    <select value={portCategory} onChange={(e) => setPortCategory(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white focus:outline-none focus:border-amber-500">
                      <option value="Service Motherboard">Service Motherboard</option>
                      <option value="Perakitan PC">Perakitan PC</option>
                      <option value="Restorasi Body">Restorasi Body</option>
                      <option value="Maintenance Suhu">Maintenance Suhu</option>
                      <option value="Ganti Part">Ganti Part</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-400 font-medium mb-1">Model Perangkat</label>
                    <input type="text" value={portDeviceModel} onChange={(e) => setPortDeviceModel(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white focus:outline-none focus:border-amber-500" placeholder="Asus TUF Gaming F15" />
                  </div>
                  <div>
                    <label className="block text-neutral-400 font-medium mb-1">Inisial Pelanggan</label>
                    <input type="text" value={portCustomerInitials} onChange={(e) => setPortCustomerInitials(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white focus:outline-none focus:border-amber-500" placeholder="M. Iqbal (Ulak Karang)" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-neutral-400 font-medium mb-1">Masalah (Kendala)</label>
                    <textarea value={portProblem} onChange={(e) => setPortProblem(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white focus:outline-none focus:border-amber-500" rows={2} />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-neutral-400 font-medium mb-1">Solusi Pengerjaan</label>
                    <textarea value={portSolution} onChange={(e) => setPortSolution(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white focus:outline-none focus:border-amber-500" rows={2} />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-neutral-400 font-medium mb-1">Komponen Diganti (pisahkan dengan koma)</label>
                    <input type="text" value={portComponents} onChange={(e) => setPortComponents(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white focus:outline-none focus:border-amber-500" placeholder="Mosfet AON7403, Kapasitor SMD 10uF" />
                  </div>
                  <div>
                    <label className="block text-neutral-400 font-medium mb-1">Tipe Media</label>
                    <select value={portMediaType} onChange={(e) => setPortMediaType(e.target.value as any)} className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white focus:outline-none focus:border-amber-500">
                      <option value="video">Video</option>
                      <option value="image">Gambar/Foto</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-400 font-medium mb-1">Link Postingan Instagram</label>
                    <input type="text" value={portInstagramUrl} onChange={(e) => setPortInstagramUrl(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white focus:outline-none focus:border-amber-500" placeholder="https://instagram.com/p/..." />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-neutral-400 font-medium mb-1">URL File Media (MP4/JPG)</label>
                    <input type="text" value={portMediaUrl} onChange={(e) => setPortMediaUrl(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white focus:outline-none focus:border-amber-500" placeholder="Link video mp4 / gambar" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-neutral-400 font-medium mb-1">URL Thumbnail (Wajib untuk Video)</label>
                    <input type="text" value={portThumbnailUrl} onChange={(e) => setPortThumbnailUrl(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-white focus:outline-none focus:border-amber-500" placeholder="Link gambar thumbnail" />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button onClick={handleSavePortfolio} className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-md">
                    <Save className="w-4 h-4" />
                    Simpan Portofolio
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {portfolios.map(p => (
                <div key={p.id} className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-3 flex flex-col justify-between">
                  <div>
                    <div className="aspect-video bg-black rounded-lg overflow-hidden mb-3 relative">
                      <img src={p.thumbnailUrl || p.mediaUrl} alt={p.title} className="w-full h-full object-cover" />
                      <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/80 text-white text-[10px] border border-neutral-700">
                        {p.category}
                      </div>
                    </div>
                    <div className="text-xs text-neutral-400 mb-1 flex justify-between">
                      <span className="text-amber-500 font-semibold">{p.deviceModel}</span>
                      <span>{p.date}</span>
                    </div>
                    <h3 className="font-heading font-bold text-sm text-white line-clamp-1">{p.title}</h3>
                    <p className="text-xs text-neutral-400 line-clamp-2 mt-1">{p.problem}</p>
                  </div>
                  
                  <div className="pt-3 border-t border-neutral-800 flex justify-between">
                    <button onClick={() => handleEditPortfolio(p.id)} className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors">
                      <Edit3 className="w-3.5 h-3.5 text-amber-500" /> Edit
                    </button>
                    <button onClick={() => handleDeletePortfolio(p.id)} className="p-1.5 rounded-lg hover:bg-red-900/30 text-neutral-500 hover:text-red-400 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
`;

const settingsAnchor = "{/* VIEW: SETTINGS */}";
content = content.replace(settingsAnchor, portfolioView + '\n\n        ' + settingsAnchor);
fs.writeFileSync('src/components/AdminDashboard.tsx', content);
