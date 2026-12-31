/** Styles for the frame round every studio design: headers, footers, inner pages and product cards. */

export type CardStyle = 'plain' | 'boxed' | 'overlay' | 'frame' | 'square' | 'line' | 'pop';

/** How something for sale is shown wherever it appears: home, listing, "you may also like". */
export const CARD_CSS: Record<CardStyle, string> = {
  /** Picture, name, price. The button is only words. */
  plain: `.card-media{aspect-ratio:4/5}.card .btn{background:none;border:0;padding:6px 0;width:fit-content;color:inherit;text-decoration:underline;text-underline-offset:5px;text-decoration-thickness:1.5px}.card .btn:hover{text-decoration-thickness:3px;filter:none}.tone-dark .card .btn.btn.btn,.tone-brand .card .btn.btn.btn{background:none;border-color:transparent;color:inherit}`,
  /** On its own little sheet. */
  boxed: `.card{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);overflow:hidden;transition:border-color .2s,box-shadow .2s}.card:hover{border-color:var(--ink);box-shadow:var(--shadow)}.card,.tone-dark .card,.tone-brand .card{color:var(--ink)}.tone-dark .card .price,.tone-brand .card .price,.tone-dark .card .card-cat,.tone-brand .card .card-cat{color:var(--muted)}.tone-dark .card .price strong,.tone-brand .card .price strong{color:var(--ink)}.tone-dark .card .btn,.tone-brand .card .btn{background:var(--button-bg);border-color:var(--button-bg);color:var(--button-text)}.card-media{border-radius:0;aspect-ratio:1}.card-body{padding:16px 18px 18px}`,
  /** Words over the foot of the picture. */
  overlay: `.card{position:relative;border-radius:var(--radius);overflow:hidden}.card-media .ph{background-position:50% 12%;background-size:auto 46%}.pv-list .card-media .ph{background-position:center;background-size:68% 74%}.card-media{border-radius:0;aspect-ratio:3/4}.card-media::after{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgba(8,8,8,.88),rgba(8,8,8,.62) 34%,transparent 66%)}.card-body{position:absolute;inset:auto 0 0;padding:16px;color:#fff}.card .price,.card .price strong,.card .card-cat,.card .card-title{color:#fff}.card .btn{background:#fff;border-color:#fff;color:#17140f}.badges{z-index:1}.pv-list .card-body .card-title,.pv-list .card .price,.pv-list .card .price strong{color:inherit}.pv-list .card-media::after{display:none}.pv-list .card{overflow:visible}.pv-list .card .btn{background:var(--button-bg);border-color:var(--button-bg);color:var(--button-text)}@media(max-width:599px){.card-body{padding:12px}.card .card-cat{display:none}}@media(max-width:700px){.results:not(.pv-list) .card,.pv-grid .card,.pv-feature .card{background:var(--dark);display:flex;flex-direction:column}.results:not(.pv-list) .card-media::after,.pv-grid .card-media::after,.pv-feature .card-media::after{display:none}.results:not(.pv-list) .card-media,.pv-grid .card-media,.pv-feature .card-media{aspect-ratio:1}.results:not(.pv-list) .card-media .ph,.pv-grid .card-media .ph,.pv-feature .card-media .ph{background-position:center;background-size:68% 74%}.results:not(.pv-list) .card-body,.pv-grid .card-body,.pv-feature .card-body{position:static;flex:1}}`,
  /** Hung on the wall in a mount. */
  frame: `.card-media{aspect-ratio:1;border:1px solid var(--line);padding:clamp(10px,1.4vw,20px);background:var(--surface)}.card-media img,.card-media .ph{border-radius:calc(var(--radius) / 2)}.card-body{text-align:center;align-items:center}.card .btn{background:none;border-color:transparent;color:inherit;padding:6px 12px;width:auto;border-bottom:1px solid currentColor;border-radius:0}.tone-dark .card .btn.btn.btn,.tone-brand .card .btn.btn.btn{background:none;border-color:transparent transparent currentColor;color:inherit}`,
  square: `.card-media{aspect-ratio:1}.card-title{font-size:1.05rem}.card .btn{background:transparent;color:inherit;border-color:color-mix(in srgb,currentColor 45%,transparent)}.card .btn:hover{background:var(--button-bg);border-color:var(--button-bg);color:var(--button-text);filter:none}`,
  /** Ruled like a catalogue: no gaps, thin lines between. */
  line: `.grid{gap:0;border-top:1px solid var(--line);border-left:1px solid var(--line)}.card{border-right:1px solid var(--line);border-bottom:1px solid var(--line);padding:clamp(10px,1.4vw,18px);transition:background .2s}.card:hover{background:color-mix(in srgb,var(--accent) 9%,transparent)}.card-media{border-radius:0;aspect-ratio:1}.pv-slider .grid{border-left:1px solid var(--line)}.pv-list .grid{border:0}.pv-list .card{border-right:0;border-bottom:0;padding:16px 0}`,
  /** Thick outline and a hard shadow. */
  pop: `.card{background:var(--surface);color:var(--ink);border:2px solid var(--ink);border-radius:var(--radius);overflow:hidden;box-shadow:4px 4px 0 var(--ink);transition:transform .18s,box-shadow .18s}.card:hover{transform:translate(-2px,-2px);box-shadow:7px 7px 0 var(--ink)}.grid{gap:26px 22px}.card-media{border-radius:0;border-bottom:2px solid var(--ink);aspect-ratio:1}.card-body{padding:14px 16px 16px}.tone-dark .card,.tone-brand .card{color:var(--ink)}.tone-dark .card .price,.tone-brand .card .price,.tone-dark .card .price strong,.tone-brand .card .price strong,.tone-dark .card .card-cat,.tone-brand .card .card-cat{color:var(--ink)}.tone-dark .card .btn,.tone-brand .card .btn{background:var(--button-bg);border-color:var(--ink);color:var(--button-text)}.pv-list .card{box-shadow:none;border-width:2px 0 0}`,
};

export const shellCss = `
/* one quiet way to say things: small lines are plain words, not shouted labels */
.eyebrow,.pill{display:block;font:600 1rem/1.4 var(--sans);font-style:normal;letter-spacing:0;text-transform:none;color:var(--accent-ink);margin:0 0 14px}
.badge.sale,.cart-count{background:var(--accent);color:var(--on-accent)}.cat-list a[aria-current],.pg.on,.avatar{color:var(--on-primary)}
:focus-visible{outline:3px solid #0b57d0;outline-offset:2px;box-shadow:0 0 0 2px #fff,0 0 0 7px #fff}
.sec{padding:var(--sec,clamp(64px,8vw,112px)) 0}.b-section.pad-large{padding:var(--sec,clamp(64px,8vw,112px)) 0}
.sec-head h2{font-size:var(--fs-h2,clamp(1.95rem,3.8vw,3.1rem));max-width:20ch}.cl-split .sec-head h2,.fq-split .sec-head h2,.pl-split .sec-head h2,.sp-path .sec-head h2{max-width:14ch}
.benefit-ic{color:var(--accent-ink)}.cl-bento .benefit:first-child .benefit-ic,.tone-dark .benefit-ic,.tone-brand .benefit-ic{color:inherit}
.link-arrow{color:var(--ink);text-decoration:underline;text-underline-offset:5px}.tone-dark .link-arrow,.tone-brand .link-arrow{color:inherit}
.story-copy .btn,.visit-copy .btn{margin-top:6px}
.search input{color:inherit}.search{color:var(--ink)}
input::placeholder,textarea::placeholder{color:var(--muted);opacity:1}

.tone-brand{color:var(--on-primary)}

body{font-synthesis:none}
/* two to a row on a phone leaves no room for long buttons or words over pictures */
@media(max-width:600px){.card .btn{padding-inline:8px;white-space:nowrap;font-size:.86rem}.pv-list .card{align-items:flex-start}.pv-list .card-body{grid-template-columns:1fr}.pv-list .card .btn{grid-column:1;grid-row:auto;justify-self:start;margin-top:10px;padding-inline:18px}}

/* headers */
.nav a{white-space:nowrap}
.actions .btn.sm{white-space:nowrap}
.hd-top{background:var(--announcement-bg);color:var(--announcement-text);font-size:.88rem}.hd-top .wrap{display:flex;justify-content:space-between;gap:20px;padding-block:9px}.hd-top p{margin:0}.hd-top ul{display:flex;gap:22px}.hd-top li,.hd-top a{display:flex;align-items:center;gap:7px;text-decoration:none;white-space:nowrap}.hd-top a:hover{text-decoration:underline}
@media(min-width:901px){.hd-block .nav a.nav-cat{display:none}}
@media(max-width:480px){.site-header .brand{font-size:min(1.15rem,4.8vw)}.site-header .actions .btn.sm{padding-inline:10px}}
@media(max-width:760px){.hd-top ul{display:none}.hd-top .wrap{justify-content:center;text-align:center}}
@media(max-width:900px){.brand{min-width:0}.brand span{line-height:1.1;text-wrap:balance}.site-header .brand{font-size:min(1.35rem,5.4vw)}.nav{box-shadow:var(--shadow-lg);max-height:calc(100vh - 80px);overflow:auto}}
@media(min-width:901px){
.hd-split .bar{display:grid;grid-template-columns:1fr auto 1fr}.hd-split .nav{order:-1;margin:0}.hd-split .brand{justify-self:center;font-size:1.6rem}.hd-split .actions{justify-self:end}
.hd-stack .bar{display:grid;grid-template-columns:1fr auto 1fr;padding-top:22px;gap:0 20px}.hd-stack .brand{grid-column:2;font-size:clamp(1.9rem,3vw,2.7rem);justify-self:center}.hd-stack .actions{grid-column:3;justify-self:end}.hd-stack .nav{grid-column:1/-1;grid-row:2;justify-content:center;margin:18px 0 0;gap:0;border-top:1px solid var(--line)}.hd-stack .nav a{padding:13px 26px;border:0}.hd-stack .nav a:hover,.hd-stack .nav a[aria-current]{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:7px}
.hd-block{background:var(--header-bg);backdrop-filter:none;border-bottom:2px solid var(--ink)}.hd-block .bar{gap:0;align-items:stretch;max-width:none;padding:0;min-height:66px}.hd-block .brand{background:var(--primary);color:var(--on-primary);padding:0 28px}.hd-block .nav{margin:0;gap:0}.hd-block .nav a{display:flex;align-items:center;padding:0 24px;border:0;border-right:1px solid var(--line);color:var(--header-text)}.hd-block .nav a:hover,.hd-block .nav a[aria-current]{background:var(--ink);color:var(--bg)}.hd-block .actions{padding-right:20px}
.hd-side{position:fixed;inset:0 auto 0 0;width:236px;background:var(--header-bg);border:0;border-right:1px solid var(--line);backdrop-filter:none}.hd-side .bar{flex-direction:column;align-items:flex-start;height:100%;padding:34px 28px;gap:34px}.hd-side .brand{font-size:1.7rem;line-height:1.08}.hd-side .nav{flex-direction:column;margin:0;gap:4px}.hd-side .nav a{font-size:1.06rem;padding:7px 0;border:0}.hd-side .nav a[aria-current]{text-decoration:underline;text-underline-offset:6px}.hd-side .actions{margin:auto 0 0;flex-wrap:wrap}.hd-side .search input,.hd-side .search input:focus{width:110px}
body:has(.hd-side){padding-left:236px}body:has(.hd-side) :is(.pv-slider .grid,.show-slider){margin-right:-24px}
body:has(.hd-side) .hx-half :is(.hx-copy,.hx-points){padding-left:clamp(24px,5vw,72px)}
}
@media(min-width:901px) and (max-width:1100px){.search input,.search input:focus{width:96px}.nav{gap:18px}.hd-stack .nav a{padding-inline:16px}.hd-block .nav a{padding-inline:15px}}
.hd-float{background:none;border:0;backdrop-filter:none;-webkit-backdrop-filter:none;top:10px;padding:12px 12px 0;color:var(--ink)}.hd-float .bar{background:var(--header-bg);color:var(--header-text);border:1px solid var(--line);border-radius:calc(var(--radius) + 10px);box-shadow:var(--shadow);min-height:62px;padding:0 12px 0 22px;max-width:calc(var(--wrap) - 24px)}
@media(max-width:900px){.hd-float .nav{left:12px;right:12px;top:calc(100% + 6px);border-radius:var(--radius);border:1px solid var(--line)}.hd-float .bar{padding-left:10px}}
body[data-page=home] .hd-over{position:absolute;top:auto;left:0;right:0;background:none;color:#fff;border-color:rgba(255,255,255,.28);backdrop-filter:none;-webkit-backdrop-filter:none}body[data-page=home] .hd-over .search{background:rgba(12,12,12,.62);color:#fff}body[data-page=home] .hd-over .search input{color:#fff}body[data-page=home] .hd-over .search input::placeholder{color:rgba(255,255,255,.85)}body[data-page=home] .hd-over .actions>.icon-btn{background:rgba(12,12,12,.62)}body[data-page=home] .hd-over .icon-btn:hover{background:#0c0c0c}
@media(min-width:901px){body[data-page=home] .hd-over .nav a{color:#fff}.hd-over .bar{min-height:88px}.hd-over .brand{font-size:1.65rem}}
@media(max-width:900px){body[data-page=home] .hd-over{background:#0a0a0a}body[data-page=home] .hd-over .actions>.icon-btn{background:none}body[data-page=home] .hd-over .nav{color:var(--header-text)}}

/* footers */
.slim .foot-where{flex-basis:100%;margin:0;opacity:.82;font-size:.9rem}
.site-footer .foot-h{color:inherit;opacity:.72;font:600 1rem/1.3 var(--sans);letter-spacing:0;text-transform:none}.site-footer .muted-on-dark,.site-footer .contact-list li{color:inherit;opacity:.82}.site-footer .foot-base{color:inherit}.site-footer .foot-base p{opacity:.82}.site-footer a:hover{color:inherit}.foot-base,.social a{border-color:color-mix(in srgb,currentColor 26%,transparent)}
.site-footer .contact-list li{align-items:flex-start}.contact-list .ic{margin-top:5px}.contact-list span{white-space:pre-line}
@media(min-width:900px){.foot-grid{grid-template-columns:1.6fr 1fr 1fr 1.3fr}}
.foot-giant{font:var(--giant,600) clamp(2.2rem,6vw,4.5rem)/1 var(--serif);letter-spacing:var(--giant-ls,-.03em);margin:0 auto;padding-block:10px 26px;overflow-wrap:anywhere;text-wrap:balance}
@media(min-width:900px){.ft-centre .foot-grid{grid-template-columns:repeat(3,1fr);text-align:center}.ft-centre .foot-about{grid-column:1/-1}.ft-centre .foot-about .muted-on-dark{margin-inline:auto}.ft-centre .social,.ft-centre .contact-list li{justify-content:center}}.ft-centre .foot-brand{font-size:clamp(2rem,4vw,3.2rem)}.ft-centre .foot-base{text-align:center}
.ft-panel{background:none;color:var(--footer-text);padding:0 clamp(8px,1.4vw,20px) clamp(8px,1.4vw,20px)}.ft-panel .foot-grid,.ft-panel .foot-base{background:var(--footer-bg);max-width:none;padding-inline:clamp(24px,5vw,72px)}.ft-panel .foot-grid{border-radius:calc(var(--radius) + 12px) calc(var(--radius) + 12px) 0 0;padding-top:clamp(40px,6vw,80px)}.ft-panel .foot-base{border-radius:0 0 calc(var(--radius) + 12px) calc(var(--radius) + 12px)}
.ft-ledger{padding:0;border-top:2px solid var(--ink)}.ft-ledger .foot-grid{gap:0;padding:0;max-width:none}.ft-ledger .foot-grid>div{padding:36px 28px;border-right:1px solid color-mix(in srgb,currentColor 24%,transparent);border-bottom:1px solid color-mix(in srgb,currentColor 24%,transparent)}.ft-ledger .foot-base{max-width:none;border:0;padding-inline:28px}
.ft-light{--footer-bg:var(--bg);--footer-text:var(--ink);border-top:1px solid var(--line)}

@media(max-width:599px){.site-footer .foot-grid{grid-template-columns:1fr 1fr;gap:34px 20px}.site-footer .foot-about,.site-footer .foot-grid>:last-child{grid-column:1/-1}.ft-ledger .foot-grid{gap:0}}

/* listing, product, basket */
.card-cat{font-size:.86rem;letter-spacing:0;text-transform:none}
.shop-layout{grid-template-columns:minmax(0,1fr)}
.b-section.pad-large>.b-block>.lead:only-child{font:400 clamp(1.5rem,2.9vw,2.6rem)/1.28 var(--serif);max-width:24em;color:inherit;letter-spacing:-.02em;text-wrap:balance}.tm-circles.tone-soft .b-initial{background:var(--surface)}.cl-split .benefit:last-child:nth-child(odd){grid-column:1/-1}
.page-head{background:none;border-bottom:1px solid var(--line);padding:clamp(28px,4vw,56px) 0 clamp(26px,3vw,40px)}.page-head h1,.page-h{font-size:var(--fs-page,clamp(2.3rem,5.2vw,4.2rem));line-height:1.02;margin-bottom:.22em}.page-head .lead{margin-bottom:0}
.sec.tight{padding:clamp(24px,3vw,44px) 0 clamp(64px,8vw,112px)}
.filters-h{font:600 1rem/1.3 var(--sans);text-transform:none;letter-spacing:0;color:var(--ink)}
@media(max-width:959px){.filters{position:static}.cat-list{display:flex;gap:8px;overflow-x:auto;margin:0 -24px;padding:0 24px 6px;scrollbar-width:none}.cat-list a{white-space:nowrap;gap:8px;border:1px solid var(--line);border-radius:99px;padding:9px 16px}.filters-h,.filters .price-range{display:none}.shop-layout{gap:22px}.toolbar-controls{width:100%}.toolbar-controls input{flex:1;width:auto;min-width:0}}
.lv-wide .grid{grid-template-columns:1fr}.lv-wide .card-media{aspect-ratio:4/3}.lv-wide .card-title{font:600 1.35rem/1.25 var(--serif)}@media(min-width:640px){.lv-wide .grid{grid-template-columns:1fr 1fr}}
@media(min-width:960px){.shop-layout{grid-template-columns:210px 1fr;gap:clamp(32px,4vw,64px)}.results .grid{grid-template-columns:repeat(3,1fr)}.results.lv-wide .grid{grid-template-columns:1fr 1fr}.results.pv-list .grid{grid-template-columns:1fr}}
.gallery-main .ph.big,.gallery-main img{aspect-ratio:var(--pdp,1);border-radius:var(--pic,var(--radius))}.gallery-main{border-radius:var(--pic,var(--radius))}@media(min-width:960px){.gallery{position:sticky;top:104px;align-self:start}}
.buy h1{font-size:clamp(2rem,3.9vw,3.3rem);line-height:1.05}.buy .price.lg{font-size:1.7rem}
.next{margin:22px 0;padding:20px 22px;background:var(--alt);border-radius:var(--radius)}.next h2{font:600 1.05rem/1.3 var(--sans);margin:0 0 10px}.next ol{display:grid;gap:8px;counter-reset:next}.next li{counter-increment:next;display:flex;gap:12px}.next li::before{content:counter(next);font-weight:700;color:var(--accent-ink)}
.checkout-layout legend,.summary h2{font-family:var(--serif)}

/* contact */
.ct{padding:clamp(36px,5vw,72px) 0 clamp(56px,7vw,96px)}.ct-in{display:grid;gap:32px}.ct h1{font-size:var(--fs-page,clamp(2.3rem,5.2vw,4.2rem));line-height:1.02;margin-bottom:.3em}.ct-art{overflow:hidden;border-radius:var(--pic,var(--radius))}.ct-art .scene{width:100%;height:100%;border-radius:0;aspect-ratio:16/9}
.ct-list{margin:0}.ct-list>div{padding:16px 0;border-top:1px solid color-mix(in srgb,currentColor 24%,transparent)}.ct-list dt{display:flex;align-items:center;gap:9px;font-weight:600;margin-bottom:4px}.ct-list dd{margin:0;font-size:1.12rem;white-space:pre-line;overflow-wrap:anywhere}
.ct .contact-form{padding:clamp(22px,3vw,40px)}.ct .empty-note{align-self:start;margin:0}
@media(min-width:900px){
.ct-split .ct-in{grid-template-columns:1fr 1.15fr;gap:40px 80px;align-items:start}.ct-split .ct-head{grid-column:1}.ct-split .ct-list{grid-column:1}.ct-split .contact-form,.ct-split .empty-note{grid-column:2;grid-row:1/3}.ct-split .ct-art{display:none}
.ct-panel .ct-in{grid-template-columns:1fr 1.2fr;gap:0;align-items:stretch}.ct-panel .ct-head{grid-column:1/-1;margin-bottom:36px}.ct-panel .ct-list{border-radius:var(--radius) 0 0 var(--radius)}.ct-panel .contact-form,.ct-panel .empty-note{border-radius:0 var(--radius) var(--radius) 0;border-left:0;align-self:stretch}.ct-panel .ct-art{grid-column:1/-1;margin-top:32px;height:300px}
.ct-poster .ct-in{grid-template-columns:repeat(12,1fr);gap:40px}.ct-poster .ct-head{grid-column:1/-1}.ct-poster .ct-list{grid-column:1/6}.ct-poster .contact-form,.ct-poster .empty-note{grid-column:6/-1}
.ct-cards .ct-head{text-align:center;justify-self:center}.ct-cards .ct-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px}.ct-cards .contact-form,.ct-cards .empty-note{width:min(760px,100%);justify-self:center}
.ct-picture .ct-in{grid-template-columns:1fr 1fr;gap:36px 72px;align-items:start}.ct-picture .ct-head{grid-column:1;align-self:end}.ct-picture .ct-art{grid-column:2;grid-row:1/3;height:100%;min-height:420px}.ct-picture .contact-form,.ct-picture .empty-note{grid-column:1/-1;justify-self:stretch}.ct-picture .contact-form{display:grid;grid-template-columns:1fr 1fr;gap:0 24px}.ct-picture .contact-form .field:nth-of-type(3),.ct-picture .contact-form p{grid-column:1/-1}.ct-picture .contact-form .btn{justify-self:start;margin-bottom:10px}
}
.ct-panel .ct-list{background:var(--primary);color:var(--on-primary);padding:clamp(22px,3vw,40px)}.ct-panel .ct-list>div:first-child{border:0}
.ct-poster h1{font-size:var(--fs-poster,clamp(2.8rem,8.4vw,7.4rem));line-height:.96}.ct-poster .ct-art{display:none}
.ct-cards .ct-list>div{background:var(--alt);border:0;border-radius:var(--radius);padding:22px}.ct-cards .ct-art{height:clamp(200px,28vw,360px)}@media(max-width:899px){.ct-cards .ct-list{display:grid;gap:10px}}

/* gallery */
.gl figure{margin:0}.gl .shot{display:block;width:100%;padding:0;border:0;background:none;border-radius:var(--radius);overflow:hidden}.gl button.shot{cursor:zoom-in}.gl .shot img,.gl .shot .scene{display:block;width:100%;height:100%;object-fit:cover;border-radius:0;transition:transform .6s var(--ease)}.gl .shot:hover>*{transform:scale(1.03)}.gl figcaption{padding:10px 0 0;color:var(--muted)}.gl figcaption a{text-decoration:none}
.gl-masonry{columns:1;column-gap:20px}@media(min-width:600px){.gl-masonry{columns:2}}@media(min-width:1000px){.gl-masonry{columns:3}}.gl-masonry li{break-inside:avoid;margin-bottom:26px}.gl-masonry li:nth-child(3n+1) .shot{aspect-ratio:4/5}.gl-masonry li:nth-child(3n+2) .shot{aspect-ratio:4/3}.gl-masonry li:nth-child(3n) .shot{aspect-ratio:1}
.gl-grid{display:grid;gap:26px 18px;grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr))}.gl-grid .shot{aspect-ratio:1}
.gl-frames{display:grid;gap:40px 28px;grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr))}.gl-frames .shot{aspect-ratio:4/5;border:1px solid var(--line);background:var(--surface);padding:22px}.gl-frames figcaption{text-align:center}
.gl-wide{display:grid;gap:34px 20px}.gl-wide .shot{aspect-ratio:16/10}@media(min-width:800px){.gl-wide{grid-template-columns:repeat(6,1fr)}.gl-wide li{grid-column:span 3}.gl-wide li:nth-child(5n+1){grid-column:1/-1}.gl-wide li:nth-child(5n+1) .shot{aspect-ratio:21/9}}
.lightbox{position:fixed;inset:0;z-index:100;display:grid;place-items:center;padding:24px;background:rgba(12,10,8,.9)}.lightbox img{max-width:min(1080px,100%);max-height:86vh;border-radius:8px}.lb-close{position:absolute;top:14px;right:18px;width:44px;height:44px;border:0;border-radius:50%;background:#fff;color:#17140f;font-size:1.6rem;line-height:1;cursor:pointer}
`;
