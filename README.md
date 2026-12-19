# Même scène, 30 regards

LAG4011, communication interpersonnelle, fiche 2. École Polytechnique Privée d’Agadir.

**Yassine Asmarray, Mohamed Afrad et Abderhmane Affra**

La classe observe la même image pendant une minute. Les volontaires décrivent ensuite ce qu’ils ont vu. Le tableau de bord compare leurs mots, les thèmes dominants et la tonalité de leurs descriptions.

## Démarrage

1. Utilisez un ordinateur avec Node.js 20 ou plus récent et un navigateur récent. Si nécessaire, installez [Node.js LTS](https://nodejs.org/). Vérifiez la version avec `node -v`. Après installation, aucun accès à Internet ni téléchargement de paquet n’est nécessaire.
2. Extrayez toute l’archive. Sous Windows, ouvrez **LANCER.cmd** dans le dossier **Prototype**. Laissez la console ouverte. Sur macOS, Linux ou Windows, vous pouvez aussi ouvrir un terminal dans le dossier qui contient `serveur.js`, exécuter `node serveur.js` puis ouvrir [la page d’animation sur ce PC](http://127.0.0.1:4011/animation).
3. Reliez le PC et les téléphones au même réseau privé de confiance. Sous le code QR, sélectionnez l’adresse Wi-Fi du PC. L’adresse 127.0.0.1 sert seulement à tester sur le PC. Si Windows affiche une demande d’accès, limitez-la au réseau privé de confiance.
4. Avant la séance, scannez le code avec un téléphone. Envoyez une description fictive et vérifiez le compteur. Cliquez sur **Effacer la séance**, confirmez, puis cliquez sur **Ouvrir la collecte**. Le lien et le code QR changent après l’effacement.

Pour une répétition sur le PC seul, lancez `node serveur.js --local`. Dans ce mode, le serveur n’écoute que sur la boucle locale. Pour tester le lexique, exécutez `node test.js`.

## Déroulement

| Temps | Responsable | Action |
| --- | --- | --- |
| 0 à 1 min | Yassine | Projeter la diapositive 2 sans commentaire. Le bouton **Voir la scène** affiche aussi cette image. Un clic sur l’image ramène à la collecte. |
| 1 à 3 min | Yassine | Afficher brièvement la diapositive 3, puis passer au navigateur avec Alt + Tab. Cliquer sur **Collecte** et **Lancer les 2 minutes**. Les volontaires scannent le code QR et écrivent deux à trois phrases en français. |
| 3 à 4 min | Yassine | Cliquer sur **Fermer la collecte**, puis **Résultats**. Le minuteur est indicatif et ne bloque pas l’envoi. Annoncer le nombre réel de réponses. |
| 4 à 7 min | Mohamed | Comparer deux familles et la tonalité. Vers 5 min 45, revenir au diaporama et montrer la règle sur la diapositive 4. |
| 7 à 8 min | Mohamed | Diapositive 5. Faire distinguer un geste visible de deux intentions possibles. |
| 8 à 11 min | Abderhmane | Diapositives 6 et 7. Relier les observations réelles aux étapes de perception, aux filtres et aux bruits. |
| 11 à 12 min | Abderhmane | Diapositive 8. Tester les limites de l’analyse avec une phrase ironique et conclure. |
| 12 à 15 min | Tous | Répondre aux questions. Cliquer sur **Effacer la séance** puis arrêter le serveur avec Ctrl + C. |

La page **Résultats** actualise les compteurs chaque seconde. On peut la consulter pendant la collecte ou attendre sa fermeture pour éviter d’influencer les réponses. **Exemple fictif** montre huit descriptions inventées et n’ajoute rien à la collecte.

## Comment fonctionne l’analyse ?

Le module `analyse.js` retire les accents, passe en minuscules et repère les mots du dictionnaire. Les variantes d’un terme comptent ensemble au plus une fois par description. Par exemple, « ordi » et « ordinateur » donnent un seul point au thème du cadre matériel. Les effectifs sous chaque barre portent sur les textes de cette famille. Les mots à droite concernent l’ensemble des textes.

- **Gestes et regards** regroupe les indices visibles liés au corps, comme la main et le regard.
- **Lieu et objets** regroupe les détails de l’environnement, comme la porte et la tasse.
- **Intentions et relations** regroupe les actions supposées et les interprétations sociales, comme saluer ou retenir quelqu’un.

Le score le plus élevé détermine la famille. **Plusieurs thèmes** signale une égalité au premier rang, **Hors lexique** l’absence de mot-clé reconnu. Une description contribue à une seule barre de famille. Un mot récurrent n’indique pas que tous les répondants lui ont donné le même sens.

La tonalité repose sur des indices positifs et négatifs séparés. Les deux donnent **Mixte**, aucun donne **Indéterminée**. Une négation courante parmi les trois mots précédents neutralise l’indice. La portée réelle de la négation, les synonymes absents, la darija et l’ironie posent problème. L’outil décrit le vocabulaire et ne classe pas les personnalités.

## Confidentialité et limites

La participation est facultative. Le formulaire demande un accord explicite et un texte de 5 à 500 caractères. Ne saisissez ni nom ni donnée privée. Le serveur fonctionne en HTTP local sans chiffrement. Utilisez uniquement un réseau privé de confiance, sans exposer le port sur Internet. Le PC reçoit le texte, calcule les compteurs et ne journalise ni réponses ni adresses IP. Le serveur conserve en mémoire les totaux et des codes aléatoires d’envoi. Ces codes limitent les doubles clics, mais une personne peut soumettre plusieurs réponses en rechargeant la page.

La séance accepte 200 descriptions. L’effacement, l’arrêt du processus ou 45 minutes sans nouvelle réponse ni réouverture suppriment les compteurs en mémoire. Seul le navigateur local sur 127.0.0.1 accède à l’animation. Après la séance, effacez les résultats et fermez les fenêtres. Ne gardez aucune capture ni copie des textes.

## Dépannage

- Si le code QR ne fonctionne pas, essayez l’adresse affichée sous le code. Vérifiez le réseau sélectionné et le Wi-Fi du téléphone. Certains réseaux d’école isolent les appareils. Essayez alors un point d’accès privé qui permet la communication entre appareils. N’abaissez pas globalement les protections du PC.
- Si le réseau reste indisponible, recueillez quelques textes anonymes avec accord et saisissez-les via **Saisie sur ce PC**, hors projection. Rouvrez le formulaire pour chaque réponse. Détruisez ensuite les billets. Annoncez la taille de ce petit échantillon. En l’absence de réponses, signalez explicitement une démonstration fictive.
- Si le port 4011 est déjà pris, fermez la première instance ou utilisez un autre port. Exemple dans PowerShell, sur deux lignes.

```powershell
$env:PORT = 4012
node serveur.js
```

Ouvrez alors http://127.0.0.1:4012/animation sur le PC.

## Fichiers et crédits

- `serveur.js` assure la collecte en mémoire et génère les codes QR localement.
- `public/` contient le formulaire, le tableau de bord et la scène fictive créée avec ImageGen.
- `analyse.js` contient le lexique et les règles. `test.js` vérifie des cas simples.
- `vendor/QRCode/` reprend le générateur de Kazuhiko Arase sous licence MIT, adapté pour Node.js dans qrcode-terminal. Les mentions de licence accompagnent le code.
- Projet fondé sur la fiche 2 du module LAG4011, pages 1 et 2.
