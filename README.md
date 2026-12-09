# OSINTMap - Outil d'Investigation Géospatiale

Un outil web pour l'investigation géospatiale utilisant l'API Overpass d'OpenStreetMap. Conçu pour les analystes OSINT, enquêteurs et chercheurs qui ont besoin de recherches géographiques précises avec contraintes de proximité.

**Version actuelle : 1.5.0** (affichée à côté du titre dans l'application)

![image](https://github.com/user-attachments/assets/c888b8f1-96a7-4fa9-b19d-58717eaa417e)

## 🎯 Fonctionnalités Principales

### 🗺️ **Recherche Géospatiale Avancée**
- **Zone de recherche personnalisée** : dessinez votre zone d'investigation directement sur la carte (souris ou doigt)
- **Recherche principale** : définissez les éléments que vous cherchez (hôtels, écoles, commerces, etc.)
- **Compléments de proximité** : jusqu'à 5 critères avec une distance chacun
- **Combinaison ET / OU** entre les compléments (le ET est prioritaire : `A ET B OU C` = `(A ET B) OU C`)
- **Filtres par nom** : nom exact, contient, ou commence par (guillemets, parenthèses, points acceptés)
- **Équivalents OSM** : un même lieu peut être enregistré de plusieurs façons dans OpenStreetMap ; l'option « Inclure les équivalents » les cherche toutes (ex. un hôtel enregistré seulement comme bâtiment `building=hotel`)

### 🎨 **Visualisation Interactive**
- **Pastilles colorées** par rôle, identiques sur la carte, dans le formulaire et dans les tableaux :
  - 🔵 **Bleu** : résultats principaux
  - 🟢 **Vert** : complément 1
  - 🟠 **Orange** : complément 2
  - 🔴 **Rouge** : complément 3
  - 🟣 **Violet** : complément 4
  - 🟡 **Jaune** : complément 5
- **Seuls les éléments qui respectent la requête sont affichés** : les résultats principaux qui satisfont toutes les contraintes, et les compléments qui justifient au moins un résultat
- **Rayons de distance** : cercle pointillé autour de chaque complément (masquable)
- **Légende** sur la carte : couleurs, distances et opérateurs ET / OU
- **Popup des résultats** : distance du complément le plus proche de chaque type (mesurée entre centres)

### 📍 **Recherche d'Adresse Intégrée**
- **Géocodage** avec l'API Nominatim
- **Suggestions automatiques** pendant la saisie
- **Zoom automatique** et marqueur temporaire supprimable

### 📊 **Résultats**
- **Compteur** avec répartition par rôle
- **Table des résultats principaux** et **table des compléments** séparées
- **Type et tag OSM réels** de chaque élément (ex. « Station de métro — railway=station + station=subway »)
- **Zoom interactif** : clic sur une ligne pour zoomer sur la carte
- **Liens externes** : OpenStreetMap et Google Street View (clic droit sur une pastille : OSM)

### 📤 **Export et Partage**
- **Export JSON** : critères, requête Overpass, zone, et chaque élément avec son rôle, ses coordonnées, ses distances et ses tags
- **Export CSV** : une ligne par élément avec rôle, type, tag OSM, coordonnées et distances ; s'ouvre avec les accents corrects dans Excel
- **Copie de requête** : requête Overpass générée, réutilisable par exemple dans [overpass-turbo](https://overpass-turbo.eu)
- **API Overpass affichée** : au-dessus de la requête, l'URL du serveur Overpass utilisé et son état (en cours, a répondu, serveur de secours, aucun serveur disponible), avec la raison de l'échec des serveurs précédents ; elle figure aussi dans l'export JSON

## 🚀 Guide d'Utilisation

### 1. **Définir la Zone de Recherche**

1. Cliquez sur **« Dessiner sur la carte »**
2. Cliquez et glissez (ou glissez le doigt sur mobile) pour tracer un rectangle
3. La zone apparaît en orange avec ses coordonnées
4. **« Effacer la zone »** pour recommencer

### 2. **Configurer la Recherche Principale**

1. **Sélectionnez une catégorie** : Services, Tourisme, Bâtiments, etc.
2. **Cochez un ou plusieurs types**. Chaque case indique le tag OSM réellement cherché, et ses équivalents en italique, par exemple :
   `Hôtel (tourism=hotel) ou building=hotel`
3. **Filtrage par nom** (optionnel) : nom exact, contient, ou commence par
4. **« Inclure les équivalents »** (coché par défaut) : décochez pour une recherche stricte sur le tag principal uniquement

### 3. **Ajouter des Compléments de Proximité**

1. Cliquez sur **« Ajouter un complément »** (5 au maximum)
2. Pour chaque complément :
   - **ET / OU** : combinaison avec le complément précédent (absent sur le premier)
   - **Catégorie et types** : comme pour la recherche principale
   - **Distance** : rayon de proximité en mètres
   - **Nom** : filtrage optionnel
3. Le bouton rouge supprime un complément ; les suivants sont renumérotés

### 4. **Lancer la Recherche**

1. Cliquez sur **« Rechercher »**
2. Les résultats apparaissent sur la carte, avec la légende et les rayons de distance
3. **« Effacer tout »** vide le formulaire, la carte et les résultats (la zone dessinée est conservée)

### 5. **Analyser les Résultats**

#### **Sur la carte :**
- **Clic sur une pastille** : popup avec type, tag OSM, rôle, distances aux compléments les plus proches, liens OSM et Street View
- **Clic droit** : ouverture directe dans OpenStreetMap
- **Case « Rayons de distance »** dans la légende pour masquer ou afficher les cercles

#### **Dans les tableaux :**
- **🎯 Résultats de la recherche** : vos éléments cibles
- **📍 Éléments de référence** : les compléments qui justifient les résultats
- **Clic sur une ligne** : zoom sur l'élément et ouverture de son popup

## 📋 Exemples d'Utilisation

### **Exemple 1 : Hôtels près d'une caserne et d'une entrée de métro**
```
Zone : quartier dessiné sur la carte
Recherche principale : Tourisme → Hôtel
Complément 1 : Sites militaires → Caserne → 50 m
Complément 2 (ET) : Transport ferroviaire → Entrée de métro → 25 m
Résultat : hôtels à moins de 50 m d'une caserne ET à moins de 25 m d'une entrée de métro
```

### **Exemple 2 : Écoles près d'un arrêt de bus OU d'une station de métro**
```
Zone : ville
Recherche principale : Services et équipements → École
Complément 1 : Routes et transport → Arrêt de bus → 300 m
Complément 2 (OU) : Transport ferroviaire → Station de métro → 500 m
Résultat : écoles à moins de 300 m d'un arrêt de bus, OU à moins de 500 m d'une station de métro
```

### **Exemple 3 : Restaurants avec parking et banque**
```
Zone : centre-ville
Recherche principale : Services et équipements → Restaurant
Complément 1 : Services et équipements → Parking → 200 m
Complément 2 (ET) : Services et équipements → Banque → 500 m
Résultat : restaurants avec un parking à 200 m ET une banque à 500 m
```

### **Exemple 4 : Recherche par nom**
```
Zone : région
Recherche principale : Services et équipements → École → Nom contient « Ferdinand »
Complément 1 : Services et équipements → Bureau de poste → 1000 m
Résultat : écoles dont le nom contient « Ferdinand », avec un bureau de poste à moins de 1 km
```

## 📊 Types de Données Supportés

### **Catégories :**
- **Services et équipements** : restaurants, banques, hôpitaux, écoles, casernes de pompiers, lieux de culte, etc.
- **Routes et transport** : routes, arrêts de bus, ponts, tunnels, radars, etc.
- **Bâtiments** : résidentiel, commercial, industriel, public, etc.
- **Éléments naturels** : eau, côtes, bois, sommets, etc.
- **Utilisation du sol** : résidentiel, industriel, militaire, aéroports, forêts, etc.
- **Loisirs et sport** : parcs, stades, piscines, terrains de sport, etc.
- **Commerces** : supermarchés, boulangeries, pharmacies, etc.
- **Tourisme** : hôtels, attractions, musées, etc.
- **Sites historiques** : monuments, châteaux, ruines, etc.
- **Sites militaires** : terrains d'aviation, bunkers, casernes, etc.
- **Services d'urgence** : ambulances, bornes incendie, défibrillateurs, etc.
- **Transport ferroviaire** : gares, stations et entrées de métro, tramway, etc.
- **Transport public** : arrêts, quais, stations

### **Tags OSM corrigés**
Pour certains types, le libellé de l'outil ne correspond pas directement à un tag OSM. L'outil envoie alors le tag réellement utilisé dans OpenStreetMap :

| Type dans l'outil | Tag cherché |
|---|---|
| Église / Mosquée | `amenity=place_of_worship` + `religion=christian` / `muslim` |
| Pont / Tunnel | route avec `bridge` / `tunnel` |
| Pharmacie (Commerces) | `amenity=pharmacy` |
| Aéroport | `aeroway=aerodrome` |
| Appartement | `building=apartments` |
| Tennis / Basketball / Football | `leisure=pitch` + `sport=tennis` / `basketball` / `soccer` |
| Piscine privée | `leisure=swimming_pool` + `access=private` |
| Forêt | `landuse=forest` |
| Gare | `railway=station`, hors stations de métro |
| Station de métro | `railway=station` + `station=subway` |

### **Équivalents**
Avec l'option « Inclure les équivalents », l'outil cherche aussi l'autre forme d'enregistrement d'un même lieu : établissement ↔ bâtiment pour les hôtels, écoles, universités, hôpitaux, casernes de pompiers, casernes militaires, police, bibliothèques, cinémas, théâtres, églises, mosquées, musées, stades et gares ; `public_transport=station` + `subway=yes` pour les stations de métro ; `natural=wood` pour les forêts. Un lieu trouvé sous plusieurs formes n'est affiché qu'une fois.

## 🛠️ Installation et Configuration

### **Utilisation**
- En ligne : via GitHub Pages
- En local : ouvrez `index.html` dans un navigateur moderne (Chrome, Firefox, Safari, Edge) ; une connexion Internet est nécessaire pour les API et les fonds de carte

### **Structure du projet**
| Fichier | Rôle |
|---|---|
| `index.html` | Structure de la page |
| `styles.css` | Mise en forme (bureau et mobile) |
| `script.js` | Toute la logique de l'application |

### **Configuration** (dans `script.js`)
- `APP_VERSION` : numéro de version affiché dans l'en-tête
- `loadConfig()` : catégories et types proposés, position initiale de la carte, liste des serveurs Overpass
- `TYPE_FILTERS` : tags OSM réels des types dont le libellé ne correspond pas directement à un tag
- `TYPE_EQUIVALENTS` : autres formes d'enregistrement cherchées avec l'option « Inclure les équivalents »
- `ROLE_COLORS` : couleurs des pastilles par rôle

### **APIs Utilisées**
- **Overpass API** : données OpenStreetMap, 3 serveurs avec bascule automatique si l'un est indisponible ; le serveur utilisé est affiché dans l'interface
  - `https://overpass-api.de/api/interpreter` (principal)
  - `https://overpass.kumi.systems/api/interpreter` (secours 1)
  - `https://overpass.openstreetmap.ru/api/interpreter` (secours 2)
- **Nominatim** : géocodage d'adresses
- **Leaflet** : cartographie interactive

## 🔍 Cas d'Usage OSINT

### **Investigation Urbaine**
- Localiser des établissements répondant à plusieurs contraintes de proximité
- Analyser la densité de services dans une zone
- Identifier des configurations géographiques particulières

### **Géolocalisation**
- Retrouver un lieu à partir d'indices visibles (un hôtel en face d'une caserne, près d'une bouche de métro…)
- Analyser l'environnement autour d'adresses connues

### **Analyse de Sécurité**
- Évaluer l'accessibilité aux services d'urgence
- Identifier les infrastructures critiques
- Analyser les voies d'accès

### **Recherche Académique**
- Géographie urbaine, accessibilité aux services, aménagement du territoire

## 📝 Notes Techniques

### **Limitations**
- Dépend de la qualité et de l'homogénéité des données OpenStreetMap
- Timeout de 25 secondes par requête Overpass ; un dépassement est signalé comme une erreur, et non comme une absence de résultat
- 5 compléments de proximité au maximum
- Les distances affichées dans les popups sont mesurées entre les centres des objets ; pour un grand bâtiment, elles peuvent dépasser la distance demandée alors que le filtre Overpass (mesuré depuis les contours) est respecté
- Un lieu enregistré à la fois comme terrain et comme bâtiment (ex. une école) peut apparaître deux fois : ce sont deux objets distincts dans OSM

### **Sécurité**
- Aucune donnée personnelle stockée
- Requêtes anonymes vers les APIs publiques
- Les noms issus d'OpenStreetMap ou de Nominatim sont échappés avant affichage
- Code source ouvert et auditable

## 🆘 Support et Dépannage

### **Problèmes Courants**
- **Pas de résultats** : vérifiez la zone, les types cochés et les distances ; essayez avec « Inclure les équivalents »
- **Erreur de serveur** : l'outil bascule automatiquement vers un autre serveur Overpass (serveur injoignable, surchargé, ou en panne) ; le serveur qui a répondu et la raison de l'échec des autres sont indiqués au-dessus de la requête
- **« La requête a dépassé le temps limite »** : Overpass n'a pas pu finir la requête en 25 s ; réduisez la zone, le nombre de types ou les distances. Si une partie des résultats a été reçue, elle est affichée avec l'avertissement « Résultats incomplets »
- **Carte ne se charge pas** : vérifiez votre connexion Internet
- **Ancienne version affichée après une mise à jour** : rechargez la page en forçant (Ctrl+F5 / Cmd+Shift+R) et vérifiez le numéro de version à côté du titre

### **Conseils d'Utilisation**
- Commencez par des zones de recherche petites
- Utilisez des distances raisonnables (< 5 km)
- Testez d'abord sans filtre par nom pour valider la zone
- Copiez la requête dans overpass-turbo pour l'examiner ou l'ajuster

## 🗒️ Historique des Versions

- **1.5.0** : erreurs Overpass (temps limite, mémoire) affichées au lieu de « Aucun résultat », détection des serveurs en panne qui renvoient une page d'erreur, raison des bascules affichée, résultats précédents effacés en cas d'erreur
- **1.4.0** : URL de l'API Overpass utilisée et son état affichés dans l'interface et dans l'export JSON
- **1.3.0** : tags OSM corrigés, nouveau type « Station de métro », option « Inclure les équivalents », type et tag réels dans les tableaux, popups et exports
- **1.2.0** : opérateur OU, distances dans les popups, rayons de distance, légende, exports nettoyés avec rôle et distances, « Effacer tout » réparé, noms échappés, nettoyage du code
- **1.1.0** : pastilles colorées par rôle, affichage limité aux compléments qui justifient un résultat, numéro de version
- **1.0.0** : version initiale ; version mobile, support tactile et requêtes optimisées

---

**Développé pour la communauté OSINT** - Outil libre et open source pour l'investigation géospatiale.
