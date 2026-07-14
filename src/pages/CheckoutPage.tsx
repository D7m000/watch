import { createContext, useContext, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useCartStore, useAuthStore, useLangStore } from '../store';
import { orderService } from '../services/storage';
import { formatPrice, generateId } from '../utils';
import { t } from '../utils/i18n';

type Step = 1 | 2 | 3;
interface FormData {
  name: string; email: string; phone: string;
  address: string; city: string; country: string;
  cardNumber: string; cardName: string; expiry: string; cvv: string;
}

interface FieldProps {
  label: string;
  field?: keyof FormData;
  
  k?: keyof FormData;
  value?: string;
  onChange?: (value: string) => void;
  type?: string;
  placeholder?: string;
}

const CheckoutFormContext = createContext<{ form: FormData; update: (field: keyof FormData, value: string) => void } | null>(null);

function Field({ label, field, k, value, onChange, type = 'text', placeholder = '' }: FieldProps) {
  const context = useContext(CheckoutFormContext);
  const activeField = field ?? k!;
  return (
    <div>
      <label htmlFor={activeField} className="block font-body text-xs uppercase tracking-widest text-on-surface-variant mb-2">{label}</label>
      <input id={activeField} type={type} value={value ?? context?.form[activeField] ?? ''} onChange={event => (onChange ?? (nextValue => context?.update(activeField, nextValue)))(event.target.value)} placeholder={placeholder} required
        className="w-full bg-transparent border-b border-outline-variant py-3 font-body text-sm focus:border-primary focus:ring-0 outline-none transition-colors" />
    </div>
  );
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { items, total, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const { lang } = useLangStore();
  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'apple'>('card');

  const state = location.state as { discount?: number; discountAmount?: number; finalTotal?: number } | null;
  const finalTotal = state?.finalTotal ?? total();
  const discountAmount = state?.discountAmount ?? 0;

  const [form, setForm] = useState<FormData>({
    name: user?.name ?? '',
    email: user?.email ?? '',
    phone: user?.phone ?? '',
    address: '',
    city: 'Riyadh',
    country: 'Saudi Arabia',
    cardNumber: '',
    cardName: '',
    expiry: '',
    cvv: '',
  });

  const update = (k: keyof FormData, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handlePlaceOrder = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 1500));
    const order = {
      id: generateId(),
      items: items.map(i => ({ ...i })),
      total: finalTotal,
      status: 'confirmed' as const,
      customerName: form.name,
      customerEmail: form.email,
      customerPhone: form.phone,
      address: `${form.address}, ${form.city}, ${form.country}`,
      createdAt: new Date().toISOString(),
      discount: state?.discount,
      discountAmount,
    };
    orderService.save(order);
    clearCart();
    setLoading(false);
    navigate('/checkout/confirmation', { state: { orderId: order.id } });
  };

  const StepIndicator = () => (
    <div className="flex items-center justify-center gap-0 mb-14">
      {([1, 2, 3] as Step[]).map((s, i) => (
        <div key={s} className="flex items-center">
          <div className={`flex items-center justify-center w-9 h-9 rounded-full font-body text-xs font-bold transition-all ${step >= s ? 'bg-primary text-on-primary' : 'bg-surface-container-high text-on-surface-variant'}`}>
            {step > s ? <span className="material-symbols-outlined text-sm">check</span> : s}
          </div>
          <span className={`ms-3 font-body text-xs font-semibold hidden sm:block ${step >= s ? 'text-primary' : 'text-on-surface-variant'}`}>
            {[t(lang, 'yourInfo'), t(lang, 'shipping'), t(lang, 'payment')][i]}
          </span>
          {i < 2 && <div className={`w-16 h-px mx-3 ${step > s ? 'bg-primary' : 'bg-outline-variant/30'}`} />}
        </div>
      ))}
    </div>
  );

  return (
    <CheckoutFormContext.Provider value={{ form, update }}><div className="pt-32 pb-32 px-5 md:px-16 max-w-4xl mx-auto">
      <div className="text-center mb-10">
        <h1 className="font-display text-3xl font-semibold mb-2">{t(lang, 'secureCheckout')}</h1>
        <p className="font-body text-sm text-on-surface-variant">{t(lang, 'sslEncrypted')}</p>
      </div>
      <StepIndicator />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7">
          {step === 1 && ( 
            <div className="space-y-6">
              <h2 className="font-display text-xl font-semibold mb-6">{t(lang, 'personalInformation')}</h2>
              <Field label={t(lang, 'fullName')} field="name" value={form.name} onChange={value => update('name', value)} />
              <Field label={t(lang, 'emailAddress')} field="email" value={form.email} onChange={value => update('email', value)} type="email" />
              <Field label={t(lang, 'phoneNumber')} field="phone" value={form.phone} onChange={value => update('phone', value)} type="tel" placeholder="+966 5x xxx xxxx" />
              <button onClick={() => setStep(2)} disabled={!form.name || !form.email || !form.phone}
                className="w-full mt-6 bg-primary text-on-primary py-4 font-body text-xs font-bold uppercase tracking-widest hover:bg-on-surface-variant transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                {t(lang, 'nextShipping')}
              </button>
            </div>
          )}
          {step === 2 && (
            <div className="space-y-6">
              <h2 className="font-display text-xl font-semibold mb-6">{t(lang, 'deliveryAddress')}</h2>
              <Field label={t(lang, 'streetAddress')} k="address" placeholder={lang === 'ar' ? 'الشارع، رقم المبنى، الحي' : 'Street, building number, district'} />
              <Field label={t(lang, 'city')} field="city" value={form.city} onChange={value => update('city', value)} />
              <Field label={t(lang, 'country')} field="country" value={form.country} onChange={value => update('country', value)} />
              <div className="flex gap-4 mt-6">
                <button onClick={() => setStep(1)} className="flex-1 border border-outline py-4 font-body text-xs font-bold uppercase tracking-widest hover:bg-surface-container-high transition-colors">{t(lang, 'back')}</button>
                <button onClick={() => setStep(3)} disabled={!form.address || !form.city}
                  className="flex-[2] bg-primary text-on-primary py-4 font-body text-xs font-bold uppercase tracking-widest hover:bg-on-surface-variant transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                  {t(lang, 'nextPayment')}
                </button>
              </div>
            </div>
          )}
          {step === 3 && (
            <div className="space-y-6">
              <h2 className="font-display text-xl font-semibold mb-6">{t(lang, 'paymentDetails')}</h2>
              <div className="flex gap-3 mb-6" role="radiogroup" aria-label={t(lang, 'paymentDetails')}>
                <button type="button" onClick={() => setPaymentMethod('card')} aria-pressed={paymentMethod === 'card'} className={`flex flex-1 items-center justify-center gap-2 py-3 border font-body text-xs font-bold transition-all ${paymentMethod === 'card' ? 'border-primary bg-primary/5' : 'border-outline-variant/30 hover:border-primary'}`}>
                  <span className="rounded bg-black px-2 py-1 text-[10px] font-black tracking-wider text-white" dir="ltr">VISA</span>
                  <span>{t(lang, 'creditCard')}</span>
                </button>
                <button type="button" onClick={() => setPaymentMethod('apple')} aria-pressed={paymentMethod === 'apple'} className={`flex flex-1 items-center justify-center gap-2 py-3 border font-body text-xs font-bold transition-all ${paymentMethod === 'apple' ? 'border-primary bg-primary/5' : 'border-outline-variant/30 hover:border-primary'}`}>
                  <span className="material-symbols-outlined text-base" aria-hidden="true">account_balance_wallet</span>
                  <span>{t(lang, 'applePay')}</span>
                </button>
              </div>
              <Field label={t(lang, 'cardNumber')} field="cardNumber" value={form.cardNumber} onChange={value => update('cardNumber', value)} placeholder="1234 5678 9012 3456" />
              <Field label={t(lang, 'cardholderName')} field="cardName" value={form.cardName} onChange={value => update('cardName', value)} />
              <div className="grid grid-cols-2 gap-6">
                <Field label={t(lang, 'expiryDate')} field="expiry" value={form.expiry} onChange={value => update('expiry', value)} placeholder="MM/YY" />
                <Field label={t(lang, 'cvv')} field="cvv" value={form.cvv} onChange={value => update('cvv', value)} placeholder="123" />
              </div>
              <div className="flex items-center gap-2 mt-2">
                <span className="material-symbols-outlined text-outline text-sm">lock</span>
                <span className="font-body text-xs text-on-surface-variant">{t(lang, 'sslNote')}</span>
              </div>
              <div className="flex gap-4 mt-6">
                <button onClick={() => setStep(2)} className="flex-1 border border-outline py-4 font-body text-xs font-bold uppercase tracking-widest hover:bg-surface-container-high transition-colors">{t(lang, 'back')}</button>
                <button onClick={handlePlaceOrder} disabled={(paymentMethod === 'card' && (!form.cardNumber || !form.cardName || !form.expiry || !form.cvv)) || loading}
                  className="flex-[2] bg-primary text-on-primary py-4 font-body text-xs font-bold uppercase tracking-widest hover:bg-on-surface-variant transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-3">
                  {loading ? (<><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />{t(lang, 'processing')}</>) : `${t(lang, 'placeOrder')} — ${formatPrice(finalTotal)}`}
                </button>
              </div>
            </div>
          )}
        </div>
        {/* Order summary */}
        <div className="lg:col-span-5 sticky top-32">
          <div className="bg-surface-container-low p-7">
            <h3 className="font-display text-lg font-semibold mb-6">{t(lang, 'orderSummary')}</h3>
            <div className="space-y-4 mb-6 max-h-64 overflow-y-auto">
              {items.map(({ product, quantity }) => (
                <div key={product.id} className="flex gap-3 items-center">
                  <div className="w-14 h-14 bg-surface overflow-hidden flex-shrink-0">
                    <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-grow min-w-0">
                    <p className="font-body text-xs font-semibold truncate">{product.name}</p>
                    <p className="font-body text-xs text-on-surface-variant">×{quantity}</p>
                  </div>
                  <span className="font-body text-xs font-bold whitespace-nowrap">{formatPrice(product.price * quantity)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-outline-variant/20 pt-4 space-y-3">
              {discountAmount > 0 && (
                <div className="flex justify-between font-body text-sm text-green-600">
                  <span>Discount</span><span>– {formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between font-body text-sm text-on-surface-variant">
                <span>{t(lang, 'shipping')}</span><span className="text-secondary font-semibold">{t(lang, 'free')}</span>
              </div>
              <div className="flex justify-between font-display text-lg font-semibold pt-2 border-t border-outline-variant/20">
                <span>{t(lang, 'total')}</span><span>{formatPrice(finalTotal)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    </CheckoutFormContext.Provider>
  );
}
