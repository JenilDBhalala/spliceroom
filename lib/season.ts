/**
 * Seasonal looks, by the visitor's own date (the site is static, so the browser decides, not the build).
 * December: the logo becomes a Christmas bauble and the tab icon follows. From January 1 it's back to normal,
 * with no deploy needed, and it comes back each December.
 */

/** Months (0 = January) and the season shown in them. */
const SEASONS = [{ name: "xmas", month: 11 }] as const;

/** Christmas tab icon, swapped in for the normal one in season. */
export const XMAS_ICON = "/icon-xmas.svg";

/**
 * Runs before the page paints: sets <html data-season> (CSS then shows that season's logo) and swaps the tab icon.
 * Next adds its icon links after this script, and again when moving between pages, so any icon link that
 * appears or changes is swapped too (only in season; the rest of the year this does nothing).
 */
export const SEASON_SCRIPT = `(function(){try{var m=new Date().getMonth(),s=${JSON.stringify(SEASONS)}.filter(function(x){return x.month===m})[0];if(!s)return;document.documentElement.dataset.season=s.name;var url=new URL("${XMAS_ICON}",location.href).href;var icon=function(){document.querySelectorAll('link[rel~="icon"]').forEach(function(l){if(l.href!==url){l.href=url;l.type="image/svg+xml"}})};icon();new MutationObserver(icon).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:["href"]})}catch(e){}})()`;
