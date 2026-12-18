import { getImageProps } from "next/image";
import { preload } from "react-dom";

export const MAIN_VISUAL_SIZES =
  "(max-width: 639px) 98vw, (max-width: 767px) 96vw, (max-width: 1279px) 92vw, (max-width: 1535px) 86vw, min(88vw, 1400px)";

export const preloadNextPageMainVisual = (path: string, width: number, height: number) => {
  const {
    props: { src, srcSet, sizes },
  } = getImageProps({
    src: path,
    alt: "",
    width: width,
    height: height,
    sizes: MAIN_VISUAL_SIZES,
  });

  if (srcSet) {
    preload(src, {
      as: "image",
      imageSrcSet: srcSet,
      imageSizes: sizes,
    });
  } else {
    preload(src, {
      as: "image",
    });
  }
};
