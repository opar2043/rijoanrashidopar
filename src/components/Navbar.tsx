"use client";

import React, { useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { AuthContext } from "@/app/(AuthCompo)/AuthProvider";
import api from "@/service/api";
import { EASE_OUT_EXPO } from "@/components/motion/Reveal";

const NAV_LINKS = [
  { name: "Home", href: "/" },
  { name: "About", href: "/#about" },
  { name: "Projects", href: "/projects" },
  { name: "Blogs", href: "/blogs" },
  { name: "Contact", href: "/#contact" },
];

const DEFAULT_RESUME = "https://drive.google.com/file/d/1bBt8VAFo4UdpLsObbIj9BSVlN-T4WXRC/view";

const Navbar = () => {
  const { user, handleLogout } = useContext(AuthContext);
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [resumeLink, setResumeLink] = useState(DEFAULT_RESUME);

  const links = user?.role === "admin" ? [...NAV_LINKS, { name: "Dashboard", href: "/dashboard" }] : NAV_LINKS;
  const activeName =
    links.find((l) => !l.href.includes("#") && l.href !== "/" && pathname.startsWith(l.href))?.name ??
    (pathname === "/" ? "Home" : null);
  const pillTarget = hovered ?? activeName;

  useEffect(() => {
    api
      .get("/settings/resume")
      .then((res) => res.data?.link && setResumeLink(res.data.link))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock scroll while the drawer is open; close it on Escape. (Links close it on click.)
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const renderNavItem = (link: (typeof links)[number]) => {
    const className = cn(
      "relative px-3.5 py-2 text-sm rounded-full transition-colors duration-300",
      pillTarget === link.name ? "text-text" : "text-muted-text hover:text-text"
    );
    const inner = (
      <>
        {pillTarget === link.name && (
          <motion.span
            layoutId="nav-pill"
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className="absolute inset-0 rounded-full bg-soft border border-border"
          />
        )}
        <span className="relative">{link.name}</span>
      </>
    );
    return link.href.includes("#") ? (
      <a key={link.name} href={link.href} onMouseEnter={() => setHovered(link.name)} className={className}>
        {inner}
      </a>
    ) : (
      <Link key={link.name} href={link.href} prefetch={false} onMouseEnter={() => setHovered(link.name)} className={className}>
        {inner}
      </Link>
    );
  };

  return (
    <>
      <motion.header
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
        className={cn(
          "sticky top-0 z-[100] w-full border-b backdrop-blur-xl transition-colors duration-300",
          scrolled ? "bg-bg/80 border-border" : "bg-bg/40 border-transparent"
        )}
      >
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link href="/" prefetch={false} className="group flex items-center gap-2.5 shrink-0">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground text-sm font-semibold shadow-[0_0_18px_rgba(198,244,50,0.3)] transition-transform duration-300 group-hover:rotate-6">
              R
            </span>
            <span className="text-[15px] font-medium tracking-[-0.01em] text-text">Rijoan Rashid</span>
          </Link>

          {/* Centered links */}
          <nav
            aria-label="Main"
            onMouseLeave={() => setHovered(null)}
            className="hidden lg:flex flex-1 items-center justify-center gap-1"
          >
            {links.map(renderNavItem)}
          </nav>

          {/* Right actions */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            {user ? (
              <button
                onClick={handleLogout}
                className="h-11 px-4 text-sm font-medium text-accent-text hover:text-accent-soft transition-colors"
              >
                Sign out
              </button>
            ) : (
              <Link
                href="/login"
                prefetch={false}
                className="h-11 inline-flex items-center px-4 text-sm font-medium text-accent-text hover:text-accent-soft transition-colors"
              >
                Sign in
              </Link>
            )}
            <Link href="/#contact" prefetch={false} className="btn-primary h-10 px-4 text-sm">
              Get started
            </Link>
          </div>

          <button
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            className="lg:hidden flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-soft text-text"
          >
            <Menu size={18} />
          </button>
        </div>
      </motion.header>

      {/* Drawer (below 1024px) */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setOpen(false)}
              className="lg:hidden fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm"
            />
            <motion.aside
              key="drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
              className="lg:hidden fixed inset-y-0 right-0 z-[120] flex w-[min(86vw,360px)] flex-col border-l border-border bg-elevated"
            >
              <div className="flex h-16 items-center justify-between border-b border-border px-5">
                <span className="text-[15px] font-medium text-text">Menu</span>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-soft text-text"
                >
                  <X size={18} />
                </button>
              </div>

              <motion.ul
                initial="hidden"
                animate="show"
                variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.1 } } }}
                className="flex-1 overflow-y-auto px-3 py-4"
              >
                {links.map((link) => (
                  <motion.li
                    key={link.name}
                    variants={{
                      hidden: { opacity: 0, x: 16 },
                      show: { opacity: 1, x: 0, transition: { duration: 0.4, ease: EASE_OUT_EXPO } },
                    }}
                  >
                    <Link
                      href={link.href}
                      prefetch={false}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "flex h-12 items-center justify-between rounded-lg px-3 text-[15px] transition-colors",
                        activeName === link.name ? "bg-soft text-text" : "text-muted-text hover:bg-soft hover:text-text"
                      )}
                    >
                      {link.name}
                      {activeName === link.name && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
                    </Link>
                  </motion.li>
                ))}
              </motion.ul>

              <div className="space-y-2 border-t border-border p-5">
                <Link href="/#contact" prefetch={false} onClick={() => setOpen(false)} className="btn-primary w-full">
                  Get started
                </Link>
                {user ? (
                  <button
                    onClick={() => {
                      handleLogout();
                      setOpen(false);
                    }}
                    className="btn-ghost w-full text-accent-text"
                  >
                    Sign out
                  </button>
                ) : (
                  <Link href="/login" prefetch={false} className="btn-ghost w-full text-accent-text">
                    Sign in
                  </Link>
                )}
                <a
                  href={resumeLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block pt-2 text-center text-xs text-faint hover:text-muted-text"
                >
                  Download resume ↗
                </a>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
