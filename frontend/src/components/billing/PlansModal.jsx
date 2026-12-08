import { useContext, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, CircleCheck, Crown, Leaf, LockKeyhole, Send, X, Zap } from 'lucide-react';
import { ApiContext } from '../../context/ApiContext';
import { FREE_PLAN, PAID_PLANS } from '../../constants';

const ICON = { free: Leaf, starter: Send, pro: Zap, business: Crown };
const TONE = {
  free: 'bg-[#F1EFEA] text-[#16130F]/70',
  starter: 'bg-[#E9EEFF] text-[#2B5BFF]',
  pro: 'bg-[linear-gradient(160deg,#5B82FF,#1F44D8)] text-white shadow-[0_6px_16px_-6px_rgba(43,91,255,.8)]',
  business: 'bg-[#16130F] text-[#D9F99D]',
};
const inr = (n) => n.toLocaleString('en-IN');

let scriptPromise;
function loadCheckout() {
  if (window.Razorpay) return Promise.resolve();
  scriptPromise ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = resolve;
    s.onerror = () => {
      scriptPromise = null;
      reject(new Error('Could not load Razorpay. Check your connection.'));
    };
    document.body.appendChild(s);
  });
  return scriptPromise;
}

function Toggle({ yearly, onChange }) {
  return (
    <div className="inline-flex p-1 rounded-full bg-[#F3F1EC] ring-1 ring-black/[0.05]" role="radiogroup" aria-label="Billing period">
      {[false, true].map((y) => (
        <button
          key={String(y)}
          type="button"
          role="radio"
          aria-checked={yearly === y}
          onClick={() => onChange(y)}
          className={`relative h-8 px-3.5 rounded-full text-[13px] font-medium cursor-pointer transition-colors ${yearly === y ? 'text-white' : 'text-[#16130F]/60 hover:text-[#16130F]'}`}
        >
          {yearly === y && <motion.span layoutId="plans-cycle" className="absolute inset-0 rounded-full bg-[#16130F]" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
          <span className="relative flex items-center gap-1.5">
            {y ? 'Yearly' : 'Monthly'}
            {y && <span className={`text-[10.5px] font-semibold px-1.5 py-px rounded-full ${yearly ? 'bg-white/15 text-[#D9F99D]' : 'bg-[#E7F6EE] text-[#17784F]'}`}>−20%</span>}
          </span>
        </button>
      ))}
    </div>
  );
}

/**
 * Upgrade sheet with Razorpay Checkout. The server creates the order (so it
 * sets the price), Checkout collects the payment, and the server verifies the
 * signature before switching the plan.
 */
export default function PlansModal({ open, onClose, user, onUpgraded, initialPlan, initialYearly = false }) {
  const { backendUrl } = useContext(ApiContext);
  const [yearly, setYearly] = useState(initialYearly);
  const [paying, setPaying] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);
  const current = user?.plan || 'free';

  useEffect(() => {
    if (!open) return undefined;
    setError('');
    setSuccess(null);
    setYearly(initialYearly);
    const onKey = (e) => e.key === 'Escape' && !paying && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const api = async (path, body) => {
    const res = await fetch(`${backendUrl}/api/billing/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Something went wrong. Try again.');
    return data;
  };

  const pay = async (plan) => {
    setError('');
    setPaying(plan.id);
    try {
      await loadCheckout();
      const cycle = yearly ? 'yearly' : 'monthly';
      const order = await api('order', { plan: plan.id, cycle });
      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: 'DevPilot',
        description: `${plan.name} plan · ${yearly ? 'billed yearly' : 'monthly'}`,
        image: `${window.location.origin}/devpilot-logo.svg`,
        prefill: { name: user?.name || '', email: user?.email || '' },
        notes: { plan: plan.id, cycle },
        theme: { color: '#16130F' },
        handler: async (resp) => {
          try {
            const { user: updated } = await api('verify', resp);
            setSuccess({ plan, cycle, renews: updated?.planRenewsAt });
            onUpgraded?.(updated);
          } catch (err) {
            setError(err.message);
          } finally {
            setPaying(null);
          }
        },
        modal: { ondismiss: () => setPaying(null) },
      });
      rzp.on('payment.failed', (r) => {
        setError(r?.error?.description || 'The payment failed. No money was taken.');
        setPaying(null);
      });
      rzp.open();
    } catch (err) {
      setError(err.message);
      setPaying(null);
    }
  };

  const plans = [{ id: 'free', name: 'Free', tagline: FREE_PLAN.tagline, monthly: 0, yearly: 0, features: FREE_PLAN.includes }, ...PAID_PLANS];

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-[#0B1020]/45 backdrop-blur-[3px]" onClick={() => !paying && onClose()} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="plans-title"
            initial={{ y: 24, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 24, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative w-full sm:max-w-[1080px] max-h-[92dvh] overflow-y-auto rounded-t-[26px] sm:rounded-[26px] bg-[#FBFAF7] shadow-[0_40px_120px_-30px_rgba(7,17,56,.6)] ring-1 ring-black/[0.06]"
          >
            <button
              type="button"
              onClick={onClose}
              disabled={Boolean(paying)}
              aria-label="Close"
              className="absolute top-4 right-4 z-10 grid place-items-center w-9 h-9 rounded-full text-[#16130F]/55 hover:text-[#16130F] hover:bg-black/[0.05] cursor-pointer"
            >
              <X className="w-[18px] h-[18px]" />
            </button>

            {success ? (
              <div className="px-6 py-14 sm:py-20 text-center">
                <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }} className="inline-grid place-items-center w-16 h-16 rounded-full bg-[#E3F5EC] text-[#17784F]">
                  <CircleCheck className="w-8 h-8" />
                </motion.span>
                <h2 className="mt-5 font-display text-[34px] sm:text-[42px] leading-tight text-[#16130F]">You&apos;re on {success.plan.name}.</h2>
                <p className="mt-2 text-[15px] text-[#16130F]/60">
                  Payment received{success.renews ? `. Renews on ${new Date(success.renews).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}` : ''}.
                </p>
                <button type="button" onClick={onClose} className="mt-8 inline-flex items-center gap-2 h-11 px-5 rounded-full bg-[#16130F] text-white text-[14px] font-semibold hover:bg-black cursor-pointer">
                  Back to building <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="p-5 sm:p-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pr-10">
                  <div>
                    <h2 id="plans-title" className="font-display text-[30px] sm:text-[38px] leading-[1.05] text-[#16130F]">Pick a plan</h2>
                    <p className="mt-1.5 text-[14.5px] text-[#16130F]/60">Prices in ₹. Pay with UPI, cards, netbanking or wallets. Cancel any time.</p>
                  </div>
                  <Toggle yearly={yearly} onChange={setYearly} />
                </div>

                {error && (
                  <p role="alert" className="mt-5 rounded-xl bg-[#FDECEC] ring-1 ring-[#F5333F]/20 px-3.5 py-2.5 text-[13.5px] text-[#9B1C1C]">{error}</p>
                )}

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {plans.map((plan) => {
                    const Icon = ICON[plan.id];
                    const isCurrent = plan.id === current;
                    const price = yearly ? plan.yearly : plan.monthly;
                    const featured = plan.highlighted;
                    const preselected = plan.id === initialPlan;
                    return (
                      <div
                        key={plan.id}
                        className={`relative flex flex-col rounded-[20px] p-5 ${
                          featured ? 'bg-[#16130F] text-white shadow-[0_24px_50px_-24px_rgba(22,19,15,.7)]' : 'bg-white ring-1 ring-black/[0.07]'
                        } ${preselected && !featured ? 'ring-2 ring-[#2B5BFF]' : ''}`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`grid place-items-center w-9 h-9 rounded-[10px] ${TONE[plan.id]}`}>
                            <Icon className="w-[18px] h-[18px]" strokeWidth={2.2} />
                          </span>
                          {featured && <span className="text-[10.5px] font-semibold uppercase tracking-[0.08em] px-2 py-1 rounded-full bg-[#2B5BFF]">Most popular</span>}
                          {isCurrent && !featured && <span className="text-[11px] font-semibold px-2 py-1 rounded-full bg-[#E3F5EC] text-[#17784F]">Current</span>}
                        </div>
                        <h3 className="mt-4 text-[18px] font-semibold tracking-[-0.01em]">{plan.name}</h3>
                        <p className={`mt-0.5 text-[13px] leading-snug min-h-[36px] ${featured ? 'text-white/60' : 'text-[#16130F]/55'}`}>{plan.tagline}</p>
                        <div className="mt-4 flex items-baseline gap-1">
                          <span className="text-[34px] font-semibold tracking-[-0.04em] tabular-nums">₹{inr(price)}</span>
                          <span className={`text-[13px] ${featured ? 'text-white/50' : 'text-[#16130F]/45'}`}>{plan.id === 'free' ? 'forever' : '/ month'}</span>
                        </div>
                        <p className={`text-[12px] h-4 ${featured ? 'text-white/45' : 'text-[#16130F]/45'}`}>
                          {plan.id !== 'free' && yearly ? `₹${inr(plan.yearly * 12)} billed yearly` : ''}
                        </p>

                        {plan.id === 'free' || isCurrent ? (
                          <div className={`mt-4 h-10 rounded-full grid place-items-center text-[13.5px] font-semibold ${featured ? 'bg-white/10 text-white/70' : 'bg-[#F3F1EC] text-[#16130F]/55'}`}>
                            {isCurrent ? 'Your current plan' : 'Included'}
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => pay(plan)}
                            disabled={Boolean(paying)}
                            className={`mt-4 h-10 rounded-full flex items-center justify-center gap-2 text-[13.5px] font-semibold transition cursor-pointer disabled:opacity-60 disabled:cursor-wait ${
                              featured ? 'bg-white text-[#16130F] hover:bg-[#F3F1EC]' : 'bg-[#16130F] text-white hover:bg-black'
                            }`}
                          >
                            {paying === plan.id ? (
                              <span className={`w-4 h-4 rounded-full border-2 animate-spin ${featured ? 'border-black/20 border-t-black' : 'border-white/30 border-t-white'}`} />
                            ) : (
                              <>
                                Upgrade to {plan.name} <ArrowRight className="w-3.5 h-3.5" />
                              </>
                            )}
                          </button>
                        )}

                        <ul className="mt-5 space-y-2">
                          {plan.features.slice(0, 5).map((f) => (
                            <li key={f.text} className={`flex items-start gap-2 text-[13px] leading-snug ${featured ? 'text-white/75' : 'text-[#16130F]/70'}`}>
                              <Check className={`w-3.5 h-3.5 mt-[3px] shrink-0 ${featured ? 'text-[#D9F99D]' : 'text-[#17A34A]'}`} strokeWidth={2.6} />
                              <span>
                                {f.strong && <strong className="font-semibold">{f.strong} </strong>}
                                {f.text}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>

                <p className="mt-6 flex items-center justify-center gap-1.5 text-[12.5px] text-[#16130F]/45">
                  <LockKeyhole className="w-3.5 h-3.5" /> Secure checkout by Razorpay. DevPilot never sees your card or UPI details.
                </p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
