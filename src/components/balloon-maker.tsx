"use client";

import { copyText } from "@/lib/toast";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { FONTS, INKS, getType, isType, type TypeKey } from "@/content/balloon-types";
import { smsUrl, storeUrl } from "@/lib/site";
import { BalloonPreview, TypePicker } from "./balloon-preview";
import { Share } from "./share";

function Chips({ name, legend, options, value, onChange }: { name: string; legend: string; options: { label: string; hex?: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <fieldset>
      <legend>{legend}</legend>
      <div className="chips">
        {options.map((o) => (
          <label key={o.label} className="chip">
            <input type="radio" name={name} checked={value === o.label} onChange={() => onChange(o.label)} />
            <span>{o.hex && <i style={{ background: o.hex }} />}{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function MakerFromQuery() {
  const q = useSearchParams();
  const type = q.get("type");
  return <Maker key={q.toString()} initialType={isType(type) ? type : "bubble"} initialText={q.get("text")?.slice(0, 60)} />;
}

const BASIC = "기본";

export function Maker({ initialType = "bubble", initialText }: { initialType?: TypeKey; initialText?: string }) {
  const [type, setType] = useState<TypeKey>(initialType);
  const [typed, setTyped] = useState(initialText);
  const [number, setNumber] = useState("670517");
  const [font, setFont] = useState(FONTS[0]?.label ?? "");
  const [ink, setInk] = useState(BASIC);
  const [color, setColor] = useState("파스텔핑크");
  const [date, setDate] = useState("");

  const t = getType(type);
  const text = typed ?? t.sample; // 직접 적기 전에는 타입에 맞는 예시 문구를 보여 준다
  const tint = t.colors && (t.colors.find(([n]) => n === color) ?? t.colors[0])[0];

  const memo = [
    "[멜로벌룬 문구 메모]",
    `상품: ${t.label}`,
    `문구: ${text.split("\n").filter(Boolean).join(" / ")}`,
    type === "lotto" && number ? `번호: ${number}` : "",
    font ? `글씨체: ${font}` : "",
    ink !== BASIC ? `희망 글자색: ${ink}` : "",
    tint ? `희망 풍선 색: ${tint}` : "",
    date ? `사용 날짜: ${date}` : "",
  ].filter(Boolean).join("\n");

  const copy = () => copyText(memo, "주문 메모를 복사했어요");

  return (
    <div className="maker">
      <div className="maker-view">
        <div key={type} className="maker-balloon"><BalloonPreview type={type} text={text} ink={ink} color={tint} font={font} number={number} eager /></div>
      </div>

      <div>
        <TypePicker name="type" value={type} onChange={(k) => { setType(k); }} />
        <fieldset className="field">
          <label htmlFor="maker-text">문구 (엔터로 줄 나누기, 최대 4줄)</label>
          <textarea id="maker-text" className="input" rows={3} maxLength={60} value={text} onChange={(e) => { setTyped(e.target.value.split("\n").slice(0, 4).join("\n")); }} />
        </fieldset>
        {type === "lotto" && (
          <fieldset className="field">
            <label htmlFor="maker-number">번호 6자리 (생년월일 등)</label>
            <input id="maker-number" className="input" inputMode="numeric" maxLength={6} value={number} onChange={(e) => setNumber(e.target.value.replace(/\D/g, ""))} />
          </fieldset>
        )}
        {t.colors && <Chips name="color" legend="희망 풍선 색" options={t.colors.map(([label, hex]) => ({ label, hex }))} value={tint!} onChange={setColor} />}
        {FONTS.length > 0 && <Chips name="font" legend="글씨체" options={FONTS} value={font} onChange={setFont} />}
        <Chips name="ink" legend="글자색" options={[{ label: BASIC }, ...INKS.map(([label, hex]) => ({ label, hex }))]} value={ink} onChange={setInk} />
        <fieldset className="field">
          <label htmlFor="maker-date">사용 날짜 (선택)</label>
          <input id="maker-date" className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </fieldset>
        <div className="btn-row" style={{ marginTop: 0 }}>
          <a className="btn btn-rose" href={storeUrl(`make_${type}`, t.no)} target="_blank" rel="noopener">{t.no ? `${t.label} 주문하기` : `스토어에서 ${t.label} 보기`}</a>
          <button type="button" className="btn btn-line" onClick={copy}>주문 메모 복사</button>
          <a className="btn btn-line" href={smsUrl(memo)}>문자로 문의</a>
        </div>
        <p className="small" role="status" style={{ marginTop: 12 }}>
          {`${t.note ?? ""} 미리보기의 글씨는 느낌을 보는 예시입니다. 글씨체는 스토어 상세페이지에서 고르고, 블랙이 아닌 글자색은 주문 전에 확인해 주세요.`}
        </p>
        <Share title={`풍선 문구 미리보기: ${text.split("\n").filter(Boolean).join(" ")}`} path={`/make?type=${type}&text=${encodeURIComponent(text)}`} label="이 문구 공유하기" />
        {(t.slug || t.occasion) && <p style={{ marginTop: 16 }}><Link className="text-link" href={t.slug ? `/products/${t.slug}` : `/occasions/${t.occasion}`}>{t.label} 자세히 보기 ›</Link></p>}
      </div>
    </div>
  );
}
