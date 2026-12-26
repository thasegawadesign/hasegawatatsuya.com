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
              nameJa="Visionスクロールスナップ"
              nameEn="Vision Scroll Snap"
              nameJaNode={
                <>
                  Vision
                  <br />
                  スクロールスナップ
                </>
              }
              imageSrc="/images/mockups/vision-scroll-snap-mockup.avif"
              imageWidth={6000}
              imageHeight={4500}
              videoSrc="/videos/mockups/vision-scroll-snap-mockup.mp4"
              what="画像を全画面表示してスクロールスナップで切り替えるサンプル"
              why="スクロールスナップに興味を持ったのがきっかけです。スクロールは連続的なのに、画像は1枚ずつ離散的に切り替わる。その両方の性質をあわせ持つインタラクションが面白く、挙動を試すフロントエンド練習として制作しました。"
              how={
                <>
                  JavaScriptに頼らず、CSSのスクロールスナップだけで切り替えています。スクロールを途中で止めても、画像は必ず画面いっぱいに収まります。一気にスクロールしても1枚ずつ止まるようにして、どの画像もしっかり見せる構成にしました。
                </>
              }
              role={<>Frontend Development</>}
              date="2026.3"
              DemoURL="https://www.vision-scroll-snap.vegetworks.com/"
            />
          </main>
          <Footer />
        </Glass>
        <BackToIndex />
      </div>
    </>
  );
}
