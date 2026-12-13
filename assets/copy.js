document.addEventListener('click',function(e){
  var el=e.target.closest('[data-c]');if(!el)return;
  var c=el.getAttribute('data-c');
  var done=function(){var o=el.textContent;el.textContent='已复制 ✓';setTimeout(function(){el.textContent=o},1100);};
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(c).then(done,fallback);}else{fallback();}
  function fallback(){var t=document.createElement('textarea');t.value=c;document.body.appendChild(t);t.select();try{document.execCommand('copy');done();}catch(err){}document.body.removeChild(t);}
});
