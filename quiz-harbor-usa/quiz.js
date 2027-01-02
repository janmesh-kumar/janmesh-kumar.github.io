/* Quiz Harbor USA — shared quiz engine (GitHub Pages + Blogger posts) */
(function(){
"use strict";
var CSS=".qh{font-family:Georgia,serif;max-width:720px;margin:24px auto;border:2px solid #4338CA;border-radius:16px;padding:24px;background:#fff;color:#1f2937;box-shadow:0 8px 24px rgba(67,56,202,.15)}"
+".qh h2{margin:0 0 6px;font-size:26px;color:#312e81}.qh .qh-sub{color:#6b7280;margin:0 0 16px}"
+".qh-bar{height:10px;background:#e0e7ff;border-radius:99px;overflow:hidden;margin:14px 0}"
+".qh-fill{height:100%;width:0;background:#4338CA;transition:width .35s}"
+".qh-meta{display:flex;justify-content:space-between;font-size:14px;color:#6b7280}"
+".qh-q{font-size:21px;font-weight:bold;margin:16px 0 14px;line-height:1.4}"
+".qh-opt{display:block;width:100%;text-align:left;margin:8px 0;padding:14px 16px;font-size:17px;border:2px solid #c7d2fe;border-radius:12px;background:#eef2ff;cursor:pointer;font-family:inherit}"
+".qh-opt:hover{border-color:#4338CA}.qh-opt:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}"
+".qh-opt[disabled]{cursor:default;opacity:.92}.qh-opt.qh-right{background:#dcfce7;border-color:#16a34a}"
+".qh-opt.qh-wrong{background:#fee2e2;border-color:#dc2626}"
+".qh-why{background:#fffbeb;border-left:5px solid #f59e0b;padding:12px 16px;border-radius:8px;margin:14px 0;line-height:1.55}"
+".qh-btn{background:#4338CA;color:#fff;border:0;border-radius:99px;padding:13px 28px;font-size:17px;cursor:pointer;font-family:inherit;margin:8px 8px 0 0}"
+".qh-btn:hover{background:#3730a3}.qh-btn.qh-ghost{background:#fff;color:#4338CA;border:2px solid #4338CA}"
+".qh-score{font-size:44px;font-weight:bold;color:#312e81;margin:8px 0}.qh-stars{font-size:26px;color:#f59e0b;letter-spacing:3px}"
+"@media(max-width:600px){.qh{padding:16px}.qh-q{font-size:19px}.qh-opt{font-size:16px;padding:13px}}";
if(!document.getElementById("qh-css")){var st=document.createElement("style");st.id="qh-css";st.textContent=CSS;document.head.appendChild(st);}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function rating(score,total){var p=score/total;
 if(p===1)return["🏆 Perfect score!","Flawless. Screenshot this — nobody will believe you."];
 if(p>=.8)return["⭐ Quiz master","Excellent. You know this stuff cold."];
 if(p>=.6)return["👏 Strong showing","Well above average. One more try for glory?"];
 if(p>=.4)return["🌱 Getting warmed up","A fair start — the study notes below will level you up."];
 return["🧭 Explorer mode","Everyone starts somewhere. Read the notes, retake, and watch it climb."];}
function stars(score,total){var n=Math.round(score/total*5),s="";for(var i=0;i<5;i++)s+=i<n?"★":"☆";return s;}
window.QHQuiz=function(el,data){
 var i=0,score=0,tally={},locked=false;
 var total=data.questions.length;
 function head(){
  return '<div class="qh-meta"><span>Question '+(Math.min(i+1,total))+' of '+total+'</span>'+
   (data.personality?'<span>✨ Personality quiz</span>':'<span>Score: '+score+'</span>')+'</div>'+
   '<div class="qh-bar" role="progressbar" aria-valuemin="0" aria-valuemax="'+total+'" aria-valuenow="'+i+'"><div class="qh-fill" style="width:'+(i/total*100)+'%"></div></div>';
 }
 function render(){
  locked=false;
  if(i>=total)return finish();
  var q=data.questions[i];
  var opts=q.options.map(function(o,idx){
    var label=data.personality?o[0]:o;
    return '<button type="button" class="qh-opt" data-idx="'+idx+'">'+esc(label)+'</button>';
  }).join("");
  el.innerHTML=head()+'<div class="qh-q">'+esc(q.q)+'</div>'+opts+'<div class="qh-slot"></div>';
  Array.prototype.forEach.call(el.querySelectorAll(".qh-opt"),function(b){
    b.addEventListener("click",function(){answer(parseInt(b.getAttribute("data-idx"),10),b);});
  });
 }
 function answer(idx,btn){
  if(locked)return;locked=true;
  var q=data.questions[i];
  var btns=el.querySelectorAll(".qh-opt");
  Array.prototype.forEach.call(btns,function(b){b.disabled=true;});
  var slot=el.querySelector(".qh-slot");
  if(data.personality){
    var key=q.options[idx][1];tally[key]=(tally[key]||0)+1;
    btn.classList.add("qh-right");
    i++;setTimeout(render,350);return;
  }
  var correct=idx===q.answer;
  if(correct)score++;
  btn.classList.add(correct?"qh-right":"qh-wrong");
  if(!correct)btns[q.answer].classList.add("qh-right");
  slot.innerHTML='<div class="qh-why"><strong>'+(correct?"✅ Correct!":"❌ Not quite.")+'</strong> '+esc(q.why)+'</div>'+
    '<button type="button" class="qh-btn qh-next">'+(i+1>=total?"See my score →":"Next question →")+'</button>';
  var nb=slot.querySelector(".qh-next");
  nb.focus();
  nb.addEventListener("click",function(){i++;render();});
 }
 function finish(){
  var html;
  if(data.personality){
    var best=null,bn=-1;
    Object.keys(data.results).forEach(function(k){if((tally[k]||0)>bn){bn=tally[k]||0;best=k;}});
    var r=data.results[best];
    html='<div class="qh-score" style="font-size:32px">'+esc(r[0])+'</div><p style="line-height:1.6">'+esc(r[1])+'</p>';
    el._share="I got "+best+" on the Quiz Harbor USA personality quiz! Which US state are you? "+location.href;
  }else{
    var r2=rating(score,total);
    html='<div class="qh-stars" aria-label="'+Math.round(score/total*5)+' out of 5 stars">'+stars(score,total)+'</div>'+
     '<div class="qh-score">'+score+' / '+total+'</div><p style="font-size:19px;margin:4px 0"><strong>'+esc(r2[0])+'</strong></p>'+
     '<p style="line-height:1.6">'+esc(r2[1])+'</p>';
    el._share="I scored "+score+"/"+total+" on “"+data.title+"” at Quiz Harbor USA. Can you beat me? "+location.href;
  }
  el.innerHTML='<div class="qh-bar"><div class="qh-fill" style="width:100%"></div></div>'+html+
   '<button type="button" class="qh-btn qh-copy">📋 Copy my result</button>'+
   '<button type="button" class="qh-btn qh-ghost qh-again">↻ Play again</button>'+
   '<div class="qh-slot" style="margin-top:10px;color:#16a34a"></div>';
  el.querySelector(".qh-again").addEventListener("click",function(){i=0;score=0;tally={};render();});
  el.querySelector(".qh-copy").addEventListener("click",function(){
    var slot=el.querySelector(".qh-slot");
    function done(){slot.textContent="Copied! Paste it anywhere to challenge a friend.";}
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(el._share).then(done,function(){slot.textContent=el._share;});}
    else{slot.textContent=el._share;}
  });
 }
 render();
};
/* Auto-init: any .qh element with data-quiz JSON */
function boot(){
 Array.prototype.forEach.call(document.querySelectorAll(".qh[data-quiz]"),function(el){
   if(el._qhDone)return;el._qhDone=true;
   try{window.QHQuiz(el,JSON.parse(el.getAttribute("data-quiz")));}
   catch(e){el.innerHTML="<p>Sorry, this quiz failed to load. Please refresh the page.</p>";}
 });
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
