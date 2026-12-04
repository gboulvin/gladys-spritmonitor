# Spritmonitor

Fuel log for Gladys: consumption, distance driven and fuel bought, per vehicle.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Spritmonitor** and click **Install**.
3. Wait for the container to start, then open its **Configuration** tab.

## Configuration

The integration reads your [Spritmonitor](https://www.spritmonitor.de) account (cloud service, available worldwide). You need two values:

- an **Application-Id**: an app token you [request from Spritmonitor](https://www.spritmonitor.de/en/request_apptoken.html);
- your personal **Bearer token**, from your Spritmonitor account.

Both are stored as secrets. The refresh interval is one hour by default. Click **Test the connection**, then open the Discovery tab and add your vehicles.

## Usage

Each vehicle becomes a device with three sensors, with history: average consumption (in the unit of your Spritmonitor account), distance driven (km) and fuel bought (L). The values change when you record a fueling on Spritmonitor.

## Scenes and dashboards

- **Trigger** _Fueling recorded_: fires when the fuel total of a vehicle grows. Filter on a vehicle; variables: vehicle name, fuel added, average consumption.
- **Scene action** _Refresh Spritmonitor data_: reads the account again; output: the number of vehicles read.
- **Widget** _Vehicles_: consumption and distance of each vehicle, with a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-spritmonitor/issues).
