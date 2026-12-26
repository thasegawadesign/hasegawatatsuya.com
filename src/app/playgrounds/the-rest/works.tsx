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
              nameJa="The Rest."
              nameEn="The Rest."
              nameJaNode={<>僕は休憩するよ。</>}
              imageSrc="/images/mockups/the-rest-mockup.avif"
              imageWidth={4096}
              imageHeight={3072}
              what="誰もいない草原に、オレンジのソファがひとつだけ。歩いて会いに行ける、インタラクティブな3D空間です。"
              why="休息に使えそうな場所でありながら、奇妙な空間にもしたいという意図があります。人のいない草原にソファをひとつ置くことで、どこか落ち着かない感覚が同居します。"
              how={
                <>
                  爽やかな草原に象徴的なオレンジのソファを置いた奇妙な世界観を目指しました。環境が素朴なのはソファに目が向くようにするためで、曇り空が奇妙さを演出しています。草原も見ようによっては果てしなく無限に広がっていそうです。文字のない空間ではありますが、記号的な要素からは逃れられない人間世界を映しています。ソファは歩くのが面倒くさいギリギリの距離に置いたので、ダッシュもできるようにしました。
                  <br />
                  ソファのモデリングは初めてでした。形状や布の質感は、愛着が持てるか持てないかどちらとも取れるラインを攻めました。
                  <br />
                  実装の多くはコーディングエージェントとの往復で進めています。Three.js
                  Journeyで基礎を押さえた上で、具体的に形にしていく作業はAIを活用し、これまでの常識ではスピード違反になるような速さで進めました。
                </>
              }
              role={
                <>
                  Web Design,
                  <br />
                  Frontend Development,
                  <br />
                  3D Modeling
                </>
              }
              date="2026.9"
              DemoURL="https://www.the-rest.vegetworks.com/"
            />
          </main>
          <Footer />
        </Glass>
        <BackToIndex />
      </div>
    </>
  );
}
