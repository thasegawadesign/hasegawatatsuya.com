"use client";

import {
  aboutSection,
  address,
  contactSection,
  description,
  descriptionLead,
  emailButton,
  emailButtonHover,
  emailTextBox,
  emailTextRotateFront,
  emailTextRotateTop,
  line,
  main,
  motionDiv,
  name,
  nameInitialH,
  nameInitialT,
  nameTight,
  nameTighter,
  nameTightLeft,
  nameWide,
  profileContent,
  profileImage,
  profileImageContainer,
  profileImageWrapper,
  profileLink,
  profileLinkBox,
  profileLinkIcon,
  profileLinkIconMail,
  profileMore,
  profileName,
  profileOccupation,
  profileSection,
  profileTextBox,
  sectionHeading,
  worksSection,
} from "@/components/main/home/main.css";
import { morphProfilePhotoWithTransform } from "@/lib/profilePhotoTransition";
import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import { FaGithub } from "react-icons/fa";
import { FaFacebook, FaXTwitter } from "react-icons/fa6";
import { IoMail } from "react-icons/io5";

import { cormorant, roboto } from "@/app/fonts";
import FeaturedList from "@/components/featuredList/featuredList";
import PlayfulText from "@/components/playfulText/playfulText";
import { punchline } from "@/components/playfulText/playfulText.css";
import PlaygroundsList from "@/components/playgroundsList/playgroundsList";
import ToolsList from "@/components/toolsList/toolsList";
import Tooltip from "@/components/tooltip/tooltip";
import WorksList from "@/components/worksList/worksList";
import { EMAIL, FACEBOOK, GITHUB, NOTE, X } from "@/constants/constants";
import { useClipboard } from "@/hooks/useClipboard";
import { triggerLiquidShockwave } from "@/lib/liquidShockwave";
import { gsapAnimation } from "@/lib/gsap";
import { haptic } from "@/lib/haptic";
import { playSfxClick, playSfxSuccess } from "@/lib/playSfx";
import {
  ABOUT_PHOTO_SRC,
  PROFILE_PHOTO_TRANSITION_NAME,
  preloadAboutPhoto,
} from "@/lib/preloadAboutPhoto";
import { desktopBr, mobileBr } from "@/styles/styles.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState, ViewTransition, type MouseEvent } from "react";

export default function Main() {
  const [emailCopied, setEmailCopied] = useState(false);
  const emailCopyLockRef = useRef(false);
  const emailCopiedResetTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [emailHovered, setEmailHovered] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);

  const descriptionRef = useRef(null);
  const profileRef = useRef(null);
  const profileImageContainerRef = useRef(null);
  const profileImageParallaxRef = useRef(null);
  const contactRef = useRef<HTMLButtonElement>(null);

  const { copy } = useClipboard();

  const handleEmailClick = async (ev: MouseEvent<HTMLButtonElement>) => {
    if (emailCopyLockRef.current) return;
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

  const handleEmailHover = async () => {
    setTimeout(() => {
      setEmailHovered(true);
    }, 300);
  };

  const handleEmailFocus = async () => {
    setTimeout(() => {
      setEmailFocused(true);
    }, 300);
  };

  const handleEmailBlur = async () => {
    setTimeout(() => {
      setEmailFocused(false);
    }, 300);
  };

  const handleEmailLeave = async () => {
    if (emailCopiedResetTimeoutRef.current) {
      clearTimeout(emailCopiedResetTimeoutRef.current);
      emailCopiedResetTimeoutRef.current = null;
    }
    emailCopyLockRef.current = false;
    setEmailCopied(false);

    setTimeout(() => {
      setEmailHovered(false);
      setEmailFocused(false);
    }, 300);
  };

  const getLabel = () => {
    if (emailCopied) return "Email Copied!";
    if (emailHovered) return "Copy Email";
    if (emailFocused) return "Copy Email";
    return EMAIL;
  };

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const parallax = gsapAnimation.parallaxRange(
      profileImageContainerRef,
      profileImageParallaxRef,
      20,
    );

    const ctx = gsap.context(() => {
      gsapAnimation.inview(descriptionRef);
      gsapAnimation.inview(profileRef);
      // ボタンに回転が残ると、中の立体テキストが潰れる
      gsapAnimation.inview(contactRef, { clearTransform: true });
    });

    const refresh = () => ScrollTrigger.refresh();
    const raf = requestAnimationFrame(refresh);
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) refresh();
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      ctx.revert();
      parallax.revert();
    };
  }, []);

  return (
    <>
      <main className={clsx(main)}>
        <h1 className={clsx(cormorant.className, name)}>
          <span className={clsx(nameInitialT)}>T</span>a<span className={clsx(nameWide)}>t</span>
          <span className={clsx(nameTighter)}>s</span>
          <span className={clsx(nameWide)}>u</span>
          ya
          <br />
          <span className={clsx(nameInitialH)}>H</span>
          <span className={clsx(nameWide)}>as</span>
          <span className={clsx(nameTight, nameTightLeft)}>e</span>
          <span className={clsx(nameWide)}>ga</span>
          <span className={clsx(nameTightLeft)}>w</span>a
        </h1>
        <div className={clsx(line)}></div>
        <section id="about" className={clsx(aboutSection)}>
          <h2 className={clsx(roboto.className, sectionHeading)}>About</h2>
          <p ref={descriptionRef} className={clsx(description)}>
            <span className={descriptionLead}>
              Webデザイナー、
              <br className={mobileBr} />
              フロントエンドエンジニア <br className={mobileBr} />
            </span>
            長谷川 達也の
            <br className={mobileBr} />
            ポートフォリオです。
            <br className={mobileBr} />
            何度でも触れたくなる
            <br className={mobileBr} />
            <br className={clsx(desktopBr)} />
            インタフェースを探求しています。
            <br className={mobileBr} />
            指先から生まれたものが
            <br className={mobileBr} />
            <br className={clsx(desktopBr)} />
            手触りに変わる感動が、
            <br className={mobileBr} />
            学び始めた日からの原動力です。
            <PlayfulText
              text="インタラクション大好き。"
              variant="lift"
              className={punchline}
              autoPlayDelay={350}
            />
            <PlayfulText text="触り心地 届けます。" variant="deliver" className={punchline} />
          </p>
          <section className={profileSection} ref={profileRef}>
            <div className={clsx(profileContent)}>
              <div className={clsx(profileTextBox)}>
                <h3 className={clsx(roboto.className, profileName)}>Tatsuya Hasegawa</h3>
                <p className={clsx(roboto.className, profileOccupation)}>
                  Web Designer | Frontend Developer
                </p>
              </div>
              <ul className={clsx(profileLinkBox)}>
                <li>
                  <Link
                    href={GITHUB}
                    className={clsx(profileLink)}
                    aria-label="GitHub"
                    rel="noopener noreferrer"
                    target="_blank"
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
                    className={clsx(profileLink)}
                    aria-label="X"
                    rel="noopener noreferrer"
                    target="_blank"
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
                    className={clsx(profileLink)}
                    aria-label="Facebook"
                    rel="noopener noreferrer"
                    target="_blank"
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
                    className={clsx(profileLink)}
                    aria-label="note"
                    rel="noopener noreferrer"
                    target="_blank"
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
              <Link
                href={"/about"}
                className={clsx(roboto.className, profileMore)}
                onClick={() => {
                  playSfxClick();
                  haptic();
                }}
                onMouseEnter={preloadAboutPhoto}
                onTouchStart={preloadAboutPhoto}
                onFocus={preloadAboutPhoto}
              >
                More
              </Link>
            </div>
            <div className={clsx(profileImageWrapper)}>
              <ViewTransition
                name={PROFILE_PHOTO_TRANSITION_NAME}
                share="auto"
                default="none"
                onShare={morphProfilePhotoWithTransform}
              >
                <div ref={profileImageContainerRef} className={clsx(profileImageContainer)}>
                  <div ref={profileImageParallaxRef} className={clsx(motionDiv)}>
                    <Image
                      src={ABOUT_PHOTO_SRC}
                      alt="長谷川達也"
                      className={clsx(profileImage)}
                      fill
                      sizes="(max-width: 639px) 120px, (max-width: 767px) 150px, (max-width: 1023px) 170px, (max-width: 1279px) 180px, (max-width: 1535px) 200px, 208px"
                    />
                  </div>
                </div>
              </ViewTransition>
            </div>
          </section>
        </section>
        <section id="picks" className={clsx(worksSection)}>
          <h2 className={clsx(roboto.className, sectionHeading)}>Picks</h2>
          <FeaturedList />
        </section>
        <section id="works" className={clsx(worksSection)}>
          <h2 className={clsx(roboto.className, sectionHeading)}>Works</h2>
          <WorksList />
        </section>
        <section id="tools" className={clsx(worksSection)}>
          <h2 className={clsx(roboto.className, sectionHeading)}>Tools</h2>
          <ToolsList />
        </section>
        <section id="play" className={clsx(worksSection)}>
          <h2 className={clsx(roboto.className, sectionHeading)}>Play</h2>
          <PlaygroundsList />
        </section>
        <section id="contact" className={clsx(contactSection)}>
          <h2 className={clsx(roboto.className, sectionHeading)}>Contact</h2>
          <address className={clsx(address)}>
            <button
              className={clsx(emailButton)}
              ref={contactRef}
              onClick={(ev) => {
                void handleEmailClick(ev);
              }}
              onFocus={handleEmailFocus}
              onBlur={handleEmailBlur}
              onMouseEnter={handleEmailHover}
              onMouseLeave={handleEmailLeave}
              onTouchStart={handleEmailHover}
              onTouchEnd={handleEmailLeave}
            >
              <div className={clsx(emailTextBox)}>
                <span
                  aria-hidden="true"
                  className={clsx(roboto.className, emailTextRotateTop, {
                    [emailButtonHover]: emailCopied || emailHovered || emailFocused,
                  })}
                >
                  {getLabel()}
                </span>
                <span
                  className={clsx(roboto.className, emailTextRotateFront, {
                    [emailButtonHover]: emailCopied || emailHovered || emailFocused,
                  })}
                >
                  {getLabel()}
                </span>
              </div>
            </button>
          </address>
        </section>
      </main>
    </>
  );
}
