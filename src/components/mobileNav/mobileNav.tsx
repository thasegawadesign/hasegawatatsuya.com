"use client";

import { roboto } from "@/app/fonts";
import { isOpenHamburgerMenuAtom } from "@/atoms/isOpenHamburgerMenuAtom";
import { hamburgerSlot } from "@/components/hamburgerMenu/hamburgerMenu.css";
import { HAMBURGER_BREAKPOINT } from "@/styles/siteEdge";
import {
  linkCount,
  mobileNav,
  mobileNavCross,
  mobileNavCrossBox,
  mobileNavLink,
  mobileNavLinkBox,
} from "@/components/mobileNav/mobileNav.css";
import { haptic } from "@/lib/haptic";
import { inlineVars } from "@/lib/inlineVars";
import { playSfxClick } from "@/lib/playSfx";
import { preloadAboutPhoto } from "@/lib/preloadAboutPhoto";
import { FocusScope } from "@react-aria/focus";
import clsx from "clsx";
import gsap from "gsap";
import { useAtom } from "jotai";
import Link from "next/link";
import { useEffect, useRef } from "react";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/#picks", label: "Picks" },
  { href: "/#works", label: "Works" },
  { href: "/#tools", label: "Tools" },
  { href: "/#play", label: "Play" },
  { href: "/#contact", label: "Contact" },
] as const;

function maybePreloadAboutPhoto(href: string) {
  if (href === "/about") preloadAboutPhoto();
}

export default function MobileNav() {
  const navLinkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [isOpenHamburgerMenu, setIsOpenHamburgerMenu] = useAtom(isOpenHamburgerMenuAtom);

  const closeMenu = () => {
    setIsOpenHamburgerMenu(false);
    playSfxClick();
    haptic();
  };

  useEffect(() => {
    if (!isOpenHamburgerMenu) return;
    const mq = window.matchMedia(HAMBURGER_BREAKPOINT);
    const closeOnDesktop = () => {
      if (!mq.matches) setIsOpenHamburgerMenu(false);
    };
    closeOnDesktop();
    mq.addEventListener("change", closeOnDesktop);
    return () => mq.removeEventListener("change", closeOnDesktop);
  }, [isOpenHamburgerMenu, setIsOpenHamburgerMenu]);

  useEffect(() => {
    const noscroll = (event: WheelEvent | TouchEvent) => {
      event.preventDefault();
    };
    if (isOpenHamburgerMenu) {
      document.addEventListener("wheel", noscroll, { passive: false });
      document.addEventListener("touchmove", noscroll, { passive: false });

      const linkAnimation = { opacity: 1, duration: 1.5, ease: "power2.out" };

      navLinkRefs.current.forEach((link) => {
        if (link) {
          gsap.fromTo(link, { opacity: 0 }, linkAnimation);
        }
      });
    } else {
      document.removeEventListener("wheel", noscroll);
      document.removeEventListener("touchmove", noscroll);
    }

    return () => {
      document.removeEventListener("wheel", noscroll);
      document.removeEventListener("touchmove", noscroll);
    };
  }, [isOpenHamburgerMenu]);

  return (
    <FocusScope contain restoreFocus autoFocus>
      <nav className={clsx(mobileNav)} aria-label="グローバル">
        <ul className={clsx(mobileNavCrossBox)}>
          <li>
            <button
              className={clsx(hamburgerSlot, mobileNavCross)}
              aria-label="メニューを閉じる"
              onClick={closeMenu}
            ></button>
          </li>
        </ul>
        <ul
          className={clsx(mobileNavLinkBox)}
          style={inlineVars({ [linkCount]: String(NAV_LINKS.length) })}
        >
          {NAV_LINKS.map((link, index) => (
            <li key={link.href}>
              <Link
                href={link.href}
                ref={(el) => {
                  navLinkRefs.current[index] = el;
                }}
                className={clsx(roboto.className, mobileNavLink)}
                onClick={closeMenu}
                onMouseEnter={() => maybePreloadAboutPhoto(link.href)}
                onTouchStart={() => maybePreloadAboutPhoto(link.href)}
                onFocus={() => maybePreloadAboutPhoto(link.href)}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </FocusScope>
  );
}
