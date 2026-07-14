import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { userService } from '../services/storage';
import { useAuthStore } from '../store';
import { generateId } from '../utils';

const BG = "https://lh3.googleusercontent.com/aida-public/AB6AXuD9qyA1-9jSFR2zK2AK_3UjldZY4aqRpJZAEXssSU7VV4FuXYZ9WLFcqTAtVDuM2rBrD68dtiZHb7M5an6B3ww38jmYL2tPHU6EgK2db0e7rPRMFYKOueln7xHTG3FdEBWhjyMkqVv0C1Eh8ZGOZ6gs_HXS2fPKjv4D6SBgFPlpO9G2mjKv2XLCV2DZAwUL3hOQ_UdWUAkS_3MPBPzzjcj1VtJgah0_XbtFyhesMQ_u0405wHCdMqOAnk6gHunvuwWFO8lZWFyoK1Vj";

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { setUser } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    const user = userService.getByEmail(email);
    if (!user) { setError('No account found with this email address.'); }
    else { setUser(user); navigate(user.role === 'admin' ? '/admin' : '/'); }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-0">
      <div className="absolute inset-0 bg-black/50 z-10" />
      <div className="absolute inset-0 bg-cover bg-center scale-110 blur-sm grayscale-[30%]" style={{ backgroundImage: `url('${BG}')` }} />
      <main className="relative z-20 min-h-screen flex items-center justify-center px-5">
        <div className="w-full max-w-md bg-white/95 backdrop-blur-sm p-10 md:p-12 border border-outline-variant/20 shadow-xl">
          <div className="text-center mb-10">
            <Link to="/" className="font-display text-2xl font-bold tracking-[0.2em] text-primary uppercase block mb-2">HOROLOGY</Link>
            <p className="font-body text-xs uppercase tracking-widest text-on-surface-variant">Mastery in Time</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="font-body text-xs uppercase tracking-widest text-on-surface-variant mb-2 block">Email Address</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="email@example.com" required
                className="w-full bg-transparent border-b border-outline-variant py-3 font-body text-sm focus:border-primary focus:ring-0 outline-none transition-colors placeholder:text-outline-variant/60" />
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="font-body text-xs uppercase tracking-widest text-on-surface-variant">Password</label>
                <a href="#" className="font-body text-[10px] text-on-surface-variant hover:text-primary transition-colors uppercase tracking-wider">Forgot Password?</a>
              </div>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required
                className="w-full bg-transparent border-b border-outline-variant py-3 font-body text-sm focus:border-primary focus:ring-0 outline-none transition-colors placeholder:text-outline-variant/60" />
            </div>
            {error && <p className="font-body text-xs text-error">{error}</p>}
            <button type="submit" disabled={loading}
              className="w-full bg-primary text-on-primary font-body text-xs font-bold py-4 mt-4 uppercase tracking-[0.2em] hover:bg-on-surface-variant transition-all disabled:opacity-50 flex items-center justify-center gap-3">
              {loading && <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />}
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <div className="relative my-8 flex items-center">
            <div className="flex-grow border-t border-outline-variant/30" />
            <span className="mx-4 font-body text-[10px] text-outline uppercase tracking-widest">or</span>
            <div className="flex-grow border-t border-outline-variant/30" />
          </div>
          <div className="text-center">
            <p className="font-body text-sm text-on-surface-variant">
              Don't have an account?{' '}
              <Link to="/account/register" className="text-primary font-semibold hover:underline underline-offset-4 ml-1">Create Account</Link>
            </p>
          </div>
          <div className="mt-6 p-3 bg-surface-container-low border border-outline-variant/20">
            <p className="font-body text-[10px] text-on-surface-variant leading-relaxed">
              💡 First time? Register a new account. For admin access, register with <code className="bg-surface px-1">admin@horology.com</code>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { setUser } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    if (userService.getByEmail(form.email)) {
      setError('An account with this email already exists.');
      setLoading(false); return;
    }
    const isAdmin = form.email === 'admin@horology.com';
    const user = {
      id: generateId(), name: form.name, email: form.email, phone: form.phone,
      role: isAdmin ? 'admin' as const : 'user' as const,
      orders: [], createdAt: new Date().toISOString(),
    };
    userService.save(user);
    setUser(user);
    navigate(isAdmin ? '/admin' : '/');
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-0">
      <div className="absolute inset-0 bg-black/50 z-10" />
      <div className="absolute inset-0 bg-cover bg-center scale-110 blur-sm grayscale-[30%]" style={{ backgroundImage: `url('${BG}')` }} />
      <main className="relative z-20 min-h-screen flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-md bg-white/95 backdrop-blur-sm p-10 md:p-12 border border-outline-variant/20 shadow-xl">
          <div className="text-center mb-10">
            <Link to="/" className="font-display text-2xl font-bold tracking-[0.2em] text-primary uppercase block mb-2">HOROLOGY</Link>
            <p className="font-body text-xs uppercase tracking-widest text-on-surface-variant">Join the Elite</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
            {[
              { label: 'Full Name', key: 'name', type: 'text', placeholder: 'John Smith' },
              { label: 'Email Address', key: 'email', type: 'email', placeholder: 'email@example.com' },
              { label: 'Phone Number', key: 'phone', type: 'tel', placeholder: '+966 5x xxx xxxx' },
            ].map(f => (
              <div key={f.key}>
                <label className="font-body text-xs uppercase tracking-widest text-on-surface-variant mb-2 block">{f.label}</label>
                <input type={f.type} value={form[f.key as keyof typeof form]}
                  onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                  placeholder={f.placeholder} required
                  className="w-full bg-transparent border-b border-outline-variant py-3 font-body text-sm focus:border-primary focus:ring-0 outline-none transition-colors placeholder:text-outline-variant/60" />
              </div>
            ))}
            {error && <p className="font-body text-xs text-error">{error}</p>}
            <button type="submit" disabled={loading}
              className="w-full bg-primary text-on-primary font-body text-xs font-bold py-4 uppercase tracking-[0.2em] hover:bg-on-surface-variant transition-all disabled:opacity-50 flex items-center justify-center gap-3">
              {loading && <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />}
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
          <div className="mt-8 text-center">
            <p className="font-body text-sm text-on-surface-variant">
              Already have an account?{' '}
              <Link to="/account/login" className="text-primary font-semibold hover:underline underline-offset-4 ml-1">Sign In</Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
