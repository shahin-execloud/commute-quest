/* Commute Quest start-up. VERSION is the app's version number: raise it here and in sw.js (CACHE) for every release.
   This file only loads the app's parts in order. Keeping index.html unchanged between versions means a phone that
   still runs an older offline copy keeps working until the person taps Update, and then gets the new files as one set. */
'use strict';
const VERSION='2.1.0';
(function(){
  const PARTS=['js/explain.js','js/store.js','js/voice.js','js/core.js','js/games.js','js/quest.js','js/feed.js','js/views.js'];
  let i=0;
  function fail(){document.body.className='cq2';document.body.innerHTML='<p style="padding:24px;font:16px system-ui;color:#F3F6F2">Commute Quest could not load. Check your connection and open it again.</p>'}
  (function next(){if(i>=PARTS.length)return;const s=document.createElement('script');s.src=PARTS[i++];s.onload=next;s.onerror=fail;document.head.appendChild(s)})();
})();
