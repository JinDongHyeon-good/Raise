import Image, { type ImageProps } from "next/image";

/** next/image 는 사진을 나중에 해독해 끼워 넣어(decoding="async") 스크롤 중 빈칸이 먼저 보일 수 있다. 다른 내용과 함께 그리게 한다 */
export default function Img(props: ImageProps) {
  // eslint-disable-next-line jsx-a11y/alt-text -- alt 는 쓰는 쪽에서 반드시 넘긴다(ImageProps 필수 값)
  return <Image decoding="sync" {...props} />;
}
