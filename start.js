/* One Start button for every page: iPhone opens the App Store, Android opens Google Play,
   computers see two QR codes plus tappable store links (for tablets). Taps go through /iphone/ and /android/
   so visits are counted without cookies. Nothing is stored.
   Links are set after the translator has read the page, and again after every language change. */
(function(){
  var ua=navigator.userAgent,and=/Android/i.test(ua),ios=!and&&(/iPhone|iPad|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1));
  var IOS='https://www.thevedacircle.com/iphone/',AND='https://www.thevedacircle.com/android/';
  function tell(n){try{window.va&&window.va('event',{name:n})}catch(e){}}
  function t(s){return window.VedaT?window.VedaT(s):s}
  var d=null;
  function dialog(){
    if(!d){d=document.createElement('dialog');d.className='getapp';d.setAttribute('aria-labelledby','ga-h');d.setAttribute('data-no-i18n','');document.body.appendChild(d);
      d.addEventListener('click',function(e){if(e.target===d||e.target.closest('.ga-x'))d.close()});}
    d.innerHTML='<button type="button" class="ga-x" aria-label="'+t('Close')+'">&times;</button>'+
      '<p class="ga-k">'+t('Start 14 days free')+'</p><h2 id="ga-h">'+t('Scan with your <em>phone.</em>')+'</h2>'+
      '<p class="ga-p">'+t('Point your phone’s camera at the code for your phone. Nothing is charged for 14&nbsp;days, and you can cancel any time.')+'</p>'+
      '<div class="ga-codes"><a href="'+IOS+'"><img src="qr-start-iphone.png" alt="'+t('QR code for The Veda Circle on the App Store')+'" width="150" height="150"><span>iPhone</span></a>'+
      '<a href="'+AND+'"><img src="qr-start-android.png" alt="'+t('QR code for The Veda Circle on Google Play')+'" width="150" height="150"><span>Android</span></a></div>'+
      '<p class="ga-or" style="margin:22px 0 0;font-size:15px;opacity:.8">'+t('On a tablet, or on this device? Tap to open your store.')+'</p>'+
      '<div class="ga-links" style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:12px 0 0">'+
      '<a class="btn-pill" href="'+IOS+'" style="white-space:normal;text-align:center">'+t('Open the App Store')+'</a>'+
      '<a class="btn-pill" href="'+AND+'" style="white-space:normal;text-align:center">'+t('Open Google Play')+'</a></div>'+
      '<p class="ga-fine">'+t('Not medical advice. The Veda Circle is not a diagnostic tool.')+'</p>';
    return d;
  }
  function links(){if(ios||and)document.querySelectorAll('[data-start]').forEach(function(a){a.href=ios?IOS:AND})}
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('[data-start]');if(!a)return;
    tell(ios?'start_iphone':and?'start_android':'start_qr');
    if(!ios&&!and){var g=dialog();if(g.showModal){e.preventDefault();g.showModal()}}
  });
  document.addEventListener('veda-lang',links);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(links,0)});else setTimeout(links,0);
})();
