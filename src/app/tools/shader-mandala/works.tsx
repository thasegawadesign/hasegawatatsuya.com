import { glassBox } from "@/app/about/page.css";
import { main } from "@/app/tools/tools.css";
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
              nameJa="シェーダー曼荼羅 目標達成シート"
              nameEn="Shader Mandala"
              nameJaNode={<>シェーダー曼荼羅 目標達成シート</>}
              imageSrc="/images/mockups/shader-mandala-mockup.avif"
              imageWidth={6000}
              imageHeight={4500}
              what="金剛界曼荼羅をかたどった目標達成シート。九会と呼ばれる9つの場に目標の言葉を置くと、宝珠に光が宿り、曼荼羅全体がぬるりと呼吸します。"
              why="毎日、目標を確認する場が欲しかったのが制作のきっかけです。書いて終わりのリストではなく、置いた言葉が光として残り、曼荼羅が静かにうねる体験として表現しました。"
              how={
                <>
                  九会の構成をWebGPU上に再構築し、金線の幾何と粘性のある光をWGSLシェーダーで実装しました。入力と描画をリアルタイムで連動させ、言葉を置いた手触りがそのまま曼荼羅の動きに表れるようにしています。
                </>
              }
              role={
                <>
                  Web Design,
                  <br />
                  Frontend Development,
                  <br />
                  Backend Development
                </>
              }
              date="2026.6"
              DemoURL="https://www.shader-mandala.vegetworks.com/"
            />
          </main>
          <Footer />
        </Glass>
        <BackToIndex />
      </div>
    </>
  );
}
