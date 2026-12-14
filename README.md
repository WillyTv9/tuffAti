<div align="center">

<img src="public/icon.svg" width="112" alt="Logo Tuffati" />

# Tuffati

**Il simulatore di quiz per il corso da istruttore di nuoto.**
1000 domande, simulazione d’esame realistica, dispense sempre in tasca.

![React](https://img.shields.io/badge/React-18-6C3BFF?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-FF3D81?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-FFB020?style=for-the-badge&logo=vite&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-offline-12C48B?style=for-the-badge)
![GitHub Pages](https://img.shields.io/badge/Hosting-GitHub%20Pages-1D1536?style=for-the-badge&logo=github)

<br />

<img src="docs/home.png" width="230" alt="Home" />&nbsp;
<img src="docs/esame.png" width="230" alt="Simulazione d'esame" />&nbsp;
<img src="docs/studio.png" width="230" alt="Studio con feedback" />&nbsp;
<img src="docs/dispense.png" width="230" alt="Dispense in tema scuro" />

</div>

---

## Cosa c’è dentro

| | Funzione | Dettagli |
|---|---|---|
| ⚡ | **Simulazione d’esame** | 50 domande a caso dall’intero archivio, timer da 60 minuti, nessuna correzione finché non consegni, griglia delle domande, segnalibro “da rivedere”, prova salvata se chiudi l’app. Voto in trentesimi e soglia 27/30. |
| 📖 | **Studio per argomento** | Sessioni da 10 a 100 domande filtrate per argomento e per stato (tutte, mai viste, da ripassare, preferite). Feedback immediato. |
| 🔁 | **Ripasso errori** | Rifai solo le domande a cui hai risposto male l’ultima volta. |
| 🧭 | **“Perché?”** | Ogni domanda ha un pulsante che apre la **pagina delle dispense** più pertinente, trovata con un algoritmo di ricerca testuale (BM25). |
| 📚 | **Dispense** | 386 pagine consultabili dal menu, con indice per capitolo e **ricerca full-text**. Modalità pagina scura per leggere di sera. |
| 📊 | **Statistiche** | Anello di padronanza, avanzamento per argomento, storico dei voti con la linea della soglia. |
| 🌗 | **Tema chiaro e scuro** | Segue il sistema operativo. |
| 📱 | **Installabile** | Su iPhone: Safari → Condividi → *Aggiungi a Home*. Funziona offline dopo la prima apertura. |

> L’acqua nella home sale in base a quante domande padroneggi. 🌊

## Come funziona la simulazione

Le regole di default riflettono quanto emerso dalla ricerca sull’esame FIN per istruttore: test scritto di **50 domande a risposta multipla** pescate dalla dispensa “1000 domande” e voto minimo **27/30** (45 risposte giuste su 50). Tempo e soglia cambiano da corso a corso, quindi si possono modificare in **Impostazioni**.

```mermaid
flowchart LR
    A[Inizia la prova] --> B[50 domande casuali]
    B --> C{Rispondi, salta,<br/>segna da rivedere}
    C -->|Consegna o tempo scaduto| D[Voto su 30]
    D --> E[Correzione domanda per domanda]
    E --> F[Pagina delle dispense per ogni errore]
    D --> G[(Statistiche)]
```

## Pubblicare su GitHub Pages

1. Crea un repository su GitHub e carica questa cartella (il ramo deve chiamarsi `main`).
   ```bash
   git init && git add . && git commit -m "Tuffati"
   git branch -M main
   git remote add origin https://github.com/TUO-UTENTE/tuffati.git
   git push -u origin main
   ```
2. Su GitHub vai in **Settings → Pages** e come **Source** scegli **GitHub Actions**.
3. Il workflow `.github/workflows/deploy.yml` compila e pubblica il sito a ogni push. Dopo un paio di minuti trovi l’indirizzo in **Actions → Deploy su GitHub Pages**: sarà `https://TUO-UTENTE.github.io/tuffati/`.

Il sito usa percorsi relativi e un router a hash, quindi funziona con **qualsiasi nome di repository** senza configurare nulla.

> **Nota sulla privacy:** un sito GitHub Pages è raggiungibile da chiunque abbia il link, anche se la repo è privata (la repo privata con Pages richiede un piano a pagamento). Domande e dispense appartengono alla FIN – Settore Istruzione Tecnica e le linee guida FIN ne limitano l’uso ai corsi: tieni il link per te e non diffonderlo.

## Sviluppo in locale

Servono Node 20 o superiore.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # controllo dei tipi + build in dist/
npm run preview   # prova la build
```

## Struttura del progetto

```
tuffati/
├─ .github/workflows/deploy.yml   deploy automatico su GitHub Pages
├─ public/
│  ├─ dispense/p001…p386.webp     pagine delle dispense
│  ├─ pages.json                  testo delle pagine (ricerca)
│  └─ icon*.png, icon.svg         icone dell'app
├─ scripts/
│  ├─ build_data.py               PDF → questions.json, pages.json, sections.json
│  └─ render_pages.py             PDF delle dispense → immagini WebP
├─ sorgenti/                      metti qui i PDF originali (non versionati)
├─ src/
│  ├─ data/                       1000 domande con risposta e pagina abbinata
│  ├─ lib/                        dati, stato salvato su localStorage, utilità
│  ├─ components/                 domanda, onde animate, anelli, finestre
│  ├─ pages/                      Home, Exam, Study, Dispense, Stats, Settings
│  └─ styles.css                  design system (chiaro e scuro)
└─ vite.config.ts                 build e PWA
```

## Rigenerare i dati dai PDF

Se cambiano i PDF, copiali in `sorgenti/` con questi nomi e lancia (servono `poppler-utils` e Python con Pillow):

```bash
npm run data      # domande + correttore + indice di ricerca
npm run pagine    # immagini delle dispense
```

`build_data.py` unisce le domande al correttore, normalizza i refusi nei nomi degli argomenti (“Biofiosiologia”, “La cutura”) e abbina ogni domanda alla pagina di dispensa più pertinente **nella sezione corrispondente**. Per 118 domande nessuna pagina supera la soglia di somiglianza e il pulsante “Perché?” non compare.

### Anomalie trovate nei PDF

| Domanda | Problema nella fonte | Cosa fa l’app |
|---|---|---|
| **964** | Cella vuota nel correttore (il testo del PDF riporta C) e un’opzione senza etichetta | Risposta C (“La percezione dell’impedimento a soddisfare le proprie aspirazioni”), opzione orfana aggiunta come D |
| **833** | L’opzione D non ha l’etichetta ed è fusa con la C | Opzioni C e D separate |
| **568** | Ha solo 3 opzioni | Mostrata con 3 opzioni |

## Dati e backup

I progressi stanno nel `localStorage` del dispositivo. In **Impostazioni** puoi scaricare un backup JSON e importarlo su un altro dispositivo (utile tra iPhone e Mac).

## Tecnologie

React 18 · TypeScript · Vite · `vite-plugin-pwa` (service worker, cache offline delle dispense) · React Router (HashRouter) · font Bricolage Grotesque e Figtree incorporati, nessuna richiesta a servizi esterni.

---

<div align="center"><sub>Progetto personale per lo studio. Domande e dispense © Federazione Italiana Nuoto – Settore Istruzione Tecnica.</sub></div>
