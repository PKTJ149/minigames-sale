"use client";

import { useState, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/new-design/icon";
import type { DashboardData, WalletPayment } from "@/lib/api/dashboard";
import { useToday } from "@/lib/use-mounted";

// The new design's /dashboard (copied 18/12/2026). Same mock numbers as the old design's dashboard.
// The period buttons and ค้นหา only change what is highlighted: the mock has one day of data.

const money = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pad = (n: number) => String(n).padStart(2, "0");
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dmy = (d: Date) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;

const CARD = "rounded-2xl border border-cn-150 bg-surface p-5 shadow-card";
const PERIODS = ["วันนี้", "เมื่อวาน", "7 วันล่าสุด", "เดือนนี้"];

function DateField({ label, value }: { label: string; value: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-p3 text-cn-600">{label}</span>
      <div className="relative">
        <input
          inputMode="numeric"
          className="h-10 rounded-lg border border-field-border bg-surface px-4 pr-9 text-p1 text-cn-1000 outline-none transition focus:border-primary focus:bg-surface focus:shadow-focus disabled:cursor-not-allowed disabled:opacity-50 w-40"
          type="text"
          defaultValue={value}
          key={value}
        />
        {/* ORIGINAL: opens a calendar (not copied) */}
        <button
          type="button"
          tabIndex={-1}
          aria-label="เปิดปฏิทิน"
          className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-cn-500 hover:text-primary disabled:pointer-events-none disabled:opacity-50"
        >
          <Icon name="calendar" className="size-4" />
        </button>
      </div>
    </label>
  );
}

function TotalCard({ up, label, amount, cnt, members }: { up: boolean; label: string; amount: number; cnt: number; members: number }) {
  const tone = up ? "bg-success/10 text-success" : "bg-danger/10 text-danger";
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-cn-150 bg-surface p-5 shadow-card">
      <span className={`flex size-12 items-center justify-center rounded-full ${tone}`}>
        <Icon name={up ? "circle-arrow-up" : "circle-arrow-down"} className="size-6" />
      </span>
      <div className="min-w-0">
        <div className="text-p3 text-cn-600">{label}</div>
        <div className="text-h1 font-bold text-cn-1000">
          {money(amount)} <span className="text-p2 font-medium text-cn-500">บาท</span>
        </div>
        <div className="mt-0.5 text-p3 text-cn-600">
          {cnt} รายการ ({members} คน)
        </div>
      </div>
    </div>
  );
}

function Channels({ title, rows }: { title: string; rows: [string, number][] }) {
  return (
    <div className={CARD}>
      <h2 className="mb-3 text-p1 font-semibold text-cn-1000">{title}</h2>
      <dl className="space-y-2">
        {rows.map(([name, amount]) => (
          <div key={name} className="flex items-center justify-between">
            <dt className="text-p2 text-cn-600">{name}</dt>
            <dd className="text-p2 font-medium text-cn-1000">{money(amount)} บาท</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

// One small stat card: label + icon, big number + unit, then optional lines underneath
function Stat({ label, icon, value, unit, valueClass = "text-cn-1000", children }: { label: string; icon: IconName; value: string; unit: string; valueClass?: string; children?: ReactNode }) {
  return (
    <div className={CARD}>
      <div className="flex items-center justify-between">
        <span className="text-p3 text-cn-600">{label}</span>
        <span className="text-cn-400 [&>svg]:size-4">
          <Icon name={icon} />
        </span>
      </div>
      <div className={`mt-2 text-h3 font-bold ${valueClass}`}>
        {value}
        <span className="ml-1 text-p3 font-medium text-cn-500">{unit}</span>
      </div>
      {children}
    </div>
  );
}

const Line = ({ children }: { children: ReactNode }) => <div className="mt-1 text-c1 text-cn-600">{children}</div>;

// ORIGINAL: opens a form to add an expense (not copied)
function AddExpense() {
  return (
    <div className="mt-3">
      <button type="button" className="inline-flex items-center gap-1 rounded-lg border border-primary/40 px-3 py-1 text-p3 font-semibold text-primary hover:bg-primary/5">
        <Icon name="plus" className="size-3.5" />
        เพิ่มค่าใช้จ่าย
      </button>
    </div>
  );
}

/* ---------- the daily chart: an SVG drawn the same way as the original (760 x 260, bars per day) ---------- */

const PLOT = { left: 64, right: 748, top: 12, bottom: 232 };

// Grid step: the biggest 1 / 2 / 5 x 10^n that is at most half the highest bar, four steps high.
// Our guess at the original's rule (it showed 0 - 2,000 in steps of 500 for a highest bar of about 1,100).
function gridStep(max: number) {
  if (max <= 0) return 500;
  const half = max / 2;
  const base = 10 ** Math.floor(Math.log10(half));
  return [5, 2, 1].map((m) => m * base).find((s) => s <= half) ?? base;
}

function TrendChart({ days }: { days: DashboardData["dailyTrend"] }) {
  const step = gridStep(Math.max(...days.map((d) => Math.max(d.deposit, d.withdraw))));
  const top = step * 4;
  const y = (v: number) => PLOT.bottom - (v / top) * (PLOT.bottom - PLOT.top);
  const slot = (PLOT.right - PLOT.left) / days.length;
  const bar = slot * 0.32;
  return (
    <svg viewBox="0 0 760 260" className="w-full" role="img" aria-label="กราฟแนวโน้มฝาก-ถอนรายวัน">
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={`grid${i}`}>
          <line x1={PLOT.left} y1={y(step * i)} x2={PLOT.right} y2={y(step * i)} stroke="var(--color-cn-150)" strokeWidth="1"></line>
          <text x="56" y={y(step * i) + 3} textAnchor="end" className="fill-cn-400" fontSize="10">
            {(step * i).toLocaleString("en-US")}
          </text>
        </g>
      ))}
      {days.map((d, i) => {
        const mid = PLOT.left + slot * (i + 0.5);
        const day = i + 1;
        return (
          <g key={day}>
            <rect x={mid - 1 - bar} y={y(d.deposit)} width={bar} height={PLOT.bottom - y(d.deposit)} rx="1.5" fill="var(--color-success)">
              <title>{`วันที่ ${day} · ฝาก ${money(d.deposit)}`}</title>
            </rect>
            <rect x={mid + 1} y={y(d.withdraw)} width={bar} height={PLOT.bottom - y(d.withdraw)} rx="1.5" fill="var(--color-danger)">
              <title>{`วันที่ ${day} · ถอน ${money(d.withdraw)}`}</title>
            </rect>
            {day % 2 === 1 && (
              <text x={mid} y="250" textAnchor="middle" className="fill-cn-400" fontSize="10">
                {day}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/* ---------- payment gateway cards ---------- */

const num = (s: string) => Number(s) || 0;

// is_open_* is null for OneSlip accounts in the mock (the old design shows them without limits); here they count as closed
function status(p: WalletPayment) {
  const dep = p.is_open_deposit === 1;
  const wd = p.is_open_withdraw === 1;
  if (dep && wd) return { text: "เปิด", tone: "bg-success/10 text-success" };
  if (!dep && !wd) return { text: "ปิดปรับปรุง", tone: "bg-danger/10 text-danger" };
  // One side open: the original showed "ปิดถอน" for a deposit-only account; "ปิดฝาก" is our guess for the other way
  return { text: dep ? "ปิดถอน" : "ปิดฝาก", tone: "bg-warning/10 text-warning" };
}

// An open side shows its min–max; OneSlip accounts have no limits (0 - 0), so they just show "เปิด"
function Limit({ label, open, min, max }: { label: string; open: boolean; min: string; max: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="text-cn-500">{label}</dt>
      {open ? (
        <dd className="tabular-nums text-cn-700">{num(max) ? `${money(num(min))}–${money(num(max))}` : "เปิด"}</dd>
      ) : (
        <dd className="tabular-nums font-medium text-danger">ปิดปรับปรุง</dd>
      )}
    </div>
  );
}

function GatewayCard({ p }: { p: WalletPayment }) {
  const s = status(p);
  const fixed = num(p.fee_constant_deposit) || num(p.fee_constant_withdraw);
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-cn-150 bg-surface p-4 shadow-card">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-p2 font-semibold text-cn-1000">{p.provider}</span>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-c1 font-medium ${s.tone}`}>{s.text}</span>
      </div>
      <div className="text-h3 font-bold tabular-nums text-cn-1000">
        {money(num(p.balance))} <span className="text-p3 font-medium text-cn-500">บาท</span>
      </div>
      {/* One2Coin accounts are shared by all agents. ORIGINAL: "ดูรายเอเยนต์" lists the balance per agent (not copied) */}
      {p.provider.includes("One2Coin") && (
        <div className="-mt-1 text-c1 text-cn-500">
          ยอดรวมทุกเอเยนต์ ·{" "}
          <button type="button" className="font-medium text-primary hover:underline">
            ดูรายเอเยนต์ ›
          </button>
        </div>
      )}
      <div className="text-c1 text-cn-500">
        ค่าธรรมเนียม ฝาก {num(p.fee_deposit)}% · ถอน {num(p.fee_withdraw)}%
        {!!fixed && (
          <span className="ml-1 text-cn-400">
            (คงที่ ฝาก {num(p.fee_constant_deposit)} · ถอน {num(p.fee_constant_withdraw)})
          </span>
        )}
      </div>
      <dl className="mt-1 space-y-1 border-t border-cn-100 pt-2 text-c1">
        <Limit label="ฝาก" open={p.is_open_deposit === 1} min={p.min_deposit} max={p.max_deposit} />
        <Limit label="ถอน" open={p.is_open_withdraw === 1} min={p.min_withdraw} max={p.max_withdraw} />
      </dl>
    </div>
  );
}

export function NewDashboard({ data }: { data: DashboardData }) {
  const today = useToday();
  const [period, setPeriod] = useState(PERIODS[0]);
  const { report, paymentTotals, rebate } = data;
  const cards = report.cards;
  const nm = cards.new_member;
  const om = cards.old_member;

  const totalDeposit = report.deposit_manual_amt + report.deposit_bank_regis_amt + report.bank_deposit_amt + paymentTotals.sum_deposit_payment_amount;
  const totalWithdraw = report.withdraw_manual_amt + report.bank_withdraw_amt + paymentTotals.sum_withdraw_payment_amount;
  const profit = totalDeposit - totalWithdraw - cards.expenses.marketing - cards.expenses.general - cards.fee_amount;
  const trendIn = data.dailyTrend.reduce((sum, d) => sum + d.deposit, 0);
  const trendOut = data.dailyTrend.reduce((sum, d) => sum + d.withdraw, 0);
  // Highest balance first, like the original; ties by name
  const gateways = [...data.walletPayments].sort((a, b) => num(b.balance) - num(a.balance) || a.provider.localeCompare(b.provider, "en", { sensitivity: "base" }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-h2 font-bold text-cn-1000">แดชบอร์ด</h1>
          <p className="text-p3 text-cn-600">สรุปยอด {today ? ymd(today) : ""}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex gap-1 rounded-xl border border-cn-150 bg-surface p-1 shadow-card">
            {PERIODS.map((p) => (
              <button
                key={p}
                className={`rounded-lg px-3 py-1.5 text-p3 font-semibold transition-colors ${p === period ? "bg-primary text-white shadow-md shadow-primary/30" : "text-cn-600 hover:bg-cn-100"}`}
                onClick={() => setPeriod(p)}
              >
                {p}
              </button>
            ))}
          </div>
          <button className="rounded-lg border border-field-border px-3 py-1.5 text-p3 text-cn-700 hover:bg-cn-100 disabled:opacity-50">รีเฟรช</button>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-cn-150 bg-surface p-4 shadow-card">
        <DateField label="จากวันที่ :" value={today ? dmy(today) : ""} />
        <DateField label="ถึงวันที่ :" value={today ? dmy(today) : ""} />
        <button type="button" className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary px-5 text-p2 font-semibold text-white shadow-md shadow-primary/30 hover:bg-primary/90">
          ค้นหา
        </button>
        <p className="w-full text-p3 text-danger">* หมายเหตุ: รายงานวันที่ 01/01/2024 จะเริ่มจากเวลา 01/01/2024 11.00.00 น. ถึง 02/01/2024 10.59.59 น.</p>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TotalCard up label="ยอดฝากรวม" amount={totalDeposit} cnt={cards.deposit.cnt} members={cards.deposit.members} />
          <TotalCard up={false} label="ยอดถอนรวม" amount={totalWithdraw} cnt={cards.withdraw.cnt} members={cards.withdraw.members} />
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Channels
            title="ช่องทางฝาก"
            rows={[
              ["ฝากธนาคาร", report.bank_deposit_amt],
              ["ฝากแรกตอนสมัคร", report.deposit_bank_regis_amt],
              ["Payment Gateway", paymentTotals.sum_deposit_payment_amount],
              ["ฝากมือ (manual)", report.deposit_manual_amt],
            ]}
          />
          <Channels
            title="ช่องทางถอน"
            rows={[
              ["ถอนธนาคาร", report.bank_withdraw_amt],
              ["Payment Gateway", paymentTotals.sum_withdraw_payment_amount],
              ["ถอนมือ (manual)", report.withdraw_manual_amt],
            ]}
          />
        </div>
        <div className="space-y-3">
          <h2 className="text-p1 font-semibold text-cn-1000">ค่าใช้จ่ายและกำไร</h2>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Stat label="ค่าการตลาด" icon="megaphone" value={money(cards.expenses.marketing)} unit="บาท">
              <AddExpense />
            </Stat>
            <Stat label="รายจ่ายทั่วไป" icon="receipt" value={money(cards.expenses.general)} unit="บาท">
              <AddExpense />
            </Stat>
            <Stat label="ค่าธรรมเนียม" icon="percent" value={money(cards.fee_amount)} unit="บาท">
              <Line>ค่าธรรมเนียมเพย์เมนต์เกตเวย์</Line>
            </Stat>
            {/* text-danger for a loss is our guess: the original showed a profit of 0.00 in green */}
            <Stat label="กำไร" icon="trending-up" value={money(profit)} unit="บาท" valueClass={profit < 0 ? "text-danger" : "text-success"}>
              <Line>ฝาก − ถอน − การตลาด − รายจ่ายทั่วไป − ค่าธรรมเนียม</Line>
            </Stat>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Stat label="สมาชิกทั้งหมด" icon="users" value={String(report.allmembers)} unit="คน">
            <div className="mt-1 flex items-center gap-1.5 text-c1 text-cn-600" title="สมาชิกที่ใช้งานเว็บภายใน 5 นาทีล่าสุด">
              <span className="size-2 rounded-full bg-success"></span>ออนไลน์ตอนนี้ 0 คน
            </div>
          </Stat>
          <Stat label="สมาชิกใหม่" icon="user-plus" value={String(report.newmembers)} unit="คน">
            <Line>
              ฝาก {money(nm.deposit_amount)} บาท · {nm.deposit_cnt} รายการ ({nm.deposit_members} คน)
            </Line>
            <Line>
              ถอน {money(nm.withdraw_amount)} บาท · {nm.withdraw_cnt} รายการ ({nm.withdraw_members} คน)
            </Line>
          </Stat>
          <Stat label="สมาชิกที่ฝาก" icon="user-check" value={String(cards.deposit.members)} unit="คน" />
          <Stat label="สมัครยังไม่ฝาก" icon="user-x" value={String(nm.registered_no_deposit)} unit="คน" />
          <Stat label="สมาชิกเก่า" icon="users" value={String(om.count)} unit="คน">
            <Line>
              ฝาก {money(om.deposit_amount)} บาท · {om.deposit_cnt} รายการ ({om.deposit_members} คน)
            </Line>
            <Line>
              ถอน {money(om.withdraw_amount)} บาท · {om.withdraw_cnt} รายการ ({om.withdraw_members} คน)
            </Line>
          </Stat>
          <Stat label="สมาชิกเก่าฝากแรก" icon="history" value={money(om.first_deposit_amount)} unit="บาท">
            <Line>({om.first_deposit_members} คน)</Line>
          </Stat>
          <Stat label="สมาชิก Affiliate" icon="share-2" value={String(data.affiliateMembers)} unit="คน" />
          <Stat label="ยอด Affiliate" icon="hand-coins" value={money(report.affiliate_amount)} unit="บาท" />
          <Stat label="ยอดคืนยอดเสีย (Rebate)" icon="coins" value={money(rebate.rebate)} unit="บาท" />
          <Stat label="คืนยอดเสียขั้น · เทิร์นโอเวอร์" icon="layers" value={money(rebate.stepTurnover)} unit="บาท" />
          <Stat label="คืนยอดเสียขั้น · แพ้-ชนะ" icon="layers" value={money(rebate.stepWinLoss)} unit="บาท" />
          <Stat label="ยอดโปรโมชั่น" icon="gift" value={money(report.promotion_amount)} unit="บาท" />
          <Stat label="สมัคร+ฝากแล้ว" icon="user-check" value={String(nm.registered_deposit)} unit="คน">
            <Line>ยอดฝากแรกรวม {money(nm.first_deposit_amount)} บาท</Line>
          </Stat>
        </div>
      </div>

      <div className={CARD}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Icon name="trending-up" className="size-5 text-primary" />
            <h2 className="text-p1 font-semibold text-cn-1000">แนวโน้มฝาก-ถอน รายวัน</h2>
            <span className="text-p3 text-cn-500">(เดือนนี้)</span>
          </div>
          <div className="flex items-center gap-4 text-p3">
            <span className="inline-flex items-center gap-1.5 text-cn-600">
              <span className="size-3 rounded-sm" style={{ backgroundColor: "var(--color-success)" }}></span>ฝาก
              <b className="text-cn-1000 tabular-nums">{money(trendIn)}</b>
            </span>
            <span className="inline-flex items-center gap-1.5 text-cn-600">
              <span className="size-3 rounded-sm" style={{ backgroundColor: "var(--color-danger)" }}></span>ถอน
              <b className="text-cn-1000 tabular-nums">{money(trendOut)}</b>
            </span>
          </div>
        </div>
        <TrendChart days={data.dailyTrend} />
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Icon name="wallet" className="size-5 text-fuchsia-500" />
          <h2 className="text-p1 font-semibold text-cn-1000">ยอดคงเหลือ Payment Gateway</h2>
          <span className="text-p3 text-cn-500">{gateways.length} ผู้ให้บริการ</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {gateways.map((p) => (
            <GatewayCard key={p.provider} p={p} />
          ))}
        </div>
      </div>
    </div>
  );
}
