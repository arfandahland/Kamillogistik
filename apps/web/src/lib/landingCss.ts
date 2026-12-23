/** Gaya landing profil (/p/[slug]), pratinjau admin, dan ekspor HTML. Satu sumber. Responsif lewat container query supaya pratinjau HP di admin akurat. */
export const LANDING_CSS = `
.lp-root{--bg:#041219;--bg2:#071e26;--teal:#0d9488;--aqua:#00d2d3;--gold:#d4af37;--ink:#e8f6f6;--mut:#8fb3b6;container-type:inline-size;container-name:lp;background:radial-gradient(1200px 600px at 80% -10%,#0b3a40 0%,transparent 60%),linear-gradient(180deg,var(--bg) 0%,var(--bg2) 100%);color:var(--ink);font-family:system-ui,"Segoe UI",Roboto,sans-serif;line-height:1.55;position:relative;overflow:hidden;min-height:100%}
.lp-root *{box-sizing:border-box}
.lp-root a{color:inherit;text-decoration:none}
.lp-in{max-width:1080px;margin:0 auto;padding:0 20px;position:relative;z-index:1}
.lp-nav{display:flex;align-items:center;gap:12px;padding:18px 0}
.lp-nav img,.lp-logo{width:44px;height:44px;object-fit:contain;border-radius:10px;background:#fff;padding:3px}
.lp-nav b{font-size:16px;letter-spacing:.02em}
.lp-nav small{display:block;color:var(--mut);font-size:11px}
.lp-nav a.lp-wa{margin-left:auto}
.lp-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 22px;border-radius:999px;border:1px solid rgba(255,255,255,.28);font-weight:700;color:#fff;transition:transform .18s,background .18s,box-shadow .18s;cursor:pointer;font-size:15px;background:transparent}
.lp-btn:hover{transform:translateY(-2px);background:rgba(255,255,255,.1)}
.lp-btn.utama{background:linear-gradient(135deg,var(--teal),var(--aqua));border-color:transparent;color:#032a2c;box-shadow:0 8px 24px rgba(0,210,211,.28)}
.lp-btn.emas{background:linear-gradient(135deg,#f1d36b,var(--gold));border-color:transparent;color:#2b2105}
.lp-chip{display:inline-block;padding:6px 14px;border-radius:999px;border:1px solid rgba(212,175,55,.55);color:var(--gold);font-weight:800;letter-spacing:.12em;font-size:12px;background:rgba(212,175,55,.08)}
.lp-hero{display:grid;grid-template-columns:1.15fr .85fr;gap:32px;align-items:center;padding:28px 0 90px}
.lp-hero h1{font-size:clamp(30px,5.2cqw,52px);line-height:1.1;margin:16px 0 12px;letter-spacing:-.01em}
.lp-hero h1 em{font-style:normal;background:linear-gradient(90deg,var(--aqua),#7ef0e6);-webkit-background-clip:text;background-clip:text;color:transparent}
.lp-hero p{color:#bfe0e0;max-width:52ch;margin:0 0 22px;font-size:17px}
.lp-aksi{display:flex;gap:12px;flex-wrap:wrap}
.lp-3d{perspective:900px}
.lp-kartu3d{transform-style:preserve-3d;transition:transform .15s ease-out;will-change:transform}
.lp-glass{background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.13);border-radius:22px;padding:22px}
.lp-root[data-glass="1"] .lp-glass{background:rgba(255,255,255,.07);backdrop-filter:blur(14px) saturate(1.3);-webkit-backdrop-filter:blur(14px) saturate(1.3);box-shadow:0 18px 50px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.18)}
.lp-root[data-glass="0"] .lp-glass{background:#0a2830;box-shadow:0 10px 30px rgba(0,0,0,.3)}
.lp-hero-kartu{text-align:center;display:grid;gap:14px;justify-items:center;transform:translateZ(30px)}
.lp-hero-kartu img{width:92px;height:92px;object-fit:contain;background:#fff;border-radius:20px;padding:6px;transform:translateZ(50px)}
.lp-moda{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.lp-moda span{padding:6px 14px;border-radius:999px;background:rgba(0,210,211,.12);border:1px solid rgba(0,210,211,.35);color:#9ff3f1;font-size:13px;font-weight:700}
.lp-waves{position:absolute;left:0;right:0;top:0;height:560px;z-index:0;pointer-events:none;opacity:.9}
.lp-waves svg{position:absolute;left:0;bottom:0;width:200%;height:150px}
.lp-root[data-waves="1"] .lp-waves .w1{animation:lpw 14s linear infinite}
.lp-root[data-waves="1"] .lp-waves .w2{animation:lpw 22s linear infinite reverse;opacity:.6}
@keyframes lpw{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@media (prefers-reduced-motion:reduce){.lp-root .lp-waves svg{animation:none!important}.lp-kartu3d{transform:none!important}}
.lp-sec{padding:34px 0}
.lp-sec h2{font-size:clamp(22px,3.4cqw,30px);margin:0 0 6px}
.lp-sec .lp-sub{color:var(--mut);margin:0 0 18px}
.lp-gar{display:block;width:60px;height:3px;border-radius:3px;background:linear-gradient(90deg,var(--gold),transparent);margin:8px 0 18px}
.lp-cek form{display:flex;gap:10px;flex-wrap:wrap}
.lp-cek input{flex:1 1 220px;min-height:48px;border-radius:14px;border:1px solid rgba(255,255,255,.22);background:rgba(0,0,0,.28);color:#fff;padding:0 16px;font-size:16px}
.lp-cek input::placeholder{color:#7aa3a6}
.lp-dua{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.lp-stat{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px}
.lp-stat div b{display:block;font-size:34px;color:var(--aqua);letter-spacing:-.01em}
.lp-stat div span{color:#bfe0e0;font-size:14px}
.lp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}
.lp-grid h3{margin:0 0 4px;font-size:17px;color:#fff}
.lp-grid p,.lp-grid li{color:#bfe0e0;font-size:14px;margin:0}
.lp-grid .lp-ic{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;background:linear-gradient(135deg,var(--teal),var(--aqua));color:#032a2c;font-weight:900;margin-bottom:10px}
.lp-cab dl{margin:8px 0 0;display:grid;gap:4px;font-size:13.5px;color:#bfe0e0}
.lp-cab a.lp-mini{display:inline-block;margin-top:10px;font-size:13px;font-weight:700;color:var(--gold)}
.lp-owner{display:grid;grid-template-columns:260px 1fr;gap:28px;align-items:center}
.lp-foto{width:260px;height:320px;border-radius:26px;overflow:hidden;border:2px solid rgba(212,175,55,.6);box-shadow:0 18px 50px rgba(0,0,0,.45),0 0 0 6px rgba(212,175,55,.08);background:#0a2830;display:grid;place-items:center}
.lp-foto img{width:100%;height:100%;object-fit:cover;object-position:50% 20%;display:block}
.lp-foto span{font-size:64px;font-weight:900;color:var(--gold)}
.lp-owner h2{margin:0}
.lp-owner .lp-jab{color:var(--gold);font-weight:800;letter-spacing:.06em;margin:4px 0 12px}
.lp-owner p{color:#cfe8e8;margin:0 0 14px;white-space:pre-line}
.lp-kontak{display:flex;gap:10px;flex-wrap:wrap}
.lp-sosial{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}
.lp-sosial a{display:flex;flex-direction:column;gap:2px;padding:14px 16px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);transition:transform .18s,background .18s}
.lp-sosial a:hover{transform:translateY(-3px);background:rgba(0,210,211,.12)}
.lp-sosial b{font-size:15px}.lp-sosial small{color:var(--mut)}
.lp-qr{display:flex;gap:18px;align-items:center;flex-wrap:wrap}
.lp-qrk{width:140px;height:140px;background:#fff;border-radius:16px;padding:8px;border:3px solid var(--gold)}
.lp-qrk svg{width:100%;height:100%;display:block}
.lp-foot{border-top:1px solid rgba(255,255,255,.12);padding:26px 0 40px;margin-top:20px;text-align:center;color:var(--mut);font-size:13px;display:grid;gap:4px}
.lp-foot b{color:var(--gold);letter-spacing:.12em}
@container lp (max-width:720px){
 .lp-hero{grid-template-columns:1fr;padding-bottom:70px}
 .lp-dua,.lp-owner{grid-template-columns:1fr}
 .lp-owner .lp-foto{margin:0 auto;width:min(260px,70cqw);height:auto;aspect-ratio:13/16}
 .lp-nav small{display:none}
 .lp-btn{flex:1 1 100%}
 .lp-aksi{flex-direction:column}
}
`;
