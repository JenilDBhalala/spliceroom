/**
 * Links from before the editor moved to /create (/?t=… or /?size=…) go on to it, keeping the query.
 * Runs from the root layout before the page shows: as a <script> in the home page itself, React drew it again
 * when the logo opened the home page without a reload, where it can't run and React warns about it.
 */
export const LEGACY_LINK_SCRIPT = `(function(){if(location.pathname!=="/")return;var q=new URLSearchParams(location.search);if(q.has("t")||q.has("size"))location.replace("/create"+location.search+location.hash)})()`;
