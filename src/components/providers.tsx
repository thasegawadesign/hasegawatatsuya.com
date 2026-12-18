"use client";

import ClientNavigationTracker from "@/components/clientNavigationTracker";
import useInPageLinkScroll from "@/hooks/useInPageLinkScroll";
import gsap from "gsap";
import { Provider } from "jotai";
import { useEffect } from "react";

const LAG_SMOOTHING_OFF = 0;
const GSAP_DEFAULT_LAG_THRESHOLD_MS = 500;
const GSAP_DEFAULT_ADJUSTED_LAG_MS = 33;

export default function Providers({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  useInPageLinkScroll();
  useEffect(() => {
    gsap.ticker.lagSmoothing(LAG_SMOOTHING_OFF);
    return () => {
      gsap.ticker.lagSmoothing(GSAP_DEFAULT_LAG_THRESHOLD_MS, GSAP_DEFAULT_ADJUSTED_LAG_MS);
    };
  }, []);
  return (
    <Provider>
      <ClientNavigationTracker />
      {children}
    </Provider>
  );
}
