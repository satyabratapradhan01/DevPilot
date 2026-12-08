import { Fragment, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  PiArrowRightBold,
  PiArrowsClockwise,
  PiBrain,
  PiBuildingsBold,
  PiChartBar,
  PiChatCircleText,
  PiCheckBold,
  PiCode,
  PiCrownSimpleBold,
  PiDiamondBold,
  PiFolderSimple,
  PiHeadset,
  PiInfinity,
  PiLightningFill,
  PiLockSimple,
  PiPaperPlaneTiltBold,
  PiPlayCircle,
  PiPlantBold,
  PiReceipt,
  PiRocketLaunch,
  PiShieldCheck,
  PiSlidersHorizontal,
  PiSparkle,
  PiStack,
  PiStackSimple,
  PiUsers,
} from 'react-icons/pi';
import { ENTERPRISE_PLAN, FREE_PLAN, PAID_PLANS, PLAN_COMPARISON } from '../constants';

const ICONS = {
  sparkle: PiSparkle,
  folder: PiFolderSimple,
  stack: PiStack,
  play: PiPlayCircle,
  code: PiCode,
  chat: PiChatCircleText,
  infinity: PiInfinity,
  lock: PiLockSimple,
  headset: PiHeadset,
  rocket: PiRocketLaunch,
  brain: PiBrain,
  swap: PiArrowsClockwise,
  users: PiUsers,
  chart: PiChartBar,
  shield: PiShieldCheck,
  sliders: PiSlidersHorizontal,
  layers: PiStackSimple,
  receipt: PiReceipt,
};

const inr = (n) => `${n.toLocaleString('en-IN')}`;

/* ------------------------------ plan badges ------------------------------ */

function PlanIcon({ plan, size = 'md' }) {
  const box = size === 'sm' ? 'w-7 h-7 rounded-[8px]' : 'w-10 h-10 rounded-[11px]';
  const icon = size === 'sm' ? 'w-3.5 h-3.5' : 'w-[19px] h-[19px]';
  switch (plan) {
    case 'free':
      return (
        <span className={`${box} grid place-items-center bg-[#F1EFEA] ring-1 ring-black/[0.07] text-[#16130F]/70`}>
          <PiPlantBold className={icon} />
        </span>
      );
    case 'starter':
      return (
        <span className={`${box} grid place-items-center bg-[#E9EEFF] ring-1 ring-[#2B5BFF]/20 text-[#2B5BFF]`}>
          <PiPaperPlaneTiltBold className={icon} />
        </span>
      );
    case 'pro':
      return (
        <span className={`${box} grid place-items-center text-white bg-[linear-gradient(160deg,#5B82FF,#1F44D8)] shadow-[inset_0_1px_0_rgba(255,255,255,.35),0_6px_16px_-4px_rgba(43,91,255,.7)]`}>
          <PiLightningFill className={icon} />
        </span>
      );
    case 'business':
      return (
        <span className={`${box} grid place-items-center bg-[#16130F] text-[#D9F99D] shadow-[inset_0_1px_0_rgba(255,255,255,.15)]`}>
          <PiCrownSimpleBold className={icon} />
        </span>
      );
    default:
      return (
        <span className={`${box} grid place-items-center bg-[#16130F] text-white shadow-[inset_0_1px_0_rgba(255,255,255,.15)]`}>
          <PiDiamondBold className={icon} />
        </span>
      );
  }
}

function Item({ item, dark = false }) {
  const Icon = ICONS[item.icon] ?? PiSparkle;
  return (
    <li className={`flex items-start gap-2.5 text-[14.5px] leading-[1.45] ${dark ? 'text-white/80' : 'text-[#16130F]/75'}`}>
      <Icon className={`w-[18px] h-[18px] mt-[1px] shrink-0 ${dark ? 'text-white/55' : 'text-[#16130F]/45'}`} />
      <span>
        {item.strong && <strong className={`font-semibold ${dark ? 'text-white' : 'text-[#16130F]'}`}>{item.strong} </strong>}
        {item.text}
      </span>
    </li>
  );
}

function BillingToggle({ yearly, onChange }) {
  return (
    <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white ring-1 ring-black/[0.07] shadow-[0_1px_2px_rgba(22,19,15,.05)]" role="radiogroup" aria-label="Billing period">
      {[
        { id: false, label: 'Monthly' },
        { id: true, label: 'Yearly' },
      ].map((o) => {
        const active = yearly === o.id;
        return (
          <button
            key={o.label}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.id)}
            className="relative h-9 px-4 rounded-full text-[14px] font-medium cursor-pointer"
          >
            {active && (
              <motion.span layoutId="billing-pill" className="absolute inset-0 rounded-full bg-[#16130F]" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
            )}
            <span className={`relative flex items-center gap-2 ${active ? 'text-white' : 'text-[#16130F]/60'}`}>
              {o.label}
              {o.id && (
                <span className={`text-[11px] font-semibold px-1.5 py-0.5 rounded-full ${active ? 'bg-white/15 text-[#D9F99D]' : 'bg-[#E7F6EE] text-[#17784F]'}`}>
                  Save 20%
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function Price({ amount, dark }) {
  return (
    <div className="flex items-start gap-1">
      <span className={`mt-2 text-[22px] font-semibold ${dark ? 'text-white/80' : 'text-[#16130F]/80'}`}>₹</span>
      <div className="h-[60px] overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={amount}
            initial={{ y: 36, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -36, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className={`block text-[52px] sm:text-[56px] leading-[60px] font-semibold tracking-[-0.045em] tabular-nums ${dark ? 'text-white' : 'text-[#16130F]'}`}
          >
            {inr(amount)}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ------------------------------- strips ------------------------------- */

function WideStrip({ plan, kind, priceSlot, button, onClick, label }) {
  return (
    <div className="rounded-[26px] bg-[#EFEDE7]/80 ring-1 ring-black/[0.05] p-1.5 grid grid-cols-1 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] gap-1.5 lg:gap-0">
      <div className="rounded-[22px] bg-white p-6 shadow-[0_1px_2px_rgba(22,19,15,.05),0_12px_30px_-18px_rgba(22,19,15,.3)] ring-1 ring-black/[0.04] flex flex-col">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <PlanIcon plan={kind} />
            <h3 className="text-[22px] font-semibold tracking-[-0.02em] text-[#16130F]">{plan.name}</h3>
          </div>
          {priceSlot}
        </div>
        <p className="mt-4 text-[15px] text-[#16130F]/75">{plan.tagline}</p>
        {plan.sub && <p className="mt-1 text-[13.5px] text-[#16130F]/55">{plan.sub}</p>}
        <button type="button" onClick={onClick} className={`mt-6 w-full h-12 text-[15px] font-semibold ${button}`}>
          {plan.cta}
          <PiArrowRightBold className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="px-5 sm:px-7 py-6">
        <p className="eyebrow text-[10.5px] text-[#16130F]/50">{label}</p>
        <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-3.5">
          {plan.includes.map((item) => (
            <Item key={item.text} item={item} />
          ))}
        </ul>
        {plan.note && <p className="mt-5 text-[13.5px] text-[#16130F]/55">{plan.note}</p>}
      </div>
    </div>
  );
}

function PlanCard({ plan, yearly, onSelect, index }) {
  const dark = plan.highlighted;
  const amount = yearly ? plan.yearly : plan.monthly;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: index * 0.07 }}
      className={`relative rounded-[26px] p-1.5 flex flex-col ${
        dark ? 'bg-[#16130F] shadow-[0_30px_60px_-28px_rgba(22,19,15,.7)] md:-my-3' : 'bg-[#EFEDE7]/80 ring-1 ring-black/[0.05]'
      }`}
    >
      <div
        className={`rounded-[22px] p-6 pb-7 ${
          dark ? 'bg-[#25221E] ring-1 ring-white/[0.06]' : 'bg-white ring-1 ring-black/[0.04] shadow-[0_1px_2px_rgba(22,19,15,.05),0_12px_30px_-18px_rgba(22,19,15,.3)]'
        }`}
      >
        <div className="flex items-start justify-between">
          <PlanIcon plan={plan.id} />
          {dark && (
            <span className="eyebrow text-[10px] px-2.5 py-1 rounded-full bg-[#2B5BFF] text-white shadow-[0_0_16px_rgba(43,91,255,.55)]">Most popular</span>
          )}
        </div>
        <h3 className={`mt-5 text-[22px] font-semibold tracking-[-0.02em] ${dark ? 'text-white' : 'text-[#16130F]'}`}>{plan.name}</h3>
        <p className={`mt-1 text-[14.5px] ${dark ? 'text-white/60' : 'text-[#16130F]/60'}`}>{plan.tagline}</p>
      </div>

      <div className="px-5 sm:px-6 pt-6 pb-6 flex-1 flex flex-col">
        <div className="flex items-end gap-2">
          <Price amount={amount} dark={dark} />
          <span className={`mb-2.5 text-[14px] ${dark ? 'text-white/55' : 'text-[#16130F]/55'}`}>/ month</span>
        </div>
        <p className={`mt-1 h-5 text-[12.5px] ${dark ? 'text-white/45' : 'text-[#16130F]/45'}`}>
          {yearly ? `₹${inr(plan.yearly * 12)} billed yearly` : 'Billed monthly'}
        </p>

        <button type="button" onClick={onSelect} className={`mt-6 w-full h-12 text-[15px] font-semibold ${dark ? 'pill-glow' : 'pill-white'}`}>
          {plan.cta}
          <PiArrowRightBold className="w-3.5 h-3.5" />
        </button>

        <div className={`my-7 h-px bg-[length:8px_1px] bg-repeat-x ${dark ? 'bg-[linear-gradient(90deg,rgba(255,255,255,.18)_50%,transparent_50%)]' : 'bg-[linear-gradient(90deg,rgba(22,19,15,.18)_50%,transparent_50%)]'}`} />

        <p className={`eyebrow text-[10.5px] ${dark ? 'text-white/45' : 'text-[#16130F]/50'}`}>{plan.plusTitle}</p>
        <ul className="mt-4 space-y-3">
          {plan.features.map((f) => (
            <Item key={f.text} item={f} dark={dark} />
          ))}
        </ul>
      </div>
    </motion.div>
  );
}

/* ------------------------------ comparison ------------------------------ */

const COLUMNS = [
  { id: 'free', name: 'Free', price: () => '₹0' },
  ...PAID_PLANS.map((p) => ({ id: p.id, name: p.name, highlighted: p.highlighted, price: (y) => `₹${inr(y ? p.yearly : p.monthly)} / month` })),
  { id: 'enterprise', name: 'Enterprise', price: () => 'Custom quote' },
];

function CompareTable({ yearly }) {
  return (
    <div className="mt-24 sm:mt-28">
      <div className="text-center">
        <span className="eyebrow text-[#16130F]/50">Compare</span>
        <h3 className="mt-3 font-display text-[34px] sm:text-[46px] leading-[1.04] text-[#16130F]">Everything in each plan</h3>
      </div>
      <div className="mt-10 rounded-[24px] bg-white ring-1 ring-black/[0.07] shadow-[0_20px_50px_-30px_rgba(22,19,15,.35)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left border-collapse">
            <thead>
              <tr className="border-b border-black/[0.07]">
                <th className="sticky left-0 z-10 bg-white w-[26%] p-5" />
                {COLUMNS.map((c) => (
                  <th key={c.id} className={`p-5 align-top font-normal ${c.highlighted ? 'bg-[#EEF2FF]' : ''}`}>
                    <div className="flex items-center gap-2.5">
                      <PlanIcon plan={c.id} size="sm" />
                      <span className="text-[15px] font-semibold text-[#16130F]">{c.name}</span>
                      {c.highlighted && <span className="text-[10.5px] font-semibold px-1.5 py-0.5 rounded-full bg-[#2B5BFF] text-white">Popular</span>}
                    </div>
                    <div className="mt-1.5 text-[12.5px] text-[#16130F]/50">{c.price(yearly)}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PLAN_COMPARISON.map((group) => (
                <Fragment key={group.group}>
                  <tr className="bg-[#F7F6F2] border-b border-black/[0.07]">
                    <td colSpan={COLUMNS.length + 1} className="sticky left-0 px-5 py-2.5 eyebrow text-[10.5px] text-[#16130F]/55">
                      {group.group}
                    </td>
                  </tr>
                  {group.rows.map((row) => (
                    <tr key={row.label} className="border-b border-black/[0.06] last:border-0">
                      <td className="sticky left-0 z-10 bg-white px-5 py-3.5 text-[14.5px] text-[#16130F]/75">{row.label}</td>
                      {row.values.map((v, i) => (
                        <td key={i} className={`px-5 py-3.5 text-[14.5px] ${COLUMNS[i].highlighted ? 'bg-[#EEF2FF]/70 font-semibold' : ''}`}>
                          {v === true ? (
                            <span className="inline-grid place-items-center w-5 h-5 rounded-full bg-[#DCF5E6] text-[#17A34A]">
                              <PiCheckBold className="w-3 h-3" />
                            </span>
                          ) : v === false ? (
                            <span className="text-[#16130F]/25">—</span>
                          ) : (
                            <span className="text-[#16130F]">{v}</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- section -------------------------------- */

export default function Pricing({ onSelectPlan, onContactSales }) {
  const [yearly, setYearly] = useState(false);

  return (
    <section id="pricing" className="py-20 sm:py-32 px-4 sm:px-6 bg-[#F7F6F2]">
      <div className="max-w-[1200px] mx-auto">
        <div className="text-center max-w-[640px] mx-auto mb-10 sm:mb-12 px-1">
          <h2 className="font-display text-[38px] sm:text-[56px] leading-[1.02] text-[#16130F]">
            Simple pricing, in rupees.
          </h2>
          <p className="mt-4 text-[16px] sm:text-[17px] text-[#16130F]/60">
            Start free. Upgrade when you&apos;re shipping more. Every plan includes the editor, live preview and follow-up chat.
          </p>
          <div className="mt-8">
            <BillingToggle yearly={yearly} onChange={setYearly} />
          </div>
        </div>

        <div className="dot-grid rounded-[32px] ring-1 ring-black/[0.06] p-2 sm:p-4 lg:p-5 space-y-4 sm:space-y-5">
          <WideStrip
            plan={FREE_PLAN}
            kind="free"
            label="Free plan includes:"
            button="pill-white"
            onClick={() => onSelectPlan('free')}
            priceSlot={
              <span className="flex items-baseline gap-1.5">
                <span className="text-[28px] font-semibold tracking-[-0.03em] text-[#16130F]">₹0</span>
                <span className="text-[13px] text-[#16130F]/50">forever</span>
              </span>
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 md:py-3">
            {PAID_PLANS.map((plan, i) => (
              <PlanCard key={plan.id} plan={plan} yearly={yearly} index={i} onSelect={() => onSelectPlan(plan.id, yearly)} />
            ))}
          </div>

          <WideStrip
            plan={ENTERPRISE_PLAN}
            kind="enterprise"
            label="Enterprise includes:"
            button="pill-ink"
            onClick={onContactSales ?? (() => onSelectPlan('free'))}
            priceSlot={<PiBuildingsBold className="w-5 h-5 text-[#16130F]/30" />}
          />

          <p className="text-center text-[13.5px] text-[#16130F]/55 pt-1 pb-2">
            All prices in INR. Yearly plans are billed once a year at the discounted rate.
          </p>
        </div>

        <CompareTable yearly={yearly} />
      </div>
    </section>
  );
}
