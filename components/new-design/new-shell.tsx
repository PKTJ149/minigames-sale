"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type MouseEvent, type ReactNode } from "react";
import type { ShellData } from "@/lib/api/shell";
import { FeaturedCard } from "@/components/shell/featured-card";
import { featuredActiveClass, featuredRowClass, MinigamesBadge, MinigamesIcon } from "@/components/shell/minigames-icon";
import { missionsActiveClass, missionsRowClass, MissionsBadge, MissionsIcon } from "@/components/shell/missions-icon";
import { Icon, type IconName } from "./icon";

// The new back office design ("design ใหม่"), copied from the original's /dashboard on 18/12/2026:
// sidebar, header and the support buttons around the page. PK, 18-12-2026: only the dashboard is built
// in the new design, so every other menu item and header button shows but does nothing.
// Our own addition, as in the old design: the Minigames / ภารกิจ card under โปรโมชั่น, opening the sale pages.

export const SALE_PAGES = ["/new/minigames-preview", "/new/missions-preview"];

type MenuItem = {
  label: string;
  icon: IconName;
  color: string; // icon colour class
  href?: string; // a link; otherwise a group with a submenu (ORIGINAL: opens on click, not copied)
  badge?: number;
  external?: boolean; // ส่งข้อความ opens another site on the original
};

function menu(shell: ShellData): (MenuItem | "featured")[] {
  const b = shell.badges;
  return [
    // the active item's icon turns white (see Sidebar); this is the dashboard icon's colour otherwise (a guess:
    // on the original the dashboard was always the open page)
    { label: "แดชบอร์ด", icon: "layout-dashboard", color: "text-primary", href: "/new/dashboard" },
    { label: "ประกาศจากระบบ", icon: "megaphone", color: "text-danger", href: "/announcements" },
    { label: "สมาชิก", icon: "users", color: "text-pink-500", badge: b.member },
    // Our guess at what this count adds up (the original showed 6 = deposit 2 + withdraw 3 + affiliate 1)
    { label: "จัดการการเงิน", icon: "wallet", color: "text-fuchsia-500", badge: b.deposit + b.withdraw + b.rebate + b.affiliate },
    { label: "โปรโมชั่น", icon: "gift", color: "text-orange-500" },
    "featured",
    { label: "พันธมิตร", icon: "handshake", color: "text-info" },
    { label: "รายงาน", icon: "chart-column", color: "text-primary" },
    { label: "เอเยนต์", icon: "network", color: "text-cn-600", href: "/agents" },
    { label: "ส่งข้อความ", icon: "message-square", color: "text-success", external: true },
    { label: "บันทึกกิจกรรม", icon: "clipboard-list", color: "text-success", href: "/activity-log" },
    { label: "การจัดการพนักงาน", icon: "user-cog", color: "text-blue-500" },
    { label: "คู่มือ", icon: "book-open", color: "text-orange-500", href: "/manual" },
    { label: "อื่นๆ", icon: "layout-grid", color: "text-pink-500", href: "/other" },
    { label: "ตั้งค่าระบบ", icon: "settings", color: "text-cn-600", href: "/settings" },
  ];
}

// The shortcut buttons in the header, each with a red count and a tooltip
function shortcuts(shell: ShellData) {
  const b = shell.badges;
  return [
    { label: "ยืนยันสมาชิก", count: b.member, icon: "user-plus", color: "text-pink-500", href: "/members/verify" },
    { label: "ฝาก", count: b.deposit, icon: "arrow-down-to-line", color: "text-success", href: "/finance/transactions?tab=deposit" },
    { label: "ถอน", count: b.withdraw, icon: "arrow-up-from-line", color: "text-danger", href: "/finance/transactions?tab=withdraw" },
    { label: "ฝากเพย์เมนท์เกตเวย์", count: b.depositPayment, icon: "banknote", color: "text-info", href: "/finance/gateway/deposit" },
    { label: "ถอนเพย์เมนท์เกตเวย์", count: b.withdrawPayment, icon: "wallet", color: "text-fuchsia-500", href: "/finance/gateway/withdraw" },
    { label: "รายการรวมถอน", count: b.summationWithdrawPending, icon: "arrow-left-right", color: "text-amber-600", href: "/finance/withdraw-approval" },
    { label: "อนุมัติการถอนคืนเงิน", count: b.rebate, icon: "coins", color: "text-yellow-600", href: "/approvals/rebate" },
    { label: "อนุมัติการถอนแนะนำเพื่อน", count: b.affiliate, icon: "share-2", color: "text-blue-500", href: "/approvals/affiliate" },
    { label: "รายการโปรโมชั่น", count: b.promotion, icon: "gift", color: "text-orange-500", href: "/promotions/alert" },
    { label: "ยืนยันพันธมิตร", count: b.partner, icon: "handshake", color: "text-cyan-600", href: "/partners/approval" },
  ] satisfies { label: string; count: number; icon: IconName; color: string; href: string }[];
}

// Only the dashboard exists in the new design
const inert = (e: MouseEvent) => e.preventDefault();

const ITEM = "flex items-center gap-3 rounded-lg px-3 py-2.5 text-p2 transition-colors";
const IDLE = "text-cn-800 hover:bg-cn-100";
const ACTIVE = "bg-primary font-semibold text-white shadow-md shadow-primary/30";

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="inline-flex shrink-0 items-center justify-center rounded-[26%] bg-cn-1000" style={{ width: 34, height: 34 }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- plain <img>; the original's next/image is not needed here */}
        <img alt="Auto Fast Track" width={23} height={23} decoding="async" src="/new-design/logo-mark-128.png" style={{ color: "transparent" }} />
      </span>
      <div className="leading-none">
        <div className="text-[15px] font-extrabold tracking-tight text-cn-1000">AUTO FAST</div>
        <div className="text-[9px] font-bold tracking-[0.42em] text-danger">TRACK</div>
      </div>
    </div>
  );
}

// Our Minigames / ภารกิจ rows on the chrome-and-glass card, the same parts as in the old design's sidebar
function FeaturedRows({ pathname }: { pathname: string }) {
  const rows = [
    { title: "Minigames", href: SALE_PAGES[0], row: featuredRowClass, active: featuredActiveClass, icon: <MinigamesIcon />, badge: <MinigamesBadge /> },
    { title: "ภารกิจ", href: SALE_PAGES[1], row: missionsRowClass, active: missionsActiveClass, icon: <MissionsIcon />, badge: <MissionsBadge /> },
  ];
  return (
    <ul className="m-0 list-none p-0">
      <FeaturedCard tone="light">
        {rows.map((r) => (
          <Link
            key={r.href}
            href={r.href}
            aria-current={pathname === r.href ? "page" : undefined}
            className={`flex items-center no-underline cursor-pointer text-white ${r.row}${pathname === r.href ? ` ${r.active}` : ""}`}
            style={{ padding: 13 }}
          >
            {r.icon}
            <span className="font-medium">{r.title}</span>
            {r.badge}
          </Link>
        ))}
      </FeaturedCard>
    </ul>
  );
}

function Sidebar({ shell }: { shell: ShellData }) {
  const pathname = usePathname();
  const router = useRouter();
  return (
    // data-glass-skip: the sale pages' liquid glass leaves the shell out of its page snapshot (html2canvas cannot
    // read Tailwind's lab()/oklch() colours, and the glass only shows what is behind the cards anyway)
    <aside data-glass-skip="" className="hidden shrink-0 flex-col border-r border-cn-150 bg-surface lg:flex w-[260px]">
      <div className="flex h-[72px] shrink-0 items-center border-b border-cn-150 justify-between gap-2 pl-5 pr-3">
        <Logo />
        {/* ORIGINAL: collapses the sidebar (not copied) */}
        <button
          title="ย่อแถบเมนู"
          aria-label="ย่อแถบเมนู"
          aria-expanded="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-lg text-cn-600 hover:bg-cn-100 focus-visible:outline-none focus-visible:shadow-focus"
        >
          <Icon name="panel-left-close" className="size-5" />
        </button>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4 scrollbar-none">
        {menu(shell).map((item) => {
          if (item === "featured") return <FeaturedRows key="featured" pathname={pathname} />;
          const icon = <Icon name={item.icon} className={`size-5 shrink-0 ${item.href === pathname ? "text-white" : item.color}`} />;
          if (item.href) {
            const active = item.href === pathname;
            return (
              <a
                key={item.label}
                className={`${ITEM} ${active ? ACTIVE : IDLE}`}
                href={item.href}
                // only the dashboard is built; it opens with the router so the sale pages can link back to it
                onClick={item.href === "/new/dashboard" ? (e) => (e.preventDefault(), router.push(item.href!)) : inert}
              >
                {icon}
                <span className="flex-1 truncate">{item.label}</span>
              </a>
            );
          }
          if (item.external) {
            return (
              <button key={item.label} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-p2 text-cn-800 transition-colors hover:bg-cn-100">
                {icon}
                <span className="flex-1 truncate text-left">{item.label}</span>
                <Icon name="external-link" className="size-3.5 shrink-0 text-cn-400" />
              </button>
            );
          }
          return (
            <div key={item.label}>
              <button aria-expanded="false" className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-p2 transition-colors ${IDLE}`}>
                {icon}
                <span className="flex-1 truncate text-left">{item.label}</span>
                {!!item.badge && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-c1 font-bold bg-primary text-white">
                    {item.badge}
                  </span>
                )}
                <Icon name="chevron-down" className="size-4 shrink-0 text-cn-500 transition-transform" />
              </button>
            </div>
          );
        })}
      </nav>
    </aside>
  );
}

// The dark tooltip under each header button
function Tip({ text, children }: { text: string; children: ReactNode }) {
  return (
    <span className="group/tt relative inline-flex">
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute left-1/2 z-50 -translate-x-1/2 rounded-md bg-cn-1000 px-2.5 py-1.5 text-c1 font-medium text-surface opacity-0 shadow-lg transition-all duration-150 whitespace-nowrap group-hover/tt:opacity-100 group-focus-within/tt:opacity-100 top-full mt-2 translate-y-1 group-hover/tt:translate-y-0 group-focus-within/tt:translate-y-0"
      >
        {text}
        <span className="absolute left-1/2 size-2 -translate-x-1/2 rotate-45 bg-cn-1000 bottom-full translate-y-1/2"></span>
      </span>
    </span>
  );
}

const TOOL = "relative flex size-11 shrink-0 items-center justify-center rounded-xl border border-field-border bg-surface shadow-sm transition-transform hover:-translate-y-0.5";

function Header({ shell }: { shell: ShellData }) {
  const router = useRouter();
  const pathname = usePathname();
  return (
    <header data-glass-skip="" className="relative z-30 flex h-[72px] shrink-0 items-center gap-2 border-b border-cn-150 bg-surface px-3 shadow-sm sm:gap-3 sm:px-5">
      <button aria-label="เปิดเมนูหลัก" className="flex size-10 shrink-0 items-center justify-center rounded-lg text-cn-700 hover:bg-cn-100 lg:hidden">
        <Icon name="menu" className="size-6" />
      </button>
      <div className="lg:hidden">
        <Logo />
      </div>
      {/* ORIGINAL: switches to dark mode (not copied) */}
      <div className="hidden lg:block">
        <button
          type="button"
          role="switch"
          aria-checked="false"
          aria-label="สลับเป็นโหมดมืด"
          title="สลับเป็นโหมดมืด"
          className="relative inline-flex h-9 w-[68px] shrink-0 items-center rounded-full border border-field-border bg-cn-150 shadow-sm"
        >
          <span className="absolute top-[3px] size-7 rounded-full border border-field-border bg-surface shadow-sm transition-all duration-200 ease-out left-[3px]"></span>
          <span className="relative z-10 flex flex-1 items-center justify-center">
            <Icon name="sun" className="size-[18px] transition-colors text-warning" />
          </span>
          <span className="relative z-10 flex flex-1 items-center justify-center">
            <Icon name="moon" className="size-[18px] transition-colors text-cn-500" />
          </span>
        </button>
      </div>
      {/* Back to the same page in the old design (the dashboard or one of the sale pages) */}
      <button
        type="button"
        title="สลับไปหน้าเดียวกันใน design เก่า"
        aria-label="design เก่า"
        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-cn-300 px-2.5 py-1.5 text-p3 font-medium text-cn-900 transition-colors hover:bg-cn-100 disabled:opacity-50 sm:px-3"
        onClick={() => router.push(pathname.replace(/^\/new/, ""))}
      >
        <Icon name="arrow-left-right" className="size-4" />
        <span className="hidden sm:inline">design เก่า</span>
      </button>
      <div className="hidden items-center gap-1 rounded-2xl bg-cn-150 p-1.5 shadow-[inset_0_1px_2px_rgba(16,24,40,0.06)] lg:flex">
        {shortcuts(shell).map((s) => (
          <Tip key={s.label} text={`${s.label} (${s.count})`}>
            <a
              aria-label={`${s.label} (${s.count})`}
              className="relative flex size-11 shrink-0 items-center justify-center rounded-xl bg-surface shadow-sm transition-transform hover:-translate-y-0.5"
              href={s.href}
              onClick={inert}
            >
              <Icon name={s.icon} className={`size-[22px] ${s.color}`} />
              {s.count > 0 && (
                <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white ring-2 ring-cn-150">
                  {s.count > 99 ? "99+" : s.count}
                </span>
              )}
            </a>
          </Tip>
        ))}
      </div>
      <div className="flex-1"></div>
      <div className="hidden lg:block"></div>
      <div className="hidden lg:block">
        <Tip text="การแจ้งเตือน">
          <button aria-label="การแจ้งเตือน" className={`${TOOL} text-cn-700`}>
            <Icon name="bell" className="size-[22px]" />
          </button>
        </Tip>
      </div>
      <div className="hidden lg:block">
        <Tip text="แจ้งเตือนพิเศษ">
          <button aria-label="แจ้งเตือนพิเศษ" className={`${TOOL} text-warning`}>
            <Icon name="triangle-alert" className="size-[22px]" />
          </button>
        </Tip>
      </div>
      <div className="hidden lg:block">
        <div className="relative shrink-0">
          <Tip text="ดาวน์โหลด">
            <button aria-label="ดาวน์โหลด" aria-haspopup="menu" aria-expanded="false" className={`${TOOL} text-cn-700`}>
              <Icon name="file-down" className="size-[22px]" />
            </button>
          </Tip>
        </div>
      </div>
      <div className="hidden lg:block">
        <div className="relative">
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded="false"
            className="flex shrink-0 items-center gap-1.5 border border-field-border bg-surface hover:bg-cn-100 rounded-full px-3 py-2 text-p2 shadow-sm"
          >
            <span className="flex items-center gap-1.5">
              <span className="text-base leading-none">🇹🇭</span>
              <span className="font-medium text-cn-800 hidden sm:inline">ไทย</span>
            </span>
            <Icon name="chevron-down" className="size-4 text-cn-500" />
          </button>
        </div>
      </div>
      <div className="relative shrink-0 lg:hidden">
        <button aria-label="เครื่องมือเพิ่มเติม" aria-haspopup="menu" aria-expanded="false" className="relative flex size-10 items-center justify-center rounded-lg text-cn-700 hover:bg-cn-100">
          <Icon name="ellipsis-vertical" className="size-6" />
          <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-danger ring-2 ring-surface"></span>
        </button>
      </div>
      <div className="relative shrink-0">
        <button className="flex items-center gap-2 rounded-full border border-field-border bg-surface py-1 pl-1 pr-2.5 shadow-sm hover:bg-cn-100" aria-haspopup="menu" aria-expanded="false">
          <span className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-primary to-[#9b6bff] text-p2 font-semibold text-white ring-2 ring-primary/20">
            {shell.username.charAt(0).toUpperCase()}
          </span>
          <span className="hidden text-left leading-tight sm:block">
            <span className="block max-w-[9rem] truncate text-p2 font-semibold text-cn-1000">{shell.username}</span>
            <span className="block text-c1 text-primary">จัดการโปรไฟล์</span>
          </span>
          <Icon name="chevron-down" className="hidden size-4 text-cn-500 sm:block" />
        </button>
      </div>
    </header>
  );
}

function SupportWidget({ repliedCount }: { repliedCount: number }) {
  // The original shows this pill while the browser blocks the alert sound; "ซ่อน" hides it
  const [soundPill, setSoundPill] = useState(true);
  return (
    <div className="" data-support-widget="true">
      {soundPill && (
        <div
          role="status"
          className="flex items-center gap-1 text-p3 text-cn-900 fixed bottom-[calc(1.5rem+50px)] right-[calc(1.5rem+70px)] z-40 rounded-full border border-warning/40 bg-surface py-0.5 pl-3 pr-1 shadow-lg"
        >
          <button
            type="button"
            title="เบราว์เซอร์ปิดเสียงแจ้งเตือนไว้จนกว่าจะคลิกในหน้านี้"
            className="flex flex-1 items-center gap-1.5 whitespace-nowrap py-1 text-left font-semibold"
            onClick={() => setSoundPill(false)}
          >
            <Icon name="volume-2" className="size-3.5 shrink-0 text-warning" /> คลิกเพื่อเปิดเสียง
          </button>
          <button
            type="button"
            title="ซ่อน"
            aria-label="ซ่อน"
            className="grid size-6 shrink-0 place-items-center rounded-full text-cn-500 hover:bg-cn-100 hover:text-cn-900"
            onClick={() => setSoundPill(false)}
          >
            <Icon name="x" className="size-3.5" />
          </button>
        </div>
      )}
      <button type="button" className="fixed bottom-[calc(1.5rem+14px)] right-[calc(1.5rem+70px)] z-40 rounded-full bg-danger px-3 py-1.5 text-p3 font-semibold text-white shadow-lg">
        ซัพพอร์ตตอบแล้ว {repliedCount} ข้อความ
      </button>
      <button
        type="button"
        aria-label="ศูนย์ช่วยเหลือ"
        className="fixed bottom-6 right-6 z-40 grid size-[58px] place-items-center rounded-full bg-primary text-white shadow-lg transition-transform hover:scale-105 support-ring"
      >
        <svg data-testid="support-fab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-7">
          <path d="M17.65 18.51A5.5 5.5 0 1 1 19.67 15.88L20.5 20z"></path>
          <path className="fill-primary" d="M4.36 11.55A6 6 0 1 1 6.56 14.41L3.5 16z"></path>
        </svg>
        <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-danger px-1 text-c1 font-semibold text-white">
          {repliedCount}
        </span>
      </button>
    </div>
  );
}

export function NewShell({ shell, children }: { shell: ShellData; children: ReactNode }) {
  // As in the old design, the sale pages have no support buttons: they sat over the phone (PK, 24-11-2026)
  const pathname = usePathname();
  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <div className="flex flex-1 overflow-hidden">
        <Sidebar shell={shell} />
        <div className="flex flex-1 flex-col overflow-hidden">
          <Header shell={shell} />
          <main className="flex-1 overflow-y-auto bg-background p-4 sm:p-6">{children}</main>
        </div>
      </div>
      {!SALE_PAGES.includes(pathname) && <SupportWidget repliedCount={shell.supportRepliedCount} />}
    </div>
  );
}
