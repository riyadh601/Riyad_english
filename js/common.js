/* أدوات مشتركة بين الصفحات */
var SITE_NAME = 'تعلم الانجليزية مع رياض';

function $(s, r){ return (r || document).querySelector(s); }
function shuffle(a){
  a = a.slice();
  for (var i = a.length - 1; i > 0; i--){
    var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}
function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }

/* نطق الكلمة بالإنجليزية بصوت رجل طبيعي (يعتمد على أصوات المتصفح) */
var _voice = null;
function pickVoice(){
  if (!('speechSynthesis' in window)) return null;
  var vs = speechSynthesis.getVoices().filter(function(v){ return /^en/i.test(v.lang); });
  if (!vs.length) return null;
  var prefs = [/natural.*(guy|davis|andrew|brian|christopher|eric|roger|steffan|ryan|william)/i, /(guy|davis|andrew|brian|christopher|eric|roger|steffan|ryan|william).*online/i,
    /google uk english male/i, /(daniel|arthur|oliver|aaron|alex|david|mark|james|george|fred|tom|ryan|guy)/i, /\bmale\b/i];
  for (var i = 0; i < prefs.length; i++){
    var m = vs.filter(function(v){ return prefs[i].test(v.name) && !/female|zira|samantha|karen|susan|hazel|jenny|aria|libby|sonia|moira|tessa|fiona|victoria|allison|ava|serena/i.test(v.name); });
    if (m.length){ var us = m.filter(function(v){ return /en[-_]US/i.test(v.lang); }); return (us[0] || m[0]); }
  }
  return null;
}
if ('speechSynthesis' in window){
  speechSynthesis.onvoiceschanged = function(){ _voice = pickVoice(); };
  _voice = pickVoice();
}
/* النطق: تسجيل رجالي جاهز لكل كلمة، وإن لم يوجد يُستعمل صوت المتصفح */
var _aud = null;
function speak(text){
  try{
    if (_aud){ _aud.pause(); _aud = null; }
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    var a = new Audio('audio/' + String(text).toLowerCase().replace(/[^a-z]/g, '_') + '.mp3?v=2');
    _aud = a;
    a.onerror = function(){ if (_aud === a) speakTTS(text); };
    var pr = a.play();
    if (pr && pr.catch) pr.catch(function(){ if (_aud === a) speakTTS(text); });
  }catch(e){ speakTTS(text); }
}
function speakTTS(text){
  try{
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    _voice = _voice || pickVoice();
    if (_voice){ u.voice = _voice; u.lang = _voice.lang; u.pitch = 1; }
    else { u.lang = 'en-US'; u.pitch = 0.6; }
    u.rate = 0.9;
    speechSynthesis.speak(u);
  }catch(e){}
}

/* أصوات بسيطة للنجاح والخطأ */
var _ac;
function sfx(kind){
  try{
    _ac = _ac || new (window.AudioContext || window.webkitAudioContext)();
    var seq = kind === 'ok' ? [660, 880] : kind === 'win' ? [523, 659, 784, 1046] : [260, 200];
    seq.forEach(function(f, i){
      var o = _ac.createOscillator(), g = _ac.createGain();
      o.frequency.value = f; o.type = 'sine';
      g.gain.setValueAtTime(0.0001, _ac.currentTime + i * 0.12);
      g.gain.exponentialRampToValueAtTime(0.15, _ac.currentTime + i * 0.12 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, _ac.currentTime + i * 0.12 + 0.18);
      o.connect(g); g.connect(_ac.destination);
      o.start(_ac.currentTime + i * 0.12); o.stop(_ac.currentTime + i * 0.12 + 0.2);
    });
  }catch(e){}
}

/* الكلمات: تُرجع كائنات {en, ar, emoji, topic} */
function wordsOf(t){ return t.words.map(function(w){ return {en:w[0], ar:w[1], emoji:w[2], topic:t.id}; }); }
function getWords(id){
  if (id === 'mix'){
    var all = []; TOPICS.forEach(function(t){ all = all.concat(wordsOf(t)); }); return all;
  }
  var t = TOPICS.filter(function(x){ return x.id === id; })[0];
  return t ? wordsOf(t) : [];
}
function topicName(id){
  if (id === 'mix') return 'كل المواضيع';
  var t = TOPICS.filter(function(x){ return x.id === id; })[0]; return t ? t.ar : '';
}

/* اختيار الموضوع */
function renderTopicPicker(el, onPick, title){
  var h = '<h2 class="sec-title" style="margin-top:6px">' + (title || 'اختر الموضوع') + '</h2><div class="topic-grid">';
  h += '<button class="topic-btn mix" data-id="mix"><span class="t-ico">🎲</span><span class="t-ar">كل المواضيع</span><span class="t-en">Mix</span></button>';
  TOPICS.forEach(function(t){
    h += '<button class="topic-btn" data-id="' + t.id + '"><span class="t-ico">' + t.icon + '</span><span class="t-ar">' + t.ar +
         '</span><span class="t-en">' + t.en + '</span></button>';
  });
  el.innerHTML = h + '</div>';
  el.querySelectorAll('.topic-btn').forEach(function(b){
    b.addEventListener('click', function(){ onPick(b.getAttribute('data-id')); });
  });
}

/* الترويسة والتذييل */
function renderChrome(active){
  var nav = [['home','الرئيسية','index.html'],['games','الألعاب','index.html#games'],['words','الكلمات','words.html'],['about','عن الموقع','index.html#about']];
  var links = nav.map(function(n){
    return '<a href="' + n[2] + '"' + (n[0] === active ? ' class="active"' : '') + '>' + n[1] + '</a>';
  }).join('');
  var hd = document.getElementById('site-header');
  if (hd) hd.outerHTML = '<header class="site-header"><div class="in"><a class="brand" href="index.html"><img src="img/riyad-small.jpg" alt="رياض"><span>' +
    SITE_NAME + '</span></a><nav class="nav">' + links + '</nav></div></header>';
  var ft = document.getElementById('site-footer');
  if (ft) ft.outerHTML = '<footer class="site-footer"><div>© ' + new Date().getFullYear() + ' ' + SITE_NAME +
    '</div><div><a href="privacy.html">سياسة الخصوصية</a> · <a href="terms.html">شروط الاستخدام</a></div></footer>';
}
