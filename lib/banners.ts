// The square banner set, shared by the sale-page pop-up and the login slider (PK, 02-12-2026: one set for every spot).
// Files are PK's 1254 px exports resized to 1040 px. Alt text repeats the copy baked into each image.
// `tone` is the banner's main colour pair; the login page tints its background and glass wave with it.
export const SQUARE_BANNERS = [
  {
    src: "/minigames-preview/banners/promo-1.webp",
    alt: "ยอดเล่นเยอะ แต่ยอดฝากน้อย ต่อยอดการตลาดด้วย Minigame: กระตุ้นยอดฝากเงินผ่านกิจกรรมและภารกิจ",
    tone: { a: "#f5b040", b: "#d7691e" },
  },
  {
    src: "/minigames-preview/banners/promo-2.webp",
    alt: "ยอดเล่นเยอะ แต่ยอดฝากน้อย ต่อยอดการตลาดด้วย Minigame: เล่นสนุกได้รางวัล ฝากน้อยแต่ได้มาก เพิ่มยอดฝากได้จริง",
    tone: { a: "#dd993a", b: "#a4391a" },
  },
  {
    src: "/minigames-preview/banners/promo-3.webp",
    alt: "ลูกค้าใหม่หายาก ดึงลูกค้าเก่าให้กลับมาง่ายกว่า: สร้างเหตุผลให้ลูกค้ากลับมาใช้งานเว็บด้วย Mission & Minigame",
    tone: { a: "#b45fd0", b: "#691692" },
  },
  {
    src: "/minigames-preview/banners/promo-4.webp",
    alt: "คุณจะทำอะไร เพื่อให้ลูกค้ากลับมาในวันพรุ่งนี้: สร้างเหตุผลให้ลูกค้ากลับมาด้วย Mission และ Minigame ปรับแต่งได้ตามใจ ให้ตรงตามเป้าหมายทางการตลาดของคุณ",
    tone: { a: "#27c8d5", b: "#0a5f8f" },
  },
  {
    src: "/minigames-preview/banners/promo-5.webp",
    alt: "คุณจะทำอะไร เพื่อให้ลูกค้ากลับมาในวันพรุ่งนี้: ปรับแต่งเกมและภารกิจให้ตรงความต้องการด้วย Mission และ Minigame",
    tone: { a: "#6fb0ef", b: "#1d4fb0" },
  },
];

// Screen-reader labels for the login slider
export const BANNER_UI = {
  carouselLabel: "แนะนำ Mini Games",
  prev: "แบนเนอร์ก่อนหน้า",
  next: "แบนเนอร์ถัดไป",
  goTo: (n: number) => `ไปที่แบนเนอร์ที่ ${n}`,
  slideLabel: (n: number, total: number) => `${n} จาก ${total}`,
};
