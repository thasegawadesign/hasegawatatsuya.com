"use client";

import { isPlayingAudioAtom } from "@/atoms/isPlayingAudioAtom";
import {
  animationPaused,
  animationRunning,
  audioButton,
  audioButtonBox,
} from "@/components/audio/audioPlayer.css";
import Tooltip from "@/components/tooltip/tooltip";
import { useMagnetic } from "@/hooks/useMagnetic";
import { connectBgmAnalyser, setBgmPlaying } from "@/lib/bgmReactive";
import { getAudioInstance } from "@/lib/getAudioInstance";
import { haptic } from "@/lib/haptic";
import clsx from "clsx";
import { useAtom } from "jotai";
import { useCallback, useEffect, useRef } from "react";

function untilPlaying(audio: HTMLAudioElement) {
  return new Promise<void>((resolve) => {
    const done = () => {
      audio.removeEventListener("playing", done);
      audio.removeEventListener("pause", done);
      audio.removeEventListener("error", done);
      resolve();
    };
    audio.addEventListener("playing", done);
    audio.addEventListener("pause", done);
    audio.addEventListener("error", done);
  });
}

export default function AudioButton() {
  const [isPlayingAudio, setIsPlayingAudio] = useAtom(isPlayingAudioAtom);

  const bgmAudioRef = useRef<HTMLAudioElement | null>(null);
  const getBgmAudio = () => {
    if (!bgmAudioRef.current) {
      const audio = getAudioInstance("audio");
      audio.preload = "metadata";
      bgmAudioRef.current = audio;
    }
    return bgmAudioRef.current;
  };

  const audioButtonRef = useRef(null);
  const fadeIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isFadingRef = useRef(false);

  const magnetic = useMagnetic<HTMLDivElement>();

  const fadeIn = useCallback((audio: HTMLAudioElement, duration: number = 500) => {
    return new Promise<void>((resolve) => {
      if (isFadingRef.current) return resolve();

      isFadingRef.current = true;
      const startVolume = 0;
      const targetVolume = 1;
      const steps = 50;
      const stepDuration = duration / steps;
      const volumeStep = (targetVolume - startVolume) / steps;

      audio.volume = startVolume;
      let currentStep = 0;

      fadeIntervalRef.current = setInterval(() => {
        currentStep++;
        const newVolume = Math.min(startVolume + volumeStep * currentStep, targetVolume);
        audio.volume = newVolume;

        if (currentStep >= steps || newVolume >= targetVolume) {
          if (fadeIntervalRef.current) {
            clearInterval(fadeIntervalRef.current);
            fadeIntervalRef.current = null;
          }
          audio.volume = targetVolume;
          isFadingRef.current = false;
          resolve();
        }
      }, stepDuration);
    });
  }, []);

  const fadeOut = useCallback((audio: HTMLAudioElement, duration: number = 500) => {
    return new Promise<void>((resolve) => {
      if (isFadingRef.current) return resolve();

      isFadingRef.current = true;
      const startVolume = audio.volume;
      const targetVolume = 0;
      const steps = 50;
      const stepDuration = duration / steps;
      const volumeStep = (startVolume - targetVolume) / steps;

      let currentStep = 0;

      fadeIntervalRef.current = setInterval(() => {
        currentStep++;
        const newVolume = Math.max(startVolume - volumeStep * currentStep, targetVolume);
        audio.volume = newVolume;

        if (currentStep >= steps || newVolume <= targetVolume) {
          if (fadeIntervalRef.current) {
            clearInterval(fadeIntervalRef.current);
            fadeIntervalRef.current = null;
          }
          audio.volume = targetVolume;
          audio.pause();
          isFadingRef.current = false;
          resolve();
        }
      }, stepDuration);
    });
  }, []);

  useEffect(() => {
    const audioButton = audioButtonRef.current as unknown as HTMLButtonElement;

    const handleAudioButtonClick = async () => {
      if (isFadingRef.current) return;

      const audio = getBgmAudio();

      if (isPlayingAudio) {
        setIsPlayingAudio(false);
        await fadeOut(audio, 300);
      } else {
        audio.loop = true;
        audio.volume = 0;
        connectBgmAnalyser(audio);
        const playing = untilPlaying(audio);
        audio.play();
        setIsPlayingAudio(true);
        await playing;
        if (audio.paused) return;
        await fadeIn(audio, 300);
      }
    };

    if (audioButton) {
      audioButton.addEventListener("click", handleAudioButtonClick);
    }

    return () => {
      if (audioButton) {
        audioButton.removeEventListener("click", handleAudioButtonClick);
      }
    };
  }, [isPlayingAudio, setIsPlayingAudio, fadeIn, fadeOut]);

  useEffect(() => {
    setBgmPlaying(isPlayingAudio);
  }, [isPlayingAudio]);

  useEffect(() => {
    const audio = getBgmAudio();

    const handleVisibilityChange = async () => {
      if (document.hidden) {
        if (isPlayingAudio && !isFadingRef.current) {
          await fadeOut(audio, 200);
        }
      } else {
        if (isPlayingAudio && !isFadingRef.current) {
          audio.volume = 0;
          audio.play();
          await fadeIn(audio, 200);
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isPlayingAudio, fadeIn, fadeOut]);

  useEffect(() => {
    const audio = getBgmAudio();

    const playAudio = async () => {
      if (!audio || !isPlayingAudio) return;
      audio.currentTime = 0;
      audio.volume = 0;
      audio.play();
      await fadeIn(audio, 100);
    };

    audio.addEventListener("ended", playAudio);

    return () => {
      audio.removeEventListener("ended", playAudio);
    };
  }, [isPlayingAudio, fadeIn]);

  useEffect(() => {
    return () => {
      if (fadeIntervalRef.current) {
        clearInterval(fadeIntervalRef.current);
        fadeIntervalRef.current = null;
      }
      isFadingRef.current = false;
    };
  }, []);

  return (
    <div ref={magnetic.ref} className={clsx(audioButtonBox)} onClick={() => haptic()}>
      <Tooltip content={isPlayingAudio ? "Sound OFF" : "Sound ON"} side="top">
        <button
          ref={audioButtonRef}
          aria-label={isPlayingAudio ? "Sound OFF" : "Sound ON"}
          className={clsx(audioButton, isPlayingAudio ? animationRunning : animationPaused)}
          onPointerMove={magnetic.onPointerMove}
          onPointerLeave={magnetic.onPointerLeave}
        ></button>
      </Tooltip>
    </div>
  );
}
