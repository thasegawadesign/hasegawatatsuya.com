"use client";

import { cormorant, roboto } from "@/app/fonts";
import {
  container,
  hgroupHeading,
  hgroupHeadingEn,
  hgroupHeadingJa,
  worksDd,
  worksDl,
  worksDlItem,
  worksDt,
  worksImage,
  worksLink,
  worksRole,
} from "@/components/works/worksInfo.css";
import WorkTransitionMarker from "@/components/workTransitionMarker/workTransitionMarker";
import { gsapAnimation } from "@/lib/gsap";
import { haptic } from "@/lib/haptic";
import { playSfxClick } from "@/lib/playSfx";
import { getUrlLinkClassName } from "@/lib/urlLinkStyle";
import { MAIN_VISUAL_SIZES } from "@/lib/preloadNextPageMainVisual";
import clsx from "clsx";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useLayoutEffect, useRef } from "react";

interface Props {
  readonly nameJa: string;
  readonly nameEn: string;
  readonly nameJaNode?: React.ReactNode;
  readonly nameEnNode?: React.ReactNode;
  readonly imageSrc: string;
  readonly imageWidth: number;
  readonly imageHeight: number;
  readonly what: string | React.ReactNode;
  readonly why: string | React.ReactNode;
  readonly how: string | React.ReactNode;
  readonly role: string | React.ReactNode;
  readonly date: string | React.ReactNode;
  readonly URL?: string;
}

export default function WorksInfo(props: Props) {
  const {
    nameJa,
    nameEn,
    nameJaNode,
    nameEnNode,
    imageSrc,
    imageWidth,
    imageHeight,
    what,
    why,
    how,
    role,
    date,
    URL,
  } = props;

  const containerRef = useRef(null);
  const parallaxRef = useRef(null);
  const pathname = usePathname();
  const hgroupRef = useRef(null);
  const worksWhatRef = useRef(null);
  const worksWhyRef = useRef(null);
  const worksHowRef = useRef(null);
  const worksRoleRef = useRef(null);
  const worksTimeRef = useRef(null);
  const worksURLRef = useRef(null);

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const parallax = gsapAnimation.parallaxRange(containerRef, parallaxRef, 80);
    gsapAnimation.inviewInitial([
      hgroupRef,
      worksWhatRef,
      worksWhyRef,
      worksHowRef,
      worksRoleRef,
      worksTimeRef,
      worksURLRef,
    ]);

    return () => parallax.revert();
  }, []);

  // useLayoutEffect の時点では遷移元のスクロール位置が残っていて、画面外の要素まで inview と判定される
  useEffect(() => {
    gsapAnimation.inview(hgroupRef);
    gsapAnimation.inview(worksWhatRef);
    gsapAnimation.inview(worksWhyRef);
    gsapAnimation.inview(worksHowRef);
    gsapAnimation.inview(worksRoleRef);
    gsapAnimation.inview(worksTimeRef);
    gsapAnimation.inview(worksURLRef);
  }, []);

  return (
    <>
      <div ref={containerRef} className={clsx(container)}>
        <div ref={parallaxRef}>
          <Image
            src={imageSrc}
            width={imageWidth}
            height={imageHeight}
            alt={nameJa}
            className={clsx(worksImage)}
            sizes={MAIN_VISUAL_SIZES}
            priority
          />
        </div>
      </div>
      <WorkTransitionMarker href={pathname} />
      <hgroup ref={hgroupRef} className={clsx(hgroupHeading)}>
        <h1 className={clsx(cormorant.className, hgroupHeadingEn)}>
          {nameEnNode ? nameEnNode : nameEn}
        </h1>
        <p className={clsx(hgroupHeadingJa)}>{nameJaNode ? nameJaNode : nameJa}</p>
      </hgroup>
      <dl className={clsx(worksDl)}>
        <div ref={worksWhatRef} className={clsx(worksDlItem)}>
          <dt className={clsx(roboto.className, worksDt)}>What :</dt>
          <dd className={clsx(worksDd)}>{what}</dd>
        </div>
        <div ref={worksWhyRef} className={clsx(worksDlItem)}>
          <dt className={clsx(roboto.className, worksDt)}>Why :</dt>
          <dd className={clsx(worksDd)}>{why}</dd>
        </div>
        <div ref={worksHowRef} className={clsx(worksDlItem)}>
          <dt className={clsx(roboto.className, worksDt)}>How :</dt>
          <dd className={clsx(worksDd)}>{how}</dd>
        </div>
        <div ref={worksRoleRef} className={clsx(worksDlItem)}>
          <dt className={clsx(roboto.className, worksDt)}>Role :</dt>
          <dd className={clsx(cormorant.className, worksRole)}>{role}</dd>
        </div>
        <div ref={worksTimeRef} className={clsx(worksDlItem)}>
          <dt className={clsx(roboto.className, worksDt)}>Date :</dt>
          <dd className={clsx(roboto.className, worksDd)}>{date}</dd>
        </div>
        {URL && (
          <div ref={worksURLRef} className={clsx(worksDlItem)}>
            <>
              <dt className={clsx(roboto.className, worksDt)}>URL :</dt>
              <dd className={clsx(worksDd)}>
                <Link
                  href={URL}
                  className={clsx(roboto.className, worksLink, getUrlLinkClassName(URL))}
                  rel="noopener noreferrer"
                  target="_blank"
                  onClick={() => {
                    playSfxClick();
                    haptic();
                  }}
                >
                  {URL}
                </Link>
              </dd>
            </>
          </div>
        )}
      </dl>
    </>
  );
}
