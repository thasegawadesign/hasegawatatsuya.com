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
              nameJa="自動再生カルーセル"
              nameEn="Auto playing carousel"
              nameJaNode={<>自動再生カルーセル</>}
              imageSrc="/images/mockups/auto-playing-carousel-mockup.avif"
              imageWidth={6000}
              imageHeight={4500}
              videoSrc="/videos/mockups/auto-playing-carousel-mockup.mp4"
              what="ファーストビューで自動再生するカルーセルのプロトタイプ"
              why="整備・メンテナンス企業のサイトを想定し、ヒーロー画像を自動再生するカルーセルのプロトタイプを制作しました。目を引くことと、誰でも無理なく使えることの両立を目指しています。"
              how={
                <>
                  自動再生は目を引く一方で、見る人によっては速すぎたり気が散ったりします。そこでいつでも止められる一時停止ボタンを置き、次の切り替えまでの時間をボタンのまわりの線で示しました。スクリーンリーダーでは「1枚目
                  / 3枚目」「自動再生中」のように、スライドの位置と再生状態が読み上げられます。
                </>
              }
              role={
                <>
                  Web Design,
                  <br />
                  Frontend Development
                </>
              }
              date="2026.6"
              DemoURL="https://www.auto-playing-carousel.vegetworks.com/"
            />
          </main>
          <Footer />
        </Glass>
        <BackToIndex />
      </div>
    </>
  );
}
