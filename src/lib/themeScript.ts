export const THEME_STORAGE_KEY = "theme";

/* Runs inline in <head> before first paint so the page never flashes the
   wrong theme. Falls back to the OS preference when nothing is stored. */
export const themeInitScript = `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}var d=document.documentElement;d.dataset.theme=t;d.style.colorScheme=t}catch(e){}})();`;
