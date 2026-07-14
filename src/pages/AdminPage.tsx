import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store';
import { productService, orderService } from '../services/storage';
import { Product, Order } from '../types';
import { formatPrice, formatDate, generateId } from '../utils';

type Tab = 'dashboard' | 'products' | 'orders';

const EMPTY: Omit<Product, 'id' | 'createdAt'> = {
  name: '', nameAr: '', brand: '', description: '', descAr: '', price: 0,
  images: [], category: 'heritage', movement: 'automatic',
  material: '', caseDiameter: 40, waterResistance: 30,
  powerReserve: '', stock: 1, isNew: false, isLimited: false,
  rating: 4.5, reviewCount: 0, specs: {},
};

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function AdminPage() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<typeof EMPTY>(EMPTY);
  const [specsInput, setSpecsInput] = useState('');
  const [toast, setToast] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [uploadErr, setUploadErr] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const MAX_IMGS = 5;

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/'); return; }
    reload();
  }, [user]);

  const reload = () => {
    setProducts(productService.getAll());
    setOrders(orderService.getAll().reverse());
  };

  const toast2 = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 2500); };

  const openNew = () => {
    setForm(EMPTY); setSpecsInput(''); setUploadErr('');
    setEditProduct(null); setShowForm(true);
  };

  const openEdit = (p: Product) => {
    setForm({ ...p });
    setSpecsInput(Object.entries(p.specs).map(([k, v]) => `${k}: ${v}`).join('\n'));
    setUploadErr(''); setEditProduct(p); setShowForm(true);
  };

  const parseSpecs = (raw: string) => {
    const s: Record<string, string> = {};
    raw.split('\n').forEach(line => {
      const [k, ...v] = line.split(':');
      if (k && v.length) s[k.trim()] = v.join(':').trim();
    });
    return s;
  };

  const handleSave = () => {
    const p: Product = {
      ...form, id: editProduct?.id ?? generateId(),
      specs: parseSpecs(specsInput),
      images: form.images.filter(Boolean),
      createdAt: editProduct?.createdAt ?? new Date().toISOString(),
    };
    productService.save(p); reload(); setShowForm(false);
    toast2(editProduct ? '✓ Product updated' : '✓ Product added');
  };

  const handleDel = (id: string) => {
    if (!confirm('Delete this product?')) return;
    productService.delete(id); reload(); toast2('✓ Deleted');
  };

  const setStatus = (id: string, status: Order['status']) => {
    orderService.updateStatus(id, status); reload(); toast2('✓ Status updated');
  };

  const upd = (k: keyof typeof EMPTY, v: unknown) => setForm(f => ({ ...f, [k]: v }));

  const processFiles = async (files: FileList | File[]) => {
    setUploadErr('');
    const arr = Array.from(files).filter(f => f.type.startsWith('image/'));
    if (!arr.length) { setUploadErr('Please use image files only (JPG, PNG, WEBP).'); return; }
    const slots = MAX_IMGS - form.images.length;
    if (slots <= 0) { setUploadErr(`Max ${MAX_IMGS} images per product.`); return; }
    const toProc = arr.slice(0, slots);
    const big = toProc.find(f => f.size > 2 * 1024 * 1024);
    if (big) setUploadErr(`"${big.name}" exceeds 2 MB — skipped.`);
    const valid = toProc.filter(f => f.size <= 2 * 1024 * 1024);
    if (!valid.length) return;
    try {
      const urls = await Promise.all(valid.map(fileToDataUrl));
      upd('images', [...form.images, ...urls]);
    } catch { setUploadErr('Failed to read file(s). Try again.'); }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault(); setIsDragging(false);
    if (e.dataTransfer.files?.length) processFiles(e.dataTransfer.files);
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) processFiles(e.target.files);
    e.target.value = '';
  };

  const removeImg = (i: number) => upd('images', form.images.filter((_, idx) => idx !== i));
  const setMain   = (i: number) => {
    if (i === 0) return;
    const imgs = [...form.images];
    const [img] = imgs.splice(i, 1);
    imgs.unshift(img);
    upd('images', imgs);
  };

  const rev    = orders.reduce((s, o) => s + o.total, 0);
  const pend   = orders.filter(o => o.status === 'pending' || o.status === 'confirmed').length;

  return (
    <div className="min-h-screen bg-surface-container-low flex">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 bg-primary text-on-primary min-h-screen p-6 flex flex-col">
        <div className="font-display text-xl font-bold tracking-[0.2em] uppercase mb-10">HOROLOGY</div>
        <nav className="space-y-1 flex-grow">
          {([
            { id: 'dashboard', icon: 'dashboard',    label: 'Dashboard' },
            { id: 'products',  icon: 'watch',         label: 'Products'  },
            { id: 'orders',    icon: 'receipt_long',  label: 'Orders'    },
          ] as { id: Tab; icon: string; label: string }[]).map(item => (
            <button key={item.id} onClick={() => setTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 font-body text-sm text-left rounded-sm transition-colors ${tab === item.id ? 'bg-white/20 font-semibold' : 'hover:bg-white/10'}`}>
              <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
        <button onClick={() => navigate('/')} className="flex items-center gap-3 px-4 py-3 font-body text-sm hover:bg-white/10 transition-colors">
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>Back to Store
        </button>
      </aside>

      <main className="flex-grow p-8 overflow-auto">
        {toast && (
          <div className="fixed top-5 left-1/2 -translate-x-1/2 bg-primary text-on-primary px-6 py-3 font-body text-sm font-semibold shadow-xl z-[200]">
            {toast}
          </div>
        )}

        {/* ── DASHBOARD ── */}
        {tab === 'dashboard' && (
          <div>
            <h1 className="font-display text-3xl font-semibold mb-8">Dashboard</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
              {[
                { label: 'Total Revenue',   value: formatPrice(rev),      icon: 'payments',     bg: 'bg-secondary-container' },
                { label: 'Total Orders',    value: orders.length,          icon: 'receipt_long', bg: 'bg-primary-container text-on-primary' },
                { label: 'Pending Orders',  value: pend,                   icon: 'pending',      bg: 'bg-error-container' },
                { label: 'Products',        value: products.length,        icon: 'watch',        bg: 'bg-surface-container-high' },
              ].map(s => (
                <div key={s.label} className={`${s.bg} p-6`}>
                  <span className="material-symbols-outlined text-2xl block mb-4">{s.icon}</span>
                  <p className="font-display text-2xl font-bold mb-1">{s.value}</p>
                  <p className="font-body text-xs text-on-surface-variant uppercase tracking-widest">{s.label}</p>
                </div>
              ))}
            </div>
            <h2 className="font-display text-xl font-semibold mb-5">Recent Orders</h2>
            <div className="bg-white">
              <table className="w-full">
                <thead className="bg-surface-container-low">
                  <tr>{['Order #','Customer','Total','Status','Date'].map(h => (
                    <th key={h} className="text-left px-5 py-3 font-body text-xs font-bold uppercase tracking-widest text-on-surface-variant">{h}</th>
                  ))}</tr>
                </thead>
                <tbody>
                  {orders.slice(0,5).map(o => (
                    <tr key={o.id} className="border-b border-outline-variant/10 hover:bg-surface-container-low">
                      <td className="px-5 py-4 font-body text-xs font-bold text-primary">#{o.id.slice(0,8).toUpperCase()}</td>
                      <td className="px-5 py-4 font-body text-sm">{o.customerName}</td>
                      <td className="px-5 py-4 font-body text-sm font-semibold">{formatPrice(o.total)}</td>
                      <td className="px-5 py-4">
                        <span className={`px-2 py-1 font-body text-[10px] font-bold uppercase ${o.status==='delivered'?'bg-green-100 text-green-700':o.status==='shipped'?'bg-blue-100 text-blue-700':'bg-secondary-container text-on-secondary-container'}`}>{o.status}</span>
                      </td>
                      <td className="px-5 py-4 font-body text-xs text-on-surface-variant">{formatDate(o.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!orders.length && <div className="text-center py-12 text-on-surface-variant font-body">No orders yet.</div>}
            </div>
          </div>
        )}

        {/* ── PRODUCTS ── */}
        {tab === 'products' && (
          <div>
            <div className="flex justify-between items-center mb-8">
              <h1 className="font-display text-3xl font-semibold">Products ({products.length})</h1>
              <button onClick={openNew} className="flex items-center gap-2 bg-primary text-on-primary px-6 py-3 font-body text-xs font-bold uppercase tracking-widest hover:bg-on-surface-variant transition-colors">
                <span className="material-symbols-outlined text-sm">add</span>New Product
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map(p => (
                <div key={p.id} className="bg-white border border-outline-variant/20 overflow-hidden group">
                  <div className="aspect-[4/3] overflow-hidden bg-surface-container-low">
                    {p.images[0]
                      ? <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>
                      : <div className="w-full h-full flex items-center justify-center text-outline-variant"><span className="material-symbols-outlined text-3xl">image</span></div>
                    }
                  </div>
                  <div className="p-5">
                    <p className="font-body text-xs text-on-surface-variant mb-1">{p.brand}</p>
                    <h3 className="font-body font-semibold text-sm mb-2">{p.name}</h3>
                    <p className="font-display text-lg font-semibold text-secondary mb-4">{formatPrice(p.price)}</p>
                    <div className="flex items-center justify-between">
                      <span className={`font-body text-xs px-2 py-1 ${p.stock>0?'bg-green-100 text-green-700':'bg-error-container text-error'}`}>
                        {p.stock>0?`${p.stock} in stock`:'Out of stock'}
                      </span>
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(p)} className="p-2 border border-outline-variant/30 hover:bg-primary hover:text-on-primary transition-all">
                          <span className="material-symbols-outlined text-sm">edit</span>
                        </button>
                        <button onClick={() => handleDel(p.id)} className="p-2 border border-outline-variant/30 hover:bg-error hover:text-white hover:border-error transition-all">
                          <span className="material-symbols-outlined text-sm">delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {!products.length && <div className="col-span-3 text-center py-20 text-on-surface-variant font-body">No products yet.</div>}
            </div>
          </div>
        )}

        {/* ── ORDERS ── */}
        {tab === 'orders' && (
          <div>
            <h1 className="font-display text-3xl font-semibold mb-8">Orders ({orders.length})</h1>
            <div className="bg-white overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead className="bg-surface-container-low">
                  <tr>{['#','Customer','Email','Total','Status','Date','Update'].map(h => (
                    <th key={h} className="text-left px-4 py-3 font-body text-xs font-bold uppercase tracking-widest text-on-surface-variant">{h}</th>
                  ))}</tr>
                </thead>
                <tbody>
                  {orders.map(o => (
                    <tr key={o.id} className="border-b border-outline-variant/10 hover:bg-surface-container-low">
                      <td className="px-4 py-4 font-body text-xs font-bold text-primary">#{o.id.slice(0,6).toUpperCase()}</td>
                      <td className="px-4 py-4 font-body text-sm">{o.customerName}</td>
                      <td className="px-4 py-4 font-body text-xs text-on-surface-variant">{o.customerEmail}</td>
                      <td className="px-4 py-4 font-body text-sm font-bold">{formatPrice(o.total)}</td>
                      <td className="px-4 py-4">
                        <span className={`px-2 py-1 font-body text-[10px] font-bold uppercase ${o.status==='delivered'?'bg-green-100 text-green-700':o.status==='shipped'?'bg-blue-100 text-blue-700':o.status==='confirmed'?'bg-secondary-container text-on-secondary-container':'bg-surface-container-high text-on-surface-variant'}`}>{o.status}</span>
                      </td>
                      <td className="px-4 py-4 font-body text-xs text-on-surface-variant">{formatDate(o.createdAt)}</td>
                      <td className="px-4 py-4">
                        <select value={o.status} onChange={e => setStatus(o.id, e.target.value as Order['status'])}
                          className="text-xs border border-outline-variant/30 px-2 py-1.5 bg-transparent font-body focus:ring-0 focus:border-primary">
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!orders.length && <div className="text-center py-16 text-on-surface-variant font-body">No orders yet.</div>}
            </div>
          </div>
        )}
      </main>

      {/* ── PRODUCT FORM MODAL ── */}
      {showForm && (
        <div className="fixed inset-0 z-[100] bg-black/60 flex items-start justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-2xl my-8 p-8">
            <div className="flex justify-between items-center mb-8">
              <h2 className="font-display text-2xl font-semibold">{editProduct ? 'Edit Product' : 'New Product'}</h2>
              <button onClick={() => setShowForm(false)} className="material-symbols-outlined text-on-surface-variant hover:text-primary">close</button>
            </div>

            <div className="space-y-5">
              {/* Names */}
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="font-body text-xs uppercase tracking-widest text-on-surface-variant mb-2 block">Name (English)</label>
                  <input value={form.name} onChange={e => upd('name', e.target.value)}
                    className="w-full border-b border-outline-variant py-2 font-body text-sm focus:border-primary outline-none"/>
                </div>
                <div>
                  <label className="font-body text-xs uppercase tracking-widest text-on-surface-variant mb-2 block">Name (Arabic)</label>
                  <input value={form.nameAr} onChange={e => upd('nameAr', e.target.value)} dir="rtl"
                    className="w-full border-b border-outline-variant py-2 font-body text-sm focus:border-primary outline-none"/>
                </div>
              </div>

              {/* Brand */}
              <div>
                <label className="font-body text-xs uppercase tracking-widest text-on-surface-variant mb-2 block">Brand</label>
                <input value={form.brand} onChange={e => upd('brand', e.target.value)}
                  className="w-full border-b border-outline-variant py-2 font-body text-sm focus:border-primary outline-none"/>
              </div>

              {/* Descriptions */}
              <div>
                <label className="font-body text-xs uppercase tracking-widest text-on-surface-variant mb-2 block">Description (English)</label>
                <textarea value={form.description} onChange={e => upd('description', e.target.value)} rows={2}
                  className="w-full border border-outline-variant p-3 font-body text-sm focus:border-primary outline-none resize-none"/>
              </div>
              <div>
                <label className="font-body text-xs uppercase tracking-widest text-on-surface-variant mb-2 block">Description (Arabic)</label>
                <textarea value={form.descAr} onChange={e => upd('descAr', e.target.value)} rows={2} dir="rtl"
                  className="w-full border border-outline-variant p-3 font-body text-sm focus:border-primary outline-none resize-none"/>
              </div>

              {/* Price / Stock / Rating */}
              <div className="grid grid-cols-3 gap-5">
                {[
                  { label: 'Price ($)', k: 'price'  as const },
                  { label: 'Stock',    k: 'stock'  as const },
                  { label: 'Rating',   k: 'rating' as const },
                ].map(f => (
                  <div key={f.k}>
                    <label className="font-body text-xs uppercase tracking-widest text-on-surface-variant mb-2 block">{f.label}</label>
                    <input type="number" value={form[f.k] as number} onChange={e => upd(f.k, Number(e.target.value))}
                      className="w-full border-b border-outline-variant py-2 font-body text-sm focus:border-primary outline-none"/>
                  </div>
                ))}
              </div>

              {/* Category / Movement */}
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="font-body text-xs uppercase tracking-widest text-on-surface-variant mb-2 block">Category</label>
                  <select value={form.category} onChange={e => upd('category', e.target.value)}
                    className="w-full border-b border-outline-variant py-2 font-body text-sm bg-transparent focus:border-primary outline-none">
                    <option value="heritage">Heritage</option>
                    <option value="sport">Sport</option>
                    <option value="complications">Complications</option>
                    <option value="dress">Dress</option>
                  </select>
                </div>
                <div>
                  <label className="font-body text-xs uppercase tracking-widest text-on-surface-variant mb-2 block">Movement</label>
                  <select value={form.movement} onChange={e => upd('movement', e.target.value)}
                    className="w-full border-b border-outline-variant py-2 font-body text-sm bg-transparent focus:border-primary outline-none">
                    <option value="automatic">Automatic</option>
                    <option value="manual">Manual Wind</option>
                    <option value="quartz">Quartz</option>
                  </select>
                </div>
              </div>

              {/* Material / Case / Water */}
              <div className="grid grid-cols-3 gap-5">
                <div>
                  <label className="font-body text-xs uppercase tracking-widest text-on-surface-variant mb-2 block">Material</label>
                  <input value={form.material} onChange={e => upd('material', e.target.value)}
                    className="w-full border-b border-outline-variant py-2 font-body text-sm focus:border-primary outline-none"/>
                </div>
                <div>
                  <label className="font-body text-xs uppercase tracking-widest text-on-surface-variant mb-2 block">Case Ø (mm)</label>
                  <input type="number" value={form.caseDiameter} onChange={e => upd('caseDiameter', Number(e.target.value))}
                    className="w-full border-b border-outline-variant py-2 font-body text-sm focus:border-primary outline-none"/>
                </div>
                <div>
                  <label className="font-body text-xs uppercase tracking-widest text-on-surface-variant mb-2 block">Water Res. (m)</label>
                  <input type="number" value={form.waterResistance} onChange={e => upd('waterResistance', Number(e.target.value))}
                    className="w-full border-b border-outline-variant py-2 font-body text-sm focus:border-primary outline-none"/>
                </div>
              </div>

              {/* Power reserve */}
              <div>
                <label className="font-body text-xs uppercase tracking-widest text-on-surface-variant mb-2 block">Power Reserve</label>
                <input value={form.powerReserve} onChange={e => upd('powerReserve', e.target.value)} placeholder="e.g. 40 hours"
                  className="w-full border-b border-outline-variant py-2 font-body text-sm focus:border-primary outline-none"/>
              </div>

              {/* ── DRAG & DROP IMAGE UPLOAD ── */}
              <div>
                <label className="font-body text-xs uppercase tracking-widest text-on-surface-variant mb-3 block">
                  Product Images &nbsp;<span className="text-outline normal-case">({form.images.length}/{MAX_IMGS})</span>
                </label>

                {/* Drop zone */}
                <div
                  onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
                  onDragEnter={e => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={onDrop}
                  onClick={() => fileRef.current?.click()}
                  className={`border-2 border-dashed p-8 text-center cursor-pointer select-none transition-all duration-200 ${isDragging ? 'border-primary bg-primary/5 scale-[1.01]' : 'border-outline-variant/40 hover:border-primary/50 hover:bg-surface-container-low'}`}
                >
                  <input ref={fileRef} type="file" accept="image/*" multiple onChange={onFileChange} className="hidden"/>
                  <span className={`material-symbols-outlined text-4xl block mb-3 transition-colors ${isDragging ? 'text-primary' : 'text-outline-variant'}`}>
                    cloud_upload
                  </span>
                  <p className="font-body text-sm font-semibold text-on-surface mb-1">
                    {isDragging ? 'Drop images here' : 'Drag & drop images, or click to browse'}
                  </p>
                  <p className="font-body text-xs text-on-surface-variant">JPG, PNG or WEBP · up to {MAX_IMGS} images · 2 MB each</p>
                </div>

                {uploadErr && (
                  <p className="font-body text-xs text-error mt-2 flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm">error</span>{uploadErr}
                  </p>
                )}

                {/* Previews */}
                {form.images.length > 0 && (
                  <div className="grid grid-cols-5 gap-3 mt-4">
                    {form.images.map((img, i) => (
                      <div key={i} className="relative group aspect-square">
                        <img src={img} alt={`img-${i}`} onClick={() => setMain(i)}
                          title={i===0 ? 'Main image' : 'Click to set as main'}
                          className={`w-full h-full object-cover cursor-pointer border-2 transition-all ${i===0 ? 'border-primary' : 'border-outline-variant/30 hover:border-primary/50'}`}/>
                        {i===0 && (
                          <span className="absolute top-1 left-1 bg-primary text-on-primary text-[8px] font-bold uppercase px-1 py-0.5">Main</span>
                        )}
                        <button onClick={e => { e.stopPropagation(); removeImg(i); }}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-error text-white rounded-full items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity flex">
                          <span className="material-symbols-outlined text-[12px]">close</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Specs */}
              <div>
                <label className="font-body text-xs uppercase tracking-widest text-on-surface-variant mb-2 block">Specifications (Key: Value per line)</label>
                <textarea value={specsInput} onChange={e => setSpecsInput(e.target.value)} rows={4}
                  placeholder={"Caliber: 324 S C Self-winding\nMaterial: 18k Yellow Gold"}
                  className="w-full border border-outline-variant p-3 font-body text-sm focus:border-primary outline-none resize-none"/>
              </div>

              {/* Flags */}
              <div className="flex gap-8">
                {[
                  { label: 'New Arrival',    k: 'isNew'     as const },
                  { label: 'Limited Edition',k: 'isLimited' as const },
                ].map(f => (
                  <label key={f.k} className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" checked={form[f.k] as boolean} onChange={e => upd(f.k, e.target.checked)} className="w-4 h-4 accent-primary"/>
                    <span className="font-body text-sm">{f.label}</span>
                  </label>
                ))}
              </div>

              {/* Actions */}
              <div className="flex gap-4 pt-4">
                <button onClick={() => setShowForm(false)}
                  className="flex-1 border border-outline py-3 font-body text-xs font-bold uppercase tracking-widest hover:bg-surface-container-high transition-colors">
                  Cancel
                </button>
                <button onClick={handleSave}
                  disabled={!form.name || !form.brand || form.price <= 0 || form.images.length === 0}
                  className="flex-[2] bg-primary text-on-primary py-3 font-body text-xs font-bold uppercase tracking-widest hover:bg-on-surface-variant transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                  {editProduct ? 'Save Changes' : 'Add Product'}
                </button>
              </div>
              {form.images.length === 0 && (
                <p className="font-body text-xs text-on-surface-variant text-center -mt-2">⚠ Add at least one image to save.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
