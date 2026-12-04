# Spritmonitor

Carnet de consommation pour Gladys : consommation, distance parcourue et carburant acheté, par véhicule.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis la boutique des intégrations externes.
2. Cherchez **Spritmonitor** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur, puis ouvrez son onglet **Configuration**.

## Configuration

L'intégration lit votre compte [Spritmonitor](https://www.spritmonitor.de) (service cloud, disponible dans le monde entier). Il faut deux valeurs :

- un **Application-Id** : un jeton d'application que vous [demandez à Spritmonitor](https://www.spritmonitor.de/en/request_apptoken.html) ;
- votre **jeton Bearer** personnel, depuis votre compte Spritmonitor.

Les deux sont stockés comme secrets. L'intervalle de rafraîchissement est d'une heure par défaut. Cliquez sur **Tester la connexion**, puis ouvrez l'onglet Découverte et ajoutez vos véhicules.

## Utilisation

Chaque véhicule devient un appareil avec trois capteurs, historisés : consommation moyenne (dans l'unité de votre compte Spritmonitor), distance parcourue (km) et carburant acheté (L). Les valeurs changent quand vous enregistrez un plein sur Spritmonitor.

## Scènes et tableaux de bord

- **Déclencheur** _Plein enregistré_ : se déclenche quand le total de carburant d'un véhicule augmente. Filtre sur un véhicule ; variables : nom du véhicule, carburant ajouté, consommation moyenne.
- **Action de scène** _Actualiser les données Spritmonitor_ : relit le compte ; sortie : le nombre de véhicules lus.
- **Widget** _Véhicules_ : consommation et distance de chaque véhicule, avec un bouton actualiser.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-spritmonitor/issues).
