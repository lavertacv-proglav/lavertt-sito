// Genera il sito statico LAVERTT in dist/ partendo da src/
// Uso: node build.js  (poi fai commit anche della cartella docs/)
const fs = require('fs');
const path = require('path');

// ---------------------------------------------------------------
// IMPOSTAZIONI DA MODIFICARE
// Numero WhatsApp Business (formato internazionale senza + e spazi, es. 393331234567)
const WHATSAPP_NUMBER = '393780950535';
// Messaggio già scritto che compare quando si apre WhatsApp dai pulsanti del sito
// (la pagina Prezzi usa invece l'elenco dei servizi scelti e il totale)
const WHATSAPP_MESSAGE = 'Ciao! Vorrei qualche informazione sui servizi LAVERTT.';
// Link del questionario
const QUIZ_URL = 'https://www.lavertt.app/';
// Email per le richieste sulla privacy (pagina Privacy Policy)
const PRIVACY_EMAIL = 'privacy@lavertt.com';
// Email di contatto per i clienti (footer di ogni pagina e Termini). La casella deve esistere!
const CONTACT_EMAIL = 'info@lavertt.com';
// Data dell'ultimo aggiornamento dei Termini e Condizioni
const POLICY_DATE = '6 dicembre 2026';
// Data dell'ultimo aggiornamento della Privacy e Cookie Policy (pagina unica)
const PRIVACY_DATE = '29 dicembre 2026';
// Banner cookie: true = compare al primo accesso anche se il Pixel Meta è spento.
// false = compare solo quando il Pixel è attivo (con il Pixel attivo compare sempre).
const MOSTRA_BANNER_COOKIE = false;
// Pixel Meta: incolla qui l'ID del Pixel (solo numeri) quando attivi le pubblicità.
// Vuoto = Pixel spento. Con l'ID il Pixel parte solo dopo "Accetta", e il banner
// viene richiesto di nuovo a tutti (anche a chi aveva già scelto).
// Se lo spegni o lo cambi, aggiorna anche la sezione 10 della Privacy Policy.
const META_PIXEL_ID = '1209422278411037';
// Versione delle scelte sui cookie: aumentala di 1 quando aggiungi o cambi uno strumento,
// così il banner viene richiesto di nuovo a tutti.
const COOKIE_VERSION = 1;
// Statistiche delle visite (Cloudflare Web Analytics, senza cookie: non serve il banner).
// Incolla qui il token che ti dà Cloudflare (solo lettere e numeri). Vuoto = statistiche spente.
// La Privacy Policy si aggiorna da sola ("Attivo" / "Non ancora attivo").
const CLOUDFLARE_ANALYTICS_TOKEN = '33a0f611ebda4995babebf0f16d8973f';
// ---------------------------------------------------------------

const SITE = 'https://lavertt.com';
const SRC = path.join(__dirname, 'src');
const OUT = path.join(__dirname, 'docs'); // GitHub Pages pubblica la cartella docs/
const NL = String.fromCharCode(10);

// Nome file del canvas -> [percorso pubblico, file in uscita, titolo, descrizione]
const PAGES = {
  'Main': ['/', 'index.html', 'LAVERTT — CV, LinkedIn e colloqui per trovare lavoro', 'CV, LinkedIn, lettere e colloqui: prima capiamo di cosa hai bisogno, poi ti proponiamo solo quello. CV a 49€, tutto online.'],
  'Come-funziona': ['/come-funziona', 'come-funziona.html', 'Come funziona il supporto per trovare lavoro — LAVERTT', 'Come funziona LAVERTT: compili il questionario, ti diciamo di quali servizi hai davvero bisogno e scegli solo quelli che ti servono.'],
  'Prezzi': ['/prezzi', 'prezzi.html', 'Prezzi: CV, lettera, LinkedIn e colloquio — LAVERTT', 'Servizi singoli da 25€ a 79€: scegli quello che ti serve e vedi subito il totale. Nessun pacchetto, nessun abbonamento.'],
  'Chi-siamo': ['/chi-siamo', 'chi-siamo.html', 'Chi siamo: supporto alla ricerca del lavoro — LAVERTT', 'LAVERTT è un servizio online di supporto alla ricerca del lavoro: CV, LinkedIn, lettere e colloqui, seguito su WhatsApp in tutta Italia.'],
  'Siamo-compatibili': ['/siamo-compatibili', 'siamo-compatibili.html', 'Siamo compatibili? — LAVERTT', 'Per chi LAVERTT è la scelta giusta e per chi no: te lo diciamo subito, prima che tu perda tempo.'],
  'Creazione-CV': ['/creazione-cv', 'creazione-cv.html', 'Creazione curriculum vitae (CV) online a 49€ — LAVERTT', 'Il tuo curriculum scritto o rifatto da capo, in italiano o in inglese, anche se parti da zero. 49€, consegna in 5 giorni lavorativi.'],
  'Ottimizzazione-LinkedIn': ['/ottimizzazione-linkedin', 'ottimizzazione-linkedin.html', 'Ottimizzazione del profilo LinkedIn — LAVERTT', 'Ottimizzazione del profilo LinkedIn: titolo, informazioni, esperienze e competenze riscritti perché i recruiter ti trovino.'],
  'Lettera-presentazione': ['/lettera-presentazione', 'lettera-presentazione.html', 'Lettera di presentazione su misura, 25€ — LAVERTT', 'Lettera di presentazione su misura per il ruolo e l’azienda, con la versione breve per email e LinkedIn.'],
  'Messaggi-recruiter': ['/messaggi-recruiter', 'messaggi-recruiter.html', 'Messaggi per contattare i recruiter — LAVERTT', 'Messaggi scritti sul tuo profilo per contattare direttamente chi seleziona, con la strategia per usarli.'],
  'Preparazione-colloquio': ['/preparazione-colloquio', 'preparazione-colloquio.html', 'Preparazione al colloquio di lavoro — LAVERTT', 'Simulazione di colloquio in videochiamata con feedback su risposte, tono e linguaggio del corpo.'],
  'Mappatura-aziende': ['/mappatura-aziende', 'mappatura-aziende.html', 'A quali aziende candidarsi: mappatura aziende — LAVERTT', '20 aziende adatte al tuo profilo nelle zone che scegli, con dove e come candidarti a ognuna. Consegna in 7 giorni lavorativi.'],
  'Sessione-orientamento': ['/sessione-orientamento', 'sessione-orientamento.html', 'Orientamento al lavoro in videochiamata — LAVERTT', 'Videochiamata di 60 minuti per capire che direzione prendere, se vuoi cambiare settore o rientrare al lavoro dopo una pausa. 49€, con un piano scritto.'],
  'Nessuno-risponde-CV': ['/mando-cv-nessuno-risponde', 'mando-cv-nessuno-risponde.html', 'Mando tanti CV e nessuno mi risponde: cosa fare — LAVERTT', 'Tanti CV inviati e nessuna risposta? Capisci dove ti fermi, fai un controllo in 10 minuti e scopri a chi rivolgerti in Italia, anche gratis.'],
  'Servizio-scrittura-CV': ['/servizio-scrittura-cv-online', 'servizio-scrittura-cv-online.html', 'Servizio di scrittura CV online: quanto costa — LAVERTT', 'Come scegliere chi scrive il tuo CV: programmi, freelance e servizi a confronto, sei cose da controllare e i prezzi LAVERTT. CV a 49€.'],
  'Privacy-policy': ['/privacy-policy', 'privacy-policy.html', 'Privacy e Cookie Policy — LAVERTT', 'Quali dati personali tratta LAVERTT, perché, per quanto tempo, quali cookie usa il sito e quali sono i tuoi diritti.'],
  'Termini-e-condizioni': ['/termini-e-condizioni', 'termini-e-condizioni.html', 'Termini e Condizioni — LAVERTT', 'Le condizioni per acquistare i servizi LAVERTT: acquisto, addebito, tempi di consegna, modifiche e diritto di recesso.'],
};

// Servizi e prezzi per i dati strutturati di Google (schema.org). Tienili uguali ai prezzi del sito!
// Nome file della pagina -> [nome del servizio, prezzo in euro]
const SERVICES = {
  'Creazione-CV': ['Creazione CV', 49],
  'Ottimizzazione-LinkedIn': ['Ottimizzazione LinkedIn', 79],
  'Lettera-presentazione': ['Lettera di presentazione', 25],
  'Messaggi-recruiter': ['Messaggi per recruiter', 29],
  'Preparazione-colloquio': ['Preparazione colloquio', 39],
  'Sessione-orientamento': ['Sessione di orientamento', 49],
  'Mappatura-aziende': ['Mappatura aziende', 50],
};

const read = (p) => fs.readFileSync(path.join(SRC, p), 'utf8');
const swap = (text, from, to) => text.split(from).join(to);

// Logo: public/logo.svg (vettoriale, preferito) oppure public/logo.png
const LOGO_FILE = ['logo.svg', 'logo.png'].find((f) => fs.existsSync(path.join(__dirname, 'public', f)));
const LOGO_BLOB = '/_blob/bb16287e8bc3c9f7eab98e379d6c6cb8';
const wordmark = (size) => `<span style="display: block; font-family: 'Plus Jakarta Sans', sans-serif; font-size: ${size}; font-weight: 700; letter-spacing: 0.04em; line-height: 1.15; color: #2444B0;">LAVERTT</span>`;

// Accessibilità: l'header resta fuori, tutto il contenuto della pagina va dentro <main id="contenuto">
// (serve al link "Salta al contenuto" e ai lettori di schermo). Lo sfondo lilla viene diviso in due
// blocchi uguali (header + inizio pagina), quindi l'aspetto non cambia.
const HEADER_TAG = '<dc-import name="Header" hint-size="100%,84px"></dc-import>';
const FOOTER_TAG = '<dc-import name="Footer" hint-size="100%,470px"></dc-import>';
const HERO_OPEN = '<div style="background: #D9E0FF; border-radius: 0 0 34.5px 34.5px;">';
const count = (text, part) => text.split(part).length - 1;

function addMain(html) {
  const start = HERO_OPEN + NL + HEADER_TAG;
  if (count(html, start) !== 1 || count(html, FOOTER_TAG) !== 1 || html.includes('<main')) {
    throw new Error('Struttura della pagina diversa dal solito: impossibile aggiungere <main>');
  }
  html = swap(html, start, '<div style="background: #D9E0FF;">' + NL + HEADER_TAG + NL + '</div>' + NL
    + '<main id="contenuto" tabindex="-1">' + NL + HERO_OPEN);
  return swap(html, FOOTER_TAG, '</main>' + NL + NL + FOOTER_TAG);
}

function transform(html) {
  html = addMain(html);
  // Header e Footer condivisi
  html = swap(html, HEADER_TAG, read('partials/header.html'));
  html = swap(html, FOOTER_TAG, read('partials/footer.html'));

  // Logo: usa public/logo.svg o logo.png se presente, altrimenti la scritta LAVERTT
  const logos = [
    [`<img src="${LOGO_BLOB}" alt="LAVERTT" style="height: 28px; width: auto; display: block;">`, '24px'],
    [`<img src="${LOGO_BLOB}" alt="LAVERTT" style="height: 30px; width: auto; display: block;">`, '26px'],
    [`<img src="${LOGO_BLOB}" alt="" style="width: 62%; height: auto; display: block;">`, 'clamp(34px, 5vw, 52px)'],
  ];
  for (const [tag, size] of logos) {
    html = swap(html, tag, LOGO_FILE ? swap(tag, LOGO_BLOB, '/' + LOGO_FILE) : wordmark(size));
  }

  // Link tra le pagine del canvas -> indirizzi puliti (es. /chi-siamo)
  for (const [name, [url]] of Object.entries(PAGES)) {
    html = swap(html, `href="${name}.dc.html`, `href="${url}`);
  }

  // WhatsApp e questionario
  // Il numero nei Termini e Condizioni resta un semplice contatto, senza messaggio già scritto
  html = swap(html, 'href="https://wa.me/390000000000">+39', 'href="https://wa.me/' + WHATSAPP_NUMBER + '">+39');
  html = swap(html, 'https://wa.me/390000000000', 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(WHATSAPP_MESSAGE));
  html = swap(html, 'https://recruitment-platform-sable.vercel.app/', QUIZ_URL);

  // Dati delle pagine Privacy e Cookie
  html = swap(html, '{{CONTACT_EMAIL}}', CONTACT_EMAIL);
  html = swap(html, '{{PRIVACY_EMAIL}}', PRIVACY_EMAIL);
  html = swap(html, '{{PRIVACY_DATE}}', PRIVACY_DATE);
  html = swap(html, '{{POLICY_DATE}}', POLICY_DATE);
  html = swap(html, '{{STAT_STATO}}', CLOUDFLARE_ANALYTICS_TOKEN ? 'Attivo' : 'Non ancora attivo');
  html = swap(html, '{{STAT_NOTA}}', CLOUDFLARE_ANALYTICS_TOKEN ? '' : ' <strong>Non ancora attivo.</strong>');
  if (html.includes('{{')) throw new Error('Segnaposto non sostituito nella pagina');

  for (const leftover of ['/_blob/', '.dc.html', '<dc-import', '<x-dc', '<helmet', '<sc-']) {
    if (html.includes(leftover)) throw new Error('Elemento del canvas non convertito: ' + leftover);
  }
  return html;
}

if (!/^\d*$/.test(META_PIXEL_ID)) throw new Error('META_PIXEL_ID deve contenere solo numeri');
if (!/^[A-Za-z0-9]*$/.test(CLOUDFLARE_ANALYTICS_TOKEN)) throw new Error('CLOUDFLARE_ANALYTICS_TOKEN deve contenere solo lettere e numeri');
// Statistiche Cloudflare: script ufficiale, caricato in fondo alla pagina solo se c'è il token
const ANALYTICS = CLOUDFLARE_ANALYTICS_TOKEN
  ? `<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "${CLOUDFLARE_ANALYTICS_TOKEN}"}'></script><!-- End Cloudflare Web Analytics -->` + NL
  : '';
// Immagine di anteprima per Facebook, WhatsApp, LinkedIn (public/og-image.png, 1200x630)
const OG_IMAGE = fs.existsSync(path.join(__dirname, 'public', 'og-image.png')) ? SITE + '/og-image.png' : '';
const OG_TAGS = OG_IMAGE ? `<meta property="og:image" content="${OG_IMAGE}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="LAVERTT: scegli solo i servizi che ti servono davvero, CV a 49€">
<meta name="twitter:card" content="summary_large_image">
` : '';
// Dati per Google: dicono che LAVERTT è un'attività, con logo e profili social (solo nella home)
const ORG_DATA = '<script type="application/ld+json">' + JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': SITE + '/#organization', name: 'LAVERTT', url: SITE + '/',
      ...(LOGO_FILE ? { logo: SITE + '/' + LOGO_FILE } : {}),
      description: 'Servizio online di supporto alla ricerca del lavoro: CV, LinkedIn, lettera di presentazione e preparazione al colloquio.',
      sameAs: ['https://www.linkedin.com/company/lavertt', 'https://www.instagram.com/lavertt_net/', 'https://www.facebook.com/profile.php?id=61597253375382'] },
    { '@type': 'WebSite', '@id': SITE + '/#website', name: 'LAVERTT', url: SITE + '/', inLanguage: 'it-IT', publisher: { '@id': SITE + '/#organization' } },
  ],
}) + '</script>' + NL;
const BASE_CSS = read('partials/base.css');
const COOKIE_CONFIG = 'window.LV_COOKIE = ' + JSON.stringify({
  pixel: META_PIXEL_ID,
  show: MOSTRA_BANNER_COOKIE || !!META_PIXEL_ID,
  version: String(COOKIE_VERSION) + (META_PIXEL_ID ? '-pixel' : ''),
}) + ';' + NL;
const SCRIPT = read('partials/site.js') + COOKIE_CONFIG + read('partials/cookie.js');
if (META_PIXEL_ID && read('pages/Privacy-policy.html').includes('Pixel Meta, in futuro')) {
  console.warn('ATTENZIONE: Pixel Meta attivo ma la Privacy Policy (sezione 10) lo descrive ancora come futuro. Aggiornala.');
}

// Dati strutturati (JSON-LD): chi siamo, i servizi con il prezzo e le domande frequenti
const plain = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const PROVIDER = { '@type': 'ProfessionalService', '@id': SITE + '/#organization', name: 'LAVERTT', url: SITE + '/',
  logo: SITE + '/favicon.svg', areaServed: { '@type': 'Country', name: 'Italia' }, email: CONTACT_EMAIL,
  telephone: '+' + WHATSAPP_NUMBER };
const offer = (price, url) => ({ '@type': 'Offer', price: String(price), priceCurrency: 'EUR', url });
function structuredData(name, url, desc, html) {
  const items = [];
  if (name === 'Main') {
    items.push({ ...PROVIDER, description: desc, image: OG_IMAGE || undefined,
      makesOffer: Object.entries(SERVICES).map(([page, [service, price]]) => ({
        ...offer(price, SITE + PAGES[page][0]), itemOffered: { '@type': 'Service', name: service } })) });
  }
  if (SERVICES[name]) {
    const [service, price] = SERVICES[name];
    items.push({ '@type': 'Service', name: service, description: desc, url: SITE + url,
      areaServed: { '@type': 'Country', name: 'Italia' }, provider: { '@id': SITE + '/#organization', name: 'LAVERTT' },
      offers: offer(price, SITE + url) });
  }
  const faq = [...html.matchAll(/<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)]
    .map(([, q, a]) => [plain(q), plain(a)]).filter(([q, a]) => q && a);
  if (faq.length) {
    items.push({ '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({
      '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
  }
  if (!items.length) return '';
  const data = items.length === 1 ? { '@context': 'https://schema.org', ...items[0] }
    : { '@context': 'https://schema.org', '@graph': items };
  return '<script type="application/ld+json">' + JSON.stringify(data).replace(/</g, '\\u003c') + '</script>' + NL;
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

for (const [name, [url, file, title, desc]] of Object.entries(PAGES)) {
  const srcFile = `pages/${name}.html`;
  if (!fs.existsSync(path.join(SRC, srcFile))) { console.warn('Manca ' + srcFile + ', salto'); continue; }
  const raw = read(srcFile);
  if (raw.includes('{{PRIVACY_EMAIL}}') && !PRIVACY_EMAIL) throw new Error('Manca PRIVACY_EMAIL in cima a build.js');
  const body = transform(raw);
  const canonical = SITE + url;
  const page = `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="LAVERTT">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${canonical}">
<meta property="og:locale" content="it_IT">
${OG_TAGS}${url === '/' ? ORG_DATA : ''}<meta name="theme-color" content="#D9E0FF">
${structuredData(name, url, desc, body)}<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/inter-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/plus-jakarta-sans-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
<style>
${BASE_CSS}</style>
</head>
<body>
<a class="lv-skip" href="#contenuto">Salta al contenuto</a>
${body.trim()}
<script>
${SCRIPT}</script>
${ANALYTICS}</body>
</html>
`;
  fs.writeFileSync(path.join(OUT, file), page);
  console.log('ok  ' + file);
}

// Vecchi indirizzi che rimandano a una nuova posizione (GitHub Pages non fa redirect lato server)
const REDIRECTS = {
  'cookie-policy.html': '/privacy-policy#cookies', // la Cookie Policy ora è la sezione 10 della Privacy Policy
};
for (const [file, target] of Object.entries(REDIRECTS)) {
  fs.writeFileSync(path.join(OUT, file), `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<title>Cookie Policy — LAVERTT</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${SITE}${target}">
<meta http-equiv="refresh" content="0; url=${target}">
</head>
<body>
<p>La Cookie Policy ora si trova nella <a href="${target}">Privacy e Cookie Policy</a>.</p>
<script>location.replace('${target}');</script>
</body>
</html>
`);
  console.log('ok  ' + file + ' -> ' + target);
}

// File statici (favicon, logo, caratteri, robots...)
fs.cpSync(path.join(__dirname, 'public'), OUT, { recursive: true });

// Sitemap
const urls = Object.values(PAGES)
  .filter(([, file]) => fs.existsSync(path.join(OUT, file)))
  .map(([u]) => `  <url><loc>${SITE}${u}</loc></url>`)
  .join(NL);
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`);
// GitHub Pages: dominio personalizzato e nessuna elaborazione Jekyll
fs.writeFileSync(path.join(OUT, 'CNAME'), 'lavertt.com');
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
console.log('Fatto.');
