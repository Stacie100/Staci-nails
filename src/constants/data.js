import cuticleOil        from "../assets/products/cuticle-oil.jpeg";
import nailStrengthener  from "../assets/products/nail-strengthener.jpeg";
import nailPolishRemover from "../assets/products/acetone.jpeg";
import handCream         from "../assets/products/hand-cream.jpeg";
import scrunchies        from "../assets/products/scrunchies.jpeg";

export const SERVICES = [
  { id: "soak_off",          name: "Soak Off",          duration: 20,  price: 100  },
  { id: "gel_application",   name: "Gel Application",   duration: 45,  price: 400  },
  { id: "tips_installation", name: "Tips Installation", duration: 90,  price: 800  },
  { id: "overlays",          name: "Overlays",          duration: 120, price: 1500 },
  { id: "extensions",        name: "Extensions",        duration: 150, price: 2500 },
];

export const PRODUCTS = [
  { id: 1, name: "Cuticle Oil",         price: 250, img: cuticleOil,        desc: "Nourishing vitamin E formula" },
  { id: 2, name: "Nail Strengthener",   price: 250, img: nailStrengthener,  desc: "Keratin-infused base coat"    },
  { id: 3, name: "Nail Polish Remover", price: 150, img: nailPolishRemover, desc: "Acetone-free gentle formula"  },
  { id: 4, name: "Hand Cream",          price: 150, img: handCream,         desc: "Rose & shea butter blend"     },
  { id: 5, name: "Scrunchies",          price: 500, img: scrunchies,        desc: "Crochet scrunchies"           },
];

export const fmtPrice = (n) => `KES ${n.toLocaleString()}`;
export const fmtDur   = (m) => m >= 60
  ? `${Math.floor(m / 60)}hr${m % 60 ? ` ${m % 60}min` : ""}`
  : `${m} min`;