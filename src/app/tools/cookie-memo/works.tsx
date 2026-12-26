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
              nameJa="Cookieメモ"
              nameEn="Cookie Memo"
              nameJaNode={<>Cookieメモ</>}
              imageSrc="/images/mockups/cookie-memo-mockup.avif"
              imageWidth={4096}
              imageHeight={3072}
              what="フォルダで整理できて、保存すると「チン♪」と鳴るちょっと楽しいメモ帳"
              why="日常のメモをもっと気軽に楽しく書けるアプリが欲しかったのが制作のきっかけです。コンピュータに馴染みがない人にも、書いて保存するだけで小さな達成感が得られる体験を届けたくて制作しました。"
              how={
                <>
                  保存時の「チン♪」は、クッキーができあがるオーブンの音をイメージしました。コンピュータに馴染みがない人でもすぐ使えるように、ログインなしで書き始められるようにしています。メモはフォルダで整理でき、ログインするとクラウドにも保存されます。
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
              date="2026.5"
              DemoURL="https://www.cookie-memo.com/"
            />
          </main>
          <Footer />
        </Glass>
        <BackToIndex />
      </div>
    </>
  );
}
