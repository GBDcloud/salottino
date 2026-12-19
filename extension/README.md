# Salottino — Estensione Nuova Scheda

Questa cartella contiene la versione **Nuova Scheda** (con orologio, data, meteo reale, indice UV e città predefinita **Torino**), separata dalla pagina web pura su GitHub Pages.

- **GitHub Pages (`index.html`)**: mostra solo il salottino interattivo centrato a schermo intero, senza orologio né chiamate meteo esterne.
- **Estensione (`extension/dist`)**: combina la stessa identica scena condivisa con il pannello `extension/newtab-panel.html`.

## Come aggiornare e caricare su Chrome (Mac)
1. Apri il **Terminale** nella cartella `salottino`.
2. Esegui:
   ```bash
   git pull
   bash extension/sync.sh
   ```
3. Apri `chrome://extensions`, attiva **Modalità sviluppatore**, clicca **Carica estensione non pacchettizzata** e scegli `extension/dist` (se è già caricata, premi **↻**).

## Privacy
- Nessuna chiave API, nessun tracciamento, nessun GPS.
- La città scelta manualmente e l'ultimo meteo restano salvati solo in locale nel browser (`localStorage`).
- Le uniche richieste esterne vanno a **Open-Meteo** per meteo, indice UV e ricerca città.
