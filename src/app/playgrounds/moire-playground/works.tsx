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
              nameJa="モアレパターン"
              nameEn="Moiré Pattern Playground"
              nameJaNode={<>モアレパターン</>}
              imageSrc="/images/mockups/moire-playground-mockup.avif"
              imageWidth={6000}
              imageHeight={4500}
              videoSrc="/videos/mockups/moire-playground-mockup.mp4"
              what="モアレパターンのプレイグラウンド"
              why="Three.js Journeyのコースを受講中に興味を持ったモアレパターンを実装しました。参考：https://threejs-journey.com/"
              how={
                <>
                  立方体の表面に、細かいチェッカーボード模様のテクスチャを繰り返し配置しています。模様が画面の画素より細かくなると両者がずれて重なり、描いていないはずの波のような模様が表れます。ドラッグで向きを変えたりスクロールで大きさを変えたりすると、そのたびに波の形も変わります。
                </>
              }
              role={<>Frontend Development</>}
              date="2026.3"
              DemoURL="https://www.moire-playground.vegetworks.com/"
            />
          </main>
          <Footer />
        </Glass>
        <BackToIndex />
      </div>
    </>
  );
}
