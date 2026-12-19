# Salottino — Estensione Nuova Scheda

Questa cartella contiene la configurazione dell'estensione browser (**Manifest V3**) separata dalla parte server del sito web.

## 1. Branch dedicato su GitHub (opzionale)
Se vuoi tenere il lavoro dell'estensione su un branch separato:

```bash
git checkout -b feat/newtab-extension
git add extension index.html styles js favicon.svg site.webmanifest server.js package.json
git commit -m "Aggiunge layout nuova scheda, meteo/UV reale e cartella extension"
git push -u origin feat/newtab-extension
```

## 2. Installare su Chrome, Edge o Brave
1. Genera il pacchetto pulito con:
   ```bash
   bash extension/sync.sh
   ```
2. Apri la pagina delle estensioni del browser (`chrome://extensions`, `edge://extensions` o `brave://extensions`).
3. Attiva la **Modalità sviluppatore**.
4. Clicca **Carica estensione non pacchettizzata** e seleziona la cartella `extension/dist`.
5. Apri una nuova scheda: vedrai orologio, meteo, indice UV e il salottino aggiornato in base alla città scelta (default: **Torino**).

Ogni volta che modifichi il salottino, rilancia `bash extension/sync.sh` e premi l'icona di ricarica sull'estensione.

## 3. Usare su Safari (Mac e iPhone)
- **Mac**: pubblica il repository come sito statico (es. GitHub Pages) e in Safari apri *Impostazioni → Generali*, imposta la pagina iniziale con l'URL del sito e scegli che **le nuove schede si aprano con la pagina iniziale**.
- **iPhone / iPad**: apri l'URL in Safari, tocca *Condividi → Aggiungi alla schermata Home* per usarla a schermo intero come web app.

## Privacy
- Nessuna chiave API, nessun tracciamento, nessun GPS.
- La città scelta manualmente e l'ultimo meteo restano salvati solo in locale nel browser (`localStorage`).
- Le uniche richieste esterne vanno a **Open-Meteo** per meteo, indice UV e ricerca città.
