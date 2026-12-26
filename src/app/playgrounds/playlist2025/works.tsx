import { glassBox } from "@/app/about/page.css";
import { main } from "@/app/works/works.css";
import BackToIndex from "@/components/backToIndex/backToIndex";
import Footer from "@/components/footer/footer";
import Glass from "@/components/glass/glass";
import Header from "@/components/header/header";
import WorksInfo from "@/components/works/worksInfo";
import clsx from "clsx";

export default function Works() {
  return (
    <>
      <div className={clsx(glassBox)}>
        <Glass>
          <Header />
          <main className={clsx(main)}>
            <WorksInfo
              nameJa="プレイリスト2025"
              nameEn="PLAYLIST2025"
              nameJaNode={<>プレイリスト2025</>}
              nameEnNode={
                <>
                  PLAYLIST
                  <br />
                  2025
                </>
              }
              imageSrc="/images/mockups/playlist2025-mockup.avif"
              imageWidth={4000}
              imageHeight={3000}
              what="音楽配信サービスのプレイリストカバー画像2025"
              why={
                <>
                  私が利用している音楽配信サービスではプレイリストカバー画像が自動で生成されますが、せっかくなら自分でデザインしてみたいと思ったことが制作のきっかけです。
                </>
              }
              how={
                <>
                  日本流行色協会（JAFCA）が発表した2025年のテーマカラー「ホライゾングリーン」を採用しました。空の青と海のエメラルドグリーンが溶け合う水平線のような色です。背景にはカセットテープやラジオなどのイラストをあしらい、音楽鑑賞のシーンに馴染む心地よさとリラックス感を表現しています。
                </>
              }
              role="Visual Design"
              date="2025.1"
            />
          </main>
          <Footer />
        </Glass>
        <BackToIndex />
      </div>
    </>
  );
}
