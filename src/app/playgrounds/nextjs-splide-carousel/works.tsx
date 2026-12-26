import { glassBox } from "@/app/about/page.css";
import { main } from "@/app/works/works.css";
import BackToIndex from "@/components/backToIndex/backToIndex";
import WorksInfo from "@/components/experimental/worksInfo";
import Footer from "@/components/footer/footer";
import Glass from "@/components/glass/glass";
import Header from "@/components/header/header";
import clsx from "clsx";

export default function Works() {
  return (
    <>
      <div className={clsx(glassBox)}>
        <Glass>
          <Header />
          <main className={clsx(main)}>
            <WorksInfo
              nameJa="アクセシブルなSplideカルーセル"
              nameEn="Accessible Splide Carousel"
              nameJaNode={
                <>
                  アクセシブルな
                  <br />
                  Splideカルーセル
                </>
              }
              imageSrc="/images/mockups/nextjs-splide-carousel-mockup.avif"
              imageWidth={6000}
              imageHeight={4500}
              videoSrc="/videos/mockups/nextjs-splide-carousel-mockup.mp4"
              what="アクセシビリティに配慮したSplideカルーセルのプロトタイプ"
              why="デスクトップでの操作性と、アクセシビリティの両立を目指して制作しました。"
              how={
                <>
                  もっともこだわったのはデスクトップでの操作性です。イージングを細かく調整し、スライドが滑らかに動いて静かに止まるようにしました。端まで進んだときも矢印ボタンはすぐに無効にせず、ゆったりと間をおいて切り替えることで使う人を急かさないようにしています。マウスの移動距離が大きくなりすぎるドラッグ操作は、デスクトップではあえてなくしました。
                </>
              }
              role={
                <>
                  Web Design,
                  <br />
                  Frontend Development
                </>
              }
              date="2025.11"
              DemoURL="https://nextjs-splide-carousel.vegetworks.com/"
            />
          </main>
          <Footer />
        </Glass>
        <BackToIndex />
      </div>
    </>
  );
}
