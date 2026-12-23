// Generates the complete LANDING PAGE (self-contained HTML + CSS). The same output feeds the preview (iframe) and the
// "Download site" file. Everything that changes from one version to another comes from Jev's choices kept in the context:
// hero (ctx.site.hero), illustration style (ctx.site.illustration -> scenes from site-art.mjs), buttons, corners,
// texture, density, sections and seals. Texts come from the context; only interface microcopy lives here.

// masks for the edges between sections (the shape follows Jev's illustration style)
const MASK = (() => {
  const u = (d) => 'url("data:image/svg+xml",' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 40' preserveAspectRatio='none'><path d='" + d + "'/></svg>") + ')';
  let bubbles = 'M0 40V24';
  for (let x = 0; x < 1440; x += 48) bubbles += 'a24 22 0 0 1 48 0';
  let zigzag = 'M0 40V22';
  for (let x = 0; x < 1440; x += 36) zigzag += 'L' + (x + 18) + ' 6L' + (x + 36) + ' 22';
  return {
    wave: u('M0 40V22C160 6 320 4 480 16S800 38 960 26 1280 2 1440 14V40z'),
    bubbles: u(bubbles + 'V40z'),
    zigzag: u(zigzag + 'V40z'),
    diagonal: u('M0 40L1440 2V40z'),
    curve: u('M0 40C360 6 1080 6 1440 40z'),
  };
})();

export const CSS_BASE = `
*{box-sizing:border-box}[data-block]{display:contents}html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:400 16.5px/1.65 var(--fb);-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;transition:background-color .6s ease,color .6s ease;overflow-x:hidden}
img,svg{display:block;max-width:100%}a{color:inherit}button,input{font:inherit;color:inherit}
::selection{background:var(--pri);color:var(--onPri)}
a:focus-visible,button:focus-visible,summary:focus-visible,input:focus-visible{outline:2px solid var(--priTxt);outline-offset:3px}
.wrap{max-width:1180px;margin:0 auto;padding:0 clamp(20px,4vw,44px)}
h1,h2,h3{font-family:var(--fd);font-weight:var(--dw);letter-spacing:var(--dtr);text-transform:var(--dcase);line-height:1.02;margin:0;text-wrap:balance;transition:color .6s}
h2{font-size:clamp(32px,4.4vw,56px);line-height:1.04}h3{font-size:20px;line-height:1.2}
p{margin:0;text-wrap:pretty}
.eyebrow,.kicker{display:inline-flex;align-items:flex-start;gap:12px;font:800 12px/1.3 var(--fk);letter-spacing:.2em;text-transform:uppercase;color:var(--priTxt)}
.kicker::before{content:"";flex:none;width:28px;height:2px;border-radius:2px;background:currentColor;margin-top:.58em}
/* botões */
.btn{position:relative;isolation:isolate;overflow:hidden;display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:16px 26px;font:700 15px/1 var(--fb);letter-spacing:.01em;border-radius:var(--rb);background:var(--pri);color:var(--onPri);border:2px solid var(--pri);text-decoration:none;white-space:nowrap;cursor:pointer;transition:background-color .6s,color .6s,border-color .6s,transform .25s cubic-bezier(.2,.8,.2,1),box-shadow .25s}
.btn svg{flex:none;transition:transform .3s cubic-bezier(.2,.8,.2,1)}
.btn:hover{transform:translateY(-2px);box-shadow:0 16px 30px -16px var(--sh)}.btn:active{transform:translateY(0)}
.btn:hover svg.arrow{transform:translateX(4px)}
.btn:not(.ghost)::after{content:"";position:absolute;inset:-2px;z-index:-1;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.32) 48%,transparent 66%);transform:translateX(-110%);transition:transform .8s cubic-bezier(.2,.8,.2,1)}
.btn:not(.ghost):hover::after{transform:translateX(110%)}
.btn.ghost{background:transparent;color:var(--ink);border-color:var(--line)}.btn.ghost:hover{border-color:currentColor;box-shadow:none}
.btn-small{padding:11px 18px;font-size:13.5px}
body.btn-outline .btn:not(.ghost){background:transparent;color:var(--priTxt);border-color:var(--priTxt)}
body.btn-outline .btn:not(.ghost):hover{background:var(--priTxt);color:var(--bg)}
body.btn-shadow_block .btn{border:2px solid var(--ink);box-shadow:4px 4px 0 var(--ink)}
body.btn-shadow_block .btn:hover{transform:translate(-2px,-2px);box-shadow:6px 6px 0 var(--ink)}body.btn-shadow_block .btn:active{transform:translate(2px,2px);box-shadow:2px 2px 0 var(--ink)}
body.btn-shadow_block .btn.ghost{box-shadow:4px 4px 0 var(--line)}
body.btn-gradient .btn:not(.ghost){background:linear-gradient(120deg,var(--pri),var(--acc));border-color:transparent;color:var(--onPri);box-shadow:0 10px 26px -10px var(--pri)}
.actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:32px}.actions.center{justify-content:center}
.seals{display:flex;flex-wrap:wrap;gap:10px;margin-top:26px}.seals.center{justify-content:center}
.seal{display:inline-flex;align-items:center;gap:8px;padding:8px 14px 8px 10px;border-radius:999px;background:var(--soft);color:var(--ink);font:600 13px/1.2 var(--fb);border:1px solid var(--line)}
.seal svg{color:var(--priTxt);flex:none}.seal b{color:var(--priTxt);font-weight:800}
.lead{font-size:clamp(17px,1.45vw,19.5px);line-height:1.6;color:var(--muted);max-width:33em;margin-top:22px}
/* offer strip */
.top-offer{position:relative;z-index:21;background:var(--ink);color:var(--bg);font:600 13px/1.35 var(--fb)}
.offer-inner{display:flex;align-items:center;justify-content:center;gap:10px 14px;min-height:40px;padding:8px 0;text-align:center;flex-wrap:wrap}
.offer-inner>svg{color:var(--acc)}.offer-inner b{font-weight:700}
.offer-coupon{display:inline-flex;align-items:center;gap:6px;border:1.5px dashed currentColor;border-radius:6px;padding:3px 9px;font:800 11px/1.3 var(--fk);letter-spacing:.14em;opacity:.9}
body.dark .top-offer{background:var(--pri);color:var(--onPri)}body.dark .offer-inner>svg{color:inherit}
/* menu */
.nav{position:sticky;top:0;z-index:20;background:color-mix(in srgb,var(--bg) 86%,transparent);-webkit-backdrop-filter:saturate(1.4) blur(12px);backdrop-filter:saturate(1.4) blur(12px);border-bottom:1px solid var(--line)}
.nav-in{display:flex;align-items:center;gap:28px;height:76px}
.brand{display:inline-flex;align-items:center;gap:11px;text-decoration:none;color:var(--ink);min-width:0;flex:none}
.brand-symbol{width:40px;height:40px;flex:none}
.brand-name{font-family:var(--fl);font-weight:var(--lw);font-size:21px;line-height:1.1;white-space:nowrap;letter-spacing:var(--lt)}
.brand.long .brand-name{font-size:17px}.brand.long .mt-word,.brand.long .mt-poster{font-size:21px}.brand.long .mt-script{font-size:25px}
.mt-word{font-size:27px}.mt-word i{display:inline-block;width:.18em;height:.18em;border-radius:50%;background:var(--acc2);margin-left:.07em}
.mt-poster{font-size:27px;letter-spacing:.01em;text-transform:uppercase}
.mt-script{position:relative;font-size:31px;letter-spacing:0;padding:0 2px 6px}
.mt-swash{position:absolute;left:3%;bottom:0;width:92%;height:8px;overflow:visible}.mt-swash path{fill:none;stroke:var(--acc2);stroke-width:2.4;stroke-linecap:round;vector-effect:non-scaling-stroke}
.nav-links{display:flex;gap:28px;margin-left:auto;font:600 14px/1 var(--fb);color:var(--muted)}
.nav-links a{position:relative;text-decoration:none;padding:8px 0;transition:color .2s}
.nav-links a::after{content:"";position:absolute;left:0;right:0;bottom:0;height:2px;border-radius:2px;background:var(--priTxt);transform:scaleX(0);transform-origin:right;transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.nav-links a:hover{color:var(--ink)}.nav-links a:hover::after{transform:scaleX(1);transform-origin:left}
.nav-cta{flex:none}
.nav-mobile{display:none;position:relative}
.nav-mobile summary{list-style:none;width:46px;height:46px;border-radius:calc(var(--rb)*.5 + 8px);border:1px solid var(--line);display:grid;place-items:center;cursor:pointer;transition:background-color .2s}
.nav-mobile summary:hover{background:var(--soft)}.nav-mobile summary::-webkit-details-marker{display:none}
.nav-mobile .icon-close,.nav-mobile[open] .icon-menu{display:none}.nav-mobile[open] .icon-close{display:block}
.nav-drawer{position:absolute;right:0;top:calc(100% + 12px);width:min(300px,calc(100vw - 32px));background:var(--bg);border:1px solid var(--line);border-radius:calc(var(--r) + 6px);box-shadow:0 30px 60px -30px var(--sh);padding:10px;display:grid;gap:2px;animation:slide-down .3s cubic-bezier(.2,.8,.2,1)}
.nav-drawer a:not(.btn){display:flex;justify-content:space-between;align-items:center;padding:13px 12px;border-radius:10px;text-decoration:none;font:600 15px/1.2 var(--fb)}
.nav-drawer a:not(.btn):hover{background:var(--soft)}.nav-drawer a:not(.btn) span{font:700 11px/1 var(--fk);color:var(--muted)}
.nav-drawer .btn{margin-top:8px}
@keyframes slide-down{from{opacity:0;transform:translateY(-8px)}}
/* seções */
.sec{position:relative;z-index:1;padding:var(--sp) 0}
.sec.alt{background:var(--surf);z-index:2}
.sec.alt::before,.sec.alt::after{content:"";position:absolute;left:0;right:0;height:var(--dh);background:inherit;pointer-events:none;-webkit-mask:var(--dm) center/100% 100% no-repeat;mask:var(--dm) center/100% 100% no-repeat}
.sec.alt::before{bottom:calc(100% - 1px)}.sec.alt::after{top:calc(100% - 1px);transform:scaleY(-1)}
.sec-head{max-width:720px;margin-bottom:clamp(36px,5vw,60px)}
.sec-head.center{text-align:center;margin-left:auto;margin-right:auto}.sec-head.center .sec-meta{justify-content:center}
.sec-head.side{max-width:none;display:grid;grid-template-columns:1.3fr .7fr;gap:24px 48px;align-items:end}
.sec-meta{display:flex;align-items:center;gap:12px;margin-bottom:18px}
.sec-number{font:700 12.5px/1 var(--fk);letter-spacing:.1em;color:var(--muted);font-variant-numeric:tabular-nums}
.sec-meta .rule{width:36px;height:1px;background:var(--line);flex:none}
.sec-head>p,.sec-head-text+p{color:var(--muted);margin-top:16px;font-size:17.5px;max-width:34em}
.sec-head.side>p{margin:0 0 8px}
.card{background:var(--bg);border:1px solid var(--line);border-radius:var(--r);padding:28px}
.sec.alt .card{background:color-mix(in srgb,var(--bg) 72%,var(--surf))}
.tag{display:inline-flex;align-items:center;gap:6px;font:800 10.5px/1 var(--fk);letter-spacing:.14em;text-transform:uppercase;padding:7px 10px;border-radius:999px;background:var(--pri);color:var(--onPri);white-space:nowrap}
.tag.sec2{background:var(--sec);color:var(--onSec)}.tag.acc{background:var(--acc);color:var(--onAcc)}
body.corners-sharp .tag,body.corners-sharp .seal{border-radius:2px}
.icon-circle{width:52px;height:52px;border-radius:calc(var(--r)*.7 + 6px);display:grid;place-items:center;background:var(--soft);color:var(--priTxt);flex:none}
body.corners-round .icon-circle{border-radius:50%}
.price{font:var(--dw) 22px/1 var(--fd);letter-spacing:var(--dtr);color:var(--priTxt);white-space:nowrap;font-variant-numeric:lining-nums}
/* scene frames (the illustrated "photos") */
.frame{position:relative;overflow:hidden;border-radius:var(--r);background:var(--soft);isolation:isolate}
.frame>svg.sa{position:absolute;inset:0;width:100%;height:100%;transition:transform 1.4s cubic-bezier(.2,.8,.2,1)}
.frame:hover>svg.sa{transform:scale(1.045)}
body.corners-soft .m-arch{border-radius:50% 50% var(--r) var(--r)/34% 34% var(--r) var(--r)}
body.corners-round .m-arch{border-radius:999px 999px calc(var(--r) + 6px) calc(var(--r) + 6px)}
body.corners-sharp .frame{border-radius:0}
body.corners-sharp .frame.m-border{outline:1px solid var(--line);outline-offset:8px}
/* detalhes flutuantes: etiqueta de preço, chip, seal giratório, avatares */
.label-wrap{position:absolute;z-index:3;filter:drop-shadow(0 18px 22px var(--sh));transform-origin:50% -30px;animation:swing 7s ease-in-out infinite}
.label-wrap::before{content:"";position:absolute;left:50%;top:-42px;height:52px;width:1.5px;background:color-mix(in srgb,var(--ink) 55%,transparent)}
.label{position:relative;min-width:150px;max-width:210px;padding:30px 20px 18px;text-align:center;background:var(--bg);color:var(--ink);border-radius:0 0 12px 12px;clip-path:polygon(24% 0,76% 0,100% 20px,100% 100%,0 100%,0 20px);-webkit-mask:radial-gradient(circle 5px at 50% 13px,transparent 97%,#000);mask:radial-gradient(circle 5px at 50% 13px,transparent 97%,#000)}
.label small{display:block;font:800 10px/1 var(--fk);letter-spacing:.16em;text-transform:uppercase;color:var(--priTxt)}
.label b{display:block;margin-top:8px;font:700 14.5px/1.25 var(--fb)}
.label-price{display:block;margin-top:8px;font:var(--dw) 26px/1 var(--fd);letter-spacing:var(--dtr);color:var(--priTxt);font-variant-numeric:lining-nums}
@keyframes swing{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(-1deg)}}
.chip{position:absolute;z-index:3;display:flex;align-items:center;gap:12px;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:calc(var(--r) + 6px);padding:12px 18px 12px 12px;box-shadow:0 24px 44px -24px var(--sh);animation:float 6s ease-in-out infinite}
.chip-ic{width:42px;height:42px;border-radius:calc(var(--r)*.6 + 6px);display:grid;place-items:center;background:var(--pri);color:var(--onPri);flex:none}
.chip b{display:block;font:var(--dw) 22px/1 var(--fd);letter-spacing:var(--dtr)}
.chip small{display:block;font:600 12px/1.3 var(--fb);color:var(--muted);margin-top:4px;max-width:150px}
.seal-wrap{position:absolute;z-index:3;display:grid;place-items:center;border-radius:50%;background:var(--acc);color:var(--onAcc);box-shadow:0 20px 40px -20px var(--sh)}
.seal-wrap svg{width:100%;height:100%}
.seal-spin-text{animation:spin 30s linear infinite;transform-origin:50px 50px}
.avatars{display:flex;padding-left:10px}
.avatars i{width:38px;height:38px;border-radius:50%;margin-left:-10px;border:2.5px solid var(--bg);display:grid;place-items:center;font:800 14px/1 var(--fb);font-style:normal;background:var(--pri);color:var(--onPri)}
.avatars i:nth-child(2){background:var(--sec);color:var(--onSec)}.avatars i:nth-child(3){background:var(--acc);color:var(--onAcc)}
.proof{display:flex;align-items:center;gap:14px;margin-top:30px;font:600 14px/1.35 var(--fb);color:var(--muted)}
.proof b{color:var(--ink);font-weight:800}
.proof .rating-stars{color:#f5b301;letter-spacing:2px;display:block;font-size:13px}
/* motion */
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes shadow{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.84);opacity:.65}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes pulse{0%{transform:scale(.55);opacity:.95}100%{transform:scale(1.6);opacity:0}}
@keyframes rotate{to{stroke-dashoffset:-48}}
@keyframes scroll{to{transform:translateX(-50%)}}
.sa-float{animation:float 5.5s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.sa-shadow{animation:shadow 5.5s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.sa-pulse{animation:pulse 2.6s ease-out infinite;transform-box:fill-box;transform-origin:center}
.sa-rotate{animation:rotate 1.8s linear infinite}
.sa-motion{animation:float 2.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
/* ============ HEROES ============ */
.hero{position:relative;overflow:hidden}
.hero h1{position:relative;font-size:var(--h1)}.hero h1.t-medium{font-size:calc(var(--h1) * .88)}.hero h1.t-large{font-size:calc(var(--h1) * .76)}
.stage{position:relative}
/* texto + ilustração */
.hero-split{padding:clamp(40px,6vw,88px) 0 clamp(64px,8vw,112px)}
.hs{display:grid;grid-template-columns:1.02fr .98fr;gap:clamp(32px,5vw,72px);align-items:center}
.hero-split{--h1:clamp(42px,5.6vw,76px)}.hero-split h1{margin-top:22px}
.hs-stage{padding:36px 0 30px 36px}
.hs-photo{aspect-ratio:1/1.08;box-shadow:0 50px 90px -60px var(--sh)}
.hs-stage .label-wrap{top:18%;right:-10px}
.hs-stage .chip{left:0;bottom:16%}
.hs-seal{width:clamp(96px,10vw,128px);height:clamp(96px,10vw,128px);right:6%;bottom:-8px}
/* central impact */
.hero-central{background:var(--pri);color:var(--onPri);text-align:center;padding:clamp(72px,9vw,120px) 0 0}
.hero-central .kicker,.hero-central .lead{color:var(--onPri)}.hero-central .lead{opacity:.86;margin-left:auto;margin-right:auto}
.hero-central{--h1:clamp(46px,8.2vw,108px)}.hero-central h1{max-width:980px;margin:22px auto 0;line-height:.98}
.hc{position:relative;z-index:2;padding-bottom:clamp(64px,8vw,104px)}
body .hero-central .btn:not(.ghost){background:var(--onPri);color:var(--pri);border-color:var(--onPri)}
body.btn-shadow_block .hero-central .btn{border-color:var(--onPri);box-shadow:4px 4px 0 color-mix(in srgb,var(--onPri) 70%,transparent)}
body .hero-central .btn.ghost{color:var(--onPri);border-color:color-mix(in srgb,var(--onPri) 45%,transparent)}
.hero-central .seal{background:color-mix(in srgb,var(--onPri) 12%,transparent);color:var(--onPri);border-color:color-mix(in srgb,var(--onPri) 24%,transparent)}.hero-central .seal b,.hero-central .seal svg{color:inherit}
.hc-backdrop{position:absolute;inset:0;pointer-events:none;background:radial-gradient(60% 55% at 50% 42%,color-mix(in srgb,var(--onPri) 10%,transparent),transparent 70%)}
.hc-object{position:absolute;width:clamp(64px,9vw,132px);filter:drop-shadow(0 18px 24px rgba(0,0,0,.18));animation:float 7s ease-in-out infinite}
.hc-object.o0{left:5%;top:12%}.hc-object.o1{left:85%;top:9%;animation-delay:-2s}.hc-object.o2{left:9%;top:60%;animation-delay:-4s;width:clamp(52px,6vw,92px)}.hc-object.o3{left:86%;top:56%;animation-delay:-1s;width:clamp(52px,7vw,104px)}
.marquee{position:relative;z-index:2;background:var(--ink);color:var(--bg);overflow:hidden;white-space:nowrap;border-top:1px solid color-mix(in srgb,var(--onPri) 20%,transparent)}
.marquee-inner{display:inline-flex;align-items:center;gap:26px;padding:18px 0;animation:scroll 46s linear infinite}
.marquee-inner span{font:var(--dw) 20px/1 var(--fd);letter-spacing:var(--dtr);text-transform:var(--dcase)}
.marquee-inner b{font:700 15px/1 var(--fb);color:var(--acc2);margin-left:8px;letter-spacing:0;text-transform:none}
.marquee-inner i{color:var(--acc2);opacity:.8;display:grid}
body.dark .marquee-inner b,body.dark .marquee-inner i{color:var(--pri)}
/* cinematográfico */
.hero-cinema{background:var(--cine);color:#fff;padding:clamp(88px,10vw,136px) 0 clamp(88px,10vw,124px);min-height:600px}
.hcn-name{position:absolute;left:-2%;bottom:-.16em;font:var(--dw) min(22vw,calc(160vw / var(--len)))/1 var(--fd);letter-spacing:var(--dtr);text-transform:var(--dcase);white-space:nowrap;color:var(--cine);-webkit-text-stroke:2px rgba(255,255,255,.12);paint-order:stroke fill;pointer-events:none;user-select:none}
.hcn-art{position:absolute;right:-2%;top:0;bottom:0;width:56%}
.hcn-art svg.sa{width:100%;height:100%}
.hcn-light{position:absolute;right:14%;top:-20%;width:40%;height:110%;background:radial-gradient(50% 60% at 50% 30%,color-mix(in srgb,var(--priCine) 26%,transparent),transparent 70%);mix-blend-mode:screen;pointer-events:none}
.hcn-veil{position:absolute;inset:0;background:linear-gradient(90deg,var(--cine) 30%,color-mix(in srgb,var(--cine) 55%,transparent) 55%,transparent 78%),linear-gradient(0deg,var(--cine),transparent 34%);pointer-events:none}
.hcn{position:relative;z-index:2}.hcn>*{max-width:56%}
.hero-cinema{--h1:clamp(46px,7.4vw,96px)}.hero-cinema h1{margin-top:20px;color:#fff}
.hero-cinema .lead{color:rgba(255,255,255,.78)}.hero-cinema .kicker{color:var(--priCine)}
body .hero-cinema .btn.ghost{color:#fff;border-color:rgba(255,255,255,.35)}
body.btn-outline .hero-cinema .btn:not(.ghost){color:var(--priCine);border-color:var(--priCine)}
body.btn-outline .hero-cinema .btn:not(.ghost):hover{background:var(--priCine);color:var(--cine)}
body:not(.btn-outline):not(.btn-gradient) .hero-cinema .btn:not(.ghost){box-shadow:0 0 0 1px rgba(255,255,255,.22)}
body.btn-shadow_block .hero-cinema .btn{border-color:#fff;box-shadow:4px 4px 0 rgba(255,255,255,.85)}
.hero-cinema .seal{background:rgba(255,255,255,.08);color:#fff;border-color:rgba(255,255,255,.18)}.hero-cinema .seal b,.hero-cinema .seal svg{color:var(--priCine)}
.hcn-credit{position:absolute;z-index:2;right:clamp(20px,4vw,44px);top:30px;font:700 11px/1 var(--fk);letter-spacing:.3em;text-transform:uppercase;color:rgba(255,255,255,.5);white-space:nowrap}
.hcn-credit::before{content:"";display:inline-block;width:40px;height:1px;background:currentColor;vertical-align:middle;margin-right:14px}
/* editorial */
.hero-editorial{padding:clamp(32px,4vw,56px) 0 clamp(64px,7vw,96px)}
.he-top{display:flex;justify-content:space-between;align-items:center;gap:16px;border-top:2px solid var(--ink);border-bottom:1px solid var(--line);padding:13px 0;margin-bottom:clamp(28px,4vw,48px)}
.he-top .kicker::before{display:none}
.he-number{font:600 12px/1 var(--fk);letter-spacing:.16em;text-transform:uppercase;color:var(--muted);white-space:nowrap}
.hero-editorial{--h1:clamp(48px,8.6vw,118px)}.hero-editorial h1{line-height:.95;max-width:1040px}
.hero-editorial h1 em{font-style:italic;color:var(--priTxt)}
.he-grid{display:grid;grid-template-columns:1fr 1.2fr .5fr;gap:clamp(24px,3.4vw,48px);margin-top:clamp(32px,4vw,56px);align-items:start}
.he-grid .lead{margin-top:0;font-size:18px}
.he-figure{margin:0}
.he-figure .frame{aspect-ratio:4/3}
.he-figure figcaption{display:flex;gap:12px;margin-top:12px;font:italic 14px/1.45 var(--fcap);color:var(--muted);text-transform:none;letter-spacing:0}
.he-figure figcaption span{font:700 10.5px/1.6 var(--fk);font-style:normal;letter-spacing:.14em;text-transform:uppercase;color:var(--priTxt);white-space:nowrap}
.he-summary{border-top:1px solid var(--ink);padding-top:14px}
.he-summary b{display:block;font:800 11px/1 var(--fk);letter-spacing:.18em;text-transform:uppercase;margin-bottom:10px}
.he-summary ol{list-style:none;margin:0;padding:0}
.he-summary a{display:flex;gap:12px;padding:10px 0;border-bottom:1px solid var(--line);text-decoration:none;font:500 14.5px/1.3 var(--fb);transition:color .2s,padding .3s}
.he-summary a span{font:700 11.5px/1.5 var(--fk);color:var(--muted)}.he-summary a:hover{color:var(--priTxt);padding-left:6px}
/* cartões flutuantes */
.hero-cards{padding:clamp(40px,6vw,84px) 0 clamp(64px,8vw,104px)}
.hk{display:grid;grid-template-columns:1fr 1.02fr;gap:clamp(32px,5vw,64px);align-items:center}
.hero-cards{--h1:clamp(40px,5.8vw,76px)}.hero-cards h1{margin-top:22px}
.hk-stage{position:relative;padding:48px 36px 56px 44px}
.hk-photo{aspect-ratio:1/1;border-radius:calc(var(--r) + 14px);box-shadow:0 50px 90px -60px var(--sh)}
body.corners-sharp .hk-photo{border-radius:0}
.float{position:absolute;z-index:3;display:flex;align-items:center;gap:12px;background:color-mix(in srgb,var(--bg) 92%,transparent);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border:1px solid var(--line);border-radius:calc(var(--r) + 6px);padding:12px 18px 12px 12px;box-shadow:0 28px 50px -26px var(--sh);animation:float 6s ease-in-out infinite;max-width:260px}
.float b{display:block;font:var(--dw) 21px/1.05 var(--fd);letter-spacing:var(--dtr)}
.float small{display:block;font:600 12px/1.3 var(--fb);color:var(--muted);margin-top:4px}
.float-icon{width:42px;height:42px;border-radius:calc(var(--r)*.6 + 6px);display:grid;place-items:center;flex:none;background:var(--pri);color:var(--onPri)}
.float-mini{width:52px;height:52px;border-radius:50%;overflow:hidden;flex:none}
.float.f1{top:4%;left:0}.float.f2{top:42%;right:0;animation-delay:-2s}.float.f2 .float-icon{background:var(--acc);color:var(--onAcc)}.float.f3{bottom:2%;left:14%;animation-delay:-4s}
/* minimal */
.hero-minimal{padding:clamp(80px,10vw,140px) 0 clamp(72px,9vw,120px);text-align:center}
.hm-lines{position:absolute;inset:0;pointer-events:none;display:flex;justify-content:space-between;max-width:1180px;margin:0 auto;padding:0 clamp(20px,4vw,44px)}
.hm-lines i{width:1px;background:var(--line)}
.hm{position:relative;max-width:820px}
.hm-sym{position:relative;width:132px;height:132px;margin:0 auto 38px;color:var(--priTxt)}
.hm-sym .seal-spin{position:absolute;inset:0;width:100%;height:100%}
.hm-sym .hmsym{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)}
.hero-minimal{--h1:clamp(40px,5.8vw,72px)}.hero-minimal .lead{margin:24px auto 0}
.hm-facts{display:grid;grid-template-columns:repeat(3,1fr);margin-top:clamp(56px,7vw,88px);border-top:1px solid var(--line)}
.hm-fact{padding:22px 12px 0;border-left:1px solid var(--line)}.hm-fact:first-child{border-left:0}
.hm-facts.hm-seals{display:block;border-top:0;margin-top:40px}
.hm-fact b{display:block;font:var(--dw) clamp(26px,3vw,36px)/1 var(--fd);letter-spacing:var(--dtr);color:var(--priTxt)}
.hm-fact span{display:block;margin-top:8px;font:600 13px/1.35 var(--fb);color:var(--muted)}
/* lúdico */
.hero-playful{padding:clamp(48px,6vw,88px) 0 clamp(64px,8vw,104px)}
.hl{display:grid;grid-template-columns:1.05fr .95fr;gap:clamp(24px,4vw,48px);align-items:center;position:relative}
.bubbles{position:absolute;inset:0;pointer-events:none}
.bubbles i{position:absolute;border-radius:50%;animation:float 9s ease-in-out infinite}
.bubbles .b1{width:300px;height:300px;right:-110px;bottom:-120px;background:var(--sec)}
.bubbles .b2{width:110px;height:110px;right:5%;top:22px;background:var(--acc);animation-delay:-3s}
.bubbles .b3{width:64px;height:64px;left:47%;bottom:10%;background:var(--pri);opacity:.5;animation-delay:-5s}
.bubbles .b4{width:22px;height:22px;left:49%;top:16%;background:transparent;border:4px solid var(--priTxt)}
.hero-playful{--h1:clamp(42px,6vw,80px)}.hero-playful h1{margin-top:20px}
.hero-playful h1 mark{background:var(--sec);color:var(--onSec);padding:0 .14em;border-radius:.24em;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.hl-stage{position:relative;padding:28px}
.hl-blob{aspect-ratio:1/1;border-radius:58% 42% 52% 48%/46% 54% 46% 54%;box-shadow:0 40px 80px -50px var(--sh)}
body.corners-sharp .hl-blob{border-radius:0}
.sticker{position:absolute;z-index:3;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:12px 16px;border-radius:18px;border:4px solid #fff;box-shadow:0 14px 26px -14px rgba(0,0,0,.4);font:800 14px/1.15 var(--fb);animation:float 6s ease-in-out infinite}
.sticker small{display:block;font:700 10.5px/1.2 var(--fk);letter-spacing:.1em;text-transform:uppercase;opacity:.85;margin-bottom:4px}
.sticker.ad1{top:2%;left:-2%;background:var(--acc);color:var(--onAcc);transform:rotate(-8deg);font-size:20px}
.sticker.ad2{bottom:6%;right:-2%;background:var(--pri);color:var(--onPri);transform:rotate(6deg);animation-delay:-3s}
.sticker.ad1{animation-name:floatA}.sticker.ad2{animation-name:floatB}
@keyframes floatA{0%,100%{transform:rotate(-8deg) translateY(0)}50%{transform:rotate(-5deg) translateY(-8px)}}
@keyframes floatB{0%,100%{transform:rotate(6deg) translateY(0)}50%{transform:rotate(3deg) translateY(-8px)}}
.hl-scribble{position:absolute;right:8%;top:-6px;width:90px;color:var(--priTxt);z-index:3}
/* formulário */
.hero-form{padding:clamp(48px,6vw,88px) 0 clamp(64px,8vw,104px);background:linear-gradient(180deg,var(--soft),var(--bg) 85%)}
.hf{display:grid;grid-template-columns:1.1fr .9fr;gap:clamp(32px,5vw,64px);align-items:center}
.hero-form{--h1:clamp(38px,5.4vw,70px)}.hero-form h1{margin-top:20px}
.checks{list-style:none;padding:0;margin:28px 0 0;display:grid;gap:14px}
.checks info-row{display:flex;gap:12px;align-items:flex-start;font-weight:600}
.checks info-row svg{flex:none;width:26px;height:26px;padding:5px;border-radius:50%;background:var(--pri);color:var(--onPri);margin-top:-1px}
.hf-stage{position:relative;padding:22px 0 22px 22px}
.hf-stage::before{content:"";position:absolute;inset:0 22px 44px 0;border-radius:calc(var(--r) + 12px);background:var(--pri);transform:rotate(-3deg)}
body.corners-sharp .hf-stage::before{border-radius:0}
.hf-card{position:relative;background:var(--bg);border:1px solid var(--line);border-radius:calc(var(--r) + 8px);padding:clamp(24px,3vw,34px);box-shadow:0 40px 80px -40px var(--sh);display:grid;gap:16px}
.hf-card>b{font:var(--dw) 26px/1.12 var(--fd);letter-spacing:var(--dtr);text-transform:var(--dcase)}
.hf-steps{display:flex;gap:6px}.hf-steps i{flex:1;height:4px;border-radius:4px;background:var(--line)}.hf-steps i:first-child{background:var(--pri)}
.hf-card label{display:grid;gap:7px;font:700 11.5px/1 var(--fk);letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
.hf-card input{font:400 15px/1.2 var(--fb);padding:14px 15px;border-radius:calc(var(--r)*.6);border:1.5px solid var(--line);background:var(--bg);color:var(--ink);outline:none;transition:border-color .2s,box-shadow .2s}
.hf-card input:hover{border-color:color-mix(in srgb,var(--ink) 30%,transparent)}
.hf-card input:focus{border-color:var(--priTxt);box-shadow:0 0 0 4px color-mix(in srgb,var(--pri) 18%,transparent)}
.hf-card small{display:flex;align-items:center;justify-content:center;gap:8px;color:var(--muted);text-align:center;font-size:12.5px}
.hf-card small svg{color:var(--priTxt)}
/* showcase mosaic */
.hero-mosaic{padding:clamp(24px,3vw,40px) 0 clamp(56px,7vw,88px)}
.hmo{display:grid;grid-template-columns:1.3fr 1fr 1fr;grid-template-rows:minmax(250px,auto) minmax(220px,auto);gap:14px}
.hmo .t{border-radius:calc(var(--r) + 4px);padding:26px;position:relative;overflow:hidden}
body.corners-sharp .hmo .t{border-radius:0}
.t-text{grid-row:span 2;background:var(--surf);padding:clamp(28px,3.4vw,48px)!important;display:flex;flex-direction:column;justify-content:center}
.hero-mosaic{--h1:clamp(36px,4.6vw,64px)}.hero-mosaic h1{margin-top:18px}
.t-art{grid-column:span 2;padding:0!important}
.t-art .label-wrap{top:22%;right:6%}
.t-item{background:var(--pri);color:var(--onPri);display:flex;flex-direction:column;justify-content:flex-end;transition:transform .4s cubic-bezier(.2,.8,.2,1)}
.t-item:hover{transform:translateY(-4px)}
.t-item.alt{background:var(--ink);color:var(--bg)}
.t-item h3{font-size:22px;max-width:70%}.t-item .p{font:var(--dw) 30px/1 var(--fd);letter-spacing:var(--dtr);margin-top:10px}
.t-item .tag{position:absolute;top:18px;left:18px;background:var(--bg);color:var(--ink)}
.t-mini{position:absolute;right:-18px;top:-18px;width:132px;height:132px;border-radius:50%;overflow:hidden;box-shadow:0 20px 40px -20px rgba(0,0,0,.5);transition:transform .6s cubic-bezier(.2,.8,.2,1)}
.t-item:hover .t-mini{transform:rotate(-12deg) scale(1.05)}
/* ============ SEÇÕES ============ */
/* números */
.sec-numbers{background:var(--deep);color:var(--onDeep);padding:calc(var(--sp)*.62) 0;overflow:hidden}
.sec-numbers .pattern{position:absolute;inset:0;opacity:.07;pointer-events:none;color:var(--onDeep)}.sec-numbers .pattern svg{width:100%;height:100%}
.stats{position:relative;display:grid;grid-template-columns:repeat(3,1fr)}
.num{padding:6px clamp(16px,3vw,44px);border-left:1px solid color-mix(in srgb,var(--onDeep) 18%,transparent)}
.num:first-child{border-left:0;padding-left:0}
.num-index{display:block;font:700 11.5px/1 var(--fk);letter-spacing:.16em;opacity:.55;margin-bottom:20px}
.num b{display:block;font:var(--dw) clamp(44px,6vw,80px)/.95 var(--fd);letter-spacing:var(--dtr);color:var(--numCor);font-variant-numeric:lining-nums}
.num span:last-child{display:block;margin-top:14px;font:600 14.5px/1.35 var(--fb);opacity:.8}
/* cardápio */
.menu{display:grid;grid-template-columns:1fr 1.08fr;gap:clamp(28px,4.5vw,64px);align-items:start}
.dish{display:flex;gap:20px;align-items:flex-start}
.dish-featured{flex-direction:column;gap:0}
.dish-photo{width:100%;aspect-ratio:5/4;margin-bottom:24px;box-shadow:0 40px 70px -50px var(--sh)}
.dish-photo .tag{position:absolute;left:18px;top:18px;z-index:2}
.dish-featured .dish-text{width:100%}.dish-featured h3{font-size:clamp(24px,2.3vw,30px)}.dish-featured .price{font-size:clamp(24px,2.3vw,30px)}
.menu-list{display:grid}
.menu-list .dish{padding:24px 0;border-bottom:1px dashed color-mix(in srgb,var(--ink) 18%,transparent)}
.menu-list .dish:first-child{padding-top:4px}
.dish-mini{flex:none;width:88px;height:88px;border-radius:50%;overflow:hidden;box-shadow:0 14px 26px -16px var(--sh);transition:transform .6s cubic-bezier(.2,.8,.2,1)}
body.corners-sharp .dish-mini{border-radius:0}
.dish:hover .dish-mini{transform:rotate(-10deg) scale(1.06)}
.dish-text{flex:1;min-width:0}
.dish-top{display:flex;align-items:baseline;gap:10px}
.dish-top h3{font-size:21px}
.dish-top .dots{flex:1;min-width:14px;border-bottom:2px dotted color-mix(in srgb,var(--ink) 26%,transparent);transform:translateY(-6px)}
.dish p{color:var(--muted);margin-top:8px;font-size:15px}.dish .tag{margin-top:12px}
.menu-note{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;margin-top:40px;padding:16px 22px;border:1.5px dashed color-mix(in srgb,var(--priTxt) 50%,transparent);border-radius:var(--r);font-weight:600}
.menu-note svg{color:var(--priTxt);flex:none}.menu-note span{color:var(--muted);font-weight:500}
/* serviços */
.services-wrap{display:grid;grid-template-columns:.92fr 1.08fr;gap:clamp(32px,5vw,72px);align-items:start}
.services-side .sec-head{margin-bottom:30px}
.services-photo{aspect-ratio:5/4;box-shadow:0 40px 70px -50px var(--sh)}
.services{display:grid;border-top:1px solid var(--line)}
.service{position:relative;isolation:isolate;display:grid;grid-template-columns:auto 1fr auto;gap:4px 20px;align-items:center;padding:26px 10px;border-bottom:1px solid var(--line);text-decoration:none;color:inherit;transition:padding .4s cubic-bezier(.2,.8,.2,1)}
.service::before{content:"";position:absolute;inset:0;z-index:-1;background:var(--soft);transform:scaleY(0);transform-origin:bottom;transition:transform .4s cubic-bezier(.2,.8,.2,1)}
.sec.alt .service::before{background:var(--bg)}
.service:hover::before{transform:scaleY(1)}.service:hover{padding-left:20px;padding-right:20px}
.service-number{font:700 12.5px/1 var(--fk);letter-spacing:.08em;color:var(--muted);align-self:start;margin-top:8px}
.service h3{font-size:clamp(20px,2vw,24px)}.service p{color:var(--muted);font-size:15px;margin-top:6px}
.service-arrow{display:flex;align-items:center;gap:16px}.service .price{font-size:20px}
.service-chevron{width:46px;height:46px;border-radius:50%;border:1.5px solid var(--line);display:grid;place-items:center;color:var(--priTxt);transition:all .4s cubic-bezier(.2,.8,.2,1);flex:none}
.service:hover .service-chevron{background:var(--pri);border-color:var(--pri);color:var(--onPri);transform:rotate(-45deg)}
/* plans */
.plans{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;align-items:stretch;padding-top:12px}
.plan{display:flex;flex-direction:column;gap:16px;padding:32px 28px;position:relative;transition:transform .4s cubic-bezier(.2,.8,.2,1),box-shadow .4s}
.plan:hover{transform:translateY(-4px);box-shadow:0 30px 60px -36px var(--sh)}
.plan-top{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:26px}
.plan-number{font:700 11.5px/1 var(--fk);letter-spacing:.16em;text-transform:uppercase;color:var(--muted)}
.plan h3{font-size:24px}
.plan-price{display:flex;align-items:flex-start;gap:4px;font-family:var(--fd);font-weight:var(--dw);letter-spacing:var(--dtr);font-variant-numeric:lining-nums}
.plan-price small{font-size:17px;margin-top:8px}
.plan-price b{font-size:clamp(44px,4.6vw,60px);line-height:.9;font-weight:inherit}
.plan-price .suffix{align-self:flex-end;margin:0 0 5px 2px;font-size:15px;opacity:.7;font-family:var(--fb);font-weight:600;letter-spacing:0}
.plan .desc{opacity:.8;font-size:14.5px}
.plan ul{list-style:none;padding:18px 0 0;margin:0;display:grid;gap:11px;font-size:14.5px;border-top:1px solid var(--line)}
.plan info-row{display:flex;gap:10px;align-items:flex-start}.plan info-row svg{flex:none;margin-top:3px;color:var(--priTxt)}
.plan .btn{margin-top:auto}
.plan.dest{background:var(--pri)!important;color:var(--onPri);border-color:var(--pri);transform:translateY(-12px);box-shadow:0 44px 70px -40px var(--sh)}
.plan.dest:hover{transform:translateY(-16px)}
.plan.dest .plan-number{color:inherit;opacity:.8}.plan.dest ul{border-color:color-mix(in srgb,var(--onPri) 25%,transparent)}.plan.dest info-row svg{color:inherit}
body .plan.dest .btn{background:var(--onPri);color:var(--pri);border-color:var(--onPri);box-shadow:none}
/* how it works */
.steps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(24px,3vw,48px);position:relative}
.steps::before{content:"";position:absolute;left:44px;right:calc((100% - 2 * clamp(24px,3vw,48px)) / 3 - 44px);top:44px;border-top:2px dashed color-mix(in srgb,var(--priTxt) 45%,transparent)}
.step{position:relative}
.step-number{position:relative;z-index:1;display:grid;place-items:center;width:88px;height:88px;border-radius:50%;background:var(--bg);border:2px solid var(--priTxt);font:var(--dw) 32px/1 var(--fd);letter-spacing:var(--dtr);color:var(--priTxt);transition:all .4s cubic-bezier(.2,.8,.2,1)}
body.corners-sharp .step-number{border-radius:0}
.sec.alt .step-number{background:var(--surf)}
.step:last-child .step-number{background:var(--pri);color:var(--onPri);border-color:var(--pri)}
.step:hover .step-number{background:var(--pri);color:var(--onPri);border-color:var(--pri);transform:rotate(-8deg) scale(1.04)}
.step:not(:last-child)::after{content:"";position:absolute;top:39px;right:4%;width:10px;height:10px;border-top:2px solid var(--priTxt);border-right:2px solid var(--priTxt);transform:rotate(45deg);opacity:.7}
.step h3{margin-top:26px;font-size:22px}.step p{color:var(--muted);margin-top:10px;font-size:15.5px;max-width:30ch}
/* booking */
.agenda{display:grid;grid-template-columns:.95fr 1.05fr;gap:clamp(32px,5vw,72px);align-items:center}
.agenda-list{list-style:none;padding:0;margin:0 0 32px;display:grid;gap:12px}
.agenda-list info-row{display:flex;gap:12px;align-items:center;font-weight:600}.agenda-list info-row svg{color:var(--priTxt);flex:none}
.cal-stage{position:relative;padding:26px 0 34px 26px}
.cal-stage::before{content:"";position:absolute;inset:0 30px 60px 0;border-radius:calc(var(--r) + 12px);background:var(--pri);opacity:.14;transform:rotate(-3deg)}
.cal{position:relative;display:grid;gap:18px;box-shadow:0 40px 80px -44px var(--sh)}
.cal-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.cal-top small{display:block;font:700 11px/1 var(--fk);letter-spacing:.14em;text-transform:uppercase;color:var(--muted);margin-bottom:7px}
.cal-top b{font:700 16px/1.25 var(--fb)}
.cal-month{font:700 11.5px/1 var(--fk);letter-spacing:.1em;text-transform:uppercase;padding:8px 11px;border-radius:999px;background:var(--soft);color:var(--priTxt);white-space:nowrap}
.days{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
.day{border:1.5px solid var(--line);border-radius:calc(var(--r)*.7);padding:12px 4px;text-align:center;font:600 12px/1.2 var(--fb);color:var(--muted);transition:border-color .2s,transform .2s}
.day b{display:block;font:var(--dw) 24px/1.1 var(--fd);color:var(--ink);margin-top:4px}
.day:hover{border-color:var(--priTxt);transform:translateY(-2px)}
.day.on{background:var(--pri);border-color:var(--pri);color:var(--onPri)}.day.on b{color:var(--onPri)}
.time-slots{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.time-slot{border:1.5px solid var(--line);border-radius:999px;padding:11px 6px;text-align:center;font:700 14px/1 var(--fb);font-variant-numeric:tabular-nums;transition:border-color .2s}
.time-slot:hover{border-color:var(--priTxt)}
.time-slot.on{border-color:var(--pri);color:var(--priTxt);background:var(--soft);box-shadow:inset 0 0 0 1px var(--pri)}.time-slot.x{opacity:.35;text-decoration:line-through}
.cal-toast{position:absolute;z-index:2;right:-6px;bottom:0;display:flex;gap:10px;align-items:center;background:var(--ink);color:var(--bg);padding:13px 18px;border-radius:14px;font:700 13.5px/1.2 var(--fb);box-shadow:0 24px 40px -20px var(--sh);animation:float 6s ease-in-out infinite}
.cal-toast svg{color:var(--acc2)}
/* delivery */
.delivery{display:grid;grid-template-columns:1fr 1.05fr;gap:clamp(32px,5vw,64px);align-items:center}
.channels{display:grid;gap:12px}
.channel{display:flex;gap:16px;align-items:center;padding:18px 22px;transition:transform .35s cubic-bezier(.2,.8,.2,1),border-color .35s}
.channel:hover{transform:translateX(6px);border-color:var(--priTxt)}
.channel h3{font-size:18px}.channel p{color:var(--muted);font-size:14.5px;margin-top:3px}
.delivery-map{aspect-ratio:5/4;box-shadow:0 40px 70px -50px var(--sh)}
.delivery-chip{position:absolute;z-index:2;left:16px;right:16px;bottom:16px;display:flex;gap:12px;align-items:center;background:var(--bg);color:var(--ink);border-radius:calc(var(--r) + 2px);padding:12px 16px;font:700 14px/1.3 var(--fb);box-shadow:0 18px 36px -20px var(--sh)}
.delivery-chip svg{color:var(--priTxt);flex:none}
.info-strip{margin-top:20px;display:flex;gap:12px;align-items:center;font-weight:600;color:var(--muted);font-size:15px}.info-strip svg{color:var(--priTxt);flex:none}
/* before and after */
.ad{position:relative;aspect-ratio:2.1/1;border-radius:calc(var(--r) + 4px);overflow:hidden;isolation:isolate;cursor:ew-resize;box-shadow:0 40px 80px -56px var(--sh)}
body.corners-sharp .ad{border-radius:0}
.ad-side{position:absolute;inset:0}.ad-side svg.sa{width:100%;height:100%}
.ad-before svg.sa{filter:grayscale(.92) contrast(.88) brightness(.98)}
.ad-after{clip-path:inset(0 0 0 50%);transition:clip-path 1.1s cubic-bezier(.7,0,.2,1)}
.ad:hover .ad-after{clip-path:inset(0 0 0 22%)}
.ad-handle{position:absolute;z-index:3;top:0;bottom:0;left:50%;width:3px;margin-left:-1.5px;background:#fff;transition:left 1.1s cubic-bezier(.7,0,.2,1)}
.ad:hover .ad-handle{left:22%}
.ad-handle i{position:absolute;top:50%;left:50%;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;background:#fff;color:#111;display:grid;place-items:center;box-shadow:0 10px 30px rgba(0,0,0,.28);animation:handle 2.6s ease-in-out infinite}
@keyframes handle{0%,100%{box-shadow:0 10px 30px rgba(0,0,0,.28),0 0 0 0 rgba(255,255,255,.7)}50%{box-shadow:0 10px 30px rgba(0,0,0,.28),0 0 0 10px rgba(255,255,255,0)}}
.ad-label{position:absolute;z-index:2;top:18px;font:800 11px/1 var(--fk);letter-spacing:.18em;text-transform:uppercase;padding:9px 12px;border-radius:999px}
.ad-before .ad-label{left:18px;background:rgba(20,20,20,.7);color:#fff}.ad-after .ad-label{right:18px;background:var(--pri);color:var(--onPri)}
.ad-legend{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:26px}
.ad-legend p{display:flex;gap:14px;align-items:baseline;font:var(--dw) clamp(19px,2vw,24px)/1.25 var(--fd);letter-spacing:var(--dtr);text-transform:none}
.ad-legend span{flex:none;font:800 11px/1 var(--fk);letter-spacing:.16em;text-transform:uppercase;color:var(--muted)}
.ad-legend p:last-child span{color:var(--priTxt)}
.ad-tip{display:flex;align-items:center;gap:8px;margin-top:14px;font:600 12.5px/1.2 var(--fb);color:var(--muted)}
.touch-only{display:none}@media (hover:none){.mouse-only{display:none}.touch-only{display:inline}}
/* team */
.team{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(18px,3vw,32px)}
.member{margin:0}
.member-photo{aspect-ratio:5/6;transition:transform .6s cubic-bezier(.2,.8,.2,1)}
.member:hover .member-photo{transform:translateY(-6px)}
.member figcaption{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-top:18px;padding-top:14px;border-top:1px solid var(--line)}
.member h3{font-size:22px}.member p{color:var(--muted);font-size:14px;text-align:right}
/* nossa história */
.story{display:grid;grid-template-columns:1fr 1fr;gap:clamp(40px,6vw,88px);align-items:center}
.story p.text{font-size:clamp(17px,1.45vw,19px);line-height:1.75}
.story p.text::first-letter{float:left;font:var(--dw) 3.9em/.82 var(--fd);color:var(--priTxt);margin:.06em .12em 0 0}
.signature{display:flex;align-items:center;gap:16px;margin-top:30px}
.signature-name{font-family:var(--fs);font-style:var(--fsi);font-size:36px;line-height:1;color:var(--priTxt)}
.signature small{display:block;font:700 11px/1.3 var(--fk);letter-spacing:.16em;text-transform:uppercase;color:var(--muted);padding-left:16px;border-left:1px solid var(--line)}
.collage{position:relative;padding:32px 20px 70px 44px}
.collage-photo{aspect-ratio:4/3.3;box-shadow:0 50px 80px -56px var(--sh)}
.polaroid{position:absolute;z-index:2;left:0;bottom:0;width:44%;margin:0;background:#fffdf8;padding:10px 10px 42px;box-shadow:0 30px 50px -24px rgba(0,0,0,.45);transform:rotate(-7deg);transition:transform .6s cubic-bezier(.2,.8,.2,1)}
.polaroid:hover{transform:rotate(-3deg) scale(1.03)}
.polaroid .frame{aspect-ratio:1;border-radius:2px!important}
.polaroid figcaption{position:absolute;left:0;right:0;bottom:12px;text-align:center;font-family:var(--fs);font-style:var(--fsi);font-size:19px;line-height:1;color:#3a3530}
.tape{position:absolute;z-index:3;top:18px;left:34%;width:96px;height:28px;background:color-mix(in srgb,var(--acc) 60%,transparent);transform:rotate(-5deg);box-shadow:0 2px 4px rgba(0,0,0,.08)}
.story-seal{width:118px;height:118px;right:0;top:0}
/* gallery */
.gallery{display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:clamp(150px,15vw,196px);gap:14px}
.gallery figure{margin:0;position:relative;overflow:hidden;border-radius:var(--r);background:var(--soft);isolation:isolate}
.gallery figure svg.sa{position:absolute;inset:0;width:100%;height:100%;transition:transform 1.4s cubic-bezier(.2,.8,.2,1)}
.gallery figure:hover svg.sa{transform:scale(1.06)}
.g1{grid-column:1/3;grid-row:1/3}.g2{grid-column:3/5;grid-row:1}.g3{grid-column:3;grid-row:2}.g4{grid-column:4;grid-row:2/4}.g5{grid-column:1;grid-row:3}.g6{grid-column:2/4;grid-row:3}
.gallery figcaption{position:absolute;z-index:2;left:12px;right:12px;bottom:12px;display:flex;pointer-events:none}
.gallery-label{display:inline-flex;align-items:center;gap:8px;max-width:100%;background:var(--bg);color:var(--ink);padding:6px 12px 6px 6px;border-radius:999px;font:700 12.5px/1.2 var(--fb);box-shadow:0 10px 24px -12px rgba(0,0,0,.45);transition:transform .4s cubic-bezier(.2,.8,.2,1)}
.gallery figure:hover .gallery-label{transform:translateY(-4px)}
.gallery-label i{flex:none;font:800 10px/1 var(--fk);font-style:normal;letter-spacing:.06em;background:var(--pri);color:var(--onPri);border-radius:999px;padding:5px 7px}
.gallery-label small{font-weight:700;color:var(--priTxt);white-space:nowrap}
.gallery-label span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
body.corners-sharp .gallery-label,body.corners-sharp .gallery-label i{border-radius:2px}
.g4::after{content:"";position:absolute;z-index:1;inset:35% 0 0;background:linear-gradient(transparent,rgba(0,0,0,.72));pointer-events:none}
.g4 figcaption{flex-direction:column;align-items:flex-start;gap:10px}
.gallery-backstage{color:#fff;font:italic 500 14px/1.5 var(--fb)}
/* testimonials */
.testimonials{display:grid;grid-template-columns:1.2fr 1fr;grid-template-rows:auto auto;gap:18px}
.testimonial{margin:0;display:flex;flex-direction:column;gap:16px;position:relative;transition:transform .4s cubic-bezier(.2,.8,.2,1),box-shadow .4s}
.testimonial:hover{transform:translateY(-4px);box-shadow:0 30px 60px -40px var(--sh)}
.testimonial-featured{grid-row:1/3;background:var(--pri)!important;color:var(--onPri);border-color:var(--pri)!important;padding:clamp(28px,4vw,52px)!important;justify-content:space-between}
.quotes{font:var(--dw) 120px/.62 var(--fd);color:var(--priTxt);height:52px;user-select:none}
.testimonial:not(.testimonial-featured) .quotes{font-size:72px;height:30px}
.testimonial-featured .quotes{color:var(--onPri);opacity:.5}
.testimonial blockquote{margin:0;font-size:16.5px;line-height:1.6}
.testimonial-featured blockquote{font:var(--dw) clamp(22px,2.4vw,32px)/1.3 var(--fd);letter-spacing:var(--dtr);text-transform:none}
.testimonial figcaption{display:flex;align-items:center;gap:12px;margin-top:auto;font:700 14px/1.2 var(--fb)}
.testimonial figcaption i{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:var(--soft);color:var(--priTxt);font:800 15px/1 var(--fb);font-style:normal;flex:none}
.testimonial-featured figcaption i{background:var(--onPri);color:var(--pri)}
.testimonial figcaption small{display:block;font:600 12px/1.3 var(--fb);opacity:.7;margin-top:3px}
.testimonial .stars{color:#f5b301;letter-spacing:2px;font-size:14px;margin-left:auto;white-space:nowrap}.testimonial-featured .stars{color:var(--onPri)}
.testimonial-rating{display:flex;align-items:center;gap:16px;justify-self:end;margin-bottom:8px}
.testimonial-rating b{font:var(--dw) clamp(44px,5vw,64px)/1 var(--fd);letter-spacing:var(--dtr);color:var(--priTxt)}
.testimonial-rating span{display:block;color:#f5b301;letter-spacing:2px}.testimonial-rating small{display:block;font:600 13px/1.3 var(--fb);color:var(--muted)}
/* clients */
.logos{display:grid;grid-template-columns:repeat(5,1fr);border-top:1px solid var(--line);border-left:1px solid var(--line)}
.logos span{display:grid;place-items:center;min-height:128px;padding:16px;border-right:1px solid var(--line);border-bottom:1px solid var(--line);color:var(--muted);opacity:.8;transition:color .35s,opacity .35s,background-color .35s}
.logos span:hover{color:var(--ink);opacity:1;background:var(--soft)}
/* faq */
.faq-wrap{display:grid;grid-template-columns:.8fr 1.2fr;gap:clamp(32px,5vw,80px);align-items:start}
.faq-help{display:grid;gap:10px;justify-items:start}
.faq-help b{font:var(--dw) 22px/1.2 var(--fd);letter-spacing:var(--dtr);text-transform:var(--dcase)}
.faq-help p{color:var(--muted);font-size:15px}.faq-help .btn{margin-top:8px}
.faq{border-top:1px solid var(--line)}
.faq details{border-bottom:1px solid var(--line)}
.faq summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:auto 1fr auto;gap:18px;align-items:center;padding:24px 0;font:700 18px/1.35 var(--fb);transition:color .2s}
.faq summary::-webkit-details-marker{display:none}.faq summary:hover{color:var(--priTxt)}
.faq-number{font:700 12px/1 var(--fk);letter-spacing:.08em;color:var(--muted)}
.faq-more{position:relative;width:36px;height:36px;border-radius:50%;border:1.5px solid var(--line);flex:none;transition:background-color .35s,border-color .35s}
.faq-more::before,.faq-more::after{content:"";position:absolute;left:50%;top:50%;width:12px;height:2px;margin:-1px 0 0 -6px;border-radius:2px;background:var(--priTxt);transition:transform .35s cubic-bezier(.2,.8,.2,1),background-color .35s}
.faq-more::after{transform:rotate(90deg)}
.faq details[open] .faq-more{background:var(--pri);border-color:var(--pri)}
.faq details[open] .faq-more::before,.faq details[open] .faq-more::after{background:var(--onPri)}.faq details[open] .faq-more::after{transform:rotate(0)}
.faq details p{color:var(--muted);padding:0 54px 26px 40px;margin-top:-4px}
/* localização */
.local{display:grid;grid-template-columns:1.4fr .6fr;gap:18px;align-items:stretch}
.map{min-height:380px}
.local-info{display:grid;gap:22px;align-content:start}
.info-row{display:flex;gap:14px;align-items:flex-start}.info-row svg{color:var(--priTxt);margin-top:2px;flex:none}
.info-row small{display:block;font:700 10.5px/1.2 var(--fk);letter-spacing:.16em;text-transform:uppercase;color:var(--muted);margin-bottom:5px}
.info-row span{font-size:15.5px;font-weight:600}
/* lead capture */
.sec-lead{background:var(--soft2)}
.coupon{position:relative;display:grid;grid-template-columns:1.12fr .88fr;background:var(--bg);border-radius:calc(var(--r) + 8px);border:1px solid var(--line);box-shadow:0 40px 80px -56px var(--sh)}
body.corners-sharp .coupon{border-radius:0}
.coupon-left{position:relative;padding:clamp(28px,4vw,56px);border-right:2px dashed var(--line)}
.coupon-left .sec-head{margin:0}
.coupon-left::before,.coupon-left::after{content:"";position:absolute;right:-16px;width:30px;height:30px;border-radius:50%;background:var(--soft2);border:1px solid var(--line)}
.coupon-left::before{top:-16px}.coupon-left::after{bottom:-16px}
.coupon-right{padding:clamp(28px,4vw,56px);display:flex;flex-direction:column;justify-content:center;gap:12px}
.coupon-icon{width:56px;height:56px;border-radius:calc(var(--r)*.7 + 6px);display:grid;place-items:center;background:var(--pri);color:var(--onPri);margin-bottom:6px}
.lead-form{display:grid;gap:8px;background:var(--surf);padding:7px;border-radius:min(calc(var(--rb) + 6px),30px);border:1.5px solid var(--line);transition:border-color .2s,box-shadow .2s}
.lead-form:focus-within{border-color:var(--priTxt);box-shadow:0 0 0 4px color-mix(in srgb,var(--pri) 16%,transparent)}
.lead-form input{min-width:0;border:0;background:transparent;font:400 15.5px/1 var(--fb);padding:14px 12px;color:var(--ink);outline:none}
.lead-note{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--muted)}.lead-note svg{color:var(--priTxt)}
/* final call */
.cta-final{position:relative;overflow:hidden;background:var(--pri);color:var(--onPri);text-align:center;padding:calc(var(--sp)*1.1) 0}
.cta-final .pattern{position:absolute;inset:0;opacity:.09;color:var(--onPri);pointer-events:none}.cta-final .pattern svg{width:100%;height:100%}
.cta-final .wrap{position:relative;z-index:2}
.cta-final .kicker{color:var(--onPri);opacity:.85}.cta-final .kicker::before{display:none}
.cta-final h2{font-size:clamp(38px,5.6vw,76px);max-width:900px;margin:20px auto 0;color:var(--onPri);line-height:1}
.cta-final p{opacity:.86;margin-top:20px;font-size:18px}
body .cta-final .btn{background:var(--onPri);color:var(--pri);border-color:var(--onPri);box-shadow:none}
.cta-contact{display:flex;justify-content:center;flex-wrap:wrap;gap:8px 22px;margin-top:26px;font:600 14px/1.3 var(--fb);opacity:.85}
.cta-contact span{display:inline-flex;align-items:center;gap:8px}
.cta-object{position:absolute;z-index:1;width:clamp(64px,8vw,116px);filter:drop-shadow(0 18px 24px rgba(0,0,0,.2));animation:float 7s ease-in-out infinite}
.cta-object.o0{left:6%;top:18%}.cta-object.o1{right:7%;top:14%;animation-delay:-3s}.cta-object.o2{right:14%;bottom:12%;animation-delay:-5s;width:clamp(48px,5vw,80px)}
/* rodapé */
.footer{position:relative;overflow:hidden;background:var(--deep);color:var(--onDeep);padding-top:clamp(56px,7vw,92px);font-size:14.5px}
.footer-top{display:flex;justify-content:space-between;align-items:flex-end;gap:24px 40px;flex-wrap:wrap;padding-bottom:clamp(40px,5vw,60px);border-bottom:1px solid color-mix(in srgb,var(--onDeep) 14%,transparent)}
.footer-slogan{font:var(--dw) clamp(30px,4.4vw,58px)/1.02 var(--fd);letter-spacing:var(--dtr);text-transform:var(--dcase);max-width:15em;text-wrap:balance}
body .footer .btn{background:var(--onDeep);color:var(--deep);border-color:var(--onDeep);box-shadow:none}
.footer-main{display:grid;grid-template-columns:1.5fr 1fr 1fr 1.15fr;gap:40px;padding:48px 0 56px}
.footer-main .brand{color:var(--onDeep);margin-bottom:18px}
.footer-main h4{margin:0 0 16px;font:800 11px/1 var(--fk);letter-spacing:.18em;text-transform:uppercase;opacity:.55}
.footer-main ul{list-style:none;padding:0;margin:0;display:grid;gap:10px}
.footer-main p,.footer-main info-row{opacity:.86;line-height:1.6}.footer-main p+p{margin-top:10px}
.footer-main a{text-decoration:none;transition:opacity .2s}.footer-main a:hover{opacity:1;text-decoration:underline;text-underline-offset:3px}
.footer-about{max-width:32em}
.copy{display:flex;justify-content:space-between;align-items:center;gap:10px 24px;flex-wrap:wrap;padding:22px 0;border-top:1px solid color-mix(in srgb,var(--onDeep) 14%,transparent);font-size:12.5px}
.copy span{opacity:.62}
.copy a{display:inline-flex;align-items:center;gap:8px;text-decoration:none;font-weight:700;opacity:.85}.copy a:hover{opacity:1}
.copy a svg{transform:rotate(-90deg);transition:transform .3s}.copy a:hover svg{transform:rotate(-90deg) translateX(3px)}
.footer-giant{font:var(--dw) min(20vw,calc(150vw / var(--len)))/.78 var(--fd);letter-spacing:var(--dtr);text-transform:var(--dcase);white-space:nowrap;text-align:center;color:var(--deep);-webkit-text-stroke:2px color-mix(in srgb,var(--onDeep) 26%,transparent);paint-order:stroke fill;margin:6px 0 -.12em;user-select:none;pointer-events:none;overflow:hidden}
/* textures */
body.tx-grain::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:50;opacity:.08;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E");mix-blend-mode:multiply}
body.dark.tx-grain::after{mix-blend-mode:screen;opacity:.06}
body.tx-dots .sec:not(.alt):not(.sec-numbers):not(.sec-lead){background-image:radial-gradient(var(--line) 1.2px,transparent 1.4px);background-size:22px 22px}
body.tx-lines .sec:not(.alt):not(.sec-numbers):not(.sec-lead){background-image:linear-gradient(var(--grade) 1px,transparent 1px),linear-gradient(90deg,var(--grade) 1px,transparent 1px);background-size:48px 48px;background-position:-1px -1px}
/* bordas entre seções (forma = estilo de ilustração) */
body{--dh:0px;--dm:none}
body.img-organic{--dh:34px;--dm:${MASK.wave}}
body.img-stickers{--dh:22px;--dm:${MASK.bubbles}}
body.img-retro{--dh:14px;--dm:${MASK.zigzag}}
body.img-geometric{--dh:38px;--dm:${MASK.diagonal}}
body.img-flat{--dh:26px;--dm:${MASK.curve}}
/* mudança ao vivo e IA escrevendo */
@keyframes changed{0%{opacity:.35;transform:translateY(6px)}100%{opacity:1;transform:none}}
.changed{animation:changed .55s cubic-bezier(.2,.8,.2,1)}
.ai-writing::after{content:"";display:inline-block;width:.07em;height:.9em;background:currentColor;margin-left:.06em;vertical-align:-.08em;animation:blink .9s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
/* responsive */
@media (max-width:1060px){
  .nav-links{display:none}.nav-mobile{display:block}.nav-cta{margin-left:auto}
  .he-grid{grid-template-columns:1fr 1.2fr}.he-summary{display:none}
  .footer-main{grid-template-columns:1fr 1fr}
}
@media (max-width:900px){
  .he-grid{grid-template-columns:1fr 1fr}
  .hs-stage{padding:30px 0 26px 20px}.hk-stage{padding:44px 16px 52px 24px}.hl-stage{padding:22px 10px}
  .hs-seal{width:92px;height:92px}.label{min-width:132px;padding:28px 14px 14px}.label-price{font-size:22px}
  .sec-head.side{grid-template-columns:1fr}.sec-head.side>p,.testimonial-rating{justify-self:start}
  .hcn>*{max-width:62%}.hcn-art{width:62%;right:-12%}
  .plans{grid-template-columns:1fr;max-width:480px;margin:0 auto}.plan.dest{transform:none}.plan.dest:hover{transform:translateY(-4px)}
  .steps{grid-template-columns:1fr;gap:28px}.steps::before{left:43px;right:auto;top:10px;bottom:10px;border-top:0;border-left:2px dashed color-mix(in srgb,var(--priTxt) 45%,transparent)}
  .step{display:grid;grid-template-columns:88px 1fr;column-gap:24px}.step-number{grid-row:span 2}.step h3{margin-top:14px}.step:not(:last-child)::after{display:none}
  .testimonials{grid-template-columns:1fr}.testimonial-featured{grid-row:auto}
  .team{grid-template-columns:repeat(3,1fr);gap:14px}
  .logos{display:flex;flex-wrap:wrap;border:0}.logos span{flex:1 1 30%;min-height:100px;border:1px solid var(--line);margin:-1px 0 0 -1px}
  .gallery{grid-template-columns:repeat(2,1fr);grid-auto-rows:clamp(130px,30vw,220px)}
  .g1{grid-column:1/3;grid-row:auto/span 2}.g2{grid-column:1/3;grid-row:auto}.g3,.g5{grid-column:auto;grid-row:auto}.g4{grid-column:2;grid-row:auto/span 2}.g6{grid-column:1/3;grid-row:auto}
  .g3{grid-column:1}.g5{grid-column:1}
  .footer-main{grid-template-columns:1fr 1fr}
  .hmo{grid-template-columns:1fr 1fr}.t-text{grid-column:span 2;grid-row:auto}.t-art{grid-column:span 2;min-height:260px}
}
@media (max-width:720px){
  .hero-central .kicker::before{display:none}
  .hs,.hk,.hl,.hf,.agenda,.story,.local,.delivery,.menu,.services-wrap,.faq-wrap,.coupon,.he-grid{grid-template-columns:1fr}
  .hs-stage,.hk-stage,.hl-stage{max-width:520px;width:100%;margin:0 auto}
  .hcn>*{max-width:none}.hcn-art{width:100%;right:-34%;opacity:.4}.hcn-credit{display:none}
  .coupon-left{border-right:0;border-bottom:2px dashed var(--line)}.coupon-left::before{top:auto;bottom:-16px;left:-16px;right:auto}.coupon-left::after{bottom:-16px;right:-16px}
}
@media (max-width:640px){
  body{font-size:16px}
  .nav-in{height:64px;gap:14px}.nav-cta{display:none}.nav-mobile{margin-left:auto}
  .brand-symbol{width:34px;height:34px}.brand-name{font-size:19px}.mt-word,.mt-poster{font-size:23px}.mt-script{font-size:27px}
  .brand.long{flex:0 1 auto}.brand.long .brand-name{white-space:normal;font-size:16px;line-height:1.05}
  .actions .btn{flex:1 1 auto}
  .hs-stage{padding:26px 0 24px 18px}.hs-stage .label-wrap{right:-4px;top:14%}.label{min-width:128px;padding:28px 14px 14px}.label-price{font-size:22px}
  .chip{padding:10px 14px 10px 10px}.chip b{font-size:19px}.chip-ic{width:36px;height:36px}
  .hk-stage{padding:40px 8px 48px 14px}.float{max-width:210px;padding:10px 14px 10px 10px}.float b{font-size:18px}.float-icon{width:36px;height:36px}.float-mini{width:42px;height:42px}
  .hm-facts{grid-template-columns:1fr}.hm-fact{border-left:0;border-top:1px solid var(--line);padding:16px 0}.hm-fact:first-child{border-top:0}
  .stats{grid-template-columns:1fr;gap:26px}.num{border-left:0;padding:0}
  .team{grid-template-columns:1fr;max-width:340px;margin:0 auto}
  .logos span{flex-basis:45%;min-height:84px}
  .ad{aspect-ratio:1.25/1}.ad-legend{grid-template-columns:1fr;gap:12px}
  .gallery{grid-auto-rows:clamp(120px,36vw,170px);gap:10px}
  .service{grid-template-columns:auto 1fr;padding:22px 4px}.service-arrow{grid-column:2;justify-content:space-between;margin-top:10px}
  .faq summary{font-size:16.5px;gap:14px}.faq details p{padding:0 0 22px 34px}
  .footer-main{grid-template-columns:1fr;gap:30px}.footer-top{flex-direction:column;align-items:flex-start}
  .collage{padding:26px 8px 60px 20px}.story-seal{width:92px;height:92px}
  .cal-stage{padding:18px 0 40px 12px}.days{gap:6px}.day{padding:10px 2px}.day b{font-size:20px}
  .hero-cinema{min-height:0}
  .hmo{grid-template-columns:1fr}.t-text,.t-art{grid-column:auto}.t-item{min-height:190px}
  .sticker.ad1{font-size:17px}.hl-stage{padding:20px 12px}
  .hc-object{width:58px}.hc-object.o0{left:auto;right:6%;top:auto;bottom:86px}.hc-object.o1{left:4%;top:auto;bottom:118px}.hc-object.o2,.hc-object.o3{display:none}.hero-central .hc{padding-bottom:150px}
  .cta-object{width:50px}.cta-object.o0{left:4%;top:14px}.cta-object.o1{right:4%;top:20px}.cta-object.o2{display:none}
}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
`;

import { esc, cap, mix, contrast, rgba, lum, casing, stripAccents } from './util.mjs';
import { adjustmentsCSS, headerColor, readableInk } from './adjustments-css.mjs';
import { symbolSVG, fontFaceCSS } from './brand.mjs';
import { HANDWRITTEN_FONT } from './logos.mjs';
import { pattern } from './art.mjs';
import { UI, ICON, svgIcon } from '../lib/icons.mjs';
import { scene, thumbnail, looseObject, rotatingSeal } from './site-art.mjs';

const ico = (name, size = 18, width = 2, cls = '') => svgIcon(UI[name] || (ICON[name] && ICON[name].svg) || name, { size, width, cls });
const arrowIcon = () => svgIcon(UI.arrow, { size: 18, width: 2.2, cls: 'arrow' });
const FULL_STAR = (size = 18) => svgIcon(ICON.star.svg, { size, width: 1.4, fill: 'currentColor' });
const STARS = '★★★★★';
const MENU_IC = '<path d="M4 7h16M4 12h16M4 17h10"/>';
const CLOSE_IC = '<path d="M6 6l12 12M18 6 6 18"/>';


// ------------------------------------------------------------------ per-version variables
export function cssVars(ctx) {
  const c = ctx.brand.colors, f = ctx.brand.fontConfig, s = ctx.site, M = ctx.brand;
  const r = { sharp: '2px', soft: '14px', round: '26px' }[s.corners] || '14px';
  const rb = { pill: '999px', soft: '12px', straight: '0px', outline: r, shadow_block: '6px', gradient: '14px' }[s.button] || '12px';
  const sp = Math.round(116 - s.density * 11);
  const cine = c.dark ? mix(c.bg, '#000000', 0.25) : mix(c.ink, '#000000', 0.35);
  // accent colors over fixed dark backgrounds (cinematic hero and stats strip): first palette color with enough contrast
  const priCine = [c.pri, c.acc, c.sec, c.priTxt].find((x) => contrast(x, cine) >= 4.5) || '#ffffff';
  const numColor = [c.pri, c.acc, c.sec, c.priTxt].find((x) => contrast(x, c.deep) >= 3.2) || c.onDeep;
  const acc2 = contrast(c.acc, c.bg) >= 1.9 ? c.acc : c.priTxt;
  const mode = f.script_logo && M.nameCase === 'uppercase' ? 'title_case' : M.nameCase;
  const lt = mode === 'uppercase' ? Math.max(0.06, parseFloat(f.letter_spacing) || 0) : parseFloat(f.letter_spacing) || 0;
  // handwritten lettering for notes and signature: the brand cursive when present, otherwise display italic
  const script = f.script_logo ? f.logo : (M.extraFonts || []).includes('dancing') ? HANDWRITTEN_FONT : null;
  return ':root{--bg:' + c.bg + ';--surf:' + c.surf + ';--ink:' + c.ink + ';--muted:' + c.muted + ';--pri:' + c.pri + ';--sec:' + c.sec + ';--acc:' + c.acc + ';--onPri:' + c.onPri + ';--onSec:' + c.onSec + ';--onAcc:' + c.onAcc + ';--line:' + c.line + ';--soft:' + c.soft + ';--soft2:' + c.soft2 + ';--deep:' + c.deep + ';--onDeep:' + c.onDeep + ';--priTxt:' + c.priTxt + ';--secTxt:' + c.secTxt + ';--cine:' + cine + ';--priCine:' + priCine + ';--numCor:' + numColor + ';--acc2:' + acc2 + ';'
    + '--sh:' + (c.dark ? 'rgba(0,0,0,.7)' : 'rgba(20,14,10,.34)') + ';--grade:' + (c.dark ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.055)') + ';'
    + '--fd:' + f.display + ';--fb:' + f.body + ';--fl:' + f.logo + ';--fk:' + (f.mono ? 'ui-monospace, "SF Mono",Menlo,Consolas,monospace' : f.typewriter ? '"American Typewriter","Courier New",monospace' : f.body) + ';--fs:' + (script || f.display) + ';--fsi:' + (script ? 'normal' : 'italic') + ';--fcap:' + (/(^|,\s*)serif\s*$/.test(f.display) ? f.display : f.body) + ';'
    + '--dw:' + f.display_weight + ';--lw:' + f.logo_weight + ';--lt:' + lt + 'em;--dtr:' + f.tracking + ';--dcase:' + (f.uppercase ? 'uppercase' : 'none') + ';--r:' + r + ';--rb:' + rb + ';--sp:' + sp + 'px}';
}

export function bodyClasses(ctx) {
  const s = ctx.site;
  return [ctx.brand.colors.dark ? 'dark' : 'light', 'btn-' + s.button, 'corners-' + s.corners, 'tx-' + s.texture, 'h-' + s.hero, 'img-' + s.illustration].join(' ');
}

// ------------------------------------------------------------------ pieces
const btnPri = (ctx, cls = '') => '<a class="btn ' + cls + '" href="#contact"><span data-field="cta">' + ico(ctx.site.cta.icon, 18) + esc(ctx.site.cta.text) + '</span></a>';
const kicker = (ctx) => '<span class="kicker">' + esc(ctx.pack.cat) + (ctx.city ? ' · ' + esc(ctx.city.name) : '') + '</span>';
const titulo = (ctx, html) => {
  const n = String(ctx.site.title).length, cls = [n > 40 ? 't-large' : n > 30 ? 't-medium' : ''].filter(Boolean).join(' ');
  return '<h1 data-field="title"' + (cls ? ' class="' + cls + '"' : '') + '>' + (html || esc(ctx.site.title)) + '</h1>';
};
const sub = (ctx) => '<p class="lead" data-field="subtitle">' + esc(ctx.site.subtitle) + '</p>';
const shortText = (t, max) => { t = String(t || ''); if (t.length <= max) return t; const c = t.slice(0, max); return c.slice(0, c.lastIndexOf(' ') > 20 ? c.lastIndexOf(' ') : max).replace(/[,.;:]$/, '') + '…'; };
const n2 = (i) => String(i).padStart(2, '0');

// the secondary button never repeats the primary one
const EMPTY_WORDS = new Set(['view', 'the', 'your', 'for', 'and', 'with', 'more']);
const words = (t) => new Set(stripAccents(String(t).toLowerCase()).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !EMPTY_WORDS.has(w)));
function secundario(ctx) {
  const S = ctx.site.sections, pri = words(ctx.site.cta.text);
  const op = [];
  // the label chosen in context.mjs leads to the section it promises
  if (ctx.site.itemsSection) op.push(['s-' + (ctx.site.secondaryTarget || ctx.site.itemsSection), ctx.site.secondary]);
  if (S.includes('about')) op.push(['s-about', 'Our story']);
  if (S.includes('how_it_works')) op.push(['s-how_it_works', 'How it works']);
  if (S.includes('gallery')) op.push(['s-gallery', 'See gallery']);
  if (S.includes('testimonials')) op.push(['s-testimonials', 'See testimonials']);
  if (S.includes('location')) op.push(['s-location', 'Where are we?']);
  op.push(['s-' + (S[0] || 'hero'), 'Learn more']);
  return op.find(([, t]) => ![...words(t)].some((w) => pri.has(w))) || op[op.length - 1];
}
const btnSec = (ctx) => { const [href, t] = secundario(ctx); return '<a class="btn ghost" href="#' + href + '">' + esc(t) + '</a>'; };

// average rating: only from the segment pack (if absent, first stat)
function ratingPack(ctx) { const e = ctx.pack.stats.find((x) => /★/.test(x[0])); return e ? { v: e[0].replace('★', '').trim(), r: e[1], star: true } : null; }
const socialProof = (ctx) => ratingPack(ctx) || { v: ctx.pack.stats[0][0], r: ctx.pack.stats[0][1], star: false };

function selo(ctx, id) {
  const p = ctx.pack;
  if (id === 'rating') { const n = socialProof(ctx); return '<span class="seal">' + (n.star ? FULL_STAR(15) : ico('chart', 16)) + '<b>' + esc(n.v) + '</b> ' + esc(n.r) + '</span>'; }
  if (id === 'speed') return '<span class="seal">' + ico('lightning', 16) + esc(shortText(cap(p.ang.speed), 48)) + '</span>';
  if (id === 'heritage') return '<span class="seal">' + ico('crown', 16) + (ctx.maturityLevel >= 2 ? 'Since <b>' + ctx.year + '</b>' : ctx.maturityLevel === 1 ? 'New in <b>' + ctx.now.getFullYear() + '</b>' : '<b>Opening</b> soon') + '</span>';
  return '<span class="seal">' + ico('shield', 16) + '<b>Satisfaction</b> guaranteed</span>';
}
const selos = (ctx, cls = '') => '<div class="seals ' + cls + '">' + ctx.site.seals.map((id) => selo(ctx, id)).join('') + '</div>';

// brand in HTML (the name is never cropped)
function brandHTML(ctx, { variant = 'color', className = 'msym' } = {}) {
  const M = ctx.brand, f = M.fontConfig, style = M.style || 'classic';
  const mode = f.script_logo && M.nameCase === 'uppercase' ? 'title_case' : M.nameCase;
  if (style === 'wordmark') return '<span class="brand-name mt-word">' + esc(casing(ctx.name, mode)) + '<i></i></span>';
  if (style === 'poster') return '<span class="brand-name mt-poster">' + esc(ctx.name.toUpperCase()) + '</span>';
  if (style === 'handwritten') return '<span class="brand-name mt-script" style="font-family:' + esc(f.script_logo ? f.logo : HANDWRITTEN_FONT) + ';font-weight:700">' + esc(casing(ctx.name, 'title_case')) + '<svg class="mt-swash" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M1 6C28 10 58 0 99 4"/></svg></span>';
  return symbolSVG(ctx, { variant, size: 40, className: 'brand-symbol ' + className }) + '<span class="brand-name">' + esc(casing(ctx.name, mode)) + '</span>';
}

const SECTION_LABEL = { plans: 'Plans', how_it_works: 'How it works', booking: 'Booking', delivery: 'Delivery', testimonials: 'Testimonials', before_after: 'Before and after', team: 'Team', about: 'Our story', gallery: 'Gallery', numbers: 'Numbers', client_logos: 'Clients', faq: 'Questions', location: 'Where are we?', lead_capture: 'Stay inside.' };
const sectionLabel = (ctx, s) => (s === 'menu' || s === 'services' ? ctx.pack.itemsTitle : SECTION_LABEL[s] || s);
// section numbering (the stats strip does not count): used in headers, summary and footer
function numeracao(ctx) { const m = {}; let k = 0; for (const s of ctx.site.sections) if (s !== 'numbers') m[s] = n2(++k); return m; }

// rotating seal text: name · city · since (fits the circle)
function sealText(ctx) {
  const parts = [ctx.name, ctx.city ? ctx.city.name : null, ctx.maturityLevel >= 2 ? 'since ' + ctx.year : null, ctx.pack.label];
  let t = '';
  for (const p of parts) { if (!p || t.toLowerCase().includes(p.toLowerCase())) continue; const nv = t ? t + ' · ' + p : p; if (nv.length > 38) continue; t = nv; }
  return (t || ctx.pack.label) + ' · ';
}
const giro = (ctx, id, cls, size = 124) => '<div class="seal-wrap ' + cls + '">' + rotatingSeal(sealText(ctx), { id, size, color: 'currentColor', center: '<g transform="translate(37 37) scale(1.08)" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + ctx.icon.svg + '</g>' }) + '</div>';
const etiqueta = (it, label, cls = '') => '<div class="label-wrap ' + cls + '"><div class="label"><small>' + esc(label) + '</small><b>' + esc(it.name) + '</b><span class="label-price">' + esc(it.price) + '</span></div></div>';
function chipNota(ctx, cls = '') {
  const n = socialProof(ctx);
  return '<div class="chip ' + cls + '"><span class="chip-ic">' + (n.star ? FULL_STAR(20) : svgIcon(ctx.icon.svg, { size: 20, width: 2 })) + '</span><span><b>' + esc(n.v) + '</b><small>' + esc(n.r) + '</small></span></div>';
}
const avatares = (ctx) => '<div class="avatars">' + ctx.pack.testimonials.map(([, a]) => '<i>' + esc(a.charAt(0)) + '</i>').join('') + '</div>';
// how many words at the end of the title get emphasis (italic in editorial, highlighter in playful)
const cauda = (pal) => (pal.length > 4 && pal[pal.length - 2].replace(/[^\p{L}]/gu, '').length <= 2 ? 3 : 2);
const SCRIBBLE = '<svg viewBox="0 0 120 60" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10c26-6 58 0 78 18 8 7 13 15 16 24"/><path d="M88 44l10 9 4-13"/></svg>';

// ------------------------------------------------------------------ HEROES
function hero(ctx) {
  const s = ctx.site, c = ctx.brand.colors;
  switch (s.hero) {
    case 'central': {
      const objs = [ctx.icon, ...(ctx.supportIcons.length ? ctx.supportIcons : [ctx.icon])];
      const pos = [[-14, 'light'], [12, 'sec'], [10, 'sec'], [-10, 'light']];
      const flut = pos.map(([r, role], i) => '<div class="hc-object o' + i + '">' + looseObject(ctx, objs[i % objs.length], { role, id: 'hc' + i, rot: r }) + '</div>').join('');
      const fita = ctx.items.map((it) => '<span>' + esc(it.name) + '<b>' + esc(it.price) + '</b></span><i>' + svgIcon(ctx.icon.svg, { size: 20, width: 1.8 }) + '</i>').join('');
      return '<section class="hero hero-central" id="s-hero"><div class="hc-backdrop" aria-hidden="true">' + flut + '</div><div class="wrap hc">' + kicker(ctx) + titulo(ctx) + sub(ctx) + '<div class="actions center">' + btnPri(ctx) + btnSec(ctx) + '</div>' + selos(ctx, 'center') + '</div><div class="marquee" aria-hidden="true"><div class="marquee-inner">' + fita + fita + '</div></div></section>';
    }
    case 'cinema': {
      // with a background adjustment (page or hero), the scene is redrawn in the new color (light or dark)
      const nova = headerColor(ctx);
      const cine = nova || (c.dark ? mix(c.bg, '#000000', 0.25) : mix(c.ink, '#000000', 0.35));
      const esc0 = !nova || lum(cine) < 0.2;
      const tinta = esc0 ? '#ffffff' : readableInk([cine], [c.ink, c.bg]);
      const priC = [c.pri, c.acc, c.sec, c.priTxt].find((x) => contrast(x, cine) >= 4.5) || (nova ? tinta : '#ffffff');
      const cc = esc0
        ? { ...c, bg: cine, surf: mix(cine, '#ffffff', 0.07), ink: '#ffffff', muted: '#b9b4ad', dark: true, priTxt: priC, secTxt: priC, line: 'rgba(255,255,255,.14)', sec: mix(c.sec, cine, 0.72), acc: mix(c.acc, cine, 0.35), onSec: '#ffffff' }
        : { ...c, bg: cine, surf: mix(cine, tinta, 0.06), ink: tinta, muted: mix(tinta, cine, 0.3), dark: false, priTxt: priC, secTxt: priC, line: rgba(tinta, 0.14), sec: mix(c.sec, cine, 0.5), acc: mix(c.acc, cine, 0.25), onSec: tinta };
      const ctxC = { ...ctx, brand: { ...ctx.brand, colors: cc } };
      return '<section class="hero hero-cinema" id="s-hero"><div class="hcn-name" aria-hidden="true" style="--len:' + Math.max(6, ctx.name.length) + '">' + esc(ctx.name) + '</div><div class="hcn-art">' + scene('product', ctxC, { id: 'cn', spotlight: true }) + '</div><div class="hcn-light"></div><div class="hcn-veil"></div><div class="wrap hcn">' + kicker(ctx) + titulo(ctx) + sub(ctx) + '<div class="actions">' + btnPri(ctx) + btnSec(ctx) + '</div>' + selos(ctx) + '</div><div class="hcn-credit" aria-hidden="true">' + esc(sealText(ctx).replace(/ · $/, '')) + '</div></section>';
    }
    case 'editorial': {
      const pal = esc(ctx.site.title).split(' '), k = cauda(pal);
      const h = pal.length < 4 ? '' : pal.slice(0, -k).join(' ') + ' <em>' + pal.slice(-k).join(' ') + '</em>';
      const num = numeracao(ctx);
      const sum = ctx.site.sections.filter((x) => x !== 'numbers').slice(0, 5).map((x) => '<li><a href="#s-' + x + '"><span>' + num[x] + '</span>' + esc(sectionLabel(ctx, x)) + '</a></li>').join('');
      return '<section class="hero hero-editorial" id="s-hero"><div class="wrap"><div class="he-top">' + kicker(ctx) + '<span class="he-number">Nº 01 · ' + ctx.now.getFullYear() + '</span></div>' + titulo(ctx, h) + '<div class="he-grid"><div>' + sub(ctx) + '<div class="actions">' + btnPri(ctx) + btnSec(ctx) + '</div>' + selos(ctx) + '</div><figure class="he-figure"><div class="frame m-border">' + scene('storefront', ctx, { id: 'he' }) + '</div><figcaption><span>Fig. 01</span>' + esc(cap(ctx.pack.ang[ctx.difference])) + '.</figcaption></figure><nav class="he-summary" aria-label="On this page"><b>On this page</b><ol>' + sum + '</ol></nav></div></div></section>';
    }
    case 'cards': {
      const it = ctx.items[2], nt = ratingPack(ctx), prova = nt || { v: ctx.pack.stats[1][0], r: ctx.pack.stats[1][1] };
      const n3 = ctx.pack.stats[2] || ctx.pack.stats[0], n0 = ctx.pack.stats[0];
      return '<section class="hero hero-cards" id="s-hero"><div class="wrap hk"><div>' + kicker(ctx) + titulo(ctx) + sub(ctx) + '<div class="actions">' + btnPri(ctx) + btnSec(ctx) + '</div><div class="proof">' + avatares(ctx) + '<span><b>' + esc(n0[0]) + '</b> ' + esc(n0[1]) + '</span></div></div><div class="hk-stage"><div class="frame hk-photo">' + scene('interior', ctx, { id: 'hk' }) + '</div><div class="float f1"><span class="float-icon">' + (nt ? FULL_STAR(20) : svgIcon(ctx.icon.svg, { size: 20, width: 2 })) + '</span><div><b>' + esc(prova.v) + '</b><small>' + esc(prova.r) + '</small></div></div><div class="float f2"><span class="float-icon">' + ico('lightning', 20) + '</span><div><b>' + esc(n3[0]) + '</b><small>' + esc(n3[1]) + '</small></div></div><div class="float f3"><span class="float-mini">' + thumbnail(ctx, 2, 'hkm') + '</span><div><b>' + esc(it.price || 'On request') + '</b><small>' + esc(it.name) + '</small></div></div></div></div></section>';
    }
    case 'minimal':
      return '<section class="hero hero-minimal" id="s-hero"><div class="hm-lines" aria-hidden="true"><i></i><i></i></div><div class="wrap hm"><div class="hm-sym">' + rotatingSeal(sealText(ctx), { id: 'gHm', size: 132 }) + symbolSVG(ctx, { size: 60, className: 'hmsym' }) + '</div>' + titulo(ctx) + sub(ctx) + '<div class="actions center">' + btnPri(ctx) + '</div>' + (ctx.site.sections.includes('numbers') ? '<div class="hm-facts hm-seals">' + selos(ctx, 'center') + '</div>' : '<div class="hm-facts">' + ctx.pack.stats.map(([v, r]) => '<div class="hm-fact"><b>' + esc(v) + '</b><span>' + esc(r) + '</span></div>').join('') + '</div>') + '</div></section>';
    case 'playful': {
      const t = esc(ctx.site.title), pal = t.split(' '), k = cauda(pal);
      const destaque = pal.length > k ? pal.slice(0, -k).join(' ') + ' <mark>' + pal.slice(-k).join(' ') + '</mark>' : t;
      const nt = socialProof(ctx), it = ctx.items[0];
      const a1 = ctx.offer ? '<small>' + esc(ctx.offer.id === 'coupon10' ? 'Coupon' : 'Offer') + '</small>' + esc(ctx.offer.short) : '<small>' + esc(nt.r) + '</small>' + (nt.star ? '★ ' : '') + esc(nt.v);
      return '<section class="hero hero-playful" id="s-hero"><div class="bubbles" aria-hidden="true"><i class="b1"></i><i class="b2"></i><i class="b3"></i><i class="b4"></i></div><div class="wrap hl"><div>' + kicker(ctx) + titulo(ctx, destaque) + sub(ctx) + '<div class="actions">' + btnPri(ctx) + btnSec(ctx) + '</div>' + selos(ctx) + '</div><div class="hl-stage"><div class="frame hl-blob">' + scene('product', ctx, { id: 'hl' }) + '</div><span class="sticker ad1">' + a1 + '</span><span class="sticker ad2"><small>' + esc(shortText(it.name, 26)) + '</small>' + esc(it.price) + '</span><span class="hl-scribble">' + SCRIBBLE + '</span></div></div></section>';
    }
    case 'form': {
      const angs = ['quality', 'speed', 'trust'].filter((a) => a !== ctx.difference).slice(0, 2);
      const campo3 = ctx.audience.id === 'companies' ? ['Company', 'Company name'] : ['Message', 'Just tell me what you need.'];
      const n = socialProof(ctx);
      return '<section class="hero hero-form" id="s-hero"><div class="wrap hf"><div>' + kicker(ctx) + titulo(ctx) + sub(ctx) + '<ul class="checks">' + [ctx.difference, ...angs].map((a) => '<li>' + ico('check', 16, 3) + '<span>' + esc(cap(ctx.pack.ang[a])) + '</span></li>').join('') + '</ul><div class="proof">' + avatares(ctx) + '<span>' + (n.star ? '<span class="rating-stars">★★★★★</span>' : '') + '<b>' + esc(n.v) + '</b> ' + esc(n.r) + '</span></div></div><div class="hf-stage"><div class="hf-card" id="contact"><div class="hf-steps" aria-hidden="true"><i></i><i></i><i></i></div><b>' + esc(ctx.site.cta.text) + '</b><label>Name<input placeholder="Your name"></label><label>WhatsApp<input placeholder="' + esc(ctx.phone.replace('555-0142', '555-0100')) + '"></label><label>' + campo3[0] + '<input placeholder="' + campo3[1] + '"></label><button class="btn" type="button">' + esc(ctx.site.cta.text) + ' ' + arrowIcon() + '</button><small>' + ico('clock', 14) + 'Response within 24 hours · no commitment</small></div></div></div></section>';
    }
    case 'mosaic': {
      const [i0, i1] = ctx.items;
      return '<section class="hero hero-mosaic" id="s-hero"><div class="wrap hmo"><div class="t t-text">' + kicker(ctx) + titulo(ctx) + sub(ctx) + '<div class="actions">' + btnPri(ctx) + '</div></div><div class="t t-art frame">' + scene('showcase', ctx, { id: 'mo' }) + chipNota(ctx) + '</div><div class="t t-item"><div class="t-mini">' + thumbnail(ctx, 0, 'mo') + '</div><span class="tag">Bestseller</span><h3>' + esc(i0.name) + '</h3><div class="p">' + esc(i0.price) + '</div></div><div class="t t-item alt"><div class="t-mini">' + thumbnail(ctx, 1, 'mo') + '</div><span class="tag">Premium</span><h3>' + esc(i1.name) + '</h3><div class="p">' + esc(i1.price) + '</div></div></div></section>';
    }
    default:
      return '<section class="hero hero-split" id="s-hero"><div class="wrap hs"><div>' + kicker(ctx) + titulo(ctx) + sub(ctx) + '<div class="actions">' + btnPri(ctx) + btnSec(ctx) + '</div>' + selos(ctx) + '</div><div class="stage hs-stage"><div class="frame m-arch hs-photo">' + scene('product', ctx, { id: 'hs' }) + '</div>' + etiqueta(ctx.items[0], 'Bestseller') + chipNota(ctx) + giro(ctx, 'gHs', 'hs-seal') + '</div></div></section>';
  }
}

// ------------------------------------------------------------------ SECTIONS
const cab = (num, eyebrow, h2, p = '', { center = false, side = false, extra = '' } = {}) =>
  '<div class="sec-head' + (center ? ' center' : '') + (side ? ' side' : '') + '"><div class="sec-head-text"><div class="sec-meta"><span class="sec-number">' + num + '</span><i class="rule"></i><span class="eyebrow">' + esc(eyebrow) + '</span></div><h2>' + esc(h2) + '</h2></div>' + (p ? '<p>' + esc(p) + '</p>' : '') + extra + '</div>';
const ROLE_TAG = ['Bestseller', 'Premium', 'More accessible', 'New'];
function priceParts(p) { const m = /^(\$|Rp)\s?([\d.,]+)(.*)$/.exec(String(p || '')); return m ? { currency: m[1], value: m[2], suffix: m[3].trim() } : null; }

const SECTIONS = {
  numbers: (ctx) => '<div class="pattern" aria-hidden="true">' + pattern(ctx.icon, 'currentColor', { size: 30, gap: 34, opacity: 1, id: 'nu' }) + '</div><div class="wrap stats">' + ctx.pack.stats.map(([v, r], i) => '<div class="num"><span class="num-index">' + n2(i + 1) + ' / 03</span><b>' + esc(v) + '</b><span>' + esc(r) + '</span></div>').join('') + '</div>',
  menu: (ctx, num) => {
    const [d, ...resto] = ctx.items;
    const txt = (it) => '<div class="dish-text"><div class="dish-top"><h3>' + esc(it.name) + '</h3><span class="dots"></span><b class="price">' + esc(it.price) + '</b></div><p>' + esc(it.desc) + '</p>' + (it.index === 3 ? '<span class="tag acc">' + ROLE_TAG[3] + '</span>' : '') + '</div>';
    const nota = ctx.offer ? '<div class="menu-note">' + svgIcon(ICON.gift.svg, { size: 22, width: 1.8 }) + '<b>' + esc(cap(ctx.offer.sentence)) + '</b>' + (ctx.offer.id === 'coupon10' ? '<span>· use code WELCOME</span>' : '') + '</div>' : '';
    return '<div class="wrap">' + cab(num, 'Pick your favorite', ctx.pack.itemsTitle, cap(ctx.pack.ang.quality) + '.', { side: true }) + '<div class="menu"><article class="dish dish-featured"><div class="frame m-border dish-photo">' + scene('product', ctx, { id: 'cd', i: 1 }) + '<span class="tag">' + ROLE_TAG[0] + '</span></div>' + txt(d) + '</article><div class="menu-list">' + resto.map((it) => '<article class="dish"><div class="dish-mini">' + thumbnail(ctx, it.index, 'cm') + '</div>' + txt(it) + '</article>').join('') + '</div></div>' + nota + '</div>';
  },
  services: (ctx, num) => '<div class="wrap services-wrap"><div class="services-side">' + cab(num, 'What we do', ctx.pack.itemsTitle, cap(ctx.pack.ang.quality) + '.') + '<div class="frame m-border services-photo">' + scene('interior', ctx, { id: 'sv' }) + '</div></div><div class="services">' + ctx.items.map((it, i) => '<a class="service" href="#contact"><span class="service-number">' + n2(i + 1) + '</span><div><h3>' + esc(it.name) + '</h3><p>' + esc(it.desc) + '</p></div><div class="service-arrow"><b class="price">' + esc(it.price) + '</b><span class="service-chevron">' + arrowIcon() + '</span></div></a>').join('') + '</div></div>',
  plans: (ctx, num) => {
    const ordem = [ctx.items[2], ctx.items[0], ctx.items[1]];
    const angs = ['quality', 'convenience', 'trust', 'exclusivity', 'results'];
    const preco = (p) => { const x = priceParts(p); return x ? '<div class="plan-price"><small>' + x.currency + '</small><b>' + esc(x.value) + '</b>' + (x.suffix ? '<span class="suffix">' + esc(x.suffix) + '</span>' : '') + '</div>' : '<div class="plan-price"><b style="font-size:34px">' + esc(p) + '</b></div>'; };
    return '<div class="wrap">' + cab(num, 'Plans', 'Choose your plan', '', { center: true }) + '<div class="plans">' + ordem.map((it, k) => '<article class="card plan' + (k === 1 ? ' featured' : '') + '"><div class="plan-top"><span class="plan-number">Plan ' + n2(k + 1) + '</span>' + (k === 1 ? '<span class="tag sec2">Most popular</span>' : '') + '</div><h3>' + esc(it.name) + '</h3>' + preco(it.price) + '<p class="desc">' + esc(it.desc) + '</p><ul>' + angs.slice(0, 2 + k).map((a) => '<li>' + ico('check', 16, 2.6) + '<span>' + esc(cap(ctx.pack.ang[a])) + '</span></li>').join('') + '</ul><a class="btn ' + (k === 1 ? '' : 'ghost') + '" href="#contact">Choose this plan ' + arrowIcon() + '</a></article>').join('') + '</div></div>';
  },
  how_it_works: (ctx, num) => '<div class="wrap">' + cab(num, 'How it works', 'Easy as 1, 2, 3') + '<ol class="steps">' + ctx.pack.steps.map(([t, d], i) => '<li class="step"><div class="step-number">' + n2(i + 1) + '</div><h3>' + esc(t) + '</h3><p>' + esc(d) + '</p></li>').join('') + '</ol></div>',
  booking: (ctx, num) => {
    const dias = [];
    const nomes = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    for (let k = 1; dias.length < 5; k++) { const d = new Date(ctx.now.getTime() + k * 86400e3); if (d.getDay() !== 0) dias.push(d); }
    const horas = ['09:00', '10:30', '13:00', '14:30', '16:00', '17:30'];
    const mes = dias[1].toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    return '<div class="wrap agenda"><div>' + cab(num, 'Book online', 'Choose a time that works for you') + '<ul class="agenda-list"><li>' + ico('clock', 20) + esc(ctx.pack.hours) + '</li><li>' + ico('whats', 20) + 'Time confirmation by WhatsApp</li></ul><a class="btn" href="#contact">' + ico('calendar', 18) + '<span>' + esc(ctx.site.cta.text) + '</span></a></div><div class="cal-stage"><div class="card cal"><div class="cal-top"><div><small>Schedule</small><b>' + esc(ctx.items[0].name) + '</b></div><span class="cal-month">' + esc(mes) + '</span></div><div class="days">' + dias.map((d, i) => '<div class="day' + (i === 1 ? ' on' : '') + '">' + nomes[d.getDay()] + '<b>' + d.getDate() + '</b></div>').join('') + '</div><div class="time-slots">' + horas.map((h, i) => '<div class="time-slot' + (i === 3 ? ' on' : '') + (i === 1 || i === 4 ? ' x' : '') + '">' + h + '</div>').join('') + '</div><a class="btn" href="#contact">Confirm schedule ' + arrowIcon() + '</a></div><div class="cal-toast">' + ico('check', 18, 2.6) + nomes[dias[1].getDay()] + ', ' + dias[1].getDate() + ' · 14:30 reserved</div></div></div>';
  },
  delivery: (ctx, num) => '<div class="wrap delivery"><div>' + cab(num, 'Delivery', 'Order from anywhere', cap(ctx.pack.ang.speed) + '.') + '<div class="channels"><div class="card channel"><div class="icon-circle">' + ico('whats', 26, 1.8) + '</div><div><h3>WhatsApp</h3><p>Message us to place an order.</p></div></div><div class="card channel"><div class="icon-circle">' + ico('delivery', 26, 1.8) + '</div><div><h3>Delivery apps</h3><p>We are in the top apps.</p></div></div><div class="card channel"><div class="icon-circle">' + ico('pin', 26, 1.8) + '</div><div><h3>Pick up at the counter</h3><p>Order ahead and skip the line.</p></div></div></div><div class="info-strip">' + ico('clock', 20) + '<span>' + esc(ctx.pack.hours) + (ctx.city ? ' · Delivery in and around ' + esc(ctx.city.name) : '') + '</span></div></div><div class="frame m-border delivery-map">' + scene('map', ctx, { id: 'dl', route: true }) + '<div class="delivery-chip">' + ico('delivery', 22, 1.8) + '<span>' + esc(cap(ctx.pack.ang.speed)) + '</span></div></div></div>',
  before_after: (ctx, num) => '<div class="wrap">' + cab(num, 'Results', 'See the difference') + '<div class="ad"><div class="ad-side ad-before">' + scene('product', ctx, { id: 'ada', state: 'before', W: 840, H: 400 }) + '<span class="ad-label">Before</span></div><div class="ad-side ad-after">' + scene('product', ctx, { id: 'add', state: 'after', W: 840, H: 400 }) + '<span class="ad-label">After</span></div><div class="ad-handle" aria-hidden="true"><i>' + svgIcon('<path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/>', { size: 22, width: 2.2 }) + '</i></div></div><div class="ad-legend"><p><span>Before</span>' + esc(ctx.pack.beforeAfter[0]) + '</p><p><span>After</span>' + esc(ctx.pack.beforeAfter[1]) + '</p></div><div class="ad-tip">' + svgIcon('<path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/>', { size: 16, width: 2 }) + '<span class="mouse-only">Move the mouse to compare</span><span class="touch-only">Tap the image to compare</span></div></div>',
  about: (ctx, num) => {
    const [pn, pc] = ctx.pack.team[0];
    return '<div class="wrap story"><div>' + cab(num, 'Our story', ctx.maturityLevel >= 3 ? 'Since ' + ctx.year + ', the same way' : 'Made with care') + '<p class="text" data-field="about">' + esc(ctx.site.about) + '</p><div class="signature"><span class="signature-name">' + esc(pn) + '</span><small>' + esc(pc) + '</small></div></div><div class="collage"><span class="tape" aria-hidden="true"></span><div class="frame collage-photo">' + scene('storefront', ctx, { id: 'so' }) + '</div><figure class="polaroid"><div class="frame">' + scene('interior', ctx, { id: 'sp' }) + '</div><figcaption>' + esc(ctx.city ? ctx.city.name + ', ' + ctx.year : String(ctx.year)) + '</figcaption></figure>' + giro(ctx, 'gSo', 'story-seal', 118) + '</div></div>';
  },
  gallery: (ctx, num) => {
    const it = ctx.items;
    const q = (cls, svg, i, label, extra = '') => '<figure class="' + cls + '">' + svg + '<figcaption><span class="gallery-label"><i>' + n2(i) + '</i><span>' + esc(label) + '</span>' + extra + '</span></figcaption></figure>';
    return '<div class="wrap">' + cab(num, 'Gallery', 'A day in our kitchen', '', { side: true }) + '<div class="gallery">'
      + q('g1', scene('product', ctx, { id: 'ga1', i: 2 }), 1, it[0].name, '<small>' + esc(it[0].price) + '</small>')
      + q('g2', scene('storefront', ctx, { id: 'ga2' }), 2, ctx.name)
      + q('g3', scene('detail', ctx, { id: 'ga3' }), 3, it[1].name)
      + '<figure class="g4">' + scene('counter', ctx, { id: 'ga4' }) + '<figcaption><span class="gallery-label"><i>04</i><span>Behind the scenes</span></span><span class="gallery-backstage">' + esc(ctx.pack.behindTheScenes) + '</span></figcaption></figure>'
      + q('g5', scene('interior', ctx, { id: 'ga5' }), 5, 'Atmosphere')
      + q('g6', scene('showcase', ctx, { id: 'ga6' }), 6, it[3].name, '<small>' + esc(it[3].price) + '</small>')
      + '</div></div>';
  },
  team: (ctx, num) => '<div class="wrap">' + cab(num, 'Team', 'The people behind it', '', { center: true }) + '<div class="team">' + ctx.pack.team.map(([n, role], i) => '<figure class="member"><div class="frame m-arch member-photo">' + scene('portrait', ctx, { id: 'eq' + i, i, name: n }) + '</div><figcaption><h3>' + esc(n) + '</h3><p>' + esc(role) + '</p></figcaption></figure>').join('') + '</div></div>',
  testimonials: (ctx, num) => {
    const nt = ratingPack(ctx);
    const extra = nt ? '<div class="testimonial-rating"><b>' + esc(nt.v) + '</b><div><span>' + STARS + '</span><small>' + esc(nt.r) + '</small></div></div>' : '';
    return '<div class="wrap">' + cab(num, 'Loved by many', 'What customers say', '', { side: true, extra }) + '<div class="testimonials">' + ctx.pack.testimonials.map(([t, a], i) => '<figure class="card testimonial' + (i === 0 ? ' testimonial-featured' : '') + '"><div class="quotes" aria-hidden="true">“</div><blockquote>' + esc(t) + '</blockquote><figcaption><i>' + esc(a.charAt(0)) + '</i><span>' + esc(a) + '</span><span class="stars" aria-label="5 stars">' + STARS + '</span></figcaption></figure>').join('') + '</div></div>';
  },
  client_logos: (ctx, num) => '<div class="wrap">' + cab(num, 'Trusted by', 'Businesses that work with us', '', { center: true }) + '<div class="logos"><span style="font:800 24px/1 Futura,\'Century Gothic\',sans-serif;letter-spacing:.22em">INDIGO</span><span style="font:italic 700 26px/1 Georgia,serif">Vertice</span><span style="font:600 28px/1 \'Helvetica Neue\',Arial,sans-serif;letter-spacing:-.04em">alba.</span><span style="font:700 20px/1 Rockwell,\'Courier New\',serif;letter-spacing:.14em">SUN GROUP</span><span style="font:300 26px/1 \'Avenir Next\',\'Segoe UI\',sans-serif">orbit</span></div></div>',
  faq: (ctx, num) => '<div class="wrap faq-wrap"><div>' + cab(num, 'Questions', 'Frequently asked questions') + '<div class="faq-help"><b>Still have a question?</b><p>Talk to us: ' + esc(ctx.phone) + '</p><a class="btn btn-small ghost" href="#contact">' + ico('whats', 17) + 'Message us on WhatsApp</a></div></div><div class="faq">' + ctx.pack.faq.map(([q, a], i) => '<details' + (i === 0 ? ' open' : '') + '><summary><span class="faq-number">' + n2(i + 1) + '</span><span>' + esc(q) + '</span><span class="faq-more" aria-hidden="true"></span></summary><p>' + esc(a) + '</p></details>').join('') + '</div></div>',
  location: (ctx, num) => '<div class="wrap">' + cab(num, 'Come visit', 'Where to find us') + '<div class="local"><div class="frame map">' + scene('map', ctx, { id: 'lc' }) + '</div><div class="card local-info"><div class="info-row">' + ico('pin', 22) + '<div><small>Address</small><span>' + esc(ctx.address) + '</span></div></div><div class="info-row">' + ico('clock', 22) + '<div><small>Hours</small><span>' + esc(ctx.pack.hours) + '</span></div></div><div class="info-row">' + ico('whats', 22) + '<div><small>WhatsApp</small><span>' + esc(ctx.phone) + '</span></div></div><a class="btn" href="#contact">' + ico('pin', 18) + ' How to Get Here</a></div></div></div>',
  lead_capture: (ctx, num) => '<div class="wrap"><div class="coupon"><div class="coupon-left">' + cab(num, 'Stay in the loop', ctx.pack.offer) + '</div><div class="coupon-right"><div class="coupon-icon">' + svgIcon(ICON.gift.svg, { size: 26, width: 1.8 }) + '</div><div class="lead-form"><input placeholder="Your best email or WhatsApp" aria-label="Your email or WhatsApp"><button class="btn" type="button">Sign me up</button></div><div class="lead-note">' + ico('shield', 15) + 'No spam, you are off the list anytime.</div></div></div></div>',
};

const FINAL_CTA = {
  sell_online: 'Choose, click and receive at home.', delivery: 'Your order will be here in no time.', booking: 'Your schedule is waiting for you.',
  quotes: 'Ready to take your project off paper?', leads: 'Let\'s talk about what you need?', store_visits: 'Come and meet us in person.', followers: 'Follow the backstage on the networks.',
};

function ctaFinal(ctx) {
  const objs = [ctx.icon, ...(ctx.supportIcons.length ? ctx.supportIcons : [ctx.icon, ctx.icon])];
  const flut = ['light', 'sec', 'acc'].map((role, i) => '<div class="cta-object o' + i + '" aria-hidden="true">' + looseObject(ctx, objs[i % objs.length], { role, id: 'cf' + i, rot: [-12, 10, -6][i] }) + '</div>').join('');
  return '<section class="cta-final" id="' + (ctx.site.hero === 'form' ? 's-cta' : 'contact') + '"><div class="pattern" aria-hidden="true">' + pattern(ctx.icon, 'currentColor', { size: 26, gap: 40, opacity: 1, id: 'cf' }) + '</div>' + flut + '<div class="wrap"><span class="kicker">' + esc(ctx.name) + '</span><h2>' + esc(FINAL_CTA[ctx.objective.id] || FINAL_CTA.leads) + '</h2><p>' + esc(cap(ctx.pack.ang[ctx.difference])) + '.</p><div class="actions center">' + btnPri(ctx) + '</div><div class="cta-contact"><span>' + ico('whats', 16) + esc(ctx.phone) + '</span><span>' + ico('insta', 16) + '@' + esc(ctx.handle) + '</span></div></div></section>';
}

function footer(ctx) {
  const links = ctx.site.sections.filter((s) => s !== 'numbers' && s !== 'lead_capture').slice(0, 5).map((s) => '<li><a href="#s-' + s + '">' + esc(sectionLabel(ctx, s)) + '</a></li>').join('');
  return '<footer class="footer"><div class="wrap"><div class="footer-top"><p class="footer-slogan slogan-id" data-field="slogan">' + esc(ctx.brand.slogan) + '</p>' + btnPri(ctx) + '</div><div class="footer-main"><div><a class="brand" href="#s-hero">' + brandHTML(ctx, { variant: 'light', className: 'msymfooter' }) + '</a><p class="footer-about" data-field="about-short">' + esc(ctx.site.about.split(/(?<=[.!?])\s/)[0]) + '</p></div><div><h4>Browse</h4><ul>' + links + '</ul></div><div><h4>Contact</h4><ul><li>WhatsApp ' + esc(ctx.phone) + '</li><li>@' + esc(ctx.handle) + '</li><li>' + esc(ctx.domain) + '</li></ul></div><div><h4>Visit</h4><p>' + esc(ctx.address) + '</p><p>' + esc(ctx.pack.hours) + '</p></div></div><div class="copy"><span>© ' + ctx.now.getFullYear() + ' ' + esc(ctx.name) + ' · Draft created by voice in Studio · Jev decisions</span><a href="#s-hero">Back to top ' + arrowIcon() + '</a></div></div><div class="footer-giant" aria-hidden="true" style="--len:' + Math.max(5, ctx.name.length) + '">' + esc(ctx.name) + '</div></footer>';
}

// page body in blocks {id, html} — the preview swaps only the blocks that changed
export function blocks(ctx) {
  const L = [];
  if (ctx.offer) L.push({ id: 'offer', html: '<div class="top-offer"><div class="wrap offer-inner">' + svgIcon(ICON.gift.svg, { size: 18, width: 1.8 }) + '<b>' + esc(cap(ctx.offer.sentence)) + '</b>' + (ctx.offer.id === 'coupon10' ? '<span>use code <span class="offer-coupon">WELCOME</span></span>' : '') + '</div></div>' });
  const menu = ctx.site.sections.filter((s) => ['menu', 'services', 'plans', 'delivery', 'booking', 'about', 'testimonials', 'faq', 'location'].includes(s)).slice(0, 4);
  const links = menu.map((s) => '<a href="#s-' + s + '">' + esc(sectionLabel(ctx, s)) + '</a>').join('');
  const num = numeracao(ctx);
  const gaveta = menu.map((s) => '<a href="#s-' + s + '">' + esc(sectionLabel(ctx, s)) + '<span>' + num[s] + '</span></a>').join('');
  L.push({ id: 'nav', html: '<header class="nav"><div class="wrap nav-in"><a class="brand' + (ctx.name.length > 18 ? ' long' : '') + '" href="#s-hero" aria-label="' + esc(ctx.name) + '">' + brandHTML(ctx) + '</a><nav class="nav-links" aria-label="Sections">' + links + '</nav>' + btnPri(ctx, 'btn-small nav-cta') + '<details class="nav-mobile"><summary aria-label="Open menu">' + svgIcon(MENU_IC, { size: 22, width: 2, cls: 'icon-menu' }) + svgIcon(CLOSE_IC, { size: 22, width: 2, cls: 'icon-close' }) + '</summary><div class="nav-drawer">' + gaveta + btnPri(ctx) + '</div></details></div></header>' });
  L.push({ id: 'hero', html: hero(ctx) });
  let alt = !['central', 'cinema'].includes(ctx.site.hero);
  for (const s of ctx.site.sections) {
    const fn = SECTIONS[s];
    if (!fn) continue;
    const especial = s === 'numbers' || s === 'lead_capture';
    const isAlt = !especial && alt;
    if (!especial) alt = !alt;
    L.push({ id: s, html: '<section class="sec sec-' + s + (isAlt ? ' alt' : '') + '" id="s-' + s + '">' + fn(ctx, num[s] || '') + '</section>' });
  }
  L.push({ id: 'cta', html: ctaFinal(ctx) });
  L.push({ id: 'footer', html: footer(ctx) });
  return L;
}

// complete document (preview and download)
export function document(ctx, { fonts = '/fonts/', title } = {}) {
  const L = blocks(ctx);
  const t = title || ctx.name + ' — ' + cap(ctx.pack.cat) + (ctx.city ? ' in ' + ctx.city.name : '');
  const embs = [...(ctx.brand.fontConfig.embedded || []), ...(ctx.brand.extraFonts || [])];
  return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' + esc(t) + '</title>\n<meta name="description" content="' + esc(ctx.site.subtitle) + '">\n<meta name="theme-color" content="' + ctx.brand.colors.pri + '">\n<link rel="icon" href="data:image/svg+xml,' + encodeURIComponent(symbolSVG(ctx, { size: 64 })) + '">\n<style id="fonts">' + fontFaceCSS(fonts, typeof fonts === 'string' ? null : embs) + '</style>\n<style id="base">' + CSS_BASE + '</style>\n<style id="vars">' + cssVars(ctx) + '</style>\n<style id="adjustments">' + adjustmentsCSS(ctx.adjustments || [], 'site', ctx) + '</style>\n</head>\n<body class="' + bodyClasses(ctx) + '">\n' + L.map((b) => '<div data-block="' + b.id + '">' + b.html + '</div>').join('\n') + '\n</body>\n</html>';
}

