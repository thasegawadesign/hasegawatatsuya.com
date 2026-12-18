"use client";

import { cormorant } from "@/app/fonts";
import {
  aboutHero,
  certifications,
  certificationsSection,
  contributions,
  contributionsSection,
  description,
  event,
  history,
  historySection,
  line,
  main,
  nameBox,
  nameEn,
  nameJa,
  occupation,
  occupationContainer,
  photo,
  photoBox,
  photoMagic,
  photoMagicInner,
  profileLink,
  profileLinkBox,
  profileLinkIcon,
  profileLinkIconMail,
  section,
  sectionHeading,
  smBr,
  wideBr,
  tilt,
  year,
} from "@/components/main/about/main.css";
import PlayfulText from "@/components/playfulText/playfulText";
import Tooltip from "@/components/tooltip/tooltip";
import TypingName from "@/components/typingName/typingName";
import { EMAIL, FACEBOOK, GITHUB, NOTE, X } from "@/constants/constants";
import { useClipboard } from "@/hooks/useClipboard";
import { triggerLiquidShockwave } from "@/lib/liquidShockwave";
import { gsapAnimation } from "@/lib/gsap";
import { haptic } from "@/lib/haptic";
import { playSfxClick, playSfxSuccess } from "@/lib/playSfx";
import {
  ABOUT_PHOTO_HEIGHT,
  ABOUT_PHOTO_SIZES,
  ABOUT_PHOTO_SRC,
  ABOUT_PHOTO_WIDTH,
  PROFILE_PHOTO_TRANSITION_NAME,
} from "@/lib/preloadAboutPhoto";
import { morphProfilePhotoWithTransform } from "@/lib/profilePhotoTransition";
import clsx from "clsx";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  ViewTransition,
  type MouseEvent,
} from "react";
import { FaGithub } from "react-icons/fa";
import { FaFacebook, FaXTwitter } from "react-icons/fa6";
import { IoMail } from "react-icons/io5";

const TILT_MAX_ANGLE = 6;

export default function Main() {
  const [emailCopied, setEmailCopied] = useState(false);
  const tiltRef = useRef<HTMLDivElement>(null);
  const photoMagicRef = useRef<HTMLDivElement>(null);
  const photoOffscreenRef = useRef(false);
  const profileLinkBoxRef = useRef<HTMLUListElement>(null);
  const occupationRef = useRef(null);
  const descriptionRef = useRef(null);
  const valueRef = useRef(null);
  const historyRef = useRef(null);
  const certificationsRef = useRef(null);
  const contributionsRef = useRef(null);
  const emailCopyLockRef = useRef(false);
  const emailCopiedResetTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { copy } = useClipboard();

  const handleEmailClick = async (ev: MouseEvent<HTMLButtonElement>) => {
    if (emailCopyLockRef.current || emailCopied) return;
    emailCopyLockRef.current = true;
    triggerLiquidShockwave(ev.clientX, ev.clientY);
    playSfxSuccess();
    haptic();
    if (!(await copy(EMAIL))) {
      emailCopyLockRef.current = false;
      return;
    }
    setEmailCopied(true);

    if (emailCopiedResetTimeoutRef.current) {
      clearTimeout(emailCopiedResetTimeoutRef.current);
    }
    emailCopiedResetTimeoutRef.current = setTimeout(() => {
      setEmailCopied(false);
      emailCopyLockRef.current = false;
      emailCopiedResetTimeoutRef.current = null;
    }, 2000);
  };

  useEffect(() => {
    const el = tiltRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 640px)", () => {
      gsap.set(el, { transformPerspective: 800 });
      const vars = { duration: 0.8, ease: "power3.out" };
      const toRotationX = gsap.quickTo(el, "rotationX", vars);
      const toRotationY = gsap.quickTo(el, "rotationY", vars);

      const onPointerMove = (e: PointerEvent) => {
        if (photoOffscreenRef.current) return;
        const ratioX = (e.clientX / window.innerWidth) * 2 - 1;
        const ratioY = (e.clientY / window.innerHeight) * 2 - 1;
        toRotationX(ratioY * TILT_MAX_ANGLE);
        toRotationY(-ratioX * TILT_MAX_ANGLE);
      };

      window.addEventListener("pointermove", onPointerMove);
      return () => window.removeEventListener("pointermove", onPointerMove);
    });

    return () => mm.revert();
  }, []);

  useEffect(() => {
    const el = photoMagicRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const offscreen = !entries[entries.length - 1].isIntersecting;
        photoOffscreenRef.current = offscreen;
        el.toggleAttribute("data-offscreen", offscreen);
      },
      { rootMargin: "120px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // View Transition 中の React は useEffect を遷移の終わりまで遅らせる
  useLayoutEffect(() => {
    const ctx = gsapAnimation.enter(profileLinkBoxRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    gsapAnimation.inview(occupationRef);
    gsapAnimation.inview(descriptionRef);
    gsapAnimation.inview(valueRef);
    gsapAnimation.inview(historyRef);
    gsapAnimation.inview(certificationsRef);
    gsapAnimation.inview(contributionsRef);
  }, []);

  return (
    <>
      <main className={clsx(main)}>
        <section className={clsx(aboutHero)}>
          <h1 className={nameBox}>
            <TypingName jaClassName={nameJa} enClassName={clsx(cormorant.className, nameEn)} />
          </h1>
          <div ref={tiltRef} className={clsx(tilt)}>
            <ViewTransition
              name={PROFILE_PHOTO_TRANSITION_NAME}
              share="auto"
              default="none"
              onShare={morphProfilePhotoWithTransform}
            >
              <div className={clsx(photoBox)}>
                <div ref={photoMagicRef} className={clsx(photoMagic)}>
                  <div className={clsx(photoMagicInner)}>
                    <Image
                      src={ABOUT_PHOTO_SRC}
                      width={ABOUT_PHOTO_WIDTH}
                      height={ABOUT_PHOTO_HEIGHT}
                      sizes={ABOUT_PHOTO_SIZES}
                      alt="長谷川達也"
                      className={clsx(photo)}
                      priority
                    />
                  </div>
                </div>
              </div>
            </ViewTransition>
          </div>
        </section>
        <ul ref={profileLinkBoxRef} className={clsx(profileLinkBox)}>
          <li>
            <Link
              href={GITHUB}
              aria-label="GitHub"
              rel="noopener noreferrer"
              target="_blank"
              className={clsx(profileLink)}
              onClick={() => {
                playSfxClick();
                haptic();
              }}
            >
              <FaGithub className={clsx(profileLinkIcon)} />
            </Link>
          </li>
          <li>
            <Link
              href={X}
              aria-label="X"
              rel="noopener noreferrer"
              target="_blank"
              className={clsx(profileLink)}
              onClick={() => {
                playSfxClick();
                haptic();
              }}
            >
              <FaXTwitter className={clsx(profileLinkIcon)} />
            </Link>
          </li>
          <li>
            <Link
              href={FACEBOOK}
              aria-label="Facebook"
              rel="noopener noreferrer"
              target="_blank"
              className={clsx(profileLink)}
              onClick={() => {
                playSfxClick();
                haptic();
              }}
            >
              <FaFacebook className={clsx(profileLinkIcon)} />
            </Link>
          </li>
          <li>
            <Link
              href={NOTE}
              aria-label="note"
              rel="noopener noreferrer"
              target="_blank"
              className={clsx(profileLink)}
              onClick={() => {
                playSfxClick();
                haptic();
              }}
            >
              <Image
                src="/images/icons/note-icon.svg"
                width={28}
                height={28}
                alt="note"
                className={clsx(profileLinkIcon)}
              />
            </Link>
          </li>
          <li>
            <Tooltip
              content="Copy Email"
              side="bottom"
              announcement={emailCopied ? "Email Copied!" : ""}
            >
              <button
                aria-label="Copy Email"
                className={clsx(profileLink)}
                onClick={(ev) => {
                  void handleEmailClick(ev);
                }}
              >
                <IoMail className={clsx(profileLinkIcon, profileLinkIconMail)} />
              </button>
            </Tooltip>
          </li>
        </ul>
        <div className={clsx(line)}></div>
        <section className={clsx(occupationContainer)}>
          <h2 ref={occupationRef} className={clsx(cormorant.className, occupation)}>
            <PlayfulText text="Web Design," variant="track" autoPlayDelay={350} />
            <br />
            <PlayfulText text="Frontend Development" variant="type" autoPlayDelay={800} />
          </h2>
          <p ref={descriptionRef} className={clsx(description)}>
            2001年生まれ、放送大学在学中。
            <br />
            <PlayfulText text="趣味は散歩。" variant="walk" />
            <br />
            <PlayfulText text="無為自然" variant="drift" />
            でありながら、
            <br className={smBr} />
            有用で
            <PlayfulText text="美しく" variant="sheen" />、
            <br />
            <PlayfulText text="生命力あふれるものを" variant="breathe" />
            <br />
            「<PlayfulText text="自在" variant="free" />
            」に創れる状態を目指して、
            <br />
            Webについて
            <PlayfulText text="探求" variant="magnify" />
            しています。
            <br />
            <PlayfulText text="クリエイティブワーク" variant="untangle" />、
            <br />
            <PlayfulText text="モノづくり" variant="carve" />
            の
            <PlayfulText text="達人" variant="strike" />
            に成ります。
          </p>
          <p ref={valueRef} className={clsx(description)}>
            <PlayfulText text="インタラクティブなWeb空間" variant="web" />
            を
            <br />
            構築していく過程では、
            <br />
            <PlayfulText text={"触れたときの感触に\u200b何度も立ち返ります。"} variant="press" />
            <br />
            <PlayfulText text={"情報設計・デザイン・\u200bコーディング"} variant="unite" />
            を
            <br />
            一体で進めながら、
            <br />
            <PlayfulText text="アクセシビリティ" variant="open" />・
            <br className={smBr} />
            <PlayfulText text="ユーザビリティ" variant="key" />・
            <PlayfulText text="審美性" variant="discern" />・
            <br />
            <PlayfulText text="セキュリティ" variant="lock" />・
            <PlayfulText text="パフォーマンス" variant="dash" />・
            <br />
            <PlayfulText text="堅牢性" variant="firm" />・ 保守性など
            <br />
            Webに求められる性質を
            <br />
            <PlayfulText text="認知・構造・表現・技術" variant="facets" />
            などの
            <br className={smBr} />
            観点から捉えて
            <br />
            <PlayfulText text="設計・実装" variant="draft" />
            しています。
            <br />
            <PlayfulText text="一つひとつのピースを、" variant="piece" />
            <br />
            自分の手で繋ぎたいと
            <br className={smBr} />
            思っています。
            <br />
            Webサイトは、
            <br />
            社会と情報空間の
            <br className={smBr} />
            <PlayfulText text="インタフェース" variant="join" />
            です。
            <br />
            その内部構造は
            <PlayfulText text="堅牢" variant="firm" />
            に、
            <br />
            触れる面は
            <PlayfulText text="心地よく" variant="cushion" />。
            <br />
            <PlayfulText text={"失敗に気づけば、\u200b何度でも壊します。"} variant="break" />
            <br />
            公開後も、
            <br />
            <PlayfulText text="環境の変化に応答しながら" variant="sway" />
            <br />
            <PlayfulText text="手入れを続け" variant="tend" />、
            <br />
            <PlayfulText text={"揺すりながら\u200b安定させていきます。"} variant="steady" />
            <br />
            その先に、
            <br className={smBr} />
            <PlayfulText text="空間コンピューティング" variant="place" />
            や
            <br />
            <PlayfulText text="没入型体験" variant="dive" />
            など、
            <br className={wideBr} />
            新しい
            <br className={smBr} />
            <PlayfulText text="ヒューマンインタフェース" variant="respond" />
            への
            <br />
            応用も視野に入れています。
          </p>
          <section ref={historyRef} className={clsx(section, historySection)}>
            <h3 className={clsx(sectionHeading)}>Experience</h3>
            <dl className={clsx(history)}>
              <div>
                <dt className={clsx(year)}>2020–2024</dt>
                <dd className={clsx(event)}>ECCコンピュータ専門学校（中退）</dd>
              </div>
              <div>
                <dt className={clsx(year)}>2022–2026</dt>
                <dd className={clsx(event)}>株式会社Univearth（業務委託）</dd>
              </div>
              <div>
                <dt className={clsx(year)}>2025–現在</dt>
                <dd className={clsx(event)}>放送大学（在学中）</dd>
              </div>
              <div>
                <dt className={clsx(year)}>2026–現在</dt>
                <dd className={clsx(event)}>株式会社U-ZERO（業務委託）</dd>
              </div>
            </dl>
          </section>
          <section ref={certificationsRef} className={clsx(section, certificationsSection)}>
            <h3 className={clsx(sectionHeading)}>Certifications</h3>
            <dl className={clsx(certifications)}>
              <div>
                <dt className={clsx(year)}>2021.8</dt>
                <dd className={clsx(event)}>色彩検定2級 合格</dd>
              </div>
              <div>
                <dt className={clsx(year)}>2024.1</dt>
                <dd className={clsx(event)}>基本情報技術者試験 合格</dd>
              </div>
              <div>
                <dt className={clsx(year)}>2025.4</dt>
                <dd className={clsx(event)}>応用情報技術者試験 合格</dd>
              </div>
              <div>
                <dt className={clsx(year)}>2026.9</dt>
                <dd className={clsx(event)}>G検定 #5 合格</dd>
              </div>
            </dl>
          </section>
          <section ref={contributionsRef} className={clsx(section, contributionsSection)}>
            <h3 className={clsx(sectionHeading)}>OSS Contributions</h3>
            <dl className={clsx(contributions)}>
              <div>
                <dt className={clsx(year)}>2026.3</dt>
                <dd className={clsx(event)}>
                  OJPP（Open Japan Politech Platform）
                  <br />
                  ファビコンを追加
                </dd>
              </div>
            </dl>
          </section>
        </section>
      </main>
    </>
  );
}
