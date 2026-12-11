# Orlan – Das Kartenspiel

Statische Webseite für das Kartenspiel Orlan (Regeln nach Pluspedia).

- Gegen den Computer: 2 oder 3 Spieler (jeder für sich) oder 4 Spieler in zwei Teams, zwei Spielstärken.
- Mit Freunden: „Online-Tisch eröffnen“, Link teilen oder QR-Code scannen lassen.
  Die Verbindung läuft per WebRTC direkt zwischen den Browsern (Trystero, Signalisierung über öffentliche Nostr-Relays).
  Freie Plätze übernimmt der Computer. Wer die Verbindung verliert, kommt mit demselben Link zurück auf seinen Platz.

## Als App installieren (PWA)

Orlan ist eine installierbare Web-App:

- **Chrome, Edge, Android:** Im Menü erscheint „App installieren“ bzw. „Zum Startbildschirm hinzufügen“. Zusätzlich zeigt das Hauptmenü einen Button „App installieren“, sobald der Browser die Installation anbietet.
- **iPhone/iPad (Safari):** Teilen → „Zum Home-Bildschirm“. Der Button im Hauptmenü zeigt dazu eine kurze Anleitung.

Der Service Worker (`sw.js`) speichert alle Dateien, sodass das Spiel gegen den Computer auch offline läuft.
Online-Tische brauchen weiterhin Internet. Nach einer Änderung an den Dateien `VERSION` in `sw.js` erhöhen;
installierte Apps holen sich die neue Version dann beim nächsten Start.

Installieren lässt sich die App nur über **HTTPS** (oder `localhost`).

## Starten

Die Seite nutzt ES-Module und muss deshalb über HTTP ausgeliefert werden (nicht per `file://`):

```bash
python3 -m http.server 8765
```

Dann http://localhost:8765 öffnen. Zum Veröffentlichen reicht jeder statische Hoster (GitHub Pages, Netlify, …).
Für die Kamera-Funktion beim QR-Code und für WebRTC sollte die Seite über HTTPS laufen.

## Dateien

- `index.html`, `css/style.css` – Oberfläche
- `js/engine.js` – Spielregeln
- `js/ai.js` – Computergegner
- `js/net.js` – Peer-to-Peer über Trystero
- `js/app.js` – Steuerung und Darstellung
- `js/cards.js` – Karten als SVG (Farbsymbole, Bildkarten, Flaggen-Rückseite)
- `js/i18n.js` – Übersetzungen (Deutsch, English, Svenska, Français, العربية) inkl. Spielregeln
- `manifest.webmanifest`, `sw.js`, `icons/` – PWA (Installation, Offline)
- `vendor/` – Trystero 0.27.0 (gebündelt, MIT) und qrcode-generator 2.0.4 (MIT)

## Lizenz

Alle Rechte vorbehalten – siehe [LICENSE](LICENSE). Nutzung, Weitergabe oder Verkauf nur mit schriftlicher Zustimmung.

Eingebundene Bibliotheken (Trystero samt @trystero-p2p/core, @trystero-p2p/nostr und @noble/secp256k1 sowie
qrcode-generator) stehen unter der MIT-Lizenz. Ihre Lizenztexte stehen in [THIRD_PARTY_LICENSES](THIRD_PARTY_LICENSES)
und müssen bei jeder Veröffentlichung mitgeliefert werden. Wer `vendor/trystero.mjs` neu baut, aktualisiert dort
die Versionsnummern.
