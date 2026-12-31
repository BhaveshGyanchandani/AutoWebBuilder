/**
 * Styles for the larger block layouts (openings, showcases, visits, banners...). Every design gets them,
 * because an owner can choose any layout in the page builder. A design tunes them through variables:
 *
 *   --fs-hero / --fs-poster / --lh-hero   size and line height of the big headline
 *   --sec                                 space above and below a section
 *   --pic                                 corner radius of large pictures
 *
 * Selectors are kept weak on purpose, so the owner's own choices from the Style panel still win.
 */
export const studioBlockCss = `
.contact-form [aria-invalid=true]{border-color:#b42318;border-width:2px}
.hy{padding:clamp(40px,6vw,88px) 0}.hy h1,.hy h2{font-size:var(--fs-hero,clamp(2.3rem,5vw,4.2rem));line-height:1.04}.hy .cta-row{margin:24px 0 0}
.hy-in{display:grid;gap:36px;align-items:start}@media(min-width:900px){.hy-brief .hy-in,.hy-quote .hy-in{grid-template-columns:7fr 5fr;gap:72px}.hy-plate .hy-in{grid-template-columns:7fr 5fr;gap:72px;align-items:end}}
.hy-facts{margin:0;border-top:2px solid currentColor}.hy-facts>div{display:grid;grid-template-columns:minmax(96px,2fr) 3fr;gap:16px;padding:13px 0;border-bottom:1px solid var(--line)}.hy-facts dt{font-weight:700}.hy-facts dd{margin:0}
.hy-form{display:grid;gap:12px;background:var(--surface);color:var(--ink);border:2px solid var(--ink);padding:24px}.hy-form label{font-weight:700}.hy-form select{min-height:48px}
.hy-plate figure{margin:0}.hy-plate img{display:block;width:100%;height:auto;aspect-ratio:4/5;object-fit:cover}figure.hy-plate{margin:0}figure.hy-plate figcaption{padding-top:10px;font-size:.85rem;color:var(--muted)}
`+`
/* on a dark or coloured section, words take the section's colour unless they sit on a card of their own */
.tone-dark .card,.tone-brand .card,.tone-dark .benefit,.tone-brand .benefit,.tone-dark .quote,.tone-brand .quote{color:inherit}
.tone-dark .price,.tone-brand .price,.tone-dark .price strong,.tone-brand .price strong,.tone-dark .card-cat,.tone-brand .card-cat,.tone-dark .benefit p,.tone-brand .benefit p,.tone-dark .quote small,.tone-brand .quote small,.tone-dark .link-arrow,.tone-brand .link-arrow{color:inherit}
.tone-dark .benefit,.tone-brand .benefit,.tone-dark .quote,.tone-brand .quote,.tone-dark .b-rows li,.tone-brand .b-rows li,.tone-dark .b-faq details,.tone-brand .b-faq details{border-color:color-mix(in srgb,currentColor 30%,transparent)}

/* pictures */
.b-art{display:block;overflow:hidden;border-radius:var(--radius)}.b-art .scene{width:100%;height:100%;border-radius:0}
.b-art.shape-wide{aspect-ratio:16/9}.b-art.shape-square{aspect-ratio:1}.b-art.shape-tall{aspect-ratio:3/4}.b-art.shape-circle{aspect-ratio:1;border-radius:50%}
.b-art .scene.sc-full{aspect-ratio:auto}
.b-collage .b-art{aspect-ratio:1}.b-collage.shape-wide .b-art{aspect-ratio:4/3}.b-collage.shape-tall .b-art{aspect-ratio:3/4}.b-collage.gap-none .b-art{border-radius:0}
.b-collage.lay-feature .b-art:first-child{grid-column:span 2;grid-row:span 2}.b-collage.lay-strip .b-art{flex:0 0 70%;scroll-snap-align:start}
@media(min-width:760px){.b-collage.lay-strip.n2 .b-art{flex-basis:48%}.b-collage.lay-strip.n3 .b-art{flex-basis:32%}.b-collage.lay-strip.n4 .b-art{flex-basis:24%}.b-collage.lay-bento .b-art:nth-child(6n+4){grid-column:span 2}}
.b-collage.lay-bento .b-art{aspect-ratio:auto;height:100%}.b-collage.lay-bento .b-art:nth-child(6n+1){grid-column:span 2;grid-row:span 2}
.b-stack .scene{width:100%}

/* openings */
.hx{position:relative;overflow:hidden;padding-block:clamp(36px,5vw,72px)}
.hx h1,.hx h2{font-size:var(--fs-hero,clamp(2.5rem,5.4vw,4.75rem));line-height:var(--lh-hero,1.04);margin:0 0 .38em;max-width:15ch;text-wrap:balance}
.hx .lead{max-width:46ch;margin-bottom:0}.hx .cta-row{margin:28px 0 0}
.hx-art{min-width:0}.hx-art .scene,.hx-art .b-img{display:block;width:100%;height:100%;object-fit:cover;aspect-ratio:auto;border-radius:var(--pic,var(--radius))}
.hx-points{display:flex;flex-wrap:wrap;gap:12px 32px;font-size:.95rem}
.hx-small{display:block;overflow:hidden}.hx-small .scene,.hx-small .b-img{width:100%;height:100%;object-fit:cover;aspect-ratio:auto;border-radius:0}

.hx-full{display:grid;padding:0;min-height:min(88vh,820px);background:var(--dark);color:#fff}
.hx-full .hx-art{position:absolute;inset:0}.hx-full .hx-art>*{border-radius:0}
.hx-full .hx-art::after{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgba(8,8,8,.86),rgba(8,8,8,.58) 46%,rgba(8,8,8,.16))}
.hx-full .hx-in{position:static;width:100%;display:grid;align-content:end;gap:34px;padding-block:clamp(120px,24vh,260px) 44px}.hx-full .hx-copy,.hx-full .hx-points{position:relative;z-index:1}
.hx-full .hx-art:has(.scene)::after{background:linear-gradient(to top,var(--dark) 34%,transparent 82%)}.hx-full .scene{width:100%;height:100%}
@media(min-width:900px){.hx-full .hx-art:has(.scene){left:22%}.hx-full .hx-art:has(.scene)::after{background:linear-gradient(90deg,var(--dark) 14%,transparent 66%)}.hx-full:has(.scene) .hx-in{align-content:center;padding-block:clamp(130px,18vh,190px) 44px}.hx-full:has(.scene) .hx-copy{max-width:min(620px,52%)}}
.hx-full .lead,.hx-full .eyebrow{color:#fff}.hx-full .btn.ghost{color:#fff;border-color:rgba(255,255,255,.7);background:transparent}
.hx-full .hx-points{border-top:1px solid rgba(255,255,255,.4);padding-top:18px}

.hx-poster .hx-in{display:grid;gap:0 clamp(24px,4vw,64px)}.hx-poster .hx-copy{display:contents}
.hx-poster h1,.hx-poster h2{font-size:var(--fs-poster,clamp(2.9rem,9vw,8.4rem));line-height:var(--lh-poster,.94);max-width:none;margin-bottom:.32em}
.hx-poster .hx-art{height:clamp(300px,42vw,560px);margin-top:28px}.hx-poster .hx-points{flex-direction:column;gap:0;margin-top:28px}.hx-poster .hx-points li{border-top:1px solid var(--line);padding:11px 0}
@media(min-width:900px){.hx-poster .hx-in{grid-template-columns:minmax(260px,1fr) 2fr;grid-template-rows:auto auto auto auto 1fr}.hx-poster .eyebrow,.hx-poster h1,.hx-poster h2{grid-column:1/-1}.hx-poster .hx-art{grid-column:2;grid-row:3/6;margin:0}.hx-poster .lead,.hx-poster .cta-row,.hx-poster .hx-points{grid-column:1}.hx-poster .hx-points{align-self:end}}

.hx-editorial .hx-in{display:grid;gap:22px clamp(20px,3vw,48px)}.hx-editorial .hx-copy{display:contents}
.hx-editorial h1,.hx-editorial h2{max-width:18ch;margin:0}.hx-editorial .hx-art{aspect-ratio:4/3}.hx-editorial .hx-points{flex-direction:column;gap:0}.hx-editorial .hx-points li{padding:12px 0;border-bottom:1px solid var(--line)}
.hx-editorial .cta-row{margin:0}.hx-editorial .eyebrow{margin:0}
@media(min-width:900px){.hx-editorial .hx-in{grid-template-columns:1fr 1.7fr 1.7fr;border-top:1px solid var(--ink);padding-top:22px;grid-template-rows:auto auto auto}.hx-editorial .eyebrow{grid-area:1/1}.hx-editorial h1,.hx-editorial h2{grid-area:1/2/2/4}.hx-editorial .hx-points{grid-area:2/1;align-self:end}.hx-editorial .hx-art{grid-area:2/2/3/4;aspect-ratio:16/9}.hx-editorial .lead{grid-area:3/2}.hx-editorial .cta-row{grid-area:3/3;justify-content:flex-end;align-self:start}}

.hx-bento{padding-block:20px 40px}.hx-bento .hx-in{display:grid;gap:14px;grid-template-columns:1fr 1fr}
.hx-bento .hx-copy{grid-column:1/-1;background:var(--primary);color:#fff;border-radius:var(--pic,var(--radius));padding:clamp(28px,4vw,56px);display:flex;flex-direction:column;justify-content:flex-end}
.hx-bento .lead,.hx-bento .eyebrow{color:#fff;opacity:.92}.hx-bento .hx-copy .btn{background:#fff;color:#17140f;border-color:#fff}.hx-bento .hx-copy .btn.ghost{background:transparent;color:#fff;border-color:rgba(255,255,255,.65)}
.hx-bento .hx-art{grid-column:1/-1;aspect-ratio:4/3}.hx-bento .hx-points{display:contents}
.hx-bento .hx-points li{background:var(--alt);border-radius:var(--radius);padding:22px;min-height:112px;display:flex;align-items:flex-end;font:600 clamp(1rem,1.5vw,1.25rem)/1.25 var(--serif)}
.hx-bento .hx-points li:nth-child(2){background:color-mix(in srgb,var(--accent) 24%,var(--surface))}
.hx-bento .hx-small{border-radius:var(--radius);min-height:112px;max-height:190px}
@media(min-width:900px){.hx-bento .hx-in{grid-template-columns:repeat(4,1fr)}.hx-bento .hx-copy{grid-column:span 2;min-height:min(62vh,540px)}.hx-bento .hx-art{grid-column:span 2;aspect-ratio:auto}}

.hx-card{padding-block:16px 0}.hx-card .hx-in{display:grid}.hx-card .hx-art{height:clamp(320px,46vw,640px)}
.hx-card .hx-copy{position:relative;z-index:1;background:var(--surface);color:var(--ink);border-radius:var(--pic,var(--radius));padding:clamp(24px,3.4vw,48px);margin:-64px 14px 0;box-shadow:var(--shadow-lg);order:2}.hx-card .hx-points{order:3;padding-top:26px}
.hx-card h1,.hx-card h2{font-size:clamp(2.1rem,3.9vw,3.5rem)}
@media(min-width:900px){.hx-card .hx-copy{width:min(560px,48%);margin:-190px 0 0 clamp(20px,4vw,64px)}.hx-card .hx-points{margin:-104px 0 0 calc(min(560px,48%) + clamp(48px,7vw,104px));min-height:104px;align-items:flex-end;padding-bottom:16px}}

.hx-shelf .hx-copy{text-align:center;display:grid;justify-items:center;margin-bottom:44px}.hx-shelf h1,.hx-shelf h2{max-width:18ch}.hx-shelf .hx-points{justify-content:center;margin-top:30px}
.hx-shelf .hx-art{height:clamp(300px,40vw,520px)}

.hx-arch .hx-in{display:grid;gap:40px;align-items:center;position:relative}.hx-arch .hx-art{position:relative;max-width:470px;width:100%;margin-inline:auto;aspect-ratio:4/5}
.hx-arch .hx-art>*{border-radius:999px 999px var(--radius) var(--radius)}.hx-arch .hx-art::before{content:"";position:absolute;inset:-14px;border:1px solid var(--accent);border-radius:999px 999px calc(var(--radius) + 12px) calc(var(--radius) + 12px)}
.hx-arch .hx-points{flex-direction:column;gap:8px;font-style:italic;font-family:var(--serif)}
.hx-arch .hx-small{position:absolute;width:clamp(110px,13vw,176px);aspect-ratio:1;border-radius:50%;border:8px solid var(--bg);right:0;bottom:-6px}
@media(min-width:900px){.hx-arch .hx-in{grid-template-columns:1.1fr 1fr}.hx-arch .hx-copy{grid-column:1}.hx-arch .hx-art{grid-column:2;grid-row:1/3}.hx-arch .hx-points{grid-column:1;align-self:start}.hx-arch .hx-small{left:calc(52% - 40px);right:auto;bottom:20px}}
@media(max-width:899px){.hx-arch .hx-points{order:3}}

.hx-stage{padding-bottom:0}.hx-stage .hx-copy{text-align:center;display:grid;justify-items:center;position:relative;z-index:1}.hx-stage h1,.hx-stage h2{max-width:min(14ch,820px)}.hx-stage .cta-row{justify-content:center}
.hx-stage .hx-in{position:relative}.hx-stage .hx-art{margin-top:44px;height:clamp(280px,40vw,540px)}.hx-stage .hx-art>*{border-radius:var(--pic,var(--radius)) var(--pic,var(--radius)) 0 0}
.hx-stage .hx-points{justify-content:center;margin-top:26px}.hx-stage .hx-art~.hx-points{position:absolute;left:24px;right:24px;bottom:0;margin:0;background:var(--surface);color:var(--ink);padding:16px 24px;border-radius:var(--radius) var(--radius) 0 0;width:fit-content;max-width:calc(100% - 72px);margin-inline:auto}
.hx-stage .hx-small{display:none}@media(min-width:1080px){.hx-stage .hx-small{display:block;position:absolute;top:30px;left:24px;width:150px;aspect-ratio:3/4;border-radius:var(--radius);transform:rotate(-6deg)}.hx-stage .hx-small~.hx-small{left:auto;right:24px;top:84px;transform:rotate(7deg)}}
@media(max-width:560px){.hx .cta-row .btn{flex:1 1 auto}.hx-stage .hx-art~.hx-points{position:static;max-width:none;width:auto;border-radius:0;margin-inline:-24px;justify-content:flex-start}}

.hx-half{padding:0}.hx-half .hx-in{max-width:none;padding:0;display:grid}.hx-half .hx-copy{padding:clamp(44px,8vw,120px) 24px 32px;align-self:center}.hx-half .hx-art{order:-1;height:clamp(300px,64vw,520px)}.hx-half .hx-art>*{border-radius:0}
.hx-half .hx-points{padding:0 24px 32px}
@media(min-width:900px){.hx-half .hx-in{grid-template-columns:1fr 1fr;grid-template-rows:1fr auto;min-height:min(84vh,780px)}.hx-half .hx-copy,.hx-half .hx-points{padding-left:max(24px,calc((100vw - var(--wrap))/2 + 24px));padding-right:clamp(32px,5vw,80px)}.hx-half .hx-art{order:0;grid-column:2;grid-row:1/3;height:auto;position:relative}.hx-half .hx-art>*{position:absolute;inset:0}}

.hx-strip .hx-copy{display:grid;gap:18px clamp(24px,5vw,80px);margin-bottom:clamp(30px,4vw,54px)}.hx-strip h1,.hx-strip h2{margin:0;max-width:16ch}.hx-strip .cta-row{margin:0;align-self:start}.hx-strip .eyebrow{margin:0}
.hx-strip .hx-in{display:flex;flex-wrap:wrap;gap:0 clamp(8px,1.2vw,16px)}.hx-strip .hx-copy,.hx-strip .hx-points{flex:0 0 100%}.hx-strip .hx-points{order:9;margin-top:26px}
.hx-strip .hx-art,.hx-strip .hx-small{flex:1 1 0;min-width:0;height:clamp(210px,34vw,460px);border-radius:var(--pic,var(--radius));overflow:hidden}.hx-strip .hx-art{flex-grow:1.8;order:3}.hx-strip .hx-art>*{border-radius:0}.hx-strip .hx-small:nth-last-child(-n+2){order:4}.hx-strip .hx-small:nth-last-child(4),.hx-strip .hx-small:nth-last-child(1){margin-top:clamp(24px,4vw,64px);height:clamp(186px,30vw,396px)}
@media(max-width:700px){.hx-strip .hx-small:nth-last-child(1),.hx-strip .hx-small:nth-last-child(4){display:none}}
@media(min-width:900px){.hx-strip .hx-copy{grid-template-columns:1.5fr 1fr}.hx-strip .eyebrow{grid-column:1/-1}.hx-strip h1,.hx-strip h2{grid-column:1;grid-row:span 2}.hx-strip .lead{align-self:end}}

.hx-finder .hx-copy{text-align:center;display:grid;justify-items:center}.hx-finder h1,.hx-finder h2{max-width:20ch}.hx-finder .cta-row{justify-content:center}.hx-finder .hx-points{justify-content:center;margin-top:26px}
.hx-find{display:flex;gap:8px;width:min(640px,100%);margin-top:30px;padding:8px;background:var(--surface);border:1.5px solid var(--line);border-radius:calc(var(--radius) + 8px);box-shadow:var(--shadow)}.hx-find input{border:0;background:none;min-width:0;padding:12px 14px;color:var(--ink)}.hx-find:focus-within{border-color:var(--primary)}
.hx-finder .hx-art{margin-top:40px;height:clamp(240px,34vw,460px)}
.hx.tone-soft .hx-small{border-color:var(--alt)}.hx.tone-dark .hx-points li,.hx.tone-brand .hx-points li{border-color:rgba(255,255,255,.3)}
.hx.tone-dark .hx-in,.hx.tone-brand .hx-in{border-color:rgba(255,255,255,.4)}
.hx-bento.tone-brand .hx-points li,.hx-bento.tone-dark .hx-points li{color:var(--ink)}
.hx-shelf.tone-dark .card,.hx-shelf.tone-brand .card{color:inherit}
.tone-dark .btn.ghost,.tone-brand .btn.ghost,.promo .btn.ghost{background:transparent;color:inherit;border-color:currentColor}

/* words beside a picture */
.story-art .scene,.story-art .b-img{width:100%;border-radius:var(--pic,var(--radius))}
@media(min-width:900px){.it-overlap .story-grid{grid-template-columns:repeat(12,1fr);gap:0}.it-overlap .story-art{grid-area:1/1/2/9}.it-overlap .story-copy{grid-area:1/7/2/13;background:var(--surface);color:var(--ink);padding:clamp(28px,4vw,60px);border-radius:var(--radius);box-shadow:var(--shadow-lg);z-index:1}.it-overlap .flip .story-art{grid-area:1/5/2/13}.it-overlap .flip .story-copy{grid-area:1/1/2/7}}
.it-overlap .story-copy .lead,.it-overlap .story-copy .eyebrow{color:var(--muted)}
.it-wide .story-grid{grid-template-columns:1fr;gap:34px}.it-wide .story-art .scene,.it-wide .story-art .b-img{aspect-ratio:21/9;object-fit:cover}
@media(min-width:900px){.it-wide .story-copy{display:grid;grid-template-columns:1fr 1.2fr;gap:0 60px}.it-wide .story-copy .eyebrow{grid-column:1/-1}.it-wide .story-copy .lead{grid-column:2;margin:0}.it-wide .story-copy h2{grid-column:1;grid-row:span 2}.it-wide .story-copy .btn{grid-column:2;justify-self:start;margin-top:22px}}
@media(max-width:700px){.it-wide .story-art .scene,.it-wide .story-art .b-img{aspect-ratio:4/3}}
.sec.it-panel{padding:0}.it-panel .story-grid{max-width:none;padding:0;gap:0;align-items:stretch}.it-panel .story-copy{padding:clamp(40px,7vw,110px) clamp(24px,6vw,96px);align-self:center}.it-panel .story-art .scene,.it-panel .story-art .b-img{height:100%;min-height:320px;border-radius:0;aspect-ratio:auto;object-fit:cover}
.story-copy>*:last-child{margin-bottom:0}

/* feature cards */
.cl-rows .benefit-grid{display:block}.cl-rows .benefit{display:grid;gap:4px 28px;border:0;border-top:1px solid var(--line);background:none;border-radius:0;padding:24px 0;text-align:left}.cl-rows .benefit:last-child{border-bottom:1px solid var(--line)}
.cl-rows .benefit-ic{display:none}.cl-rows .benefit h3{margin:0;font-size:clamp(1.25rem,2.2vw,1.7rem)}.cl-rows .benefit p{max-width:60ch}
@media(min-width:800px){.cl-rows .benefit{grid-template-columns:1fr 1.3fr;align-items:baseline;padding:28px 0}}
.cl-bento .benefit-grid{grid-template-columns:1fr;gap:14px}.cl-bento .benefit{background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:var(--radius);padding:28px;display:flex;flex-direction:column;justify-content:flex-end;min-height:190px;text-align:left}.cl-bento .benefit-ic{margin-bottom:auto}
.cl-bento .benefit:first-child{background:var(--primary);border-color:var(--primary);color:var(--on-primary,#fff)}.cl-bento .benefit:first-child p,.cl-bento .benefit:first-child .benefit-ic{color:inherit;opacity:.92}.cl-bento .benefit:first-child h3{font-size:clamp(1.5rem,2.6vw,2.1rem)}
@media(min-width:760px){.cl-bento .benefit-grid{grid-template-columns:repeat(6,1fr)}.cl-bento .benefit{grid-column:span 2}.cl-bento .benefit:nth-child(5n+1){grid-column:span 4}.cl-bento .benefit:nth-child(5n+2){grid-column:span 2}.cl-bento .benefit:last-child:nth-child(3){grid-column:span 6;min-height:140px}.cl-bento .benefit:last-child:nth-child(4),.cl-bento .benefit:nth-last-child(2):nth-child(3){grid-column:span 3}}
@media(min-width:900px){.cl-split>.wrap,.fq-split>.wrap{display:grid;grid-template-columns:1fr 1.6fr;gap:40px 80px;align-items:start}.cl-split .sec-head,.fq-split .sec-head{position:sticky;top:110px;margin:0;text-align:left}}
.cl-split .benefit-grid{grid-template-columns:1fr;gap:0}@media(min-width:620px){.cl-split .benefit-grid{grid-template-columns:1fr 1fr;gap:0 40px}}.cl-split .benefit{padding:26px 0;border:0;border-top:1px solid var(--line);background:none;border-radius:0;text-align:left}
.fq-split .b-faq{max-width:none;margin:0;width:100%}
.b-faq summary{list-style:none;position:relative;padding-right:36px}.b-faq summary::-webkit-details-marker{display:none}.b-faq summary::after{content:"+";position:absolute;right:4px;top:50%;font:400 1.5rem/1 var(--sans);transform:translateY(-50%);transition:transform .25s}.b-faq details[open] summary::after{transform:translateY(-50%) rotate(45deg)}
.tone-dark .cl-rows .benefit,.tone-dark.cl-rows .benefit,.tone-brand.cl-rows .benefit,.tone-dark.cl-split .benefit,.tone-brand.cl-split .benefit{color:inherit;border-color:rgba(255,255,255,.28)}
.tone-dark.cl-rows .benefit p,.tone-brand.cl-rows .benefit p,.tone-dark.cl-split .benefit p,.tone-brand.cl-split .benefit p{color:inherit;opacity:.8}

/* reviews */
.rv-single .quote-grid{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:0;scrollbar-width:thin}.rv-single .quote{flex:0 0 min(94%,820px);scroll-snap-align:center;background:none;border:0;box-shadow:none;padding:8px 0 24px}.rv-single .quote blockquote{font-size:clamp(1.5rem,3.6vw,2.7rem);line-height:1.28;max-width:26ch;text-wrap:balance}@media(min-width:900px){.rv-single>.wrap{display:grid;grid-template-columns:1fr 2.4fr;gap:40px 64px;align-items:start}.rv-single .sec-head{margin:0}.rv-single .quote-grid{min-width:0}}
.rv-single.tone-dark .quote,.rv-single.tone-brand .quote{color:inherit}.rv-single.tone-dark small,.rv-single.tone-brand small{color:inherit;opacity:.8}
.rv-wall .quote-grid{display:block;columns:1;column-gap:20px}@media(min-width:680px){.rv-wall .quote-grid{columns:2}}@media(min-width:1000px){.rv-wall .quote-grid{columns:3}}
.rv-wall .quote{break-inside:avoid;margin:0 0 20px;background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:26px}.rv-wall .quote blockquote{font-size:1.1rem}.rv-wall .quote:nth-child(3n+2){background:var(--alt)}

/* products and categories */
.sec-row .sec-head{flex:1 1 320px}.sec-row .link-arrow{margin-bottom:40px}
.pv-slider .grid{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:thin;padding-bottom:18px;margin-right:calc(50% - 50vw);padding-right:24px}.pv-slider .grid>.card{flex:0 0 clamp(210px,62vw,290px);scroll-snap-align:start}
@media(min-width:1000px){.pv-feature .grid{grid-template-columns:repeat(4,1fr)}.pv-feature .grid>.card:first-child{grid-column:span 2;grid-row:span 2}.pv-feature .grid>.card:first-child .card-media{aspect-ratio:auto;flex:1;min-height:420px}.pv-feature .grid>.card:first-child .card-title{font-size:1.4rem}.pv-feature .grid>.card:first-child .card-body{flex:0 0 auto}}
.pv-list .grid{grid-template-columns:1fr;gap:0 48px}@media(min-width:860px){.pv-list .grid{grid-template-columns:1fr 1fr}}
.pv-list .card{flex-direction:row;align-items:center;gap:18px;border:0;border-top:1px solid var(--line);border-radius:0;box-shadow:none;background:none;padding:16px 0;color:inherit;transform:none}.pv-list .card-media{flex:0 0 92px;width:92px;height:92px;aspect-ratio:1;border-radius:min(var(--radius),16px);margin:0}.pv-list .card-media .badges{display:none}
.pv-list .card-body{display:grid;grid-template-columns:1fr auto;gap:2px 16px;align-items:center;padding:0;text-align:left;position:static;background:none;color:inherit}.pv-list .card-cat{grid-column:1}.pv-list .card-title{grid-column:1;font-size:1.05rem}.pv-list .price{grid-column:1;margin:0}.pv-list .card .btn{grid-column:2;grid-row:1/4;width:auto;margin:0}
.cat-grid.mosaic{grid-template-columns:1fr 1fr;grid-auto-rows:clamp(150px,20vw,240px);gap:14px}.cat-grid.mosaic .cat-tile{min-height:0;aspect-ratio:auto}.cat-grid.mosaic .cat-tile:first-child{grid-column:1/-1}
@media(min-width:800px){.cat-grid.mosaic{grid-template-columns:repeat(4,1fr)}.cat-grid.mosaic .cat-tile:first-child{grid-column:span 2;grid-row:span 2}.cat-grid.mosaic .cat-tile:nth-child(2){grid-column:span 2}.cat-grid.mosaic .cat-tile:nth-child(3):last-child{grid-column:span 2}}
.b-cat-index a{display:grid;grid-template-columns:auto 1fr auto;gap:clamp(16px,3vw,36px);align-items:center;padding:14px 0;border-top:1px solid var(--line);text-decoration:none;transition:padding .3s var(--ease)}.b-cat-index li:last-child a{border-bottom:1px solid var(--line)}.b-cat-index a:hover{padding-left:14px}
.b-cat-index strong{font:600 clamp(1.5rem,4.2vw,3.1rem)/1.1 var(--serif)}.b-cat-index small{color:var(--muted)}.b-cat-index .b-circle{width:clamp(64px,9vw,112px);height:clamp(64px,9vw,112px);border-radius:var(--radius);box-shadow:none}
.tone-dark .b-cat-index small,.tone-brand .b-cat-index small{color:inherit;opacity:.8}
.b-cat-strip{display:flex;flex-wrap:wrap;gap:12px}.b-cat-strip a{display:flex;align-items:center;gap:12px;padding:8px 22px 8px 8px;border-radius:99px;background:var(--surface);color:var(--ink);border:1px solid var(--line);text-decoration:none}.b-cat-strip a:hover{border-color:var(--ink)}.b-cat-strip .b-circle{width:54px;height:54px;box-shadow:none}.b-cat-strip small{color:var(--muted)}
.cat-shade{background:linear-gradient(to top,rgba(10,8,6,.8),rgba(10,8,6,.34) 38%,rgba(10,8,6,0) 66%)}

/* banners */
.bn-picture{position:relative;overflow:hidden;display:grid;align-items:end;min-height:clamp(380px,48vw,600px);background:var(--dark);color:#fff}.bn-picture .bn-art{position:absolute;inset:0}.bn-picture .bn-art>*{width:100%;height:100%;object-fit:cover;border-radius:0;aspect-ratio:auto}.bn-picture .bn-art::after{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgba(8,8,8,.84),rgba(8,8,8,.42) 60%,rgba(8,8,8,.12))}.bn-picture .promo-in{position:relative;width:100%}
.bn-picture:has(.scene){background:var(--banner-bg);color:var(--banner-text)}.bn-picture:has(.scene) .bn-art::after{background:linear-gradient(to top,var(--banner-bg) 40%,transparent 80%)}
@media(min-width:760px){.bn-picture:has(.scene){align-items:center;min-height:clamp(360px,36vw,500px)}.bn-picture .bn-art:has(.scene){left:38%}.bn-picture:has(.scene) .bn-art::after{background:linear-gradient(90deg,var(--banner-bg),transparent 42%)}.bn-picture:has(.scene) .promo-in{display:grid;justify-items:start}.bn-picture:has(.scene) .promo-in>div{max-width:min(460px,42vw)}.bn-picture:has(.scene) h2{font-size:clamp(2rem,4vw,3.4rem)}}
.cat-tile.drawn{color:#17140f;box-shadow:inset 0 0 0 1px rgba(23,20,15,.09);background-position:50% 24%;background-size:auto 58%;min-height:clamp(230px,24vw,320px)}.cat-tile.drawn .cat-shade{display:none}@media(max-width:799px){.cat-grid.mosaic{grid-auto-rows:176px}.cat-grid.mosaic .cat-tile.drawn{background-position:50% 18px;background-size:auto 88px}.pv-feature .card:first-child{grid-column:1/-1}}
.bn-ticket{background:none;color:var(--ink);padding:40px 0}.bn-ticket .promo-in{background:var(--banner-bg);color:var(--banner-text);border-radius:var(--radius);padding:clamp(28px,4vw,52px);max-width:calc(var(--wrap) - 48px);outline:2px dashed color-mix(in srgb,var(--banner-text) 55%,transparent);outline-offset:-12px}@media(max-width:1248px){.bn-ticket .promo-in{margin-inline:24px}}
.bn-giant{padding:clamp(72px,10vw,140px) 0}.bn-giant .promo-in{display:grid;gap:26px;justify-items:start}.bn-giant h2{font-size:var(--fs-poster,clamp(2.8rem,8.4vw,7.4rem));line-height:.98;max-width:14ch}

/* showcase */
.show-item{display:block;text-decoration:none;color:inherit;min-width:0}.show-pic{display:block;overflow:hidden;border-radius:var(--radius)}.show-pic .scene,.show-pic .b-img{width:100%;height:100%;display:block;border-radius:0;object-fit:cover;transition:transform .6s var(--ease)}a.show-item:hover .scene,a.show-item:hover .b-img{transform:scale(1.04)}
.show-cap{display:flex;flex-direction:column;gap:3px;padding-top:14px}.show-cap strong{font:600 1.25rem/1.25 var(--serif)}.show-cap small{font-size:.85rem;opacity:.75}.show-cap span{opacity:.85;font-size:.96rem}
.show-grid{display:grid;gap:34px 24px;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr))}.show-grid .show-pic{aspect-ratio:5/4}
.show-mosaic{display:grid;gap:26px 20px;grid-template-columns:1fr}.show-mosaic .show-pic{aspect-ratio:4/3}@media(min-width:760px){.show-mosaic{grid-template-columns:repeat(12,1fr)}.show-mosaic .show-item{grid-column:span 5}.show-mosaic .show-item:nth-child(4n+1){grid-column:span 7}.show-mosaic .show-item:nth-child(4n),.show-mosaic .show-item:nth-child(4n+1):last-child{grid-column:span 7}.show-mosaic .show-item:nth-child(4n+1):last-child{grid-column:1/-1}.show-mosaic .show-item .show-pic{aspect-ratio:auto;height:clamp(240px,31vw,420px)}}
.show-rows .show-item{display:grid;gap:8px 40px;padding:22px 0;border-top:1px solid var(--line);align-items:center}.show-rows .show-pic{aspect-ratio:16/9}@media(min-width:700px){.show-rows .show-item{grid-template-columns:minmax(200px,300px) 1fr}}.show-rows .show-cap{padding:0;max-width:62ch}.show-rows .show-cap strong{font-size:clamp(1.4rem,2.6vw,2.1rem)}
.show-slider{display:flex;gap:20px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:thin;padding-bottom:18px;margin-right:calc(50% - 50vw);padding-right:24px}.show-slider .show-item{flex:0 0 clamp(250px,74vw,390px);scroll-snap-align:start}.show-slider .show-pic{aspect-ratio:4/5}
.show-overlay{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))}.show-overlay .show-item{position:relative;overflow:hidden;border-radius:var(--radius);color:#fff}.show-overlay .show-pic{aspect-ratio:3/4;border-radius:0}.show-overlay .show-pic::after{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgba(8,8,8,.86),rgba(8,8,8,.42) 42%,transparent 70%)}.show-overlay .show-cap{position:absolute;inset:auto 0 0;padding:22px}
.show-overlay .show-item:has(.scene){background:var(--dark);display:flex;flex-direction:column}.show-overlay .show-pic:has(.scene){aspect-ratio:1}.show-overlay .show-pic:has(.scene)::after{display:none}.show-overlay .show-item:has(.scene) .show-cap{position:static}

/* prices, numbers, steps, packages and people */
.pl-board .b-rows{max-width:none;display:grid;gap:0 clamp(32px,6vw,88px)}.pl-board .b-rows li{align-items:baseline;border-bottom:1px dotted color-mix(in srgb,currentColor 45%,transparent);padding:16px 0}@media(min-width:800px){.pl-board .b-rows{grid-template-columns:1fr 1fr}}
.b-rows li>span:last-child{font-weight:600;text-wrap:balance}.b-rows li>strong{flex:none;max-width:60%}.b-rows li>span:last-child:not(:first-child){text-align:right}
@media(min-width:900px){.pl-split>.wrap{display:grid;grid-template-columns:1fr 1.6fr;gap:40px 80px;align-items:start}.pl-split .sec-head{margin:0;text-align:left}}.pl-split .b-rows{max-width:none;width:100%;margin:0}.pl-split .b-rows li{padding:18px 0}
.st-ledger .b-stats{gap:0;text-align:left;border:1px solid var(--line);border-radius:var(--radius);overflow:hidden;grid-template-columns:repeat(auto-fit,minmax(min(190px,50%),1fr))}.st-ledger .b-stats li{padding:clamp(20px,3vw,36px);box-shadow:0 0 0 .5px var(--line)}.st-ledger.tone-dark .b-stats,.st-ledger.tone-brand .b-stats{border-color:rgba(255,255,255,.3)}.st-ledger.tone-dark li,.st-ledger.tone-brand li{box-shadow:0 0 0 .5px rgba(255,255,255,.3)}
.st-giant .b-stats{text-align:left;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:36px}.st-giant .b-stats strong{font-size:clamp(3.6rem,9vw,7.5rem);line-height:.92}.st-giant .b-stats span{display:block;margin-top:10px;max-width:24ch}
.sp-path .b-steps{display:block;max-width:760px}.sp-path .b-steps li{position:relative;border:0;padding:0 0 38px 76px}.sp-path .b-steps li::before{position:absolute;left:0;top:-4px;display:grid;place-items:center;width:48px;height:48px;border-radius:50%;background:var(--primary);color:var(--on-primary,#fff);opacity:1;content:counter(step);font:600 1.15rem/1 var(--serif)}.sp-path .b-steps li:not(:last-child)::after{content:"";position:absolute;left:23px;top:52px;bottom:12px;width:2px;background:color-mix(in srgb,currentColor 22%,transparent)}.sp-path .b-steps h3{font-size:1.35rem;margin-bottom:.25em}
.sp-path.tone-dark .b-steps li::before,.sp-path.tone-brand .b-steps li::before{background:#fff;color:#17140f}
@media(min-width:900px){.sp-path>.wrap{display:grid;grid-template-columns:1fr 1.5fr;gap:40px 80px;align-items:start}.sp-path .sec-head{text-align:left;margin:0;position:sticky;top:110px}}
.sp-cards .b-steps{gap:14px}.sp-cards .b-steps li{border:0;background:var(--surface);color:var(--ink);border-radius:var(--radius);padding:26px 26px 30px;display:flex;flex-direction:column}.sp-cards .b-steps li::before{content:counter(step);font:600 clamp(2.4rem,4vw,3.4rem)/1 var(--serif);color:var(--primary);opacity:1;margin-bottom:clamp(28px,5vw,72px)}
.pn-spotlight .b-plans{align-items:center;gap:14px}.pn-spotlight .b-plans article:nth-child(2){background:var(--primary);border-color:var(--primary);color:var(--on-primary,#fff);padding-block:48px}.pn-spotlight .b-plans article:nth-child(2) :is(li,strong,h3){color:inherit;border-color:color-mix(in srgb,currentColor 30%,transparent)}.pn-spotlight .b-plans article:nth-child(2) .btn{background:#fff;border-color:#fff;color:#17140f}
.pn-rows .b-plans{display:block}.pn-rows .b-plans article{border:0;border-top:1px solid var(--line);border-radius:0;background:none;color:inherit;padding:30px 0}.pn-rows .b-plans article:last-child{border-bottom:1px solid var(--line)}.pn-rows .b-plans li{border:0;padding:3px 0}@media(min-width:860px){.pn-rows .b-plans article{display:grid;grid-template-columns:1.1fr .8fr 1.6fr auto;gap:32px;align-items:center}.pn-rows .b-plans article>*{margin:0}.pn-rows .b-plans .btn{align-self:center}}
.pn-rows .b-plans h3{font-size:clamp(1.4rem,2.6vw,2rem)}.pn-rows.tone-dark article,.pn-rows.tone-brand article{border-color:rgba(255,255,255,.3)!important}
.tone-dark .b-plans article .btn:not(.light),.tone-brand .b-plans article .btn:not(.light){background:var(--button-bg);border-color:var(--button-bg);color:var(--button-text)}.tone-dark.pn-rows .b-plans article .btn,.tone-brand.pn-rows .b-plans article .btn{background:#fff!important;color:#17140f!important;border-color:#fff!important}
.tm-cards .b-team{max-width:none;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:20px}.tm-cards .b-team figure{text-align:left}.tm-cards .b-team img,.tm-cards .b-initial{width:100%;height:auto;aspect-ratio:4/5;border-radius:var(--radius);margin:0 0 14px;font:600 clamp(5rem,10vw,8rem)/1 var(--serif)}.tm-cards .b-team figure:nth-child(4n+1) .b-initial{background:var(--primary);color:var(--on-primary,#fff)}.tm-cards .b-team figure:nth-child(4n+3) .b-initial{background:color-mix(in srgb,var(--accent) 34%,var(--surface))}.tm-cards .b-team strong{font:600 1.2rem var(--serif)}
.tm-rows .b-team{display:block;max-width:none}.tm-rows .b-team figure{display:flex;align-items:center;gap:22px;text-align:left;padding:18px 0;border-top:1px solid color-mix(in srgb,currentColor 24%,transparent)}.tm-rows .b-team img,.tm-rows .b-initial{width:72px;height:72px;margin:0;font-size:1.6rem;flex:none}.tm-rows .b-team figcaption{display:grid;flex:1;gap:2px 32px}@media(min-width:700px){.tm-rows .b-team figcaption{grid-template-columns:1fr 1fr;align-items:baseline}}.tm-rows .b-team strong{font:600 clamp(1.3rem,2.4vw,1.8rem)/1.2 var(--serif)}.tm-rows .b-team small{font-size:1rem}

/* visit */
.visit-in{display:grid;gap:36px;align-items:stretch}@media(min-width:900px){.visit-in{grid-template-columns:1fr 1.1fr;gap:64px}}.visit-art .scene,.visit-art .b-img{width:100%;height:100%;min-height:300px;object-fit:cover;aspect-ratio:auto;border-radius:var(--pic,var(--radius))}
.b-visit dl{margin:24px 0 28px}.b-visit dl>div{display:grid;grid-template-columns:120px 1fr;gap:16px;padding:14px 0;border-top:1px solid color-mix(in srgb,currentColor 22%,transparent)}.b-visit dt{font-weight:600}.b-visit dd{margin:0;white-space:pre-line}

/* small screens and movement */
@media(max-width:560px){.b-stats{grid-template-columns:1fr 1fr}.b-visit dl>div{grid-template-columns:92px 1fr}.promo-in .btn{width:100%}}
@media(prefers-reduced-motion:no-preference){
.hx-copy>*,.hx-poster .hx-copy>*{animation:b-rise .8s var(--ease,ease) both}.hx-copy>:nth-child(2){animation-delay:.06s}.hx-copy>:nth-child(3){animation-delay:.12s}.hx-copy>:nth-child(4){animation-delay:.18s}
@supports(animation-timeline:view()){.sec-head,.story-copy,.show-item,.benefit,.b-steps li,.b-plans article{animation:b-rise .01s linear both;animation-timeline:view();animation-range:entry 0% entry 55%}.bn-art>*{animation:b-drift linear both;animation-timeline:view()}}
@keyframes b-drift{from{transform:scale(1.12)}to{transform:scale(1)}}
}
`;
