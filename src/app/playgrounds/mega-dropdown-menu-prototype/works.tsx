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
              nameJa="メガドロップダウンメニュー"
              nameEn="Mega Dropdown Menu"
              nameJaNode={
                <>
                  メガドロップダウン
                  <br />
                  メニュー
                </>
              }
              imageSrc="/images/mockups/mega-dropdown-menu-prototype-mockup.avif"
              imageWidth={6000}
              imageHeight={4500}
              videoSrc="/videos/mockups/mega-dropdown-menu-prototype-mockup.mp4"
              what="メガドロップダウンメニューのインタラクション検証プロトタイプ"
              why="コーポレートサイトのグローバルナビを想定し、メニューの開閉を検証するために制作しました。マウスでもキーボードでも扱いやすいことを重視しています。"
              how={
                <>
                  難しかったのは滑らかな開閉とキーボード操作の両立です。項目が多いのでデータ構造と開閉の状態管理を丁寧に組み立て、キーボードだけでも目的の項目をすぐに選べるようにしました。メニューが開くと背景に薄いレイヤーが重なり自然とメニューに目が向きます。
                </>
              }
              role={
                <>
                  Web Design,
                  <br />
                  Frontend Development
                </>
              }
              date="2025.10"
              DemoURL="https://www.mega-dropdown-menu-prototype.vegetworks.com/"
            />
          </main>
          <Footer />
        </Glass>
        <BackToIndex />
      </div>
    </>
  );
}
