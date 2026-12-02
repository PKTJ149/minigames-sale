import type { Metadata } from "next";
import { IBM_Plex_Sans_Thai, Kanit } from "next/font/google";
import { LoginPage } from "./_components/login-page";
// PrimeIcons 6.0.1: the "pi pi-*" icons on this page (the same icon font the back office used)
import "primeicons/primeicons.css";

export const metadata: Metadata = { title: "LSM-SYSTEM: เข้าสู่ระบบ" };

// Kanit 400–700 as --mg-font, the variable the promo banners use
const kanit = Kanit({
  weight: ["400", "500", "600", "700"],
  subsets: ["thai", "latin"],
  variable: "--mg-font",
  display: "swap",
});

// IBM Plex Sans Thai for the sign-in card (PK, 22-11-2026), as --login-font
const plexThai = IBM_Plex_Sans_Thai({
  weight: ["400", "500", "600", "700"],
  subsets: ["thai", "latin"],
  variable: "--login-font",
  display: "swap",
});

// Login page mockup (PK 16/11/2026): the promo banners auto-slide on the left, and the sign-in
// card checks nothing; after the 2FA step it opens the sale page at /.
export default function Login() {
  return <LoginPage fontClassName={`${kanit.variable} ${plexThai.variable}`} />;
}
