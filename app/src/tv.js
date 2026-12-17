/* ================= تحكّم ريموت التلفزيون =================
   الأسهم تحرّك التركيز، OK/Enter يفعّل، زر الرجوع يرجع خطوة.
   يعمل بالكيبورد فقط، فلا يمسّ تجربة اللمس على الموبايل. */

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

function visible() {
  return Array.from(document.querySelectorAll(FOCUSABLE)).filter((el) => {
    if (el.hasAttribute("disabled")) return false;
    if (el.getAttribute("aria-hidden") === "true") return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });
}

function center(el) {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, r };
}

function markFocus(el) {
  document.querySelectorAll(".tv-focus").forEach((n) => n.classList.remove("tv-focus"));
  if (el) el.classList.add("tv-focus");
}

/* أقرب عنصر في اتجاه السهم، مع تفضيل المحاذاة على المحور الآخر */
function nextInDirection(list, from, dir) {
  const c = from ? center(from) : { x: -1, y: -1 };
  let best = null;
  let bestScore = Infinity;
  for (const el of list) {
    if (el === from) continue;
    const p = center(el);
    const dx = p.x - c.x;
    const dy = p.y - c.y;
    let along = 0;
    let across = 0;
    if (dir === "ArrowRight" && dx > 6) { along = dx; across = Math.abs(dy); }
    else if (dir === "ArrowLeft" && dx < -6) { along = -dx; across = Math.abs(dy); }
    else if (dir === "ArrowDown" && dy > 6) { along = dy; across = Math.abs(dx); }
    else if (dir === "ArrowUp" && dy < -6) { along = -dy; across = Math.abs(dx); }
    else continue;
    const score = along + across * 2.2;
    if (score < bestScore) { bestScore = score; best = el; }
  }
  return best;
}

/* زر الرجوع: يجرّب سهم الرجوع الظاهر، ثم تاب الرئيسية */
function goBack() {
  const cands = Array.from(document.querySelectorAll("button, [role='button']"));
  const back = cands.find((b) => {
    const label = (b.getAttribute("aria-label") || "") + " " + (b.textContent || "");
    const r = b.getBoundingClientRect();
    const topArea = r.top < window.innerHeight * 0.25;
    return topArea && r.width > 0 && /رجوع|back|إغلاق|قفل|close/i.test(label);
  });
  if (back) { back.click(); return; }
  const home = cands.find((b) => /الرئيسية/.test(b.textContent || ""));
  if (home) home.click();
}

export function installRemoteNav() {
  let keys = false;

  window.addEventListener(
    "keydown",
    (e) => {
      const isArrow = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key);
      const isActivate = e.key === "Enter" || e.key === " " || e.key === "Spacebar";
      const isBack = e.key === "Backspace" || e.key === "Escape" || e.key === "BrowserBack";
      if (!isArrow && !isActivate && !isBack) return;

      const list = visible();
      if (!list.length) return;

      const active = document.activeElement;
      const focused = active && active !== document.body ? active : null;

      if (isArrow) {
        keys = true;
        e.preventDefault();
        const target = nextInDirection(list, focused, e.key) || list[0];
        target.focus({ preventScroll: false });
        markFocus(target);
        return;
      }

      if (isActivate) {
        if (!focused) {
          e.preventDefault();
          list[0].focus();
          markFocus(list[0]);
          return;
        }
        e.preventDefault();
        focused.click();
        return;
      }

      if (isBack) {
        e.preventDefault();
        goBack();
      }
    },
    true
  );

  /* على شاشة كبيرة، خلّي أول عنصر في التركيز عشان الريموت يبدأ منه */
  if (window.innerWidth >= 1280) {
    setTimeout(() => {
      const list = visible();
      if (list.length && (!document.activeElement || document.activeElement === document.body)) {
        const tile = document.querySelector(".home-tile") || list[0];
        tile.focus();
        markFocus(tile);
      }
    }, 400);
  }

  /* لو المستخدم بدأ بالكيبورد، خلّي أول عنصر واضح */
  window.addEventListener("focusin", (e) => {
    if (keys) markFocus(e.target);
  });
}
