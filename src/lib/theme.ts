export type Theme = "day" | "night"

export const THEME_STORAGE_KEY = "island-theme"

function isTheme(v: unknown): v is Theme {
  return v === "day" || v === "night"
}

export function resolveTheme(hour: number, override: string | null | undefined): Theme {
  if (isTheme(override)) return override
  return hour >= 6 && hour <= 18 ? "day" : "night"
}

export function readOverride(storage: Pick<Storage, "getItem"> | undefined): Theme | null {
  try {
    const v = storage?.getItem(THEME_STORAGE_KEY)
    return isTheme(v) ? v : null
  } catch {
    return null
  }
}

// Self-contained IIFE; keep in sync with resolveTheme. References only
// document, localStorage and Date so tests can inject them.
export const themeInitScript = `(function(){
var o=null;
try{var v=localStorage.getItem("${THEME_STORAGE_KEY}");if(v==="day"||v==="night")o=v;}catch(e){}
var h=new Date().getHours();
var t=o||(h>=6&&h<=18?"day":"night");
document.documentElement.dataset.theme=t;
})();`
