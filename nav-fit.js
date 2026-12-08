/* if the menu ever runs out of room (larger text, other fonts), hide the menu words rather than squash them. Same as the home page. */
(function(){var n=document.querySelector('nav.hn');if(!n)return;var w=n.querySelector('.wrap');
function fit(){n.classList.remove('tight','tight2');if(w.scrollWidth>w.clientWidth+1)n.classList.add('tight');if(w.scrollWidth>w.clientWidth+1)n.classList.add('tight2')}
function later(){requestAnimationFrame(function(){requestAnimationFrame(fit)})}
if(window.ResizeObserver)new ResizeObserver(fit).observe(w);addEventListener('load',fit);
if(document.fonts){document.fonts.ready.then(fit);document.fonts.addEventListener&&document.fonts.addEventListener('loadingdone',later)}
new MutationObserver(later).observe(document.documentElement,{attributes:true});new MutationObserver(later).observe(n,{childList:true,subtree:true})})();
