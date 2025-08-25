# 📚 GUIDE D'APPRENTISSAGE COMPLET - TP SÉCURITÉ WEB

## 🎯 Objectif de ce guide

Ce guide vous explique **ligne par ligne** comment j'ai créé ce TP de sécurité web. Il est conçu pour des **débutants complets** et vous permettra de comprendre :
- Pourquoi chaque fichier a été créé
- À quoi sert chaque ligne de code
- Comment tester et utiliser chaque composant
- Les concepts de sécurité derrière chaque décision

---

## 📋 Table des matières

1. [Planification et structure du projet](#1-planification-et-structure-du-projet)
2. [Création de l'application vulnérable](#2-création-de-lapplication-vulnérable)
3. [Création de l'application sécurisée](#3-création-de-lapplication-sécurisée)
4. [Configuration Docker](#4-configuration-docker)
5. [Scripts d'automatisation](#5-scripts-dautomatisation)
6. [Tests et validation](#6-tests-et-validation)
7. [Documentation](#7-documentation)
8. [Comment utiliser et apprendre](#8-comment-utiliser-et-apprendre)

---

## 1. PLANIFICATION ET STRUCTURE DU PROJET

### 🎯 Pourquoi cette structure ?

J'ai choisi de créer **deux applications séparées** au lieu d'une seule avec un "switch" de sécurité car :
- **Clarté pédagogique** : Plus facile de comparer "avant/après"
- **Démonstration Docker** : Montre comment gérer plusieurs containers
- **Apprentissage pratique** : Vous pouvez modifier chaque version indépendamment

### 📁 Structure choisie :
```
tp_securite_web/
├── vulnerable_app/     # 🚨 Version vulnérable
├── fixed_app/          # ✅ Version sécurisée
├── scripts/            # 🚀 Outils d'automatisation
├── tests/              # 🧪 Validation
└── docs/               # 📖 Documentation
```

---

## 2. CRÉATION DE L'APPLICATION VULNÉRABLE

### 📦 Étape 1 : package.json

**Pourquoi ce fichier ?**
- **Définit les dépendances** de l'application Node.js
- **Configure les scripts** de démarrage
- **Informations du projet** pour npm

**Ligne par ligne :**

```json
{
  "name": "vulnerable-app",           // Nom de l'application
  "version": "1.0.0",                // Version du projet
  "description": "Application web vulnérable à XSS pour TP Sécurité", // Description
  "main": "app.js",                   // Fichier principal à exécuter
  "scripts": {                        // Commandes npm disponibles
    "start": "node app.js",           // Démarre l'application
    "dev": "nodemon app.js"           // Démarre avec rechargement automatique
  },
  "dependencies": {                    // Packages nécessaires au fonctionnement
    "express": "^4.18.2",             // Framework web Express.js
    "body-parser": "^1.20.2"          // Parse les données de formulaire
  },
  "devDependencies": {                 // Packages pour le développement
    "nodemon": "^3.0.1"               // Redémarre automatiquement lors des modifications
  }
}
```

**Comment tester :**
```bash
cd vulnerable_app
npm install          # Installe les dépendances
npm start           # Démarre l'application
```

### 🐳 Étape 2 : Dockerfile

**Pourquoi ce fichier ?**
- **Définit l'environnement** d'exécution
- **Garantit la reproductibilité** sur tous les ordinateurs
- **Isole l'application** du système hôte

**Ligne par ligne :**

```dockerfile
FROM node:18-alpine          # Image de base : Node.js 18 sur Alpine Linux
                             # Alpine = distribution Linux très légère (~5MB)

WORKDIR /app                 # Crée et définit le répertoire de travail dans le container
                             # Toutes les commandes suivantes s'exécutent dans /app

COPY package*.json ./        # Copie package.json et package-lock.json dans le container
                             # * = joker pour capturer les deux fichiers

RUN npm install              # Installe les dépendances Node.js
                             # S'exécute pendant la construction de l'image

COPY . .                     # Copie TOUS les fichiers du projet dans le container
                             # . = répertoire courant, . = répertoire de destination

EXPOSE 3000                 # Informe Docker que l'application écoute sur le port 3000
                             # N'ouvre PAS le port, juste une documentation

CMD ["npm", "start"]        # Commande exécutée quand le container démarre
                             # ["npm", "start"] = tableau de commandes
```

**Comment tester :**
```bash
cd vulnerable_app
docker build -t tp-vulnerable .    # Construit l'image
docker run -p 3000:3000 tp-vulnerable  # Lance le container
```

### 🌐 Étape 3 : app.js (Application vulnérable)

**Pourquoi ce fichier ?**
- **Cœur de l'application** Express.js
- **Démontre la vulnérabilité XSS** de manière claire
- **Interface utilisateur** pour tester

**Ligne par ligne :**

```javascript
// IMPORTS - Chargement des modules nécessaires
const express = require('express');           // Framework web Express.js
const bodyParser = require('body-parser');    // Parse les données de formulaire
const path = require('path');                 // Gestion des chemins de fichiers

// CONFIGURATION INITIALE
const app = express();                        // Crée l'application Express
const PORT = 3000;                           // Port d'écoute de l'application

// MIDDLEWARE - Fonctions exécutées sur chaque requête
app.use(bodyParser.urlencoded({ extended: true }));  // Parse les formulaires HTML
app.use(express.static('public'));                   // Sert les fichiers statiques

// STOCKAGE - Base de données temporaire (en mémoire)
let messages = [];                            // Tableau pour stocker les messages
                                             // ⚠️ Les données sont perdues au redémarrage

// ROUTE PRINCIPALE - Page d'accueil
app.get('/', (req, res) => {                 // GET / = requête sur la racine du site
    const html = `...`;                      // Template HTML inline (pour simplifier)
    
    res.send(html);                          // Envoie le HTML au navigateur
});

// ROUTE DE SOUMISSION - Traite les formulaires
app.post('/submit', (req, res) => {          // POST /submit = soumission de formulaire
    const userInput = req.body.user_input;   // Récupère la valeur du champ user_input
    
    if (userInput && userInput.trim()) {     // Vérifie que l'input n'est pas vide
        // 🚨 VULNÉRABILITÉ XSS : Stockage direct sans échappement
        messages.push(userInput);            // Ajoute le message au tableau
        console.log('Message reçu (vulnérable):', userInput);  // Log pour debug
    }
    
    res.redirect('/');                       // Redirige vers la page d'accueil
});

// DÉMARRAGE DU SERVEUR
app.listen(PORT, '0.0.0.0', () => {         // Démarre le serveur
    console.log(`🚨 Application vulnérable démarrée sur http://localhost:${PORT}`);
    console.log('⚠️  Cette application contient une vulnérabilité XSS intentionnelle !');
});
```

**Comment tester la vulnérabilité :**
1. Démarrez l'application : `npm start`
2. Allez sur http://localhost:3000
3. Entrez : `<script>alert('XSS détecté !')</script>`
4. Cliquez "Envoyer"
5. **Résultat :** Une alerte JavaScript s'affiche ! 🚨

**Pourquoi c'est vulnérable ?**
- Le code JavaScript est stocké tel quel dans `messages[]`
- Quand la page s'affiche, `${msg}` injecte directement le code dans le HTML
- Le navigateur exécute ce code JavaScript malveillant

### 🔧 Étape 4 : docker-compose.yml

**Pourquoi ce fichier ?**
- **Orchestre plusieurs containers** (exigence du TP)
- **Configure les réseaux** entre containers
- **Gère les volumes** de données persistantes

**Ligne par ligne :**

```yaml
version: '3.8'                    # Version de Docker Compose (format du fichier)

services:                          # Définit les services (containers) à lancer

  vulnerable-app:                  # Nom du premier service
    build: .                       # Construit l'image depuis le Dockerfile local
    ports:                         # Mapping des ports
      - "3000:3000"               # Port externe:interne (hôte:container)
    environment:                   # Variables d'environnement
      - NODE_ENV=development       # Mode développement pour plus de logs
    depends_on:                    # Dépendances (ordre de démarrage)
      - mongodb                    # MongoDB doit démarrer avant l'app
    networks:                      # Réseau Docker
      - app-network               # Réseau personnalisé pour la communication

  mongodb:                        # Deuxième service (base de données)
    image: mongo:6                # Image officielle MongoDB version 6
    ports:                        # Ports MongoDB
      - "27017:27017"            # Port standard MongoDB
    environment:                  # Configuration MongoDB
      - MONGO_INITDB_ROOT_USERNAME=admin      # Nom d'utilisateur admin
      - MONGO_INITDB_ROOT_PASSWORD=password   # Mot de passe admin
    volumes:                      # Stockage persistant
      - mongodb-data:/data/db     # Volume nommé pour les données
    networks:                     # Même réseau que l'app
      - app-network               # Permet la communication entre containers

volumes:                          # Définition des volumes
  mongodb-data:                   # Volume persistant pour MongoDB

networks:                         # Définition des réseaux
  app-network:                    # Réseau personnalisé
    driver: bridge                # Type de réseau (communication entre containers)
```

**Comment tester :**
```bash
cd vulnerable_app
docker-compose up --build         # Construit et démarre tous les services
docker-compose ps                 # Vérifie le statut des containers
docker-compose logs               # Voir les logs
docker-compose down               # Arrête et supprime les containers
```

---

## 3. CRÉATION DE L'APPLICATION SÉCURISÉE

### 📦 Étape 1 : package.json (identique)

**Pourquoi identique ?**
- Mêmes dépendances techniques
- Même structure de projet
- Seule la logique de sécurité change

### 🐳 Étape 2 : Dockerfile (identique)

**Pourquoi identique ?**
- Même environnement d'exécution
- Même processus de build
- Seul le code source change

### 🌐 Étape 3 : app.js (Application sécurisée)

**Différences avec la version vulnérable :**

```javascript
// FONCTION DE SÉCURISATION - NOUVELLE !
function escapeHtml(text) {
    const map = {                    // Mapping des caractères dangereux
        '&': '&amp;',               // & devient &amp;
        '<': '&lt;',                // < devient &lt;
        '>': '&gt;',                // > devient &gt;
        '"': '&quot;',              // " devient &quot;
        "'": '&#039;'               // ' devient &#039;
    };
    return text.replace(/[&<>"']/g, function(m) { return map[m]; });
    // Remplace TOUS les caractères dangereux par leurs équivalents sécurisés
}

// ROUTE DE SOUMISSION SÉCURISÉE
app.post('/submit', (req, res) => {
    const userInput = req.body.user_input;
    
    if (userInput && userInput.trim()) {
        // ✅ SÉCURISÉ : Échappement avant stockage
        const sanitizedInput = escapeHtml(userInput.trim());  // Nettoyage + échappement
        messages.push(sanitizedInput);                       // Stockage sécurisé
        console.log('Message reçu (sécurisé):', sanitizedInput);
    }
    
    res.redirect('/');
});

// AFFICHAGE SÉCURISÉ
${messages.map(msg => `
    <div class="message-item">
        <strong>Message :</strong>
        <div>${escapeHtml(msg)}</div>  <!-- ✅ Double sécurité -->
    </div>
`).join('')}
```

**Comment tester la sécurité :**
1. Démarrez l'application sécurisée
2. Entrez le même payload XSS
3. **Résultat :** Le code est affiché comme du texte, pas exécuté ! ✅

**Pourquoi c'est sécurisé ?**
- `escapeHtml()` convertit `<script>` en `&lt;script&gt;`
- Le navigateur affiche `&lt;script&gt;` comme du texte
- Aucun code JavaScript n'est exécuté

### 🔧 Étape 4 : docker-compose.yml (Port différent)

**Pourquoi un port différent ?**
```yaml
  fixed-app:                      # Nom différent pour éviter les conflits
    ports:
      - "3001:3000"               # Port externe 3001, interne 3000
```

**Raison :**
- Les deux applications utilisent le port 3000 en interne
- Sur votre machine, elles doivent être sur des ports différents
- Application vulnérable : port 3000
- Application sécurisée : port 3001

---

## 4. CONFIGURATION DOCKER

### 🐳 Images choisies

**Pourquoi `node:18-alpine` ?**
- **Léger :** ~180MB vs ~1GB pour l'image complète
- **Sécurisé :** Alpine Linux = distribution minimale
- **Maintenu :** Image officielle Node.js
- **Stable :** Version LTS (Long Term Support)

**Pourquoi `mongo:6` ?**
- **Base de données moderne :** NoSQL, facile à utiliser
- **Démonstration :** Montre l'utilisation de plusieurs containers
- **Persistance :** Les données survivent aux redémarrages

### 🌐 Réseaux Docker

**Pourquoi un réseau personnalisé ?**
```yaml
networks:
  app-network:
    driver: bridge                # Type de réseau
```

**Avantages :**
- **Isolation :** Containers isolés du réseau par défaut
- **Communication :** Containers peuvent se parler via le nom du service
- **Sécurité :** Pas d'exposition inutile à l'extérieur

### 💾 Volumes Docker

**Pourquoi des volumes ?**
```yaml
volumes:
  mongodb-data:                   # Volume nommé
```

**Avantages :**
- **Persistance :** Les données MongoDB survivent aux redémarrages
- **Performance :** Accès direct aux fichiers (pas de copie)
- **Partage :** Plusieurs containers peuvent accéder aux mêmes données

---

## 5. SCRIPTS D'AUTOMATISATION

### 🚀 start_demo.sh

**Pourquoi ce script ?**
- **Automatise le démarrage** des deux applications
- **Vérifie les prérequis** (Docker installé)
- **Affiche les informations** utiles
- **Évite les erreurs** de commandes

**Ligne par ligne :**

```bash
#!/bin/bash                        # Shebang : indique que c'est un script bash

echo "🚀 Démarrage du TP Sécurité Web - XSS"    # Message d'accueil
echo "======================================"

# VÉRIFICATION DES PRÉREQUIS
if ! command -v docker &> /dev/null; then      # Vérifie si Docker est installé
    echo "❌ Docker n'est pas installé. Veuillez l'installer d'abord."
    exit 1                                      # Arrête le script avec erreur
fi

# DÉMARRAGE DES APPLICATIONS
echo "🔍 Démarrage de l'application vulnérable..."
cd vulnerable_app                               # Change de répertoire
docker-compose up --build -d &                 # Démarre en arrière-plan (&)
cd ..                                          # Retour au répertoire parent

sleep 5                                        # Attend 5 secondes

echo "🔒 Démarrage de l'application sécurisée..."
cd fixed_app                                   # Change de répertoire
docker-compose up --build -d &                 # Démarre en arrière-plan
cd ..                                          # Retour au répertoire parent

# VÉRIFICATION DU STATUT
echo "📊 Statut des applications :"
docker-compose -f vulnerable_app/docker-compose.yml ps    # Statut app vulnérable
docker-compose -f fixed_app/docker-compose.yml ps         # Statut app sécurisée

# INFORMATIONS UTILES
echo "🌐 URLs d'accès :"
echo "   Application vulnérable : http://localhost:3000"
echo "   Application sécurisée  : http://localhost:3001"
```

**Comment utiliser :**
```bash
chmod +x start_demo.sh           # Rend le script exécutable
./start_demo.sh                  # Lance le script
```

### 🛑 stop_demo.sh

**Pourquoi ce script ?**
- **Arrête proprement** toutes les applications
- **Nettoie les ressources** Docker
- **Évite les conflits** de ports

**Ligne par ligne :**

```bash
#!/bin/bash

echo "🛑 Arrêt du TP Sécurité Web - XSS"

# ARRÊT DES APPLICATIONS
echo "🔍 Arrêt de l'application vulnérable..."
cd vulnerable_app
docker-compose down              # Arrête et supprime les containers
cd ..

echo "🔒 Arrêt de l'application sécurisée..."
cd fixed_app
docker-compose down              # Arrête et supprime les containers
cd ..

# NETTOYAGE
echo "🧹 Nettoyage des ressources Docker..."
docker system prune -f           # Supprime les images/volumes non utilisés

echo "✅ Toutes les applications ont été arrêtées !"
```

---

## 6. TESTS ET VALIDATION

### 🧪 test_xss.js

**Pourquoi ce script ?**
- **Tests automatisés** de la vulnérabilité
- **Validation** que la correction fonctionne
- **Démonstration** des différents types de payloads XSS
- **Pas de dépendances externes** (utilise Node.js natif)

**Ligne par ligne :**

```javascript
#!/usr/bin/env node              # Shebang pour Node.js

// CONFIGURATION
const config = {
    vulnerable: { host: 'localhost', port: 3000, name: 'Vulnérable' },
    fixed: { host: 'localhost', port: 3001, name: 'Sécurisée' }
};

// PAYLOADS XSS À TESTER
const xssPayloads = [
    '<script>alert("XSS détecté !")</script>',           // XSS classique
    '<img src=x onerror=alert("XSS via image")>',       // XSS via attribut onerror
    '<svg onload=alert("XSS via SVG")>',                 // XSS via SVG
    '<iframe src="javascript:alert(\'XSS via iframe\')"></iframe>'  // XSS via iframe
];

// FONCTION DE REQUÊTE HTTP
function makeRequest(options, data = null) {
    return new Promise((resolve, reject) => {             // Promise pour async/await
        const req = http.request(options, (res) => {      // Crée une requête HTTP
            let body = '';
            res.on('data', (chunk) => body += chunk);     // Accumule les données
            res.on('end', () => resolve({ statusCode: res.statusCode, body }));
        });
        
        req.on('error', reject);                          // Gestion des erreurs
        if (data) req.write(data);                        // Envoie les données POST
        req.end();                                        // Termine la requête
    });
}

// TEST D'UNE APPLICATION
async function testApplication(appConfig) {
    console.log(`🔍 Test de l'application ${appConfig.name}`);
    
    try {
        // Test de connexion
        const getResponse = await makeRequest({
            hostname: appConfig.host,
            port: appConfig.port,
            path: '/',
            method: 'GET'
        });
        
        if (getResponse.statusCode === 200) {
            console.log(`✅ Application ${appConfig.name} accessible`);
        }
        
        // Test de chaque payload
        for (let i = 0; i < xssPayloads.length; i++) {
            const payload = xssPayloads[i];
            console.log(`🧪 Test ${i + 1}: ${payload}`);
            
            // Envoi du payload
            const postData = `user_input=${encodeURIComponent(payload)}`;
            const postResponse = await makeRequest({
                hostname: appConfig.host,
                port: appConfig.port,
                path: '/submit',
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Content-Length': Buffer.byteLength(postData)
                }
            }, postData);
            
            // Vérification du résultat
            if (postResponse.statusCode === 302 || postResponse.statusCode === 200) {
                const finalResponse = await makeRequest({
                    hostname: appConfig.host,
                    port: appConfig.port,
                    path: '/',
                    method: 'GET'
                });
                
                if (finalResponse.statusCode === 200) {
                    // Vérifie si le payload est présent (vulnérable) ou échappé (sécurisé)
                    if (finalResponse.body.includes(payload)) {
                        console.log(`⚠️  VULNÉRABILITÉ DÉTECTÉE: Le payload est présent`);
                    } else {
                        console.log(`✅ Payload échappé correctement`);
                    }
                }
            }
        }
        
    } catch (error) {
        if (error.code === 'ECONNREFUSED') {
            console.log(`❌ Impossible de se connecter à l'application ${appConfig.name}`);
        }
    }
}
```

**Comment utiliser :**
```bash
node test_xss.js              # Lance les tests automatiques
```

**Ce que fait le script :**
1. **Teste la connexion** à chaque application
2. **Envoie chaque payload XSS** via formulaire
3. **Vérifie la réponse** pour détecter la vulnérabilité
4. **Affiche les résultats** de manière claire

---

## 7. DOCUMENTATION

### 📖 README.md

**Pourquoi ce fichier ?**
- **Guide d'utilisation** complet du projet
- **Explications techniques** pour les utilisateurs
- **Référence** pendant le développement

### 📋 RAPPORT_TP.md

**Pourquoi ce fichier ?**
- **Modèle de rapport** pour votre évaluation
- **Réponses aux questions** du TP
- **Structure complète** à personnaliser

### 🚀 QUICK_START.md

**Pourquoi ce fichier ?**
- **Démarrage rapide** en 3 étapes
- **Référence rapide** pendant l'utilisation
- **Aide-mémoire** pour les commandes importantes

---

## 8. COMMENT UTILISER ET APPRENDRE

### 🎯 Ordre d'apprentissage recommandé

#### **Étape 1 : Comprendre la structure**
```bash
# Explorez la structure du projet
ls -la
tree .                    # Si installé, sinon : find . -type f
```

**Questions à vous poser :**
- Pourquoi deux répertoires séparés ?
- Que contient chaque fichier ?
- Comment sont organisés les containers ?

#### **Étape 2 : Étudier l'application vulnérable**
```bash
cd vulnerable_app
# Lisez chaque fichier ligne par ligne
cat package.json          # Dépendances
cat Dockerfile            # Configuration Docker
cat app.js                # Code source
cat docker-compose.yml    # Orchestration
```

**Questions à vous poser :**
- Comment l'application reçoit-elle les données ?
- Où est stockée la vulnérabilité ?
- Comment le code malveillant est-il exécuté ?

#### **Étape 3 : Tester la vulnérabilité**
```bash
cd vulnerable_app
docker-compose up --build
# Allez sur http://localhost:3000
# Testez avec : <script>alert('XSS détecté !')</script>
```

**Questions à vous poser :**
- Que se passe-t-il quand vous soumettez le formulaire ?
- Pourquoi l'alerte JavaScript s'affiche-t-elle ?
- Où est stocké le code malveillant ?

#### **Étape 4 : Étudier l'application sécurisée**
```bash
cd ../fixed_app
# Comparez avec la version vulnérable
diff ../vulnerable_app/app.js app.js
```

**Questions à vous poser :**
- Quelles sont les différences avec la version vulnérable ?
- Comment la fonction `escapeHtml()` fonctionne-t-elle ?
- Pourquoi le code n'est-il plus exécuté ?

#### **Étape 5 : Tester la sécurité**
```bash
cd fixed_app
docker-compose up --build
# Allez sur http://localhost:3001
# Testez avec le même payload
```

**Questions à vous poser :**
- Que se passe-t-il maintenant ?
- Comment le code est-il affiché ?
- Pourquoi n'y a-t-il plus d'alerte ?

#### **Étape 6 : Comprendre Docker**
```bash
# Explorez les containers
docker ps
docker logs [container_id]
docker exec -it [container_id] sh
```

**Questions à vous poser :**
- Comment Docker isole-t-il les applications ?
- Comment les containers communiquent-ils ?
- À quoi servent les volumes et réseaux ?

#### **Étape 7 : Automatisation et tests**
```bash
# Utilisez les scripts
./start_demo.sh
./stop_demo.sh
node test_xss.js
```

**Questions à vous poser :**
- Comment les scripts automatisent-ils le processus ?
- Que testent les tests automatisés ?
- Comment valider que tout fonctionne ?

### 🔍 Concepts clés à maîtriser

#### **1. Vulnérabilité XSS**
- **Qu'est-ce que c'est ?** Injection de code JavaScript malveillant
- **Comment ça marche ?** Le code est stocké et exécuté par le navigateur
- **Pourquoi c'est dangereux ?** Vol de cookies, redirection, modification de page

#### **2. Échappement HTML**
- **Qu'est-ce que c'est ?** Conversion des caractères spéciaux en entités HTML
- **Exemple :** `<script>` devient `&lt;script&gt;`
- **Pourquoi ça protège ?** Le navigateur affiche le texte, n'exécute pas le code

#### **3. Conteneurisation Docker**
- **Qu'est-ce que c'est ?** Isolation d'applications dans des environnements virtuels
- **Avantages :** Reproductibilité, isolation, facilité de déploiement
- **Composants :** Images, containers, volumes, réseaux

#### **4. Architecture multi-containers**
- **Pourquoi plusieurs containers ?** Séparation des responsabilités
- **Communication :** Réseaux Docker internes
- **Persistance :** Volumes partagés

### 🧪 Exercices pratiques

#### **Exercice 1 : Modifier la vulnérabilité**
```bash
cd vulnerable_app
# Modifiez app.js pour ajouter un nouveau champ
# Testez avec différents payloads XSS
```

#### **Exercice 2 : Améliorer la sécurité**
```bash
cd fixed_app
# Ajoutez une validation supplémentaire
# Testez que la sécurité est maintenue
```

#### **Exercice 3 : Ajouter une nouvelle fonctionnalité**
```bash
# Ajoutez un système de login
# Assurez-vous qu'il est sécurisé
```

#### **Exercice 4 : Tests automatisés**
```bash
# Modifiez test_xss.js pour tester de nouveaux payloads
# Ajoutez des tests de performance
```

### 📚 Ressources d'apprentissage

#### **Sécurité web :**
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [PortSwigger Web Security Academy](https://portswigger.net/web-security)
- [HackerOne](https://hackerone.com/hacktivity)

#### **Node.js et Express :**
- [Documentation officielle Node.js](https://nodejs.org/docs/)
- [Guide Express.js](https://expressjs.com/)
- [Tutoriels MDN](https://developer.mozilla.org/fr/docs/Learn/Server-side/Express_Nodejs)

#### **Docker :**
- [Documentation officielle Docker](https://docs.docker.com/)
- [Docker Compose](https://docs.docker.com/compose/)
- [Tutoriels Docker](https://docs.docker.com/get-started/)

### 🎯 Objectifs d'apprentissage

#### **À la fin de ce TP, vous devriez être capable de :**

1. **Comprendre les vulnérabilités XSS**
   - Identifier les vecteurs d'attaque
   - Comprendre les impacts
   - Implémenter des corrections

2. **Maîtriser Docker**
   - Créer des Dockerfiles
   - Configurer docker-compose
   - Gérer les réseaux et volumes

3. **Développer des applications sécurisées**
   - Valider les entrées utilisateur
   - Échapper les données dangereuses
   - Tester la sécurité

4. **Automatiser les processus**
   - Créer des scripts shell
   - Automatiser les tests
   - Gérer le déploiement

### 🚀 Prochaines étapes

#### **Après ce TP, vous pourriez explorer :**

1. **Autres vulnérabilités OWASP Top 10**
   - Injection SQL
   - CSRF (Cross-Site Request Forgery)
   - Authentification défaillante

2. **Outils de sécurité**
   - OWASP ZAP
   - Burp Suite
   - SonarQube

3. **Intégration continue**
   - GitHub Actions
   - Tests automatisés
   - Analyse de sécurité

4. **Architectures avancées**
   - Microservices
   - API Gateway
   - Load Balancing

---

## 📝 Conclusion

Ce guide vous a expliqué **ligne par ligne** comment j'ai créé ce TP de sécurité web. Chaque fichier, chaque ligne de code a été choisie pour une raison pédagogique spécifique.

**Points clés à retenir :**
- **La vulnérabilité XSS** est facile à comprendre et à démontrer
- **Docker** simplifie grandement le déploiement et la comparaison
- **La sécurité** n'est pas optionnelle, elle doit être intégrée dès le début
- **L'automatisation** améliore la reproductibilité et la fiabilité

**Pour bien apprendre :**
1. **Lisez chaque fichier** attentivement
2. **Testez chaque composant** individuellement
3. **Modifiez le code** pour voir l'impact
4. **Posez-vous des questions** sur chaque décision
5. **Expérimentez** avec de nouvelles fonctionnalités

**Rappel important :** Ce TP est conçu pour l'apprentissage. Ne déployez jamais d'applications vulnérables en production !

Bonne exploration et bon apprentissage ! 🚀🔒
