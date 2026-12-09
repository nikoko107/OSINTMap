// Version de l'application (affichée dans l'en-tête)
const APP_VERSION = '1.5.0';

// Configuration globale
let config = {};
let map = null;
let complementCount = 0;
let currentResults = [];
let markersLayer = null;
let circlesLayer = null;      // Rayons de distance autour des compléments
let legendControl = null;     // Légende des couleurs
let lastSearch = null;        // Critères de la dernière recherche lancée
const MAX_COMPLEMENTS = 5;
let drawingMode = false;
let boundingBox = null;
let bboxRectangle = null;

// Initialisation de l'application
document.addEventListener('DOMContentLoaded', async () => {
    const versionEl = document.getElementById('appVersion');
    if (versionEl) versionEl.textContent = `v${APP_VERSION}`;

    try {
        // Charger la configuration
        await loadConfig();
        
        // Initialiser la carte
        initializeMap();
        
        // Serveur Overpass utilisé en premier
        const servers = config.overpassServers || [];
        if (servers.length > 0) {
            setApiInfo(servers[0], servers.length > 1 ? `serveur principal, ${servers.length - 1} de secours` : 'serveur unique');
        }
        
        // Initialiser les événements
        initializeEventListeners();
        
        // Peupler les catégories de la recherche principale
        populateCategorySelect(document.querySelector('.main-search .category'));
        
        console.log('Application OSINT initialisée avec succès');
    } catch (error) {
        console.error('Erreur lors de l\'initialisation:', error);
        showError('Erreur lors de l\'initialisation de l\'application');
    }
});

// Configuration intégrée pour éviter les problèmes CORS
async function loadConfig() {
    config = {
        "categories": {
            "amenity": {
                "label": "Services et équipements",
                "types": {
                    "restaurant": "Restaurant",
                    "cafe": "Café",
                    "bar": "Bar",
                    "fast_food": "Restauration rapide",
                    "bank": "Banque",
                    "atm": "Distributeur automatique",
                    "hospital": "Hôpital",
                    "clinic": "Clinique",
                    "pharmacy": "Pharmacie",
                    "school": "École",
                    "university": "Université",
                    "library": "Bibliothèque",
                    "police": "Police",
                    "fire_station": "Caserne de pompiers",
                    "post_office": "Bureau de poste",
                    "townhall": "Mairie",
                    "fuel": "Station-service",
                    "parking": "Parking",
                    "church": "Église",
                    "mosque": "Mosquée",
                    "cinema": "Cinéma",
                    "theatre": "Théâtre"
                }
            },
            "highway": {
                "label": "Routes et transport",
                "types": {
                    "motorway": "Autoroute",
                    "trunk": "Route nationale",
                    "primary": "Route principale",
                    "secondary": "Route secondaire",
                    "tertiary": "Route tertiaire",
                    "residential": "Route résidentielle",
                    "service": "Route de service",
                    "pedestrian": "Zone piétonne",
                    "footway": "Chemin piéton",
                    "cycleway": "Piste cyclable",
                    "path": "Sentier",
                    "track": "Piste",
                    "bus_stop": "Arrêt de bus",
                    "traffic_signals": "Feux de circulation",
                    "stop": "Stop",
                    "give_way": "Cédez le passage",
                    "speed_camera": "Radar",
                    "toll_booth": "Péage",
                    "bridge": "Pont",
                    "tunnel": "Tunnel"
                }
            },
            "building": {
                "label": "Bâtiments",
                "types": {
                    "house": "Maison",
                    "apartment": "Appartement",
                    "residential": "Résidentiel",
                    "commercial": "Commercial",
                    "industrial": "Industriel",
                    "office": "Bureau",
                    "retail": "Commerce",
                    "warehouse": "Entrepôt",
                    "hospital": "Hôpital",
                    "school": "École",
                    "university": "Université",
                    "church": "Église",
                    "mosque": "Mosquée",
                    "hotel": "Hôtel",
                    "train_station": "Gare",
                    "public": "Public",
                    "government": "Gouvernement",
                    "military": "Militaire",
                    "police": "Police",
                    "fire_station": "Caserne de pompiers",
                    "stadium": "Stade",
                    "theatre": "Théâtre",
                    "cinema": "Cinéma",
                    "museum": "Musée",
                    "library": "Bibliothèque"
                }
            },
            "natural": {
                "label": "Éléments naturels",
                "types": {
                    "water": "Eau",
                    "coastline": "Côte",
                    "beach": "Plage",
                    "cliff": "Falaise",
                    "peak": "Sommet",
                    "volcano": "Volcan",
                    "cave_entrance": "Entrée de grotte",
                    "spring": "Source",
                    "tree": "Arbre",
                    "wood": "Bois",
                    "forest": "Forêt",
                    "grassland": "Prairie",
                    "wetland": "Zone humide",
                    "marsh": "Marais",
                    "rock": "Rocher",
                    "valley": "Vallée",
                    "bay": "Baie"
                }
            },
            "landuse": {
                "label": "Utilisation du sol",
                "types": {
                    "residential": "Résidentiel",
                    "commercial": "Commercial",
                    "industrial": "Industriel",
                    "retail": "Commerce de détail",
                    "education": "Éducation",
                    "military": "Militaire",
                    "quarry": "Carrière",
                    "railway": "Chemin de fer",
                    "port": "Port",
                    "airport": "Aéroport",
                    "forest": "Forêt",
                    "farmland": "Terre agricole",
                    "cemetery": "Cimetière"
                }
            },
            "leisure": {
                "label": "Loisirs et sport",
                "types": {
                    "park": "Parc",
                    "garden": "Jardin",
                    "playground": "Aire de jeux",
                    "sports_centre": "Centre sportif",
                    "stadium": "Stade",
                    "swimming_pool": "Piscine",
                    "swimming_pool_private": "Piscine privée",
                    "golf_course": "Terrain de golf",
                    "tennis": "Tennis",
                    "basketball": "Basketball",
                    "football": "Football",
                    "marina": "Marina",
                    "beach_resort": "Station balnéaire",
                    "theme_park": "Parc d'attractions",
                    "nature_reserve": "Réserve naturelle"
                }
            },
            "shop": {
                "label": "Commerces",
                "types": {
                    "supermarket": "Supermarché",
                    "convenience": "Épicerie",
                    "mall": "Centre commercial",
                    "bakery": "Boulangerie",
                    "butcher": "Boucherie",
                    "pharmacy": "Pharmacie",
                    "clothes": "Vêtements",
                    "shoes": "Chaussures",
                    "books": "Librairie",
                    "electronics": "Électronique",
                    "bicycle": "Vélo",
                    "car": "Automobile",
                    "fuel": "Carburant",
                    "hairdresser": "Coiffeur",
                    "florist": "Fleuriste"
                }
            },
            "tourism": {
                "label": "Tourisme",
                "types": {
                    "hotel": "Hôtel",
                    "motel": "Motel",
                    "guest_house": "Maison d'hôtes",
                    "hostel": "Auberge de jeunesse",
                    "camp_site": "Camping",
                    "attraction": "Attraction",
                    "museum": "Musée",
                    "gallery": "Galerie",
                    "zoo": "Zoo",
                    "viewpoint": "Point de vue",
                    "information": "Information touristique"
                }
            },
            "historic": {
                "label": "Sites historiques",
                "types": {
                    "monument": "Monument",
                    "memorial": "Mémorial",
                    "archaeological_site": "Site archéologique",
                    "castle": "Château",
                    "fort": "Fort",
                    "ruins": "Ruines",
                    "tower": "Tour",
                    "palace": "Palais"
                }
            },
            "military": {
                "label": "Sites militaires",
                "types": {
                    "airfield": "Terrain d'aviation militaire",
                    "bunker": "Bunker",
                    "barracks": "Caserne",
                    "naval_base": "Base navale",
                    "training_area": "Zone d'entraînement",
                    "checkpoint": "Poste de contrôle"
                }
            },
            "emergency": {
                "label": "Services d'urgence",
                "types": {
                    "ambulance_station": "Station d'ambulance",
                    "fire_hydrant": "Bouche d'incendie",
                    "defibrillator": "Défibrillateur",
                    "phone": "Téléphone d'urgence",
                    "siren": "Sirène"
                }
            },
            "railway": {
                "label": "Transport ferroviaire",
                "types": {
                    "station": "Gare",
                    "subway_station": "Station de métro",
                    "halt": "Halte",
                    "tram_stop": "Arrêt de tram",
                    "subway_entrance": "Entrée de métro",
                    "rail": "Rail",
                    "subway": "Métro",
                    "tram": "Tramway",
                    "light_rail": "Train léger",
                    "monorail": "Monorail",
                    "narrow_gauge": "Voie étroite",
                    "preserved": "Ligne préservée",
                    "funicular": "Funiculaire",
                    "miniature": "Train miniature",
                    "turntable": "Plaque tournante",
                    "roundhouse": "Rotonde",
                    "crossing": "Passage à niveau",
                    "level_crossing": "Passage à niveau",
                    "signal": "Signal",
                    "switch": "Aiguillage",
                    "railway_crossing": "Croisement ferroviaire",
                    "buffer_stop": "Butoir"
                }
            },
            "public_transport": {
                "label": "Transport public",
                "types": {
                    "stop_position": "Position d'arrêt",
                    "platform": "Quai",
                    "station": "Station",
                    "stop_area": "Zone d'arrêt"
                }
            }
        },
        "geographicZones": {
            "continent": {
                "Europe": { "query": "area[\"name:en\"=\"Europe\"];", "lat": 54.5260, "lon": 15.2551 },
                "Amérique du Nord": { "query": "area[\"name:en\"=\"North America\"];", "lat": 45.0, "lon": -100.0 },
                "Asie": { "query": "area[\"name:en\"=\"Asia\"];", "lat": 34.0479, "lon": 100.6197 },
                "Afrique": { "query": "area[\"name:en\"=\"Africa\"];", "lat": -8.7832, "lon": 34.5085 },
                "Amérique du Sud": { "query": "area[\"name:en\"=\"South America\"];", "lat": -8.7832, "lon": -55.4915 },
                "Océanie": { "query": "area[\"name:en\"=\"Oceania\"];", "lat": -25.2744, "lon": 133.7751 }
            },
            "country": {
                "France": { "query": "area[\"ISO3166-1\"=\"FR\"][admin_level=2];", "lat": 46.2276, "lon": 2.2137 },
                "Allemagne": { "query": "area[\"ISO3166-1\"=\"DE\"][admin_level=2];", "lat": 51.1657, "lon": 10.4515 },
                "Espagne": { "query": "area[\"ISO3166-1\"=\"ES\"][admin_level=2];", "lat": 40.4637, "lon": -3.7492 },
                "Italie": { "query": "area[\"ISO3166-1\"=\"IT\"][admin_level=2];", "lat": 41.8719, "lon": 12.5674 },
                "Royaume-Uni": { "query": "area[\"ISO3166-1\"=\"GB\"][admin_level=2];", "lat": 55.3781, "lon": -3.4360 },
                "Belgique": { "query": "area[\"ISO3166-1\"=\"BE\"][admin_level=2];", "lat": 50.5039, "lon": 4.4699 },
                "Suisse": { "query": "area[\"ISO3166-1\"=\"CH\"][admin_level=2];", "lat": 46.8182, "lon": 8.2275 },
                "États-Unis": { "query": "area[\"ISO3166-1\"=\"US\"][admin_level=2];", "lat": 39.8283, "lon": -98.5795 },
                "Canada": { "query": "area[\"ISO3166-1\"=\"CA\"][admin_level=2];", "lat": 56.1304, "lon": -106.3468 }
            },
            "region": {
                "Île-de-France": { "query": "area[\"name\"=\"Île-de-France\"][admin_level=4];", "lat": 48.8499, "lon": 2.6370 },
                "Provence-Alpes-Côte d'Azur": { "query": "area[\"name\"=\"Provence-Alpes-Côte d'Azur\"][admin_level=4];", "lat": 43.9352, "lon": 6.0679 },
                "Auvergne-Rhône-Alpes": { "query": "area[\"name\"=\"Auvergne-Rhône-Alpes\"][admin_level=4];", "lat": 45.7640, "lon": 4.8357 },
                "Nouvelle-Aquitaine": { "query": "area[\"name\"=\"Nouvelle-Aquitaine\"][admin_level=4];", "lat": 45.7640, "lon": 0.8357 },
                "Occitanie": { "query": "area[\"name\"=\"Occitanie\"][admin_level=4];", "lat": 43.6047, "lon": 1.4442 },
                "Hauts-de-France": { "query": "area[\"name\"=\"Hauts-de-France\"][admin_level=4];", "lat": 50.4801, "lon": 2.7931 },
                "Grand Est": { "query": "area[\"name\"=\"Grand Est\"][admin_level=4];", "lat": 48.7000, "lon": 6.2000 },
                "Pays de la Loire": { "query": "area[\"name\"=\"Pays de la Loire\"][admin_level=4];", "lat": 47.4630, "lon": -0.7516 },
                "Bretagne": { "query": "area[\"name\"=\"Bretagne\"][admin_level=4];", "lat": 48.2020, "lon": -2.9326 },
                "Normandie": { "query": "area[\"name\"=\"Normandie\"][admin_level=4];", "lat": 49.1829, "lon": 0.3707 }
            },
            "city": {
                "Paris": { "query": "area[\"name\"=\"Paris\"][admin_level=8];", "lat": 48.8566, "lon": 2.3522 },
                "Lyon": { "query": "area[\"name\"=\"Lyon\"][admin_level=8];", "lat": 45.7640, "lon": 4.8357 },
                "Marseille": { "query": "area[\"name\"=\"Marseille\"][admin_level=8];", "lat": 43.2965, "lon": 5.3698 },
                "Toulouse": { "query": "area[\"name\"=\"Toulouse\"][admin_level=8];", "lat": 43.6047, "lon": 1.4442 },
                "Nice": { "query": "area[\"name\"=\"Nice\"][admin_level=8];", "lat": 43.7102, "lon": 7.2620 },
                "Nantes": { "query": "area[\"name\"=\"Nantes\"][admin_level=8];", "lat": 47.2184, "lon": -1.5536 },
                "Strasbourg": { "query": "area[\"name\"=\"Strasbourg\"][admin_level=8];", "lat": 48.5734, "lon": 7.7521 },
                "Montpellier": { "query": "area[\"name\"=\"Montpellier\"][admin_level=8];", "lat": 43.6110, "lon": 3.8767 },
                "Bordeaux": { "query": "area[\"name\"=\"Bordeaux\"][admin_level=8];", "lat": 44.8378, "lon": -0.5792 },
                "Lille": { "query": "area[\"name\"=\"Lille\"][admin_level=8];", "lat": 50.6292, "lon": 3.0573 }
            }
        },
        "defaultLocation": {
            "lat": 48.8566,
            "lon": 2.3522,
            "name": "Paris, France"
        },
        "overpassServers": [
            "https://overpass-api.de/api/interpreter",
            "https://overpass.kumi.systems/api/interpreter",
            "https://overpass.openstreetmap.ru/api/interpreter"
        ]
    };
}

// Initialiser la carte Leaflet
function initializeMap() {
    try {
        const defaultLoc = config.defaultLocation;
        map = L.map('map').setView([defaultLoc.lat, defaultLoc.lon], 13);
        
        // Ajouter les tuiles OpenStreetMap
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '© OpenStreetMap contributors'
        }).addTo(map);
        
        // Rayons de distance (sous les pastilles), puis pastilles
        circlesLayer = L.layerGroup().addTo(map);
        markersLayer = L.layerGroup().addTo(map);
        
        console.log('Carte initialisée avec succès');
    } catch (error) {
        console.error('Erreur lors de l\'initialisation de la carte:', error);
        showError('Erreur lors de l\'initialisation de la carte');
    }
}

// Initialiser tous les événements
function initializeEventListeners() {
    const form = document.getElementById('searchForm');
    const addComplementBtn = document.getElementById('addComplement');
    const clearAllBtn = document.getElementById('clearAll');
    const copyQueryBtn = document.getElementById('copyQuery');
    
    // Événements du formulaire
    form.addEventListener('submit', handleFormSubmit);
    form.addEventListener('change', handleFormChange);
    form.addEventListener('input', handleFormChange);
    
    // Boutons de contrôle
    addComplementBtn.addEventListener('click', addComplement);
    clearAllBtn.addEventListener('click', clearAllConditions);
    copyQueryBtn.addEventListener('click', copyQueryToClipboard);
    
        // Initialiser l'interface après un délai
        setTimeout(() => {
            initializeBboxControls();
            initializeAddressSearch();
        }, 100);
}

// Gérer les changements dans le formulaire
function handleFormChange(event) {
    if (event.target.classList.contains('category')) {
        updateTypesContainer(event.target);
    } else if (event.target.classList.contains('name-mode')) {
        updateNameInput(event.target);
    }
}

// Mettre à jour le container des types avec cases à cocher
function updateTypesContainer(categorySelect) {
    const typesContainer = categorySelect.closest('.condition-fields').querySelector('.types-container');
    if (!typesContainer) return;
    
    const selectedCategory = categorySelect.value;
    
    // Vider le container
    typesContainer.innerHTML = '';
    
    if (!selectedCategory || !config.categories[selectedCategory]) {
        typesContainer.innerHTML = '<p class="no-types">Sélectionnez d\'abord une catégorie</p>';
        typesContainer.classList.add('empty');
        return;
    }
    
    typesContainer.classList.remove('empty');
    const types = config.categories[selectedCategory].types;
    
    // Générer un ID unique basé sur le contexte
    let uniqueId;
    if (categorySelect.closest('.main-search')) {
        uniqueId = 'main';
    } else if (categorySelect.closest('.complement-item')) {
        const complementItem = categorySelect.closest('.complement-item');
        uniqueId = complementItem.id.replace('complement', 'comp');
    } else {
        uniqueId = 'default';
    }
    
    Object.keys(types).forEach(typeKey => {
        const checkboxDiv = document.createElement('div');
        checkboxDiv.className = 'type-checkbox';
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.id = `type_${uniqueId}_${typeKey}`;
        checkbox.value = typeKey;
        checkbox.name = `types_${uniqueId}`;
        
        const label = document.createElement('label');
        label.htmlFor = checkbox.id;
        label.textContent = `${types[typeKey]} (${formatFilter(getTypeFilter(selectedCategory, typeKey))})`;
        
        // Autres formes d'enregistrement cherchées avec l'option « équivalents »
        const equivalents = getTypeEquivalents(selectedCategory, typeKey);
        if (equivalents.length > 0) {
            const eq = document.createElement('span');
            eq.className = 'type-eq';
            eq.textContent = ` ou ${equivalents.map(formatFilter).join(' ou ')}`;
            label.appendChild(eq);
        }
        
        checkboxDiv.appendChild(checkbox);
        checkboxDiv.appendChild(label);
        typesContainer.appendChild(checkboxDiv);
    });
}

// Mettre à jour l'input de nom selon le mode sélectionné
function updateNameInput(nameModeSelect) {
    const nameInput = nameModeSelect.parentElement.querySelector('.name');
    if (!nameInput) return;
    
    const mode = nameModeSelect.value;
    
    if (mode === '') {
        nameInput.disabled = true;
        nameInput.value = '';
        nameInput.placeholder = 'Texte à rechercher';
    } else {
        nameInput.disabled = false;
        switch (mode) {
            case 'exact':
                nameInput.placeholder = 'Nom exact à rechercher';
                break;
            case 'contains':
                nameInput.placeholder = 'Texte contenu dans le nom';
                break;
            case 'starts':
                nameInput.placeholder = 'Début du nom';
                break;
        }
    }
}

// Peupler un select de catégorie spécifique
function populateCategorySelect(categorySelect) {
    categorySelect.innerHTML = '<option value="">Sélectionner une catégorie</option>';
    
    Object.keys(config.categories).forEach(categoryKey => {
        const category = config.categories[categoryKey];
        const option = document.createElement('option');
        option.value = categoryKey;
        option.textContent = category.label;
        categorySelect.appendChild(option);
    });
}

// Effacer le formulaire et les résultats (la zone dessinée est conservée)
function clearAllConditions() {
    const mainSearch = document.querySelector('.main-search');
    const categorySelect = mainSearch.querySelector('.category');
    categorySelect.value = '';
    updateTypesContainer(categorySelect);
    
    const nameMode = mainSearch.querySelector('.name-mode');
    nameMode.value = '';
    updateNameInput(nameMode);
    
    // Supprimer tous les compléments
    document.getElementById('complementsContainer').innerHTML = '';
    complementCount = 0;
    
    clearResults();
    hideResultsList();
    document.getElementById('queryDisplay').textContent = '';
}

// Gérer la soumission du formulaire
async function handleFormSubmit(event) {
    event.preventDefault();
    
    try {
        showLoading(true);
        
        // Construire la requête à partir des critères
        const searchData = collectMainSearchAndComplements();
        const query = buildNewStyleQuery(searchData);
        lastSearch = searchData;
        
        // Afficher la requête
        document.getElementById('queryDisplay').textContent = query;
        
        // Exécuter la recherche
        const results = await executeOverpassQuery(query);
        
        // Afficher les résultats
        displayResults(results);
        
        // Préparer les exports
        prepareExports();
        
        // Résultats partiels : prévenir l'utilisateur
        if (results.warning) showError(results.warning, 15000);
        
    } catch (error) {
        console.error('Erreur lors de la recherche:', error);
        // Ne pas laisser affichés les résultats d'une recherche précédente
        clearResults();
        hideResultsList();
        showError('Erreur lors de la recherche : ' + error.message, 15000);
    } finally {
        showLoading(false);
    }
}

// Afficher l'URL de l'API Overpass et son état dans l'interface
function setApiInfo(url, status, state) {
    const urlEl = document.getElementById('apiUrl');
    const statusEl = document.getElementById('apiStatus');
    if (urlEl) urlEl.textContent = url;
    if (statusEl) {
        statusEl.textContent = status ? `(${status})` : '';
        statusEl.className = `api-status${state ? ' api-status-' + state : ''}`;
    }
}

// Nom court d'un serveur (pour les messages)
function serverHost(url) {
    try { return new URL(url).host; } catch (e) { return url; }
}

// Extraire le message d'erreur d'une page HTML renvoyée par Overpass
function extractOverpassHtmlError(text) {
    const match = text.match(/<strong[^>]*>\s*Error\s*<\/strong>\s*:?\s*([\s\S]*?)<\/p>/i);
    if (!match) return '';
    const message = match[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    return message.length > 80 ? message.slice(0, 80) + '…' : message;
}

// Traduire une remarque d'erreur Overpass en message clair
function explainOverpassRemark(remark) {
    if (/timed out|timeout/i.test(remark)) {
        return 'la requête a dépassé le temps limite (25 s). Réduisez la zone, le nombre de types ou les distances, puis réessayez';
    }
    if (/out of memory|memory/i.test(remark)) {
        return 'la requête demande trop de mémoire au serveur. Réduisez la zone ou le nombre de types';
    }
    return remark;
}

// Exécuter la requête Overpass (bascule sur le serveur suivant en cas d'échec)
async function executeOverpassQuery(query) {
    const servers = config.overpassServers || ['https://overpass-api.de/api/interpreter'];
    const failures = []; // serveurs qui n'ont pas répondu correctement, avec la raison
    const failureText = () => failures.length ? ` ; ${failures.map(f => `${f.host} : ${f.reason}`).join(' ; ')}` : '';

    for (let i = 0; i < servers.length; i++) {
        const serverUrl = servers[i];
        const role = i === 0 ? 'serveur principal' : `serveur de secours ${i}`;
        let text;

        try {
            console.log(`Tentative de requête sur ${serverUrl}`);
            setApiInfo(serverUrl, `requête en cours, ${role}${failureText()}`, 'pending');

            const response = await fetch(serverUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: `data=${encodeURIComponent(query)}`
            });
            text = await response.text();

            if (!response.ok) {
                const detail = extractOverpassHtmlError(text);
                const reason = response.status === 429 ? 'trop de requêtes (HTTP 429)'
                    : response.status === 504 ? 'serveur surchargé (HTTP 504)'
                    : `HTTP ${response.status}`;
                throw new Error(detail ? `${reason} : ${detail}` : reason);
            }
        } catch (error) {
            console.warn(`Échec sur ${serverUrl}:`, error);
            failures.push({ host: serverHost(serverUrl), reason: error.message === 'Failed to fetch' ? 'injoignable' : error.message });
            continue;
        }

        // Réponse 200 mais pas du JSON : page d'erreur HTML (serveur en panne)
        let data;
        try {
            data = JSON.parse(text);
        } catch (e) {
            const detail = extractOverpassHtmlError(text);
            failures.push({ host: serverHost(serverUrl), reason: `en panne${detail ? ` (${detail})` : ''}` });
            console.warn(`Réponse non JSON sur ${serverUrl}`, detail);
            continue;
        }

        if (!Array.isArray(data.elements)) {
            failures.push({ host: serverHost(serverUrl), reason: 'réponse invalide' });
            continue;
        }

        // Erreur d'exécution signalée par Overpass dans le champ "remark"
        const remark = data.remark || '';
        if (/error|timed out|out of memory/i.test(remark)) {
            const hasData = data.elements.some(e => e.type !== 'role_marker');
            if (!hasData) {
                setApiInfo(serverUrl, `erreur Overpass, ${role}${failureText()}`, 'error');
                throw new Error(`Overpass n'a pas pu exécuter la requête : ${explainOverpassRemark(remark)}. (Message du serveur : ${remark})`);
            }
            data.warning = `Résultats incomplets : ${explainOverpassRemark(remark)}.`;
        }

        console.log(`Requête réussie sur ${serverUrl}, ${data.elements.length} éléments`);
        setApiInfo(serverUrl, `a répondu, ${role}${failureText()}`, data.warning ? 'pending' : 'ok');
        return data;
    }

    setApiInfo(servers.join(' , '), `aucun serveur n'a répondu${failureText()}`, 'error');
    throw new Error(`Aucun serveur Overpass n'a répondu${failureText()}`);
}

// Couleurs des pastilles par rôle
const ROLE_COLORS = {
    main: '#1e6fd9',        // Résultats principaux : bleu
    complement1: '#2e9e44', // Complément 1 : vert
    complement2: '#f08c00', // Complément 2 : orange
    complement3: '#d6336c', // Complément 3 : rouge
    complement4: '#7b4fd6', // Complément 4 : violet
    complement5: '#e6b800'  // Complément 5 : jaune
};

// Types dont le tag OSM réel diffère de « catégorie=type »
// (clé "catégorie/type" -> filtre Overpass utilisé à la place)
const TYPE_FILTERS = {
    'amenity/church': '["amenity"="place_of_worship"]["religion"="christian"]',
    'amenity/mosque': '["amenity"="place_of_worship"]["religion"="muslim"]',
    'highway/bridge': '["highway"]["bridge"]["bridge"!="no"]',
    'highway/tunnel': '["highway"]["tunnel"]["tunnel"!="no"]',
    'shop/pharmacy': '["amenity"="pharmacy"]',
    'landuse/airport': '["aeroway"="aerodrome"]',
    'building/apartment': '["building"="apartments"]',
    'leisure/tennis': '["leisure"="pitch"]["sport"="tennis"]',
    'leisure/basketball': '["leisure"="pitch"]["sport"="basketball"]',
    'leisure/football': '["leisure"="pitch"]["sport"="soccer"]',
    'leisure/swimming_pool_private': '["leisure"="swimming_pool"]["access"="private"]',
    'natural/forest': '["landuse"="forest"]',
    'railway/station': '["railway"="station"]["station"!="subway"]',
    'railway/subway_station': '["railway"="station"]["station"="subway"]'
};

// Autres façons d'enregistrer le même lieu dans OSM (option « équivalents »)
const TYPE_EQUIVALENTS = {
    'tourism/hotel': ['["building"="hotel"]'],
    'building/hotel': ['["tourism"="hotel"]'],
    'amenity/school': ['["building"="school"]'],
    'building/school': ['["amenity"="school"]'],
    'amenity/university': ['["building"="university"]'],
    'building/university': ['["amenity"="university"]'],
    'amenity/hospital': ['["building"="hospital"]'],
    'building/hospital': ['["amenity"="hospital"]'],
    'amenity/fire_station': ['["building"="fire_station"]'],
    'building/fire_station': ['["amenity"="fire_station"]'],
    'amenity/police': ['["building"="police"]'],
    'building/police': ['["amenity"="police"]'],
    'amenity/library': ['["building"="library"]'],
    'building/library': ['["amenity"="library"]'],
    'amenity/cinema': ['["building"="cinema"]'],
    'building/cinema': ['["amenity"="cinema"]'],
    'amenity/theatre': ['["building"="theatre"]'],
    'building/theatre': ['["amenity"="theatre"]'],
    'amenity/church': ['["building"~"^(church|cathedral|chapel)$"]'],
    'building/church': ['["amenity"="place_of_worship"]["religion"="christian"]'],
    'amenity/mosque': ['["building"="mosque"]'],
    'building/mosque': ['["amenity"="place_of_worship"]["religion"="muslim"]'],
    'tourism/museum': ['["building"="museum"]'],
    'building/museum': ['["tourism"="museum"]'],
    'leisure/stadium': ['["building"="stadium"]'],
    'building/stadium': ['["leisure"="stadium"]'],
    'railway/station': ['["building"="train_station"]'],
    'building/train_station': ['["railway"="station"]["station"!="subway"]'],
    'railway/subway_station': ['["public_transport"="station"]["subway"="yes"]'],
    'military/barracks': ['["building"="barracks"]'],
    'natural/forest': ['["natural"="wood"]']
};

// Filtre Overpass principal d'un type
function getTypeFilter(category, type) {
    return TYPE_FILTERS[`${category}/${type}`] || `["${category}"="${type}"]`;
}

// Filtres équivalents d'un type (vide si aucun)
function getTypeEquivalents(category, type) {
    return TYPE_EQUIVALENTS[`${category}/${type}`] || [];
}

// Filtre Overpass lisible : ["a"="b"]["c"!="d"] -> a=b + c≠d
function formatFilter(filter) {
    return filter
        .replace(/^\[|\]$/g, '')
        .split('][')
        .map(part => part
            .replace(/"/g, '')
            .replace('!=', '≠')
            .replace('~^(', '=').replace(')$', '').replace(/\|/g, '/'))
        .join(' + ');
}

// Échapper un texte avant de l'insérer dans du HTML
function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Échapper un texte pour une chaîne Overpass entre guillemets
function escapeOverpassString(value) {
    return String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

// Échapper les caractères spéciaux d'une expression régulière
function escapeRegex(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Libellé court d'un critère : types choisis, sinon catégorie
function getShortDescription(search) {
    if (!search) return '';
    const cat = config.categories[search.category];
    if (search.types && search.types.length > 0) {
        return search.types.map(t => cat?.types[t] || t).join(', ');
    }
    return cat?.label || search.category;
}

// Libellé d'un rôle (principal ou complément N) d'après la dernière recherche
function getRoleLabel(role) {
    if (!lastSearch) return role;
    if (role === 'main') return getShortDescription(lastSearch.mainSearch);
    const index = parseInt(role.replace('complement', ''), 10) - 1;
    return getShortDescription(lastSearch.complements[index]) || `Complément ${index + 1}`;
}

// Distance en mètres entre deux éléments affichés (centre à centre)
function distanceBetween(a, b) {
    return map.distance([a.calculatedLat, a.calculatedLon], [b.calculatedLat, b.calculatedLon]);
}

// Afficher les résultats sur la carte
function displayResults(data) {
    clearMapLayers();

    const elements = data.elements || [];
    const validElements = [];
    const bounds = [];

    // Le rôle est donné par les marqueurs "role_marker" insérés dans la requête
    let currentRole = 'main';
    const seen = new Set();

    elements.forEach(element => {
        if (element.type === 'role_marker') {
            currentRole = (element.tags && element.tags.role) || 'main';
            return;
        }

        // Un même élément peut sortir dans plusieurs jeux : garder le premier rôle
        const key = `${element.type}/${element.id}`;
        if (seen.has(key)) return;
        seen.add(key);

        // Coordonnées : nodes directement, ways/relations via le centre (out center)
        let lat, lon;
        if (element.type === 'node') {
            lat = element.lat;
            lon = element.lon;
        } else if (element.center) {
            lat = element.center.lat;
            lon = element.center.lon;
        }
        if (lat === undefined || lon === undefined) return;

        element.calculatedLat = lat;
        element.calculatedLon = lon;
        element.elementType = currentRole;
        validElements.push(element);
        bounds.push([lat, lon]);
    });

    // Résultats principaux d'abord, puis compléments dans l'ordre (cohérence des index de zoom)
    const roleOrder = role => role === 'main' ? 0 : parseInt(role.replace('complement', ''), 10);
    validElements.sort((a, b) => roleOrder(a.elementType) - roleOrder(b.elementType));
    validElements.forEach((el, i) => { el.resultIndex = i; });

    // Distance du complément le plus proche, pour chaque résultat principal
    computeNearestDistances(validElements);

    // Rayons de distance autour des compléments
    validElements.filter(el => el.elementType !== 'main').forEach(el => {
        const index = parseInt(el.elementType.replace('complement', ''), 10) - 1;
        const complement = lastSearch && lastSearch.complements[index];
        if (!complement) return;
        circlesLayer.addLayer(L.circle([el.calculatedLat, el.calculatedLon], {
            radius: complement.distance,
            color: ROLE_COLORS[el.elementType],
            weight: 1,
            dashArray: '4 4',
            fillOpacity: 0.06,
            interactive: false
        }));
    });

    // Pastilles
    validElements.forEach(element => {
        const role = element.elementType;
        const markerColor = ROLE_COLORS[role] || ROLE_COLORS.main;
        const marker = L.circleMarker([element.calculatedLat, element.calculatedLon], {
            radius: role === 'main' ? 8 : 6,
            color: '#ffffff',
            weight: 2,
            fillColor: markerColor,
            fillOpacity: 0.95
        });

        marker.bindPopup(buildPopupContent(element));
        marker.elementData = element;

        // Clic droit : ouvrir OSM
        marker.on('contextmenu', () => {
            window.open(`https://www.openstreetmap.org/?mlat=${element.calculatedLat}&mlon=${element.calculatedLon}&zoom=18`, '_blank');
        });

        markersLayer.addLayer(marker);
    });

    // Résultats nettoyés : ce sont eux qui sont exportés
    currentResults = validElements;

    // Nombre de résultats avec répartition par rôle
    const resultsCount = document.getElementById('resultsCount');
    resultsCount.innerHTML = `${validElements.length} résultat(s) trouvé(s)<br><small>${getResultsBreakdown(validElements)}</small>`;
    resultsCount.style.display = 'block';

    if (validElements.length === 0) {
        showError('Aucun résultat trouvé pour cette recherche');
        hideResultsList();
        return;
    }

    updateLegend();
    map.fitBounds(bounds, { padding: [20, 20] });
    populateResultsList(validElements);
}

// Pour chaque résultat principal : distance au plus proche élément de chaque complément
function computeNearestDistances(elements) {
    const mains = elements.filter(el => el.elementType === 'main');
    const complementCountInSearch = lastSearch ? lastSearch.complements.length : 0;

    mains.forEach(main => {
        main.nearest = [];
        for (let i = 0; i < complementCountInSearch; i++) {
            const role = `complement${i + 1}`;
            let best = null;
            elements.forEach(el => {
                if (el.elementType !== role) return;
                const d = distanceBetween(main, el);
                if (!best || d < best.distance) best = { distance: d, name: el.tags?.name || '' };
            });
            main.nearest.push({ role, label: getRoleLabel(role), ...(best || { distance: null, name: '' }) });
        }
    });
}

// Vérifier qu'un élément OSM correspond à un filtre Overpass simple
function matchesFilter(tags, filter) {
    const parts = [...filter.matchAll(/\["([^"]+)"(?:(!=|=|~)"([^"]*)")?\]/g)];
    return parts.length > 0 && parts.every(([, key, op, value]) => {
        const tag = tags[key];
        if (!op) return tag !== undefined;
        if (op === '=') return tag === value;
        if (op === '!=') return tag !== value;
        return tag !== undefined && new RegExp(value).test(tag);
    });
}

// Identifier ce qu'est un élément d'après les critères de son rôle
// (reconnaît les tags corrigés et les équivalents, ex. station de métro, église)
function identifyElement(element) {
    const tags = element.tags || {};
    const role = element.elementType;
    let search = null;
    if (lastSearch) {
        search = role === 'main'
            ? lastSearch.mainSearch
            : lastSearch.complements[parseInt(String(role).replace('complement', ''), 10) - 1];
    }
    if (search && search.types && search.types.length > 0) {
        for (const type of search.types) {
            const filters = [getTypeFilter(search.category, type), ...getTypeEquivalents(search.category, type)];
            const matched = filters.find(f => matchesFilter(tags, f));
            if (matched) {
                return {
                    category: search.category,
                    type,
                    label: config.categories[search.category]?.types[type] || type,
                    tagText: formatFilter(matched)
                };
            }
        }
    }
    // Par défaut : première catégorie connue présente dans les tags
    const category = Object.keys(tags).find(key => config.categories[key]) || '';
    const type = tags[category] || '';
    return {
        category,
        type,
        label: config.categories[category]?.types[type] || type || 'Non spécifié',
        tagText: category ? `${category}=${type}` : ''
    };
}

// Contenu du popup d'un élément (texte OSM échappé)
function buildPopupContent(element) {
    const tags = element.tags || {};
    const role = element.elementType;
    const lat = element.calculatedLat;
    const lon = element.calculatedLon;
    const identity = identifyElement(element);
    const color = ROLE_COLORS[role] || ROLE_COLORS.main;

    let distancesHtml = '';
    if (role === 'main' && element.nearest && element.nearest.length > 0) {
        const items = element.nearest.map(n => {
            const dot = `<span class="role-dot" style="background:${ROLE_COLORS[n.role]}"></span>`;
            const value = n.distance === null
                ? 'aucun à proximité'
                : `≈ ${Math.round(n.distance)} m${n.name ? ` (${escapeHtml(n.name)})` : ''}`;
            return `<li>${dot}${escapeHtml(n.label)} : ${value}</li>`;
        }).join('');
        distancesHtml = `
            <p style="margin-bottom: 2px;"><strong>Plus proches :</strong></p>
            <ul class="popup-distances">${items}</ul>
            <p class="popup-note">Distances mesurées entre centres.</p>`;
    }

    return `
        <div>
            <h4>${escapeHtml(tags.name || 'Sans nom')}</h4>
            <p><strong>Type :</strong> ${escapeHtml(identity.label)}</p>
            <p><strong>Tag OSM :</strong> ${escapeHtml(identity.tagText || 'Inconnu')}</p>
            <p><strong>Rôle :</strong> <span style="color: ${color}; font-weight: bold;">${escapeHtml(getElementTypeLabel(role))}</span></p>
            ${distancesHtml}
            <p><strong>Coordonnées :</strong> ${lat.toFixed(6)}, ${lon.toFixed(6)}</p>
            <div style="margin-top: 10px;">
                <a href="https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}&zoom=18" target="_blank" rel="noopener" style="margin-right: 10px;">
                    <i class="fas fa-map"></i> Voir sur OSM
                </a>
                <a href="https://www.google.com/maps/@${lat},${lon},18z" target="_blank" rel="noopener">
                    <i class="fas fa-street-view"></i> Street View
                </a>
            </div>
        </div>
    `;
}

// Effacer pastilles, rayons et légende
function clearMapLayers() {
    if (markersLayer) markersLayer.clearLayers();
    if (circlesLayer) circlesLayer.clearLayers();
    if (legendControl) {
        legendControl.remove();
        legendControl = null;
    }
}

// Légende des couleurs (en bas à droite de la carte)
function updateLegend() {
    if (legendControl) legendControl.remove();
    if (!lastSearch) return;

    legendControl = L.control({ position: 'bottomright' });
    legendControl.onAdd = () => {
        const div = L.DomUtil.create('div', 'map-legend');
        let html = `<div class="legend-row"><span class="role-dot" style="background:${ROLE_COLORS.main}"></span>${escapeHtml(getRoleLabel('main'))}</div>`;
        lastSearch.complements.forEach((c, i) => {
            const role = `complement${i + 1}`;
            const op = i === 0 ? '' : `<span class="legend-op">${c.operator === 'OR' ? 'OU' : 'ET'}</span>`;
            html += `<div class="legend-row">${op}<span class="role-dot" style="background:${ROLE_COLORS[role]}"></span>${escapeHtml(getRoleLabel(role))} ≤ ${c.distance} m</div>`;
        });
        if (lastSearch.complements.length > 0) {
            html += `<label class="legend-toggle"><input type="checkbox" checked> Rayons de distance</label>`;
        }
        div.innerHTML = html;

        const toggle = div.querySelector('.legend-toggle input');
        if (toggle) {
            toggle.addEventListener('change', () => {
                if (toggle.checked) map.addLayer(circlesLayer);
                else map.removeLayer(circlesLayer);
            });
        }
        L.DomEvent.disableClickPropagation(div);
        return div;
    };
    legendControl.addTo(map);

    // Rayons visibles par défaut à chaque nouvelle recherche
    if (!map.hasLayer(circlesLayer)) map.addLayer(circlesLayer);
}

// Obtenir le libellé du rôle d'un élément
function getElementTypeLabel(elementType) {
    if (elementType === 'main') return `Résultat : ${getRoleLabel('main')}`;
    const n = parseInt(String(elementType).replace('complement', ''), 10);
    return `Complément ${n} : ${getRoleLabel(elementType)}`;
}

// Obtenir la répartition des résultats par rôle
function getResultsBreakdown(elements) {
    const breakdown = {};
    elements.forEach(element => {
        const type = element.elementType || 'main';
        breakdown[type] = (breakdown[type] || 0) + 1;
    });

    return Object.keys(breakdown)
        .sort((a, b) => (a === 'main' ? -1 : b === 'main' ? 1 : a.localeCompare(b)))
        .map(role => `<span class="role-dot" style="background:${ROLE_COLORS[role]}"></span>${breakdown[role]} ${escapeHtml(getRoleLabel(role))}`)
        .join(' &nbsp;•&nbsp; ');
}

// Obtenir le libellé du type d'élément
// Obtenir la répartition des résultats par type
// Peupler la liste des résultats avec séparation
function populateResultsList(elements) {
    const resultsListContainer = document.getElementById('resultsListContainer');
    const mainResultsTableBody = document.getElementById('mainResultsTableBody');
    const complementResultsTableBody = document.getElementById('complementResultsTableBody');
    const complementResultsSection = document.getElementById('complementResultsSection');
    
    if (!resultsListContainer || !mainResultsTableBody || !complementResultsTableBody) return;
    
    // Vider les tables existantes
    mainResultsTableBody.innerHTML = '';
    complementResultsTableBody.innerHTML = '';
    
    // Séparer les éléments principaux des compléments
    const mainElements = elements.filter(element => element.elementType === 'main');
    const complementElements = elements.filter(element => element.elementType !== 'main');
    
    // Peupler la table des résultats principaux
    mainElements.forEach((element, index) => {
        const row = createResultRow(element, index, false);
        mainResultsTableBody.appendChild(row);
    });
    
    // Peupler la table des compléments si il y en a
    if (complementElements.length > 0) {
        complementElements.forEach((element, index) => {
            const globalIndex = mainElements.length + index; // Index global pour le zoom
            const row = createResultRow(element, globalIndex, true);
            complementResultsTableBody.appendChild(row);
        });
        
        // Afficher la section des compléments
        complementResultsSection.style.display = 'block';
    } else {
        // Masquer la section des compléments
        complementResultsSection.style.display = 'none';
    }
    
    // Afficher la liste
    resultsListContainer.style.display = 'block';
    
    // Stocker les éléments pour les fonctions de zoom
    window.currentValidElements = elements;
}

// Créer une ligne de résultat (texte OSM échappé)
function createResultRow(element, index, isComplement) {
    const tags = element.tags || {};
    const name = escapeHtml(tags.name || 'Sans nom');
    const identity = identifyElement(element);
    const typeLabel = escapeHtml(identity.label);
    const dot = `<span class="role-dot" style="background:${ROLE_COLORS[element.elementType] || ROLE_COLORS.main}"></span>`;

    const lat = element.calculatedLat;
    const lon = element.calculatedLon;

    const row = document.createElement('tr');
    row.dataset.elementId = element.id;
    row.dataset.resultIndex = index;

    let rowContent = '';

    // Colonne "Rôle" pour les compléments
    if (isComplement) {
        rowContent += `
            <td>
                <div class="result-role">${dot}${escapeHtml(getRoleLabel(element.elementType))}</div>
            </td>
        `;
    }

    rowContent += `
        <td>
            <div class="result-name" title="${name}">${isComplement ? '' : dot}${name}</div>
        </td>
        <td>
            <div class="result-type">${typeLabel}</div>
        </td>
        <td>
            <div class="result-category">${escapeHtml(identity.tagText || 'Inconnu')}</div>
        </td>
        <td>
            <div class="result-coords">${lat.toFixed(6)}, ${lon.toFixed(6)}</div>
        </td>
        <td>
            <div class="result-actions">
                <button class="zoom-btn" title="Zoomer sur la carte">
                    <i class="fas fa-search-plus"></i>
                </button>
                <a href="https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}&zoom=18" target="_blank" rel="noopener" class="external-link" title="Voir sur OSM">
                    <i class="fas fa-external-link-alt"></i>
                </a>
            </div>
        </td>
    `;

    row.innerHTML = rowContent;

    // Clic sur la ligne (ou sur la loupe) : zoomer
    row.addEventListener('click', function(event) {
        if (event.target.closest('.external-link')) return;
        selectResultRow(this);
        zoomToResult(index);
    });

    return row;
}

// Zoomer sur un résultat spécifique
function zoomToResult(resultIndex) {
    if (!window.currentValidElements || !window.currentValidElements[resultIndex]) return;
    
    const element = window.currentValidElements[resultIndex];
    const lat = element.calculatedLat;
    const lon = element.calculatedLon;
    
    if (!lat || !lon) return;
    
    // Zoomer sur l'élément
    map.setView([lat, lon], 18);
    
    // Trouver et ouvrir le popup du marqueur correspondant
    markersLayer.eachLayer(marker => {
        if (marker.elementData && marker.elementData.id === element.id && marker.elementData.type === element.type) {
            marker.openPopup();
            
            // Effet visuel temporaire : agrandir la pastille
            const originalRadius = marker.getRadius();
            marker.setStyle({ color: '#000000', weight: 3 });
            marker.setRadius(originalRadius + 4);
            marker.bringToFront();
            
            setTimeout(() => {
                marker.setStyle({ color: '#ffffff', weight: 2 });
                marker.setRadius(originalRadius);
            }, 2000);
        }
    });
    
    // Sélectionner la ligne correspondante dans la table
    const rows = document.querySelectorAll('#resultsTable tbody tr');
    rows.forEach(row => {
        if (parseInt(row.dataset.resultIndex) === resultIndex) {
            selectResultRow(row);
        }
    });
    
    showSuccess(`Zoom sur : ${element.tags?.name || 'Élément sélectionné'}`);
}

// Sélectionner une ligne de résultat
function selectResultRow(row) {
    // Désélectionner toutes les autres lignes dans toutes les tables
    const allRows = document.querySelectorAll('#mainResultsTable tbody tr, #complementResultsTable tbody tr');
    allRows.forEach(r => r.classList.remove('selected'));
    
    // Sélectionner la ligne cliquée
    row.classList.add('selected');
    
    // Faire défiler pour s'assurer que la ligne est visible
    row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Masquer la liste des résultats
function hideResultsList() {
    const resultsListContainer = document.getElementById('resultsListContainer');
    if (resultsListContainer) {
        resultsListContainer.style.display = 'none';
    }
    
    // Nettoyer les données
    window.currentValidElements = null;
}

// Préparer les exports (à partir des résultats nettoyés et classés par rôle)
function prepareExports() {
    const downloadReportBtn = document.getElementById('downloadReport');
    const downloadCSVBtn = document.getElementById('downloadCSV');

    // Supprimer les anciens événements
    downloadReportBtn.replaceWith(downloadReportBtn.cloneNode(true));
    downloadCSVBtn.replaceWith(downloadCSVBtn.cloneNode(true));

    const newDownloadReportBtn = document.getElementById('downloadReport');
    const newDownloadCSVBtn = document.getElementById('downloadCSV');

    const elements = currentResults.slice();
    newDownloadReportBtn.addEventListener('click', () => exportJSON(elements));
    newDownloadCSVBtn.addEventListener('click', () => exportCSV(elements));

    const visible = elements.length > 0 ? 'inline-flex' : 'none';
    newDownloadReportBtn.style.display = visible;
    newDownloadCSVBtn.style.display = visible;
}

// Texte des distances les plus proches d'un résultat principal
function formatNearest(element) {
    if (!element.nearest) return '';
    return element.nearest
        .map(n => `${n.label} : ${n.distance === null ? 'aucun' : Math.round(n.distance) + ' m'}`)
        .join(' ; ');
}

// Télécharger un contenu sous forme de fichier
function downloadFile(content, mimeType, fileName) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// Exporter en JSON
function exportJSON(elements) {
    const jsonReport = {
        application: `OSINTMap v${APP_VERSION}`,
        overpassServer: document.getElementById('apiUrl')?.textContent || '',
        timestamp: new Date().toISOString(),
        query: document.getElementById('queryDisplay').textContent,
        criteria: lastSearch,
        resultsCount: elements.length,
        boundingBox: boundingBox,
        elements: elements.map(el => ({
            role: el.elementType,
            roleLabel: getRoleLabel(el.elementType),
            osmType: el.type,
            id: el.id,
            lat: el.calculatedLat,
            lon: el.calculatedLon,
            nearest: el.nearest ? el.nearest.map(n => ({
                role: n.role,
                label: n.label,
                distanceMeters: n.distance === null ? null : Math.round(n.distance),
                name: n.name
            })) : undefined,
            tags: el.tags || {}
        }))
    };

    const date = new Date().toISOString().split('T')[0];
    downloadFile(JSON.stringify(jsonReport, null, 2), 'application/json', `osint-report-${date}.json`);
    showSuccess('Rapport JSON téléchargé avec succès');
}

// Exporter en CSV
function exportCSV(elements) {
    const date = new Date().toISOString().split('T')[0];
    // BOM UTF-8 : accents corrects à l'ouverture dans Excel
    downloadFile('﻿' + generateCSV(elements), 'text/csv;charset=utf-8;', `osint-results-${date}.csv`);
    showSuccess('Fichier CSV téléchargé avec succès');
}

// Mettre une valeur au format cellule CSV
function csvCell(value) {
    const text = String(value ?? '');
    return /[",\n\r;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

// Générer le contenu CSV
function generateCSV(elements) {
    const headers = ['Rôle', 'Libellé du rôle', 'ID', 'Type OSM', 'Nom', 'Type', 'Tag OSM', 'Latitude', 'Longitude', 'Plus proches (entre centres)', 'Tags'];
    const lines = [headers.map(csvCell).join(',')];

    elements.forEach(element => {
        const tags = element.tags || {};
        const identity = identifyElement(element);
        lines.push([
            element.elementType,
            getRoleLabel(element.elementType),
            element.id,
            element.type,
            tags.name || '',
            identity.label,
            identity.tagText,
            element.calculatedLat,
            element.calculatedLon,
            formatNearest(element),
            JSON.stringify(tags)
        ].map(csvCell).join(','));
    });

    return lines.join('\n') + '\n';
}

// Copier la requête dans le presse-papiers
async function copyQueryToClipboard() {
    const query = document.getElementById('queryDisplay').textContent;
    
    if (!query.trim()) {
        showError('Aucune requête à copier');
        return;
    }
    
    try {
        await navigator.clipboard.writeText(query);
        showSuccess('Requête copiée dans le presse-papiers');
    } catch (error) {
        console.error('Erreur lors de la copie:', error);
        showError('Impossible de copier la requête');
    }
}

// Effacer les résultats
function clearResults() {
    clearMapLayers();
    
    document.getElementById('resultsCount').style.display = 'none';
    document.getElementById('downloadReport').style.display = 'none';
    document.getElementById('downloadCSV').style.display = 'none';
    
    currentResults = [];
}

// Afficher/masquer l'indicateur de chargement
function showLoading(show) {
    const loadingIndicator = document.getElementById('loadingIndicator');
    loadingIndicator.style.display = show ? 'block' : 'none';
}

// Afficher un message d'erreur
function showError(message, duration = 5000) {
    const existingError = document.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.innerHTML = '<i class="fas fa-exclamation-triangle"></i> ';
    errorDiv.appendChild(document.createTextNode(message));
    
    const container = document.querySelector('.search-panel');
    container.insertBefore(errorDiv, container.firstChild);
    
    setTimeout(() => {
        errorDiv.remove();
    }, duration);
}

// Afficher un message de succès
function showSuccess(message) {
    const existingSuccess = document.querySelector('.success-message');
    if (existingSuccess) {
        existingSuccess.remove();
    }
    
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.innerHTML = '<i class="fas fa-check-circle"></i> ';
    successDiv.appendChild(document.createTextNode(message));
    
    const container = document.querySelector('.search-panel');
    container.insertBefore(successDiv, container.firstChild);
    
    setTimeout(() => {
        successDiv.remove();
    }, 3000);
}

// Obtenir une description lisible d'une condition
function getConditionDescription(condition) {
    const { category, types, nameMode, nameValue } = condition;
    let description = config.categories[category]?.label || category;
    
    if (types && types.length > 0) {
        const typeLabels = types.map(type => config.categories[category]?.types[type] || type);
        description += ` (${typeLabels.join(', ')})`;
    }
    
    if (nameMode && nameValue) {
        switch (nameMode) {
            case 'exact':
                description += ` avec nom exact "${nameValue}"`;
                break;
            case 'contains':
                description += ` contenant "${nameValue}"`;
                break;
            case 'starts':
                description += ` commençant par "${nameValue}"`;
                break;
        }
    }
    
    return description;
}

// Initialiser les contrôles de bounding box
function initializeBboxControls() {
    const drawBboxBtn = document.getElementById('drawBbox');
    const clearBboxBtn = document.getElementById('clearBbox');
    
    if (!drawBboxBtn || !clearBboxBtn) return;
    
    // Événements pour les boutons
    drawBboxBtn.addEventListener('click', startBboxDrawing);
    clearBboxBtn.addEventListener('click', clearBoundingBox);
    
    // Événements de la carte pour le dessin (souris)
    map.on('mousedown', onMapMouseDown);
    map.on('mousemove', onMapMouseMove);
    map.on('mouseup', onMapMouseUp);

    // Événements de la carte pour le dessin (tactile)
    map.on('touchstart', onMapTouchStart);
    map.on('touchmove', onMapTouchMove);
    map.on('touchend', onMapTouchEnd);
}

// Commencer le dessin de bounding box
function startBboxDrawing() {
    drawingMode = true;
    const drawBboxBtn = document.getElementById('drawBbox');
    const clearBboxBtn = document.getElementById('clearBbox');
    
    drawBboxBtn.textContent = 'Cliquez et glissez sur la carte';
    drawBboxBtn.disabled = true;
    
    // Changer le curseur de la carte
    map.getContainer().style.cursor = 'crosshair';
    
    // Effacer la bounding box existante si elle existe
    if (bboxRectangle) {
        map.removeLayer(bboxRectangle);
        bboxRectangle = null;
    }
}

// Variables pour le dessin
let isDrawing = false;
let startLatLng = null;

// Gérer le début du dessin (mousedown)
function onMapMouseDown(e) {
    if (!drawingMode) return;
    
    isDrawing = true;
    startLatLng = e.latlng;
    
    // Empêcher le déplacement de la carte pendant le dessin
    map.dragging.disable();
    map.touchZoom.disable();
    map.doubleClickZoom.disable();
    map.scrollWheelZoom.disable();
    map.boxZoom.disable();
    map.keyboard.disable();
}

// Gérer le mouvement de la souris (mousemove)
function onMapMouseMove(e) {
    if (!drawingMode || !isDrawing || !startLatLng) return;
    
    // Supprimer le rectangle temporaire s'il existe
    if (bboxRectangle) {
        map.removeLayer(bboxRectangle);
    }
    
    // Créer un nouveau rectangle temporaire
    const bounds = L.latLngBounds(startLatLng, e.latlng);
    bboxRectangle = L.rectangle(bounds, {
        color: '#ff7800',
        weight: 2,
        fillOpacity: 0.1
    }).addTo(map);
}

// Gérer la fin du dessin (mouseup)
function onMapMouseUp(e) {
    if (!drawingMode || !isDrawing || !startLatLng) return;
    
    isDrawing = false;
    drawingMode = false;
    
    // Réactiver les contrôles de la carte
    map.dragging.enable();
    map.touchZoom.enable();
    map.doubleClickZoom.enable();
    map.scrollWheelZoom.enable();
    map.boxZoom.enable();
    map.keyboard.enable();
    
    // Restaurer le curseur
    map.getContainer().style.cursor = '';
    
    // Finaliser la bounding box
    const endLatLng = e.latlng;
    finalizeBoundingBox(startLatLng, endLatLng);
    
    startLatLng = null;
}

// Gérer le début du dessin (touchstart)
function onMapTouchStart(e) {
    if (!drawingMode) return;
    e.preventDefault(); // Empêcher les événements de souris

    isDrawing = true;
    startLatLng = e.latlng; // Utiliser e.latlng fourni par Leaflet

    // Empêcher le déplacement de la carte pendant le dessin
    map.dragging.disable();
    map.touchZoom.disable();
}

// Gérer le mouvement du doigt (touchmove)
function onMapTouchMove(e) {
    if (!drawingMode || !isDrawing || !startLatLng) return;
    e.preventDefault();

    // Supprimer le rectangle temporaire s'il existe
    if (bboxRectangle) {
        map.removeLayer(bboxRectangle);
    }

    const currentLatLng = e.latlng; // Utiliser e.latlng fourni par Leaflet

    // Créer un nouveau rectangle temporaire
    const bounds = L.latLngBounds(startLatLng, currentLatLng);
    bboxRectangle = L.rectangle(bounds, {
        color: '#ff7800',
        weight: 2,
        fillOpacity: 0.1
    }).addTo(map);
}

// Gérer la fin du dessin (touchend)
function onMapTouchEnd(e) {
    if (!drawingMode || !isDrawing || !startLatLng) return;
    e.preventDefault();

    isDrawing = false;
    drawingMode = false;

    // Réactiver les contrôles de la carte
    map.dragging.enable();
    map.touchZoom.enable();

    // Restaurer le curseur
    map.getContainer().style.cursor = '';

    // Finaliser la bounding box
    const endLatLng = e.latlng; // Utiliser e.latlng fourni par Leaflet
    finalizeBoundingBox(startLatLng, endLatLng);

    startLatLng = null;
}

// Finaliser la bounding box
function finalizeBoundingBox(start, end) {
    // Calculer les coordonnées de la bounding box
    const south = Math.min(start.lat, end.lat);
    const north = Math.max(start.lat, end.lat);
    const west = Math.min(start.lng, end.lng);
    const east = Math.max(start.lng, end.lng);
    
    // Stocker la bounding box
    boundingBox = { south, west, north, east };
    
    // Mettre à jour l'interface
    updateBboxDisplay();
    
    // Réactiver le bouton de dessin
    const drawBboxBtn = document.getElementById('drawBbox');
    const clearBboxBtn = document.getElementById('clearBbox');
    
    drawBboxBtn.innerHTML = '<i class="fas fa-edit"></i> Redessiner la zone';
    drawBboxBtn.disabled = false;
    clearBboxBtn.style.display = 'inline-flex';
}

// Mettre à jour l'affichage de la bounding box
function updateBboxDisplay() {
    if (!boundingBox) return;
    
    const bboxDisplay = document.getElementById('bboxDisplay');
    const bboxCoords = document.getElementById('bboxCoords');
    
    if (bboxDisplay && bboxCoords) {
        const coordsText = `${boundingBox.south.toFixed(6)}, ${boundingBox.west.toFixed(6)}, ${boundingBox.north.toFixed(6)}, ${boundingBox.east.toFixed(6)}`;
        bboxCoords.value = coordsText;
        bboxDisplay.style.display = 'block';
    }
}

// Effacer la bounding box
function clearBoundingBox() {
    // Supprimer le rectangle de la carte
    if (bboxRectangle) {
        map.removeLayer(bboxRectangle);
        bboxRectangle = null;
    }
    
    // Réinitialiser les variables
    boundingBox = null;
    drawingMode = false;
    isDrawing = false;
    startLatLng = null;
    
    // Mettre à jour l'interface
    const drawBboxBtn = document.getElementById('drawBbox');
    const clearBboxBtn = document.getElementById('clearBbox');
    const bboxDisplay = document.getElementById('bboxDisplay');
    const bboxCoords = document.getElementById('bboxCoords');
    
    drawBboxBtn.innerHTML = '<i class="fas fa-draw-polygon"></i> Dessiner sur la carte';
    drawBboxBtn.disabled = false;
    clearBboxBtn.style.display = 'none';
    
    if (bboxDisplay) {
        bboxDisplay.style.display = 'none';
    }
    if (bboxCoords) {
        bboxCoords.value = '';
    }
    
    // Restaurer le curseur
    map.getContainer().style.cursor = '';
    
    // Réactiver les contrôles de la carte
    map.dragging.enable();
    map.touchZoom.enable();
    map.doubleClickZoom.enable();
    map.scrollWheelZoom.enable();
    map.boxZoom.enable();
    map.keyboard.enable();
}

// Ajouter un complément de recherche
function addComplement() {
    if (document.querySelectorAll('.complement-item').length >= MAX_COMPLEMENTS) {
        showError(`${MAX_COMPLEMENTS} compléments au maximum`);
        return;
    }
    complementCount++;

    const complementsContainer = document.getElementById('complementsContainer');
    const newComplement = document.createElement('div');
    newComplement.className = 'complement-item';
    newComplement.id = `complement${complementCount}`;

    newComplement.innerHTML = `
        <div class="complement-header">
            <span class="complement-title"><span class="role-dot"></span><span class="complement-title-text">Complément</span></span>
            <div class="complement-operator">
                <select class="operator" name="operator${complementCount}" title="Combinaison avec le complément précédent">
                    <option value="AND">ET</option>
                    <option value="OR">OU</option>
                </select>
            </div>
            <button type="button" class="remove-complement" onclick="removeComplement(${complementCount})" title="Supprimer ce complément">
                <i class="fas fa-times"></i>
            </button>
        </div>

        <div class="condition-fields">
            <div class="field-group">
                <label>Catégorie :</label>
                <select class="category" name="complementCategory${complementCount}" required>
                    <option value="">Sélectionner une catégorie</option>
                </select>
            </div>

            <div class="field-group">
                <label>Types (sélection multiple) :</label>
                <div class="types-container" name="complementTypes${complementCount}">
                    <p class="no-types">Sélectionnez d'abord une catégorie</p>
                </div>
            </div>

            <div class="field-group">
                <label>Recherche par nom (optionnel) :</label>
                <div class="name-search">
                    <select class="name-mode" name="complementNameMode${complementCount}">
                        <option value="">Ignorer le nom</option>
                        <option value="exact">Nom exact</option>
                        <option value="contains">Contient</option>
                        <option value="starts">Commence par</option>
                    </select>
                    <input type="text" class="name" name="complementName${complementCount}" placeholder="Texte à rechercher" disabled>
                </div>
            </div>

            <div class="field-group">
                <label>Distance :</label>
                <div class="distance-input">
                    <input type="number" class="distance" name="complementDistance${complementCount}" min="1" max="50000" value="100" required>
                    <span class="unit">mètres</span>
                </div>
            </div>
        </div>
    `;

    complementsContainer.appendChild(newComplement);
    populateCategorySelect(newComplement.querySelector('.category'));
    updateComplementHeaders();
}

// Supprimer un complément
function removeComplement(complementNumber) {
    const complement = document.getElementById(`complement${complementNumber}`);
    if (complement) {
        complement.remove();
        updateComplementHeaders();
    }
}

// Numéroter les compléments dans l'ordre, colorer leur pastille,
// masquer l'opérateur du premier et limiter le nombre de compléments
function updateComplementHeaders() {
    const complements = document.querySelectorAll('.complement-item');
    complements.forEach((complement, index) => {
        complement.querySelector('.complement-title-text').textContent = `Complément ${index + 1}`;
        complement.querySelector('.complement-title .role-dot').style.background = ROLE_COLORS[`complement${index + 1}`];
        complement.querySelector('.complement-operator').style.visibility = index === 0 ? 'hidden' : 'visible';
    });
    const addBtn = document.getElementById('addComplement');
    if (addBtn) addBtn.disabled = complements.length >= MAX_COMPLEMENTS;
}

// Collecter la recherche principale et les compléments
function collectMainSearchAndComplements() {
    const equivalentsBox = document.getElementById('includeEquivalents');
    const includeEquivalents = equivalentsBox ? equivalentsBox.checked : true;
    
    const result = {
        mainSearch: null,
        complements: [],
        includeEquivalents
    };
    
    // Collecter la recherche principale
    const mainSearch = document.querySelector('.main-search');
    if (mainSearch) {
        const category = mainSearch.querySelector('.category').value;
        
        if (category) {
            // Collecter les types sélectionnés
            const selectedTypes = [];
            const typeCheckboxes = mainSearch.querySelectorAll('.types-container input[type="checkbox"]:checked');
            typeCheckboxes.forEach(checkbox => {
                selectedTypes.push(checkbox.value);
            });
            
            // Collecter les informations de recherche par nom
            const nameMode = mainSearch.querySelector('.name-mode').value;
            const nameValue = mainSearch.querySelector('.name').value;
            
            result.mainSearch = {
                category,
                types: selectedTypes,
                nameMode,
                nameValue,
                includeEquivalents
            };
        }
    }
    
    // Collecter les compléments
    const complements = document.querySelectorAll('.complement-item');
    complements.forEach((complement, index) => {
        const category = complement.querySelector('.category').value;
        const operator = complement.querySelector('.operator').value;
        const distance = complement.querySelector('.distance').value;
        
        if (category) {
            // Collecter les types sélectionnés
            const selectedTypes = [];
            const typeCheckboxes = complement.querySelectorAll('.types-container input[type="checkbox"]:checked');
            typeCheckboxes.forEach(checkbox => {
                selectedTypes.push(checkbox.value);
            });
            
            // Collecter les informations de recherche par nom
            const nameMode = complement.querySelector('.name-mode').value;
            const nameValue = complement.querySelector('.name').value;
            
            result.complements.push({
                operator,
                category,
                types: selectedTypes,
                nameMode,
                nameValue,
                includeEquivalents,
                distance: parseInt(distance) || 100
            });
        }
    });
    
    return result;
}

// Construire la requête Overpass à partir des critères du formulaire
// Les compléments sont combinés de gauche à droite : ET est prioritaire sur OU
// (A ET B OU C  =  (A ET B) OU C).
function buildNewStyleQuery(searchData) {
    if (!searchData.mainSearch) {
        throw new Error('Veuillez définir la recherche principale');
    }
    if (!boundingBox) {
        throw new Error('Veuillez dessiner une zone de recherche sur la carte');
    }

    const { south, west, north, east } = boundingBox;
    let query = `[out:json][timeout:25][bbox:${south},${west},${north},${east}];\n`;
    const complements = searchData.complements;

    if (complements.length === 0) {
        query += '// 1. Trouver les éléments principaux dans la zone\n';
        query += 'make role_marker role="main";\nout;\n';
        query += '(\n';
        query += buildMainSearchQuery(searchData.mainSearch);
        query += ');\nout center;';
        return query;
    }

    // 1. Éléments de référence (compléments) dans la zone
    complements.forEach((complement, index) => {
        query += `// ${index + 1}. Trouver les ${getConditionDescription(complement)} dans la zone\n`;
        query += '(\n';
        query += buildMainSearchQuery(complement);
        query += `)->.${getComplementVariableName(complement, index)};\n\n`;
    });

    // 2. Regrouper les compléments : un nouveau groupe commence à chaque OU
    const groups = [];
    complements.forEach((complement, index) => {
        if (index === 0 || complement.operator === 'OR') groups.push([]);
        groups[groups.length - 1].push(index);
    });

    // 3. Éléments principaux : une requête par groupe (ET dans le groupe), puis union (OU)
    const mainDescription = getConditionDescription(searchData.mainSearch);
    const selectors = buildSelectors(searchData.mainSearch);
    groups.forEach((group, g) => {
        const constraints = group.map(i => `à ${complements[i].distance}m des ${getConditionDescription(complements[i])}`);
        query += `// ${complements.length + g + 1}. Trouver les ${mainDescription} ${constraints.join(' et ')}\n`;
        const proximity = group.map(i => `(around.${getComplementVariableName(complements[i], i)}:${complements[i].distance})`).join('');
        query += '(\n';
        selectors.forEach(sel => { query += `  ${sel}${proximity};\n`; });
        query += `)->.main_g${g + 1};\n\n`;
    });

    query += groups.length > 1 ? '// Réunir les groupes (OU)\n' : '';
    query += `(${groups.map((_, g) => ` .main_g${g + 1};`).join('')} )->.main_results;\n\n`;

    // 4. Sortir les résultats principaux, précédés d'un marqueur de rôle
    query += '// Sortir les résultats principaux\n';
    query += 'make role_marker role="main";\nout;\n';
    query += '.main_results out center;\n\n';

    // 5. Sortir les compléments qui justifient au moins un résultat de leur groupe
    complements.forEach((complement, index) => {
        const name = getComplementVariableName(complement, index);
        const g = groups.findIndex(group => group.includes(index)) + 1;
        query += `// Sortir les ${getConditionDescription(complement)} proches des résultats retenus\n`;
        query += `nwr.${name}(around.main_g${g}:${complement.distance})->.${name}_near;\n`;
        query += `make role_marker role="complement${index + 1}";\nout;\n`;
        query += `.${name}_near out center;\n`;
        if (index < complements.length - 1) query += '\n';
    });

    return query;
}

// Filtre Overpass sur le nom (texte échappé)
function buildNameFilter(nameMode, nameValue) {
    if (!nameMode || !nameValue || !nameValue.trim()) return '';
    const value = nameValue.trim();
    switch (nameMode) {
        case 'exact':
            return `["name"="${escapeOverpassString(value)}"]`;
        case 'contains':
            return `["name"~"${escapeOverpassString(escapeRegex(value))}",i]`;
        case 'starts':
            return `["name"~"^${escapeOverpassString(escapeRegex(value))}",i]`;
        default:
            return '';
    }
}

// Sélecteurs Overpass d'un critère (catégorie, types, nom, équivalents)
function buildSelectors(search) {
    const { category, types, nameMode, nameValue, includeEquivalents } = search;
    const nameFilter = buildNameFilter(nameMode, nameValue);
    
    if (!types || types.length === 0) {
        return [`nwr["${category}"]${nameFilter}`];
    }
    
    // Types simples (tag « catégorie=type », sans équivalent) : regroupés en un seul sélecteur
    const plain = [];
    const filters = [];
    types.forEach(type => {
        const key = `${category}/${type}`;
        const equivalents = includeEquivalents ? getTypeEquivalents(category, type) : [];
        if (!TYPE_FILTERS[key] && equivalents.length === 0) {
            plain.push(type);
        } else {
            filters.push(getTypeFilter(category, type), ...equivalents);
        }
    });
    if (plain.length === 1) filters.unshift(`["${category}"="${plain[0]}"]`);
    if (plain.length > 1) filters.unshift(`["${category}"~"^(${plain.join('|')})$"]`);
    
    // Sans doublon
    return [...new Set(filters)].map(filter => `nwr${filter}${nameFilter}`);
}

// Construire la requête d'un critère sans contrainte de proximité
function buildMainSearchQuery(search) {
    return buildSelectors(search).map(sel => `  ${sel};\n`).join('');
}

// Obtenir le nom de variable pour un complément
function getComplementVariableName(complement, index) {
    // Nom unique par position : évite que deux compléments de même type s'écrasent
    return `comp${index + 1}`;
}

// Initialiser la recherche d'adresse
function initializeAddressSearch() {
    const addressInput = document.getElementById('addressInput');
    const searchAddressBtn = document.getElementById('searchAddressBtn');
    const addressSuggestions = document.getElementById('addressSuggestions');
    
    if (!addressInput || !searchAddressBtn || !addressSuggestions) return;
    
    let searchTimeout;
    
    // Recherche en temps réel pendant la saisie
    addressInput.addEventListener('input', function() {
        const query = this.value.trim();
        
        clearTimeout(searchTimeout);
        
        if (query.length < 3) {
            addressSuggestions.style.display = 'none';
            return;
        }
        
        searchTimeout = setTimeout(() => {
            searchAddresses(query);
        }, 300);
    });
    
    // Recherche au clic sur le bouton
    searchAddressBtn.addEventListener('click', function() {
        const query = addressInput.value.trim();
        if (query.length >= 3) {
            searchAddresses(query);
        }
    });
    
    // Recherche à l'appui sur Entrée
    addressInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            const query = this.value.trim();
            if (query.length >= 3) {
                searchAddresses(query);
            }
        }
    });
    
    // Masquer les suggestions quand on clique ailleurs
    document.addEventListener('click', function(e) {
        if (!addressInput.contains(e.target) && !addressSuggestions.contains(e.target)) {
            addressSuggestions.style.display = 'none';
        }
    });
}

// Rechercher des adresses avec l'API Nominatim
async function searchAddresses(query) {
    const addressSuggestions = document.getElementById('addressSuggestions');
    
    try {
        // Afficher un indicateur de chargement
        addressSuggestions.innerHTML = '<div class="address-suggestion">🔍 Recherche en cours...</div>';
        addressSuggestions.style.display = 'block';
        
        // Construire l'URL de l'API Nominatim
        const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&q=${encodeURIComponent(query)}`;
        
        const response = await fetch(nominatimUrl, {
            headers: {
                'User-Agent': 'OSINT-Recherche-Overpass/1.0'
            }
        });
        
        if (!response.ok) {
            throw new Error(`Erreur HTTP: ${response.status}`);
        }
        
        const results = await response.json();
        
        // Afficher les résultats
        displayAddressSuggestions(results);
        
    } catch (error) {
        console.error('Erreur lors de la recherche d\'adresse:', error);
        addressSuggestions.innerHTML = '<div class="address-suggestion">❌ Erreur lors de la recherche</div>';
        addressSuggestions.style.display = 'block';
        
        setTimeout(() => {
            addressSuggestions.style.display = 'none';
        }, 3000);
    }
}

// Afficher les suggestions d'adresses
function displayAddressSuggestions(results) {
    const addressSuggestions = document.getElementById('addressSuggestions');
    
    if (!results || results.length === 0) {
        addressSuggestions.innerHTML = '<div class="address-suggestion">🚫 Aucune adresse trouvée</div>';
        addressSuggestions.style.display = 'block';
        
        setTimeout(() => {
            addressSuggestions.style.display = 'none';
        }, 3000);
        return;
    }
    
    // Construire la liste des suggestions
    let suggestionsHTML = '';
    
    results.forEach((result, index) => {
        const lat = parseFloat(result.lat);
        const lon = parseFloat(result.lon);
        const displayName = result.display_name;
        const type = result.type || 'Lieu';
        
        // Extraire les informations principales
        const address = result.address || {};
        const name = address.house_number && address.road 
            ? `${address.house_number} ${address.road}`
            : address.road || address.village || address.town || address.city || result.name || 'Sans nom';
        
        const location = [address.city, address.town, address.village, address.county]
            .filter(Boolean)
            .join(', ') || address.country || '';
        
        suggestionsHTML += `
            <div class="address-suggestion" data-lat="${lat}" data-lon="${lon}" data-name="${escapeHtml(displayName)}">
                <div class="suggestion-name">${escapeHtml(name)}</div>
                <div class="suggestion-details">${escapeHtml(location)} • ${escapeHtml(type)}</div>
            </div>
        `;
    });
    
    addressSuggestions.innerHTML = suggestionsHTML;
    addressSuggestions.style.display = 'block';
    
    // Ajouter les événements de clic sur les suggestions
    const suggestionElements = addressSuggestions.querySelectorAll('.address-suggestion');
    suggestionElements.forEach(suggestion => {
        suggestion.addEventListener('click', function() {
            const lat = parseFloat(this.dataset.lat);
            const lon = parseFloat(this.dataset.lon);
            const name = this.dataset.name;
            
            // Zoomer sur l'adresse sélectionnée
            zoomToAddress(lat, lon, name);
            
            // Masquer les suggestions
            addressSuggestions.style.display = 'none';
            
            // Mettre à jour le champ de recherche
            document.getElementById('addressInput').value = this.querySelector('.suggestion-name').textContent;
        });
    });
}

// Zoomer sur une adresse
function zoomToAddress(lat, lon, name) {
    if (!map) return;
    
    // Zoomer sur l'adresse
    map.setView([lat, lon], 16);
    
    // Ajouter un marqueur temporaire
    const addressMarker = L.marker([lat, lon], {
        icon: L.icon({
            iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            shadowSize: [41, 41]
        })
    }).addTo(map);
    
    // Popup avec les informations de l'adresse
    const popupContent = `
        <div>
            <h4>📍 Adresse recherchée</h4>
            <p><strong>${escapeHtml(name)}</strong></p>
            <p><strong>Coordonnées:</strong> ${lat.toFixed(6)}, ${lon.toFixed(6)}</p>
            <div style="margin-top: 10px;">
                <button onclick="removeAddressMarker()" style="background: #dc3545; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer;">
                    Supprimer ce marqueur
                </button>
            </div>
        </div>
    `;
    
    addressMarker.bindPopup(popupContent).openPopup();
    
    // Stocker la référence du marqueur pour pouvoir le supprimer
    window.currentAddressMarker = addressMarker;
    
    showSuccess(`Adresse trouvée : ${name}`);
}

// Supprimer le marqueur d'adresse
function removeAddressMarker() {
    if (window.currentAddressMarker) {
        map.removeLayer(window.currentAddressMarker);
        window.currentAddressMarker = null;
        showSuccess('Marqueur d\'adresse supprimé');
    }
}

// Fonctions utilitaires globales
window.removeComplement = removeComplement;
window.removeAddressMarker = removeAddressMarker;
window.zoomToResult = zoomToResult;
