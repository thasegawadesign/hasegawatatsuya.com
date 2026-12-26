"use client";

import WorksIconLink from "@/components/worksIconLink/worksIconLink";
import {
  worksBox,
  worksCategory,
  worksItem,
  worksName,
  worksNameSpan,
  worksTextBox,
} from "@/components/main/home/main.css";
import { FEATURED } from "@/constants/featured";
import { gsapAnimation } from "@/lib/gsap";
import { haptic } from "@/lib/haptic";
import { playSfxClick } from "@/lib/playSfx";
import { preloadNextPageMainVisual } from "@/lib/preloadNextPageMainVisual";
import clsx from "clsx";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

// 元の一覧と ViewTransition 名が重複するため、WorkTransitionMarker は置かない
export default function FeaturedList() {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsapAnimation.inviewList(boxRef);
    return () => mm.revert();
  }, []);

  return (
    <div className={clsx(worksBox)} ref={boxRef}>
      {FEATURED.map((item) => {
        const useNameSpans = item.useNameSpans ?? true;
        const headingId = `featured-${item.id}`;
        const preload = () => {
          if (item.mockupSrc && item.mockupWidth && item.mockupHeight) {
            preloadNextPageMainVisual(item.mockupSrc, item.mockupWidth, item.mockupHeight);
          }
        };

        return (
          <section key={item.id} className={clsx(worksItem)}>
            <div className={clsx(worksTextBox)}>
              <h3 id={headingId} className={clsx(worksName)}>
                {useNameSpans
                  ? item.nameLines.map((line) => (
                      <span key={line} className={clsx(worksNameSpan)}>
                        {line}
                      </span>
                    ))
                  : item.nameLines[0]}
              </h3>
              <p className={clsx(worksCategory)}>{item.category}</p>
            </div>
            <WorksIconLink
              href={item.href}
              aria-label={
                item.external ? `${item.nameLines.join(" ")}（新しいタブで開く）` : undefined
              }
              aria-labelledby={item.external ? undefined : headingId}
              iconSrc={item.iconSrc}
              rel={item.external ? "noopener noreferrer" : undefined}
              target={item.external ? "_blank" : undefined}
              onMouseEnter={preload}
              onTouchStart={preload}
              onFocus={preload}
              onClick={() => {
                playSfxClick();
                haptic();
              }}
            />
          </section>
        );
      })}
    </div>
  );
}
