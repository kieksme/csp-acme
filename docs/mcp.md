# MCP für AI Agents

Acme Support: `https://csp-acme.kieks.me/mcp`. Acme Datadog: `https://csp-acme.kieks.me/datadog-api/mcp`. Beide Server getrennt registrieren.

Dies sind Zieladressen nach Bereitstellung, keine bestätigten Live-Endpunkte. Einen MCP-Client mit Streamable HTTP verwenden. Bei gesetztem Token `Authorization: Bearer <MCP-Token>` senden. Die [Nutzeranleitung](https://github.com/kieksme/csp/blob/main/docs/mcp-client.md) enthält Codex-/VS-Code-Beispiele, Anfragen und Fehlermeldungen. [Tools und Argumente](https://github.com/kieksme/csp/blob/main/docs/mcp.md).

Alle eingecheckten Profile werden mit `pnpm test:mcp` gegen die tatsächlich installierten Pakete und synthetische Provider geprüft. `pnpm check` führt diesen Test ebenfalls aus.

API-Runtime: `/mcp` ist aktiv, wenn das Plugin `@kieksme/csp-plugin-mcp` im Profil steht (alle eingecheckten Profile); ohne Plugin antwortet `/mcp` mit 404. `CSP_MCP_ENABLED` wird seit CSP 2.0 nicht mehr gelesen. Optional `CSP_MCP_TOKEN` als Secret mit mindestens 32 Zeichen setzen. Ohne Token sind nur öffentliche Plugin-Daten lesbar. Beide Optionen gelten zur Runtime, nicht beim Frontend-Build. Nach Konfigurationsänderung die API neu starten. MCP ist seit CSP 2.0 ein eigenes Plugin; ein Backport-Patch ist nicht nötig. Statische Webseiten besitzen keinen MCP-Server.

Die Backend-Änderung bereitet die Funktion vor; tatsächliche Verfügbarkeit muss nach Image-Rollout und Runtime-Konfiguration abgenommen werden.
