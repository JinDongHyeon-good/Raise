/** 화면 아래에 잠깐 뜨는 알림. <Toaster /> 가 받아서 보여 준다. */
export const TOAST_EVENT = "melo:toast";
export const toast = (message: string) => window.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail: message }));

export async function copyText(text: string, done: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast(done);
    return true;
  } catch {
    toast("복사하지 못했어요. 길게 눌러 복사해 주세요.");
    return false;
  }
}
