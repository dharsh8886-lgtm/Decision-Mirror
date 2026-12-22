import { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { formatMoney, getCurrencySymbol } from '../lib/demoData';
import type { CurrencyCode } from '../types/decision';

type FinTab = 'savings' | 'expenses' | 'loan' | 'education' | 'investment';

const TABS: Array<{ id: FinTab; label: string }> = [
  { id: 'savings', label: 'Monthly Savings' },
  { id: 'expenses', label: 'Expense Comparison' },
  { id: 'loan', label: 'Loan Repayment' },
  { id: 'education', label: 'Education Cost' },
  { id: 'investment', label: 'Investment Scenarios' },
];

export function FinancialModuleView({ currency }: { currency: CurrencyCode }) {
  const sym = getCurrencySymbol(currency);
  const [tab, setTab] = useState<FinTab>('savings');

  // 1. Savings state
  const [savInitial, setSavInitial] = useState(50000);
  const [savMonthly, setSavMonthly] = useState(10000);
  const [savRate, setSavRate] = useState(7.5);
  const [savYears, setSavYears] = useState(8);

  // 2. Expenses state
  const [expRows, setExpRows] = useState([
    { label: 'Housing / Rent', a: 18000, b: 32000 },
    { label: 'Food & Groceries', a: 8000, b: 12000 },
    { label: 'Transport & Commute', a: 3500, b: 6000 },
    { label: 'Utilities & Internet', a: 3000, b: 4000 },
    { label: 'Lifestyle & Dining', a: 5500, b: 9500 },
  ]);

  // 3. Loan EMI state
  const [loanPrincipal, setLoanPrincipal] = useState(1500000);
  const [loanRate, setLoanRate] = useState(9.2);
  const [loanYears, setLoanYears] = useState(7);

  // 4. Education ROI state
  const [eduAName, setEduAName] = useState('Local / Part-time Program');
  const [eduATuition, setEduATuition] = useState(450000);
  const [eduALiving, setEduALiving] = useState(0);
  const [eduAIncomeLost, setEduAIncomeLost] = useState(0);
  const [eduBName, setEduBName] = useState('Full-time Degree Abroad');
  const [eduBTuition, setEduBTuition] = useState(2600000);
  const [eduBLiving, setEduBLiving] = useState(1400000);
  const [eduBIncomeLost, setEduBIncomeLost] = useState(1600000);

  // 5. Investment scenarios state
  const [invInitial, setInvInitial] = useState(100000);
  const [invMonthly, setInvMonthly] = useState(12000);
  const [invYears, setInvYears] = useState(15);

  const savingsCalc = useMemo(() => {
    const r = savRate / 100 / 12;
    const series: Array<{ year: string; total: number; contributed: number }> = [];
    for (let y = 0; y <= savYears; y++) {
      const n = y * 12;
      const contributed = savInitial + savMonthly * n;
      const total =
        r === 0
          ? contributed
          : savInitial * Math.pow(1 + r, n) + savMonthly * ((Math.pow(1 + r, n) - 1) / r);
      series.push({ year: `Yr ${y}`, total: Math.round(total), contributed: Math.round(contributed) });
    }
    const last = series[series.length - 1];
    return { series, total: last.total, contributed: last.contributed, interest: last.total - last.contributed };
  }, [savInitial, savMonthly, savRate, savYears]);

  const expenseCalc = useMemo(() => {
    const totalA = expRows.reduce((s, r) => s + r.a, 0);
    const totalB = expRows.reduce((s, r) => s + r.b, 0);
    return { totalA, totalB, monthlyDiff: totalB - totalA, annualDiff: (totalB - totalA) * 12 };
  }, [expRows]);

  const loanCalc = useMemo(() => {
    const r = loanRate / 100 / 12;
    const n = Math.max(1, loanYears * 12);
    const emi = r === 0 ? loanPrincipal / n : (loanPrincipal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const totalPayment = emi * n;
    const totalInterest = totalPayment - loanPrincipal;
    const yearly: Array<{ year: string; principal: number; interest: number }> = [];
    let balance = loanPrincipal;
    for (let y = 1; y <= loanYears; y++) {
      let yrPrincipal = 0;
      let yrInterest = 0;
      for (let m = 0; m < 12; m++) {
        const interestPaid = balance * r;
        const principalPaid = Math.min(balance, emi - interestPaid);
        balance = Math.max(0, balance - principalPaid);
        yrPrincipal += principalPaid;
        yrInterest += interestPaid;
      }
      yearly.push({ year: `Yr ${y}`, principal: Math.round(yrPrincipal), interest: Math.round(yrInterest) });
    }
    return { emi: Math.round(emi), totalPayment: Math.round(totalPayment), totalInterest: Math.round(totalInterest), yearly };
  }, [loanPrincipal, loanRate, loanYears]);

  const eduCalc = useMemo(() => {
    const totalA = eduATuition + eduALiving + eduAIncomeLost;
    const totalB = eduBTuition + eduBLiving + eduBIncomeLost;
    return {
      totalA,
      totalB,
      diff: totalB - totalA,
      chart: [
        { item: 'Tuition', [eduAName]: eduATuition, [eduBName]: eduBTuition },
        { item: 'Living', [eduAName]: eduALiving, [eduBName]: eduBLiving },
        { item: 'Lost Income', [eduAName]: eduAIncomeLost, [eduBName]: eduBIncomeLost },
      ],
    };
  }, [eduAName, eduATuition, eduALiving, eduAIncomeLost, eduBName, eduBTuition, eduBLiving, eduBIncomeLost]);

  const invCalc = useMemo(() => {
    const rates = { conservative: 0.06, moderate: 0.1, growth: 0.13 };
    const fv = (annual: number, y: number) => {
      const r = annual / 12;
      const n = y * 12;
      return Math.round(invInitial * Math.pow(1 + r, n) + invMonthly * ((Math.pow(1 + r, n) - 1) / r));
    };
    const series = Array.from({ length: invYears + 1 }, (_, y) => ({
      year: `Yr ${y}`,
      Conservative: fv(rates.conservative, y),
      Moderate: fv(rates.moderate, y),
      Growth: fv(rates.growth, y),
    }));
    return { series, final: series[series.length - 1], invested: invInitial + invMonthly * invYears * 12 };
  }, [invInitial, invMonthly, invYears]);

  function updateExpense(idx: number, field: 'a' | 'b', val: number) {
    setExpRows((prev) => prev.map((r, i) => (i === idx ? { ...r, [field]: Math.max(0, val) } : r)));
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <p className="text-xs font-medium text-blue-300 mb-1">Formula-driven calculators</p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Financial Decision Module
        </h1>
        <p className="text-sm text-slate-300 mt-1.5 max-w-2xl">
          Every figure below is computed deterministically using standard mathematical compounding and amortization formulas — never AI-generated estimates.
        </p>
      </div>

      {/* Interactive Calculator Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-xl bg-navy-900/80 border border-white/[0.08] w-fit">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              tab === t.id ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'savings' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-4 glass-panel rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-white">Inputs</h2>
            <NumberField label={`Initial savings (${sym})`} value={savInitial} onChange={setSavInitial} step={5000} />
            <NumberField label={`Monthly contribution (${sym})`} value={savMonthly} onChange={setSavMonthly} step={1000} />
            <NumberField label="Annual interest rate (%)" value={savRate} onChange={setSavRate} step={0.5} max={25} />
            <NumberField label="Duration (years)" value={savYears} onChange={setSavYears} step={1} min={1} max={40} />
          </div>
          <div className="xl:col-span-8 glass-panel rounded-2xl p-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Metric label="Projected total" value={formatMoney(savingsCalc.total, currency)} />
              <Metric label="Total contributed" value={formatMoney(savingsCalc.contributed, currency)} />
              <Metric label="Interest earned" value={formatMoney(savingsCalc.interest, currency)} accent="blue" />
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={savingsCalc.series} margin={{ top: 8, right: 16, left: 10, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="year" tick={{ fill: '#CBD5E1', fontSize: 12 }} />
                  <YAxis tickFormatter={compactTick} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                  <Tooltip formatter={(v) => formatMoney(Number(v ?? 0), currency)} contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line type="monotone" dataKey="total" name="Projected Balance" stroke="#3B82F6" strokeWidth={2.5} dot={false} />
                  <Line type="monotone" dataKey="contributed" name="Principal Contributed" stroke="#94A3B8" strokeWidth={2} strokeDasharray="4 4" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {tab === 'expenses' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-6 glass-panel rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-white">Monthly Lifestyle Comparison ({sym})</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/[0.1] text-xs text-slate-400">
                    <th className="py-2 text-left font-medium">Category</th>
                    <th className="py-2 text-right font-medium">Current</th>
                    <th className="py-2 text-right font-medium">Proposed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {expRows.map((row, idx) => (
                    <tr key={row.label}>
                      <td className="py-2.5 pr-3 text-slate-200">{row.label}</td>
                      <td className="py-2.5 px-1 text-right">
                        <input
                          type="number"
                          min={0}
                          value={row.a}
                          onChange={(e) => updateExpense(idx, 'a', Number(e.target.value))}
                          className="w-28 rounded-lg bg-navy-950/70 border border-slate-700/70 px-2.5 py-1.5 text-right font-mono text-xs text-white tabular-nums"
                        />
                      </td>
                      <td className="py-2.5 pl-1 text-right">
                        <input
                          type="number"
                          min={0}
                          value={row.b}
                          onChange={(e) => updateExpense(idx, 'b', Number(e.target.value))}
                          className="w-28 rounded-lg bg-navy-950/70 border border-slate-700/70 px-2.5 py-1.5 text-right font-mono text-xs text-white tabular-nums"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="xl:col-span-6 glass-panel rounded-2xl p-6 space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <Metric label="Current monthly" value={formatMoney(expenseCalc.totalA, currency)} />
              <Metric label="Proposed monthly" value={formatMoney(expenseCalc.totalB, currency)} />
              <Metric
                label="Monthly delta"
                value={`${expenseCalc.monthlyDiff >= 0 ? '+' : ''}${formatMoney(expenseCalc.monthlyDiff, currency)}`}
                accent={expenseCalc.monthlyDiff > 0 ? 'amber' : 'blue'}
              />
              <Metric
                label="Annualized impact"
                value={`${expenseCalc.annualDiff >= 0 ? '+' : ''}${formatMoney(expenseCalc.annualDiff, currency)}`}
                accent="violet"
              />
            </div>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={expRows} margin={{ top: 8, right: 12, left: 6, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="label" tick={{ fill: '#CBD5E1', fontSize: 10 }} tickFormatter={(s) => s.split(' ')[0]} />
                  <YAxis tickFormatter={compactTick} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                  <Tooltip formatter={(v) => formatMoney(Number(v ?? 0), currency)} contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="a" name="Current" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="b" name="Proposed" fill="#A78BFA" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {tab === 'loan' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-4 glass-panel rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-white">Loan Parameters</h2>
            <NumberField label={`Loan principal (${sym})`} value={loanPrincipal} onChange={setLoanPrincipal} step={50000} />
            <NumberField label="Annual interest rate (%)" value={loanRate} onChange={setLoanRate} step={0.1} max={30} />
            <NumberField label="Repayment tenure (years)" value={loanYears} onChange={setLoanYears} step={1} min={1} max={30} />
          </div>
          <div className="xl:col-span-8 glass-panel rounded-2xl p-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Metric label="Estimated monthly EMI" value={formatMoney(loanCalc.emi, currency)} accent="blue" />
              <Metric label="Total interest payable" value={formatMoney(loanCalc.totalInterest, currency)} accent="amber" />
              <Metric label="Total repayment" value={formatMoney(loanCalc.totalPayment, currency)} />
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={loanCalc.yearly} margin={{ top: 8, right: 12, left: 6, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="year" tick={{ fill: '#CBD5E1', fontSize: 12 }} />
                  <YAxis tickFormatter={compactTick} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                  <Tooltip formatter={(v) => formatMoney(Number(v ?? 0), currency)} contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="principal" name="Principal" stackId="a" fill="#3B82F6" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="interest" name="Interest" stackId="a" fill="#A78BFA" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {tab === 'education' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-5 glass-panel rounded-2xl p-6 space-y-5">
            <div className="space-y-3">
              <input
                type="text"
                value={eduAName}
                onChange={(e) => setEduAName(e.target.value)}
                className="w-full rounded-lg bg-navy-950/70 border border-slate-700/70 px-3 py-2 text-sm font-semibold text-blue-300"
              />
              <div className="grid grid-cols-3 gap-2.5">
                <NumberField label="Tuition" value={eduATuition} onChange={setEduATuition} step={50000} />
                <NumberField label="Living" value={eduALiving} onChange={setEduALiving} step={50000} />
                <NumberField label="Lost Pay" value={eduAIncomeLost} onChange={setEduAIncomeLost} step={50000} />
              </div>
            </div>
            <div className="pt-4 border-t border-white/[0.08] space-y-3">
              <input
                type="text"
                value={eduBName}
                onChange={(e) => setEduBName(e.target.value)}
                className="w-full rounded-lg bg-navy-950/70 border border-slate-700/70 px-3 py-2 text-sm font-semibold text-violet-300"
              />
              <div className="grid grid-cols-3 gap-2.5">
                <NumberField label="Tuition" value={eduBTuition} onChange={setEduBTuition} step={50000} />
                <NumberField label="Living" value={eduBLiving} onChange={setEduBLiving} step={50000} />
                <NumberField label="Lost Pay" value={eduBIncomeLost} onChange={setEduBIncomeLost} step={50000} />
              </div>
            </div>
          </div>
          <div className="xl:col-span-7 glass-panel rounded-2xl p-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Metric label={`${eduAName} total`} value={formatMoney(eduCalc.totalA, currency)} />
              <Metric label={`${eduBName} total`} value={formatMoney(eduCalc.totalB, currency)} accent="violet" />
              <Metric label="Total cost gap (B − A)" value={formatMoney(eduCalc.diff, currency)} accent="blue" />
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={eduCalc.chart} margin={{ top: 8, right: 12, left: 6, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="item" tick={{ fill: '#CBD5E1', fontSize: 12 }} />
                  <YAxis tickFormatter={compactTick} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                  <Tooltip formatter={(v) => formatMoney(Number(v ?? 0), currency)} contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey={eduAName} fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey={eduBName} fill="#A78BFA" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {tab === 'investment' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-4 glass-panel rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-white">Scenario Inputs</h2>
            <NumberField label={`Lump-sum start (${sym})`} value={invInitial} onChange={setInvInitial} step={10000} />
            <NumberField label={`Monthly investment (${sym})`} value={invMonthly} onChange={setInvMonthly} step={1000} />
            <NumberField label="Horizon (years)" value={invYears} onChange={setInvYears} step={1} min={1} max={40} />
            <p className="text-xs text-slate-400 leading-relaxed pt-2 border-t border-white/[0.08]">
              Illustrative annualized return rates: Conservative 6%, Moderate 10%, Growth 13%. Actual market returns fluctuate and are not guaranteed.
            </p>
          </div>
          <div className="xl:col-span-8 glass-panel rounded-2xl p-6 space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <Metric label="Total invested" value={formatMoney(invCalc.invested, currency)} />
              <Metric label="Conservative (6%)" value={formatMoney(invCalc.final.Conservative, currency)} />
              <Metric label="Moderate (10%)" value={formatMoney(invCalc.final.Moderate, currency)} accent="blue" />
              <Metric label="Growth (13%)" value={formatMoney(invCalc.final.Growth, currency)} accent="violet" />
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={invCalc.series} margin={{ top: 8, right: 16, left: 10, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="year" tick={{ fill: '#CBD5E1', fontSize: 12 }} />
                  <YAxis tickFormatter={compactTick} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                  <Tooltip formatter={(v) => formatMoney(Number(v ?? 0), currency)} contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line type="monotone" dataKey="Conservative" stroke="#94A3B8" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="Moderate" stroke="#3B82F6" strokeWidth={2.5} dot={false} />
                  <Line type="monotone" dataKey="Growth" stroke="#A78BFA" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      <p className="text-xs text-slate-400">
        For major tax, debt, or investment decisions, please verify projections with a qualified financial advisor.
      </p>
    </div>
  );
}

const tooltipStyle = {
  backgroundColor: '#0B1224',
  borderColor: 'rgba(148,163,184,0.28)',
  borderRadius: '12px',
  fontSize: '12px',
};

function compactTick(v: unknown) {
  const n = Number(v);
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (Math.abs(n) >= 1_000) return `${Math.round(n / 1_000)}k`;
  return String(n);
}

function NumberField({
  label,
  value,
  onChange,
  step = 1,
  min = 0,
  max,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  step?: number;
  min?: number;
  max?: number;
}) {
  return (
    <div>
      <label className="block text-xs text-slate-300 mb-1.5">{label}</label>
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => {
          const parsed = Number(e.target.value);
          if (Number.isFinite(parsed)) {
            onChange(Math.max(min, max !== undefined ? Math.min(max, parsed) : parsed));
          }
        }}
        className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-3.5 py-2 font-mono text-sm text-white tabular-nums focus:outline-none focus:border-blue-400"
      />
    </div>
  );
}

function Metric({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: 'blue' | 'violet' | 'amber';
}) {
  const color =
    accent === 'blue'
      ? 'text-blue-300'
      : accent === 'violet'
      ? 'text-violet-300'
      : accent === 'amber'
      ? 'text-amber-300'
      : 'text-white';
  return (
    <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-4">
      <p className="text-xs text-slate-400 truncate">{label}</p>
      <p className={`font-mono text-lg sm:text-xl font-semibold mt-1 tabular-nums ${color}`}>{value}</p>
    </div>
  );
}
