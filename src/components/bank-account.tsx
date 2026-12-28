"use client";

import { BANK } from "@/lib/site";
import { copyText } from "@/lib/toast";

/** 계좌이체 안내. 번호를 누르면 복사된다. */
export function BankAccount() {
  return (
    <div className="bank">
      <p><span>계좌이체 {BANK.name}</span><b>{BANK.number}</b><span>예금주 {BANK.holder}</span></p>
      <button type="button" className="btn btn-rose" onClick={() => copyText(BANK.number, "계좌번호를 복사했어요")}>계좌번호 복사</button>
    </div>
  );
}
