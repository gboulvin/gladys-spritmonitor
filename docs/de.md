# Spritmonitor

Tankbuch für Gladys: Verbrauch, gefahrene Strecke und getankter Kraftstoff pro Fahrzeug.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Spritmonitor** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist, und öffnen Sie dann den Tab **Konfiguration**.

## Konfiguration

Die Integration liest Ihr [Spritmonitor](https://www.spritmonitor.de)-Konto (Cloud-Dienst, weltweit verfügbar). Sie brauchen zwei Werte:

- eine **Application-Id**: ein App-Token, das Sie [bei Spritmonitor anfordern](https://www.spritmonitor.de/en/request_apptoken.html);
- Ihr persönliches **Bearer-Token** aus Ihrem Spritmonitor-Konto.

Beide werden als Geheimnisse gespeichert. Das Aktualisierungsintervall beträgt standardmäßig eine Stunde. Klicken Sie auf **Verbindung testen**, öffnen Sie dann den Tab Erkennung und fügen Sie Ihre Fahrzeuge hinzu.

## Verwendung

Jedes Fahrzeug wird zu einem Gerät mit drei Sensoren samt Verlauf: Durchschnittsverbrauch (in der Einheit Ihres Spritmonitor-Kontos), gefahrene Strecke (km) und getankter Kraftstoff (L). Die Werte ändern sich, wenn Sie bei Spritmonitor einen Tankvorgang eintragen.

## Szenen und Dashboards

- **Auslöser** _Tankvorgang erfasst_: wird ausgelöst, wenn die Kraftstoffsumme eines Fahrzeugs steigt. Filter nach Fahrzeug; Variablen: Fahrzeugname, getankte Menge, Durchschnittsverbrauch.
- **Szenenaktion** _Spritmonitor-Daten aktualisieren_: liest das Konto erneut; Ausgabe: Anzahl der gelesenen Fahrzeuge.
- **Widget** _Fahrzeuge_: Verbrauch und Strecke jedes Fahrzeugs, mit Aktualisieren-Schaltfläche.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-spritmonitor/issues).
