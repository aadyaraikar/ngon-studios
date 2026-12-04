"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const isProjectsPage = pathname === "/projects";

  const getLinkClass = (path) => {
    const isActive = pathname === path;
    if (isActive) {
      return "text-zinc-500 pointer-events-none select-none";
    }
    return "text-white transition-colors cursor-pointer";
  };

  return (
    <nav
      className={`fixed left-0 w-full px-4 py-3 md:px-12 md:py-1 flex justify-between items-center z-[100] ${
        isProjectsPage && !isMenuOpen ? "top-3" : "top-0"
      } md:top-8 ${
        pathname === "/" ? "md:-translate-y-full global-navbar" : "translate-y-0"
      } ${
        isMenuOpen ? "bg-black" : "bg-transparent"
      }`}
    >
      {/* Logo group */}
      <Link
        href="/#about-studio"
        className="no-glow flex items-center gap-3 cursor-pointer"
        onClick={() => setIsMenuOpen(false)}
      >
        <Image
          src="/images/logo white.png"
          alt="NGON Studios Logo"
          width={32}
          height={32}
          className="object-contain w-auto h-8"
        />
        <span className="text-xl sm:text-2xl md:text-4xl tracking-tighter uppercase font-mono mt-1">
          NGON Studios
        </span>
      </Link>

      <div className="hidden md:flex gap-5 lg:gap-8 text-2xl lg:text-3xl xl:text-4xl tracking-wide uppercase font-mono">
        <Link
          href="/projects"
          className={`no-glow ${getLinkClass("/projects")}`}
        >
          Projects
        </Link>
        <Link
          href="/about"
          className={`no-glow ${getLinkClass("/about")}`}
        >
          About
        </Link>
        <Link
          href="/contact"
          className={`no-glow ${getLinkClass("/contact")}`}
        >
          Contact Us
        </Link>
      </div>

      <button
        type="button"
        className="no-glow flex h-11 w-11 items-center justify-center rounded-full text-white md:hidden"
        aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={isMenuOpen}
        aria-controls="mobile-navigation"
        onClick={() => setIsMenuOpen((open) => !open)}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-7 w-7"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        >
          {isMenuOpen ? (
            <path d="m6 6 12 12M18 6 6 18" />
          ) : (
            <path d="M3 6h18M3 12h18M3 18h18" />
          )}
        </svg>
      </button>

      {isMenuOpen && (
        <div
          id="mobile-navigation"
          className="absolute left-0 right-0 top-full flex flex-col rounded-b-xl bg-black px-5 pt-4 pb-2 font-mono text-xl uppercase tracking-wide shadow-xl md:hidden"
        >
          <Link
            href="/projects"
            className={`no-glow py-2 ${getLinkClass("/projects")}`}
            onClick={() => setIsMenuOpen(false)}
          >
            Projects
          </Link>
          <Link
            href="/about"
            className={`no-glow py-2 ${getLinkClass("/about")}`}
            onClick={() => setIsMenuOpen(false)}
          >
            About
          </Link>
          <Link
            href="/contact"
            className={`no-glow py-2 ${getLinkClass("/contact")}`}
            onClick={() => setIsMenuOpen(false)}
          >
            Contact Us
          </Link>
        </div>
      )}
    </nav>
  );
}
