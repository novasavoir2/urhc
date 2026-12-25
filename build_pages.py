from pathlib import Path
from html import escape
root = Path(__file__).resolve().parent
pages = {
 "index":"Accueil","tv":"URHC TV","music":"URHC Music","predications":"Prédications",
 "bibliotheque":"Bibliothèque","actualites":"Actualités","evenements":"Événements",
 "histoire":"Histoire et patrimoine","paroisses":"Régions et paroisses","parcours":"Parcours spirituel",
 "communaute":"Communauté","solidarite":"Solidarité","dons":"Soutenir l’œuvre","contact":"Contact",
 "connexion":"Connexion","profil":"Mon profil","media":"Fiche média","programmation":"Programmation TV",
 "vision":"Vision et mission","direction":"Direction pastorale","ministeres":"Ministères",
 "temoignages":"Témoignages","agenda":"Rencontres hebdomadaires",
 "plan":"Plan du site","confidentialite":"Confidentialité","mentions":"Mentions légales",
 "ressources":"Ressources bibliques",
 "administration":"Administration"
}
primary = ["index","tv","music","predications","bibliotheque","actualites"]
for slug, title in pages.items():
 nav = "".join(f'<a href="{k}.html" {"aria-current=page" if k==slug else ""}>{escape(pages[k])}</a>' for k in primary)
 more = "".join(f'<a href="{k}.html">{escape(pages[k])}</a>' for k in pages if k not in primary + ["connexion","profil","media","administration","plan","confidentialite","mentions"])
 html = f'''<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#260509"><title>{escape(title)} · URHC Connect</title>
<link rel="stylesheet" href="platform.css?v=4">
<script defer src="catalog.js?v=4"></script><script defer src="institution.js?v=4"></script><script defer src="platform.js?v=4"></script></head>
<body data-page="{slug}">
<div class="site-loader" id="site-loader" aria-hidden="true"><div class="loader-emblem">✝</div><strong>URHC <span>CONNECT</span></strong><div class="loader-line"></div><small>Chargement de la plateforme</small></div>
<a class="skip" href="#main">Aller au contenu</a>
<div class="announcement"><div class="shell"><span>Fondée en 1973 · République du Bénin</span><a href="https://e-talents.eeurhc.org" target="_blank" rel="noopener">e-Talents URHC ↗</a></div></div>
<header class="site-header"><div class="shell header-inner">
<a class="brand" href="index.html"><span class="brand-icon">✝</span><span>URHC <b>CONNECT</b><small>Église · Médias · Communauté</small></span></a>
<button class="mobile-menu" id="mobile-menu" aria-expanded="false">☰ Menu</button>
<nav id="nav" aria-label="Navigation principale">{nav}<details class="explore"><summary>Explorer</summary><div class="menu-panel">{more}</div></details></nav>
<a class="account" id="account" href="connexion.html">Mon espace <span>↗</span></a>
</div></header>
<div class="shell history-bar"><button id="site-back" type="button">← Retour</button><a href="index.html">Accueil</a><span aria-hidden="true">/</span><span>{escape(title)}</span></div>
<main id="main" class="shell"></main>
<footer class="footer"><div class="shell footer-inner"><div class="brand">URHC <b>CONNECT</b></div><p>Une Église, une histoire, une communauté connectée.</p>
<div><a href="histoire.html">Notre histoire</a> · <a href="contact.html">Contact</a> · <a href="solidarite.html">Solidarité</a></div>
<div><a href="mentions.html">Mentions légales</a> · <a href="confidentialite.html">Confidentialité</a> · <a href="plan.html">Plan du site</a></div></div></footer>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
</body></html>'''
 (root / f"{slug}.html").write_text(html, encoding="utf-8")
print(len(pages), "pages")
