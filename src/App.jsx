import { useEffect, useRef, useState } from "react";
import Icon from "./AtlasIcon.jsx";
import { audiences, bonuses, summaryItems, faqs, offerConfig as offer, checkoutWithParams, getOfferDeadline } from "./offerConfig.js";
const demoPages = [
  [
    "capa",
    "Capa — 100 Mapas Mentais de Saúde do Sono"
  ],
  [
    "mapa_061",
    "Sono e sistema imunológico"
  ],
  [
    "mapa_081",
    "Cafeína e sono"
  ],
  [
    "mapa_051",
    "Sono e consolidação da memória"
  ],
  [
    "mapa_052",
    "Sono e aprendizagem"
  ],
  [
    "mapa_009",
    "Formação dos sonhos"
  ],
  [
    "mapa_055",
    "Sono e regulação emocional"
  ],
  [
    "mapa_012",
    "Melatonina"
  ],
  [
    "mapa_064",
    "Sono e saúde cardiovascular"
  ],
  [
    "mapa_020",
    "GABA e regulação do sono"
  ],
  [
    "mapa_068",
    "Sono e desempenho esportivo"
  ],
  [
    "mapa_088",
    "Jet lag"
  ]
].map(([file, title]) => ({ src: `/assets/carrossel/sono-${file}.png`, thumb: `/assets/carrossel/sono-${file}-thumb.webp`, title }));
const assets = new Set(Object.keys(import.meta.glob("/public/assets/**/*.{png,webp}")).map((p) => p.replace("/public", "")));
function Asset({ src, alt, className = "", hero = false }) {
  return <div className={`asset ${className} ${assets.has(src) ? "" : "pending"}`} data-asset-path={src}>{assets.has(src) ? <img src={src} alt={alt} loading={hero ? "eager" : "lazy"} fetchPriority={hero ? "high" : undefined} decoding="async" /> : <div role="img" aria-label={alt} />}</div>;
}
function CTA({ children, onClick }) {
  const content = <>{children}<Icon name="arrow" /></>;
  return onClick ? <button className="cta" onClick={onClick}>{content}</button> : <a className="cta" href="#planos">{content}</a>;
}
function Checkout({ children, basic = false, upgrade = false, secondary = false }) {
  const checkout = basic ? offer.basicCheckout : upgrade ? offer.upgradeCheckout : offer.completeCheckout;
  const href = checkoutWithParams(checkout, location.search);
  return href ? <a className={secondary ? "secondary" : "cta"} href={href}>{children}</a> : <button className={secondary ? "secondary" : "cta"} disabled data-checkout-pending>{children}</button>;
}
function List({ items, excluded = false }) {
  return <ul className={`featureList ${excluded ? "excluded" : ""}`}>{items.map((s) => <li key={s}><span aria-hidden="true">{excluded ? "×" : <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m4 10 4 4 8-8" /></svg>}</span><span>{s}</span></li>)}</ul>;
}
function TrustIcon({ name }) { const base={width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:1.8,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":true}; if(name==="lock") return <svg {...base}><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><path d="m10 15 1.5 1.5L14 14"/></svg>; if(name==="device") return <svg {...base}><rect x="2" y="4" width="15" height="12" rx="2"/><path d="M5 20h12M9.5 16v4"/><rect x="18" y="8" width="4" height="10" rx="1"/></svg>; return <svg {...base}><circle cx="12" cy="12" r="9"/><path d="M8 8h8M8 12h8M8 16h8"/></svg>; }
function Trust() {
  return <div className="trust">{[["lock", "PAGAMENTO SEGURO"], ["device", "ACESSO DIGITAL"], ["check", "SEM MENSALIDADE"]].map(([i, s]) => <span key={s}><TrustIcon name={i} />{s}</span>)}</div>;
}
function Row({ pages, onOpen, reverse = false }) {
  const ref = useRef(null);
  const [held, setHeld] = useState(false);
  const [duration, setDuration] = useState(18);
  useEffect(() => {
    const ro = new ResizeObserver(() => {
      const width = ref.current.clientWidth;
      // Preserve each row's previous pixel speed, even with a fifth tile on row two.
      const originalWidth = width * 5 / pages.length;
      const oldWidth = reverse ? originalWidth * 4 / 5 : originalWidth;
      setDuration(Math.max(15, Math.min(20, oldWidth / 85)) * (width / oldWidth));
    });
    ro.observe(ref.current);
    const release = () => setHeld(false);
    for (const e of ["pointerup", "pointercancel", "blur"]) window.addEventListener(e, release);
    return () => {
      ro.disconnect();
      for (const e of ["pointerup", "pointercancel", "blur"]) window.removeEventListener(e, release);
    };
  }, [reverse, pages.length]);
  return <div className={`carouselRow ${reverse ? "reverse" : ""} ${held ? "held" : ""}`} aria-label={reverse ? "Segunda fileira de demonstração" : "Primeira fileira de demonstração"} onPointerDown={() => setHeld(true)} onPointerUp={() => setHeld(false)} onPointerCancel={() => setHeld(false)} onTouchEnd={() => setHeld(false)}><div className="track" style={{ "--duration": `${duration}s` }}>{[0, 1, 2].map((c) => <div className="group" key={c} ref={c === 0 ? ref : null} aria-hidden={c > 0 ? true : void 0}>{pages.map((page) => <button type="button" key={page.src} className="pageAsset pageButton" tabIndex={c === 0 ? 0 : -1} aria-label={`Ampliar: ${page.title}`} onClick={(event) => onOpen(page, event.currentTarget)}><img src={page.thumb} alt="" loading="lazy" decoding="async" draggable={false} /></button>)}</div>)}</div></div>;
}
function PagePreview({ selection, onClose }) {
  const dialog = useRef(null);
  const viewport = useRef(null);
  const [zoomed, setZoomed] = useState(false);
  useEffect(() => {
    const el = dialog.current;
    const y = window.scrollY;
    const style = document.body.getAttribute("style");
    el.showModal();
    document.body.style.cssText += `;position:fixed;top:-${y}px;width:100%;`;
    return () => {
      el.close();
      if (style === null) document.body.removeAttribute("style");
      else document.body.setAttribute("style", style);
      window.scrollTo({ top: y, behavior: "instant" });
      selection.trigger.focus({ preventScroll: true });
    };
  }, [selection]);
  function toggleZoom(event) {
    const scroller = viewport.current;
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = event.detail ? Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)) : 0;
    setZoomed(!zoomed);
    requestAnimationFrame(() => {
      const image = scroller.querySelector("img");
      scroller.scrollTop = zoomed ? 0 : Math.max(0, image.offsetHeight * ratio - scroller.clientHeight / 2);
      scroller.scrollLeft = zoomed ? 0 : (scroller.scrollWidth - scroller.clientWidth) / 2;
    });
  }
  return <dialog ref={dialog} className="pagePreview" aria-label={selection.page.title} onCancel={(event) => { event.preventDefault(); onClose(); }} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="previewViewport" ref={viewport} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <button type="button" className={`previewImage ${zoomed ? "zoomed" : ""}`} aria-label={zoomed ? "Reduzir página" : "Dar mais zoom na página"} aria-pressed={zoomed} onClick={toggleZoom}><img src={selection.page.src} alt={selection.page.title} draggable={false} /></button>
    </div>
    <button type="button" className="previewClose" onClick={onClose} aria-label="Fechar página ampliada" autoFocus>×</button>
  </dialog>;
}
function Upgrade({ open, close }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const el = ref.current, previous = document.activeElement, y = scrollY, style = document.body.getAttribute("style");
    document.body.style.cssText += `;position:fixed;top:-${y}px;width:100%;`;
    el.showModal();
    return () => {
      el.close();
      if (style === null) document.body.removeAttribute("style");
      else document.body.setAttribute("style", style);
      window.scrollTo({ top: y, behavior: "instant" });
      previous?.focus({ preventScroll: true });
    };
  }, [open]);
  function trapFocus(event) {
    if (event.key !== "Tab") return;
    const controls = [...ref.current.querySelectorAll('button:not(:disabled),a[href],[tabindex="0"]')];
    const first = controls[0], last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
  return <dialog ref={ref} className="upgrade" aria-labelledby="upgrade-title" onKeyDown={trapFocus} onCancel={(e) => {
    e.preventDefault();
    close();
  }}><button className="close" onClick={close} aria-label="Fechar oferta especial" autoFocus>×</button><span className="eyebrow">OFERTA ESPECIAL</span><h2 id="upgrade-title">Espere! Temos uma oferta especial para você.</h2><p>Leve o Plano Completo SOMENTE AGORA por R$ 7,90 a mais que o Plano Básico</p><Asset className="upgradeAsset" src="/assets/generated/plano-completo-sono.webp" alt="Plano Completo com os mapas e quatro bônus" /><div className="price upgradePrice">{offer.upgradePrice}</div><List items={["Tudo do Plano Básico", ...bonuses.map((b) => b.title)]} /><Checkout upgrade>SIM, QUERO O PLANO COMPLETO</Checkout><Checkout basic secondary>NÃO, QUERO CONTINUAR SOMENTE COM O BÁSICO</Checkout></dialog>;
}
function FAQ() {
  const [active, setActive] = useState(null);
  return <section className="section reading faq reveal" data-section="faq"><span className="eyebrow">DÚVIDAS FREQUENTES</span><h2>Perguntas frequentes</h2><div className="faqList">{faqs.map(([q, a], i) => <article className={active === i ? "faqOpen" : ""} key={q}><h3><button id={`q${i}`} aria-expanded={active === i} aria-controls={`a${i}`} onClick={() => setActive(active === i ? null : i)}>{q}<span aria-hidden="true">+</span></button></h3><div id={`a${i}`} className="answer" role="region" aria-labelledby={`q${i}`} aria-hidden={active !== i}><div><p>{a}</p></div></div></article>)}</div></section>;
}
export default function App() {
  const [deadline] = useState(() => {
    let s;
    try {
      s = localStorage;
    } catch {
    }
    return getOfferDeadline(s);
  });
  const [now, setNow] = useState(Date.now);
  const [upgrade, setUpgrade] = useState(false);
  const [preview, setPreview] = useState(null);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1e3);
    return () => clearInterval(id);
  }, []);
  const remaining = Math.max(0, Math.ceil((deadline - now) / 1e3));
  const time = `${String(Math.floor(remaining / 3600)).padStart(2, "0")}:${String(Math.floor(remaining / 60) % 60).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`;
  useEffect(() => {
    if (!window.IntersectionObserver || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const o = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        o.unobserve(e.target);
      }
    }), { threshold: 0.03 });
    document.querySelectorAll(".reveal, .hero, .plans > .reading, .plan, .finalCta > .reading").forEach((e) => {
      e.classList.add("animate");
      o.observe(e);
    });
    return () => o.disconnect();
  }, []);
  return <>
<header className="urgency" data-section="urgency"><strong>OFERTA EXCLUSIVA APENAS HOJE</strong><span>TERMINA EM: <b data-timer>{time}</b></span></header><main>
<section className="hero reading" data-section="hero"><span className="eyebrow heroLabel">MATERIAL ILUSTRADO</span><h1>Conheça os <mark className="heroHighlight">100 Mapas Mentais de Saúde do Sono</mark> e tenha os principais conteúdos organizados de forma visual, prática e fácil de consultar.</h1><p className="heroSubtitle">Das fases do sono à melatonina, insônia e memória, encontre diversas explicações ilustradas para estudar, revisar e compreender cada assunto com mais clareza.</p><Asset src="/assets/hero-sono-material-original.webp" alt="100 Mapas Mentais de Saúde do Sono em livro, computador, tablet e celular" className="heroAsset" hero /><CTA>Quero acessar os +100 Mapas Mentais</CTA><p className="micro">Material 100% digital • Use no celular ou imprima • Pagamento único</p></section>
<section className="section reading audience reveal" data-section="audience"><h2>Para quem é este material?</h2><div className="vertical">{audiences.map((a, i) => <article className={`audienceCard ${i === 0 ? "featured" : ""}`} key={a.title}><Asset className="portrait" src={a.image} alt={a.title} /><div><h3>{a.title}</h3><p>{a.text}</p></div></article>)}</div></section>
<section className="section reading summary reveal" data-section="summary"><Asset className="peopleAsset" src="/assets/sono-profissionais.webp" alt="Profissionais apresentando os 100 Mapas Mentais de Saúde do Sono" /><h2>Veja tudo o que você terá acesso imediato ao escolher o material completo:</h2><p className="intro">Um material organizado para ser sua fonte de estudo e referência visual para aprender sobre o sono, revisar conceitos e consultar sempre que precisar.</p><div className="summaryCards">{summaryItems.map(({ key, title, text }) => <article key={key}><img className="summaryPortrait" src={`/assets/generated/sono-${key}.webp`} width="70" height="70" alt="" loading="lazy" decoding="async" /><div><h3>{title}</h3><p>{text}</p></div></article>)}</div></section>
<section className="section demo reveal" data-section="carousel"><h2>VEJA O MATERIAL POR DENTRO 👇</h2><p className="demoSubtitle">Dê uma olhada nos detalhes e nos ensinamentos ilustrados sobre a saúde do sono.</p><Row pages={demoPages.slice(0, 6)} onOpen={(page, trigger) => setPreview({ page, trigger })} /><Row pages={demoPages.slice(6)} reverse onOpen={(page, trigger) => setPreview({ page, trigger })} /><div className="chips">{["VISTA SUPERIOR", "ANATOMIA EM CAMADAS", "SEQUÊNCIA VISUAL"].map((s) => <span key={s}>{s}</span>)}</div><p className="demoHint">Clique em qualquer página para vê-la em detalhes</p></section>
{preview && <PagePreview selection={preview} onClose={() => setPreview(null)} />}
<section className="section reading bonuses reveal" data-section="bonuses"><h2>Além dos Mapas Mentais, você ainda recebe:</h2><div className="bonusCards">{bonuses.map((b, i) => <article key={b.title}><span className="bonusNumber">BÔNUS 0{i + 1}</span><Asset className="bonusAsset" src={b.image} alt={b.title} /><div className="bonusCopy"><h3>{b.title}</h3><p>{b.text}</p><div className="bonusPrice"><del>DE {b.value}</del><strong>GRÁTIS</strong></div></div></article>)}</div></section>
<section className="reading calculatorImage reveal" data-section="bonus-value"><img src="/assets/generated/calculadora-sono.webp" width="985" height="1596" loading="lazy" decoding="async" alt="Somando tudo o que você vai levar: quatro bônus com valor estimado de R$ 84,60, incluídos grátis." /></section>
<section className="section plans" id="planos" data-section="plans"><div className="reading"><span className="eyebrow">DECIDA O SEU PLANO</span><h2>Escolha o <em>MELHOR PLANO PARA VOCÊ</em></h2><p className="offerNotice">CONDIÇÃO ESPECIAL DISPONÍVEL NESTA OFERTA</p><div className="tileTimer" data-timer aria-label={`Tempo restante: ${time}`}>{time.split("").map((s, i) => <span key={i} className={s === ":" ? "colon" : "digit"}>{s}</span>)}</div></div><div className="planGrid">
<div className="basicPlanWrap"><span className="singlePayment">PAGAMENTO ÚNICO</span><article className="plan basic" data-section="basic"><h3>Plano Básico</h3><p className="planDescription">Para quem quer começar apenas com o material principal.</p><div className="price">{offer.basicPrice}</div><List items={["+100 Mapas Mentais de Saúde do Sono", "Acesso digital imediato", "Imprimível"]} /><div className="planAction"><CTA onClick={() => setUpgrade(true)}>QUERO SOMENTE O PLANO BÁSICO</CTA><Trust /><a className="upgradeHint" href="#plano-completo"><Icon name="arrow" /><span>Temos uma oferta especial para você</span><Icon name="arrow" /></a></div></article></div>
<Upgrade open={upgrade} close={() => setUpgrade(false)} />
<article className="plan complete" id="plano-completo" data-section="complete"><span className="popular">MAIS ESCOLHIDO</span><h3>Plano Completo</h3><p className="planDescription">Leve o material principal com todos os bônus complementares</p><Asset className="planAsset" src="/assets/generated/plano-completo-sono.webp" alt="Plano Completo com mapas mentais e quatro bônus" /><del className="anchorPrice">{offer.completeAnchor}</del><span className="por">POR:</span><div className="price">{offer.completePrice}</div><List items={["+100 Mapas Mentais de Saúde do Sono", "Acesso digital imediato em PDF", "Acesso vitalício", "Pagamento único", "Acesse pelo celular, tablet, computador ou imprima se quiser"]} /><div className="includedBonuses imageBonus"><img src="/assets/generated/bonus-exclusivos-sono.webp" alt="Quatro bônus exclusivos: termos do sono, atlas de anatomia, situações do dia a dia e certificado de conclusão." loading="lazy" decoding="async" /></div><div className="planAction"><Checkout>QUERO O PLANO COMPLETO</Checkout><Trust /></div></article></div></section>
<section className="section reading guarantee reveal" data-section="guarantee"><div className="guaranteeSeal imageSeal"><img src="/assets/generated/garantia-sono.webp" alt="Garantia de 7 dias" loading="lazy" decoding="async" /></div><h2>Garantia de 7 dias</h2><p>Acesse os mapas, observe como os assuntos são explicados e veja se o material atende ao que você procura. Se não atender, você pode solicitar o reembolso dentro de 7 dias após a compra.</p></section>
<FAQ /><section className="section finalCta" data-section="final"><div className="reading"><img className="finalVisual" src="/assets/generated/rodape-sono.webp" alt="Livro de mapas mentais sobre o sono" loading="lazy" decoding="async" /><h2>Entenda o sono com uma referência visual sempre por perto</h2><p>Tenha 100 assuntos organizados em mapas ilustrados para estudar, revisar e consultar quando surgir uma dúvida.</p><CTA>QUERO ACESSAR OS 100 MAPAS</CTA></div></section>
</main><footer data-section="footer"><div className="reading"><p>100 Mapas Mentais de Saúde do Sono — material digital ilustrado para estudo e consulta.</p><p>Conteúdo educativo. Não substitui avaliação, diagnóstico ou orientação de profissionais da saúde.</p><nav className="footerLinks" aria-label="Links do rodapé"><a href="/termos-de-uso.html">Termos de Uso</a><span>·</span><a href="/politica-de-privacidade.html">Política de Privacidade</a><span>·</span><a href="/contato.html">Contato</a></nav><p>© 2026 100 Mapas Mentais de Saúde do Sono. Todos os direitos reservados.</p></div></footer></>;
}
