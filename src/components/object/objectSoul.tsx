import { objectGrain } from "@/components/object/objectGrain.css";
import {
  soulBody,
  soulEdge,
  soulHeart,
  soulWispA,
  soulWispB,
} from "@/components/object/objectSoul.css";

export default function ObjectSoul() {
  return (
    <>
      <div className={soulBody} aria-hidden />
      <div className={soulWispA} aria-hidden />
      <div className={soulWispB} aria-hidden />
      <div className={soulHeart} aria-hidden />
      <div className={soulEdge} aria-hidden />
      <div className={objectGrain} aria-hidden />
    </>
  );
}
