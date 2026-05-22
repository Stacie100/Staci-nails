import { NavLink } from "react-router-dom";
import { Home, Scissors, Info, ShoppingBag, CalendarCheck } from "lucide-react";

const tabs = [
  { to: "/",        label: "Home",     icon: Home         },
  { to: "/services",label: "Services", icon: Scissors     },
  { to: "/about",   label: "About",    icon: Info         },
  { to: "/shop",    label: "Shop",     icon: ShoppingBag  },
  { to: "/book",    label: "Book",     icon: CalendarCheck},
];

export default function BottomTabBar() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-neutral-950 border-t border-neutral-200 dark:border-neutral-800 transition-colors duration-300">
      <div className="max-w-2xl mx-auto flex items-center justify-around h-16 px-2">
        {tabs.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-colors ${
                isActive
                  ? "text-brand"
                  : "text-neutral-400 dark:text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"
              }`
            }
          >
            <Icon size={20} />
            <span className="text-[10px] font-medium">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}