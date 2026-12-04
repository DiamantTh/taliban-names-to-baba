# Taliban Names to Baba

Eine einfache Browser-Erweiterung, die Namen auf Webseiten durch „Baba“ oder eine andere in der Liste festgelegte Form ersetzt. Die voreingestellte Listen-URL verweist auf die Raw-Datei des [Gists](https://gist.github.com/DiamantTh/690f251548dece479d028e4301e592a5) und kann in den Einstellungen geändert werden. Die Liste wird im Browser lokal zwischengespeichert; Quellen stehen direkt in der Liste.

## Liste

UTF-8-Text, ein Name pro Zeile. Standardersetzung ist `Baba`. Nach einem **Tabulator** kann eine andere Ersetzung stehen, etwa `Babas`. Leerzeilen und Zeilen, die mit `#` beginnen, werden ignoriert. Beispiel:

```text
# Beispielnamen
Max Mustermann
Erika Musterfrau	Babas
```

Die Liste wird bei der Installation, beim Speichern der Adresse und anschließend alle sechs Stunden per HTTPS geladen. Für die voreingestellte Gist-Domain ist der Zugriff bereits vorgesehen; bei einer anderen Domain fragt der Browser vor dem ersten Abruf nach Zugriff. Bei einem Fehler bleibt die zuletzt erfolgreich geladene Liste im Browser-Cache erhalten. Der Browser kontaktiert dafür den angegebenen Server; Seiteninhalte werden nicht an diesen übertragen.

## Installation für die Entwicklung

- Firefox: `about:debugging` öffnen, „Dieser Firefox“ und „Temporäres Add-on laden“ wählen und `manifest.json` auswählen. Die temporäre Installation endet beim Schließen von Firefox.
- Chromium/Chrome: `chrome://extensions` öffnen, Entwicklermodus aktivieren und über „Entpackte Erweiterung laden“ diesen Ordner auswählen.
- In den Erweiterungsdetails die Optionen öffnen und die voreingestellte Raw-URL prüfen oder eine eigene Adresse speichern. Bereits ersetzte Texte lassen sich durch Neuladen der Seite zurücksetzen; nach Listenänderungen werden bereits ersetzte Namen nicht automatisch zurückverwandelt.

Ersetzt werden sichtbare und andere normale Textknoten, auch bei dynamisch hinzugefügten Inhalten. Eingabefelder, bearbeitbare Bereiche sowie Code- und Skriptbereiche bleiben unangetastet. Namen, die über mehrere HTML-Elemente verteilt sind, werden nicht erfasst.

## Browser-Releases bauen

Die bevorzugte Firefox-Version nutzt Manifest V2. Die Versionsnummer wird in `manifest.json` gepflegt. Der Paketbauer leitet daraus nur für Chrome eine Manifest-V3-Kompatibilitätsfassung ab. Mit Python 3 lassen sich beide Pakete erzeugen:

```sh
python3 scripts/build_release.py
```

Die ZIP-Dateien liegen danach in `dist/` und enthalten jeweils ein browserspezifisches Manifest:

- `taliban-names-to-baba-v<Version>-chrome.zip` für Chrome und Chromium;
- `taliban-names-to-baba-v<Version>-firefox.zip` zum Einreichen bei AMO.

Einzelne Pakete lassen sich mit `--browser chrome` oder `--browser firefox` bauen. Firefox muss vor der Installation in Release-Versionen von Mozilla signiert werden; dafür das Firefox-ZIP bei AMO einreichen. Chrome unterstützt Manifest V2 seit Version 139 nicht mehr, daher kann der Chrome-Release nicht dieselben Hintergrundfunktionen wie die bevorzugte Firefox-Version nutzen.

## Lizenz

Dieses Projekt steht unter der GNU Affero General Public License, Version 3
oder (nach Ihrer Wahl) jeder späteren Version. Der vollständige Lizenztext
steht in der Datei [LICENSE](LICENSE).
