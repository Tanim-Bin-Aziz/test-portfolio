"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  FolderKanban,
  GalleryHorizontal,
  IdCard,
  Home,
  Images,
  Image as ImageIcon,
  LayoutGrid,
  MessageSquareHeart,
  Shirt,
  Video,
} from "lucide-react";

const navItems = [
  { name: "Home Page", href: "/dashboard/home", icon: Home },
  { name: "Project Management", href: "/dashboard/projects", icon: FolderKanban },
  { name: "Reviews & Likes", href: "/dashboard/reviews", icon: MessageSquareHeart },
  { name: "Picture Management", href: "/dashboard/pictures", icon: ImageIcon },
  { name: "Showcase Management", href: "/dashboard/showcase", icon: Images },
  { name: "Lookbook", href: "/dashboard/lookbook", icon: GalleryHorizontal },
  { name: "Runway Showcase", href: "/dashboard/runway", icon: Shirt },
  { name: "Certificate Management", href: "/dashboard/certificates", icon: Award },
  { name: "About Cards", href: "/dashboard/about", icon: LayoutGrid },
  { name: "Profile Management", href: "/dashboard/profile", icon: IdCard },
  { name: "Video Management", href: "/dashboard/videos", icon: Video },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-20 z-40 hidden h-[calc(100vh-5rem)] lg:top-24 lg:h-[calc(100vh-6rem)] w-64 shrink-0 flex-col border-r border-cream/10 bg-[#0c0908f2] backdrop-blur-2xl md:flex">
      <nav className="flex-1 space-y-1 px-3 py-6">
        {navItems.map(({ name, href, icon: Icon }) => {
          const isActive =
            pathname === href || pathname.startsWith(`${href}/`);

          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-[#e7a08b]/15 text-[#e7a08b]"
                  : "text-cream/60 hover:bg-cream/5 hover:text-[#e7a08b]"
              }`}
            >
              <Icon size={17} />
              {name}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
