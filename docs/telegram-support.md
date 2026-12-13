# Separates Telegram-Profil für Acme

Stand 08.12.2026: **vorbereitet, nicht aktiviert und nicht live abgenommen**. Das veröffentlichte Acme-Portal und der bestehende Deployment-Workflow verwenden weiterhin `portal.support.json` und Slack. Dieses Profil wechselt keinen Live-Transport. Ein echter Support-Bot und eine private Telegram-Forumgruppe sind noch nicht nachgewiesen ([CSP #42](https://github.com/kieksme/csp/issues/42)); die vollständige Abnahme bleibt Teil von [CSP #43](https://github.com/kieksme/csp/issues/43).

`@kieksme/csp-plugin-telegram@0.15.1` ist wie die übrigen CSP-Pakete exakt auf die veröffentlichte npm-Version 0.15.1 gepinnt. `portal.telegram.json` lädt ausschließlich Telegram als Supporttransport und verwendet anonyme Besuchersitzungen. Acme bleibt eine offene Webseite ohne Entra-Login oder zusätzliche Azure-Datenbank. Die synthetische Bereitschaft ist kein echter Telegram-Supportkontakt.

## Prüfen, bauen und starten

```sh
pnpm install --frozen-lockfile
pnpm check:telegram
# Nach Einrichtung der eigenen Runtime und deren Secrets:
pnpm start:telegram
```

`validate:telegram` prüft das Produktionsprofil, `build:telegram` baut Frontend und API und wendet die bestehende Suchmaschinensteuerung an. `check:telegram` kombiniert beide Schritte und ist Teil von `pnpm check`. Der Build prüft keine Telegram-Zugangsdaten und sendet keine Nachrichten. `start:telegram` startet ausdrücklich das Telegram-Profil und benötigt eine eingerichtete Runtime; der Start ist kein synthetischer Test. Die allgemeine CLI lädt `.env.telegram.example` nicht automatisch. Die Werte am API-Host als Runtime-Konfiguration hinterlegen.

Das Profil reserviert den Frontendpfad `/csp-acme/telegram/`; die API-Origin `https://csp-acme-telegram.example.invalid` ist ein absichtlich nicht nutzbarer Platzhalter. Vor einem Deployment den eigenen HTTPS-API-Host im Profil festlegen und Frontend/API aus demselben Profil neu bauen. `CSP_ALLOWED_ORIGINS` auf die exakte Frontend-Origin begrenzen. `pnpm build:telegram` schreibt wie die anderen Builds in `dist` und `dist-api`; diese Artefakte nicht als Slack-Release veröffentlichen. Das bestehende CI-Deployment baut danach weiterhin explizit sein Slack-Profil; es veröffentlicht keine Telegram-Instanz.

## Eigene Runtime und Gesprächsdaten

`.env.telegram.example` beschreibt die benötigten API-Werte. Bot-Token, Webhook-Secret, PostgreSQL-Zugang und ein eigener stabiler Sitzungsschlüssel mit 64 Hexzeichen gehören ausschließlich in den Runtime-Secret-Store, niemals ins öffentliche Profil, Frontend, Git oder Logs. Der API-Host muss das Profil über `CSP_CONFIG_PATH=portal.telegram.json` wählen; der Startbefehl setzt es zusätzlich ausdrücklich per `--config`.

Eine **eigene PostgreSQL-Datenbank für Telegram** auf der vorhandenen Infrastruktur bereitstellen. Die Slack-Datenbank und ihre laufende API bleiben getrennt. Bestehende Slack-Gespräche, Besitz- und Übernahmezustände werden nicht migriert; alte Gespräche über die bisherige Instanz abschließen. Genau ein API-Replikat pro Supportdatenbank betreiben und ohne überlappende Supportprozesse ausrollen. Die PostgreSQL-Persistenz ersetzt kein verschlüsseltes Offsite-Backup und keinen Restore-Test.

Für Support ausschließlich numerische Telegram-Nutzer-IDs konfigurieren. Die IDs für Slack-Fallback und Dienstzuordnung gelten hier nicht; die Vorlage lässt Telegram-Fallback leer und setzt die Dienstzuordnung auf `{}`. Nur freigegebene aktuelle menschliche Gruppenmitglieder dürfen übernehmen oder antworten. Eine bestätigte zuständige Person darf zurückgeben oder abschließen. Keine fiktiven Dienstpersonen als reale Konten zuordnen.

## Bot, Gruppe und Webhook

1. Vorhandenen Bot und Zielgruppe prüfen. Der Bot heißt **Support**; die dedizierte private Supergruppe benötigt aktivierte Themen. Den Bot als Administrator mit Themenverwaltung aufnehmen und Zugriff über die echte Bot API prüfen. Bot-/Gruppenverwaltung und Secret-Rotation einer verantwortlichen Person zuordnen.
2. Separate API mit eigener Datenbank, `CSP_TELEGRAM_AUTH=anonymous`, passenden Provider-Werten und den Runtime-Secrets betreiben. Frontend/API-Origin und Proxy-Konfiguration abgleichen. `/health` muss das Telegram-Plugin melden; das bestätigt nur den Prozess.
3. Mit `setWebhook` die URL `https://<EIGENER-API-HOST>/api/telegram/webhook` registrieren. `secret_token` muss dem Runtime-Wert `CSP_TELEGRAM_WEBHOOK_SECRET` entsprechen, `allowed_updates` genau `["message", "callback_query"]` enthalten und `max_connections=1` sein. Die Registrierung erfolgt durch den Betreiber, nicht automatisch beim API-Start. Token im Bot-API-URL und Webhook-Secret nicht in Shell-History, Logs oder Screenshots ausgeben.
4. `getWebhookInfo` auf richtige URL, erlaubte Updates und Zustellfehler prüfen. Den HTTPS-Webhook nur über den vorgesehenen Proxy bereitstellen; direkte API-/Datenbankports nicht öffentlich freigeben. Ein ungültiges Webhook-Secret muss abgewiesen werden.

Die Registrierung und echte Bot-Nachrichten wurden für dieses vorbereitete Profil nicht ausgeführt. Vollständige Verträge und Grenzen: [CSP-Telegram-Anleitung](https://github.com/kieksme/csp/blob/main/docs/telegram-support.md).

## Erforderliche Live-Abnahme

- Nutzerfrage und abgeschlossene KI-Antwort erscheinen im richtigen Telegram-Thema.
- Übernahme während Streaming stoppt die KI; aktueller Supportname und Antwort erscheinen im Portal. Rückgabe, Problem gelöst und Abschluss funktionieren mit der zuständigen Person.
- Unberechtigte Personen, ausgeschiedene Gruppenmitglieder, Bots, fremde Themen und weitergeleitete Nachrichten lösen keine Portalantwort oder Übernahme aus.
- Zwei Besuchersitzungen sehen getrennte Verläufe; fremde Gesprächs-IDs liefern 404. Derselbe Verlauf und die Zuständigkeit überleben Browser-Neuladen und API-Neustart.
- Doppelte Updates, Telegram-Ausfall und Wiederholung prüfen; externe Zustellung ist mindestens einmal und kann nach verlorenem Telegram-Erfolg Duplikate erzeugen.
- Kundencommit, Frontend-Artefakt, unveränderlichen API-Image-Digest, Runtimeprofil, Webhookstatus und Testdatum ohne Zugangsdaten dokumentieren.

Gespräche werden standardmäßig nach 30 Tagen ohne Aktivität aus dem Portal gelöscht. Telegram-Kopien und Backups haben eigene Aufbewahrung; Portal-Löschung entfernt keine Telegram-Themen. Einen späteren Wechsel des bestehenden Live-Profils ausdrücklich festlegen und zuvor die offenen Slack-Gespräche sowie Rollback und Aufbewahrung koordinieren.
