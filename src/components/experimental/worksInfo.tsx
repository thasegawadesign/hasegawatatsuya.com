"use client";

import { cormorant, roboto } from "@/app/fonts";
import {
  container,
  containerAspectRatio,
  hgroupHeading,
  hgroupHeadingEn,
  hgroupHeadingJa,
  parallaxBox,
  worksDd,
  worksDl,
  worksDlItem,
  worksDt,
  worksImage,
  worksLink,
  worksLinkGroup,
  worksRole,
  worksVideo,
} from "@/components/experimental/worksInfo.css";
import WorkTransitionMarker from "@/components/workTransitionMarker/workTransitionMarker";
import { gsapAnimation } from "@/lib/gsap";
import { haptic } from "@/lib/haptic";
import { playSfxClick } from "@/lib/playSfx";
import { inlineVars } from "@/lib/inlineVars";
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
  readonly videoSrc?: string;
  readonly what: string | React.ReactNode;
  readonly why: string | React.ReactNode;
  readonly how: string | React.ReactNode;
  readonly role: string | React.ReactNode;
  readonly date: string | React.ReactNode;
  readonly DemoURL?: string;
  readonly StoreURL?: string;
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
    videoSrc,
    what,
    why,
    how,
    role,
    date,
    DemoURL,
    StoreURL,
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
  const worksDemoURLRef = useRef(null);
  const worksBuyURLRef = useRef(null);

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
      worksDemoURLRef,
      worksBuyURLRef,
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
    gsapAnimation.inview(worksDemoURLRef);
    gsapAnimation.inview(worksBuyURLRef);
  }, []);

  return (
    <>
      <div
        ref={containerRef}
        className={clsx(container)}
        style={inlineVars({ [containerAspectRatio]: `${imageWidth}/${imageHeight}` })}
      >
        <div ref={parallaxRef} className={clsx(parallaxBox)}>
          {videoSrc ? (
            <video
              src={videoSrc}
              className={clsx(worksVideo)}
              aria-label={`${nameJa}の動画`}
              autoPlay
              muted
              playsInline
              loop
              poster={imageSrc}
              preload="auto"
            />
          ) : (
            <Image
              src={imageSrc}
              width={imageWidth}
              height={imageHeight}
              alt={nameJa}
              className={clsx(worksImage)}
              sizes={MAIN_VISUAL_SIZES}
              priority
            />
          )}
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
        <div className={clsx(worksLinkGroup)}>
          {DemoURL && (
            <div ref={worksDemoURLRef} className={clsx(worksDlItem)}>
              <dt
                className={clsx(roboto.className, worksDt)}
              >{`${StoreURL ? "Demo" : "URL"} :`}</dt>
              <dd className={clsx(worksDd)}>
                <Link
                  href={DemoURL}
                  className={clsx(roboto.className, worksLink, getUrlLinkClassName(DemoURL))}
                  rel="noopener noreferrer"
                  target="_blank"
                  onClick={() => {
                    playSfxClick();
                    haptic();
                  }}
                >
                  {DemoURL}
                </Link>
              </dd>
            </div>
          )}
          {StoreURL && (
            <div ref={worksBuyURLRef} className={clsx(worksDlItem)}>
              <dt className={clsx(roboto.className, worksDt)}>Store :</dt>
              <dd className={clsx(worksDd)}>
                <Link
                  href={StoreURL}
                  className={clsx(roboto.className, worksLink, getUrlLinkClassName(StoreURL))}
                  rel="noopener noreferrer"
                  target="_blank"
                  onClick={() => {
                    playSfxClick();
                    haptic();
                  }}
                >
                  {StoreURL}
                </Link>
              </dd>
            </div>
          )}
        </div>
      </dl>
    </>
  );
}
