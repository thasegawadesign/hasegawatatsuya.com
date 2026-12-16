"use client";

import {
  worksIcon,
  worksIconFrame,
  worksLink,
  worksLinkHovered,
} from "@/components/main/home/main.css";
import { addIconBreath, type IconBreath } from "@/lib/iconBreath";
import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import { type ComponentProps, useEffect, useRef, useState } from "react";

interface WorksIconLinkProps extends ComponentProps<typeof Link> {
  iconSrc: string;
}

export default function WorksIconLink({
  iconSrc,
  className,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  ...props
}: WorksIconLinkProps) {
  const [hovered, setHovered] = useState(false);
  const frameRef = useRef<HTMLSpanElement>(null);
  const breathRef = useRef<IconBreath | null>(null);

  useEffect(() => {
    if (!frameRef.current) return;
    const breath = addIconBreath(frameRef.current);
    breathRef.current = breath;
    return () => {
      breath?.remove();
      breathRef.current = null;
    };
  }, []);

  useEffect(() => {
    breathRef.current?.setHeld(hovered);
  }, [hovered]);

  return (
    <Link
      {...props}
      className={clsx(worksLink, hovered && worksLinkHovered, className)}
      onMouseEnter={(event) => {
        setHovered(true);
        onMouseEnter?.(event);
      }}
      onMouseLeave={(event) => {
        setHovered(false);
        onMouseLeave?.(event);
      }}
      onFocus={(event) => {
        setHovered(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setHovered(false);
        onBlur?.(event);
      }}
    >
      <span className={worksIconFrame} ref={frameRef}>
        <Image src={iconSrc} width={160} height={160} className={clsx(worksIcon)} alt="" />
      </span>
    </Link>
  );
}
