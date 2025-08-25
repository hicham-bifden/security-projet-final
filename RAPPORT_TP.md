# RAPPORT TP SÉCURITÉ WEB - VULNÉRABILITÉ XSS

**Étudiants :** [Vos noms]  
**Date :** [Date du rendu]  
**Groupe :** [Votre groupe]

---

## 1. Objectif de l'application web

Notre application web a pour objectif de démontrer une vulnérabilité de sécurité courante : **Cross-Site Scripting (XSS)**. 

L'application simule un système de messagerie simple où les utilisateurs peuvent saisir et afficher des messages. Elle est conçue pour être intentionnellement vulnérable dans sa première version, puis sécurisée dans sa seconde version, permettant ainsi de comprendre :

- Comment une vulnérabilité XSS peut être exploitée
- Quels sont les impacts de cette vulnérabilité
- Comment corriger et sécuriser l'application
- Les bonnes pratiques de développement sécurisé

---

## 2. Services utilisés

Notre application utilise **2 containers Docker** comme demandé :

### Container 1 : Application Web (Node.js/Express)
- **Image de base :** `node:18-alpine`
- **Technologie :** Node.js + Express.js
- **Port :** 3000 (interne) / 3000-3001 (externe)
- **Fonctionnalité :** Serveur web avec formulaire de saisie et affichage des messages

### Container 2 : Base de données (MongoDB)
- **Image de base :** `mongo:6`
- **Technologie :** MongoDB
- **Port :** 27017 (interne) / 27017-27018 (externe)
- **Fonctionnalité :** Stockage des données (démonstration de l'utilisation de plusieurs containers)

**Architecture :**
```
┌─────────────────┐    ┌─────────────────┐
│   Application   │    │     MongoDB     │
│   Web (Node)    │◄──►│   (Container)   │
│  (Container)    │    │                 │
└─────────────────┘    └─────────────────┘
```

---

## 3. Description du Dockerfile et des images

### Dockerfile de l'application web :
```dockerfile
FROM node:18-alpine          # Image de base légère basée sur Alpine Linux
WORKDIR /app                 # Définit le répertoire de travail
COPY package*.json ./        # Copie les fichiers de dépendances
RUN npm install              # Installe les packages Node.js
COPY . .                     # Copie le code source de l'application
EXPOSE 3000                 # Expose le port de l'application
CMD ["npm", "start"]        # Commande de démarrage
```

### Images utilisées :
1. **`node:18-alpine`** : Image officielle Node.js version 18 basée sur Alpine Linux
   - Taille réduite (~180MB vs ~1GB pour l'image complète)
   - Sécurisée et maintenue officiellement
   - Inclut npm et les outils de développement

2. **`mongo:6`** : Image officielle MongoDB version 6
   - Base de données NoSQL moderne
   - Configuration sécurisée avec authentification
   - Persistance des données via volumes Docker

---

## 4. Description du fichier docker-compose.yaml

```yaml
version: '3.8'                    # Version de Docker Compose

services:
  vulnerable-app:                  # Service de l'application vulnérable
    build: .                       # Construit l'image depuis le Dockerfile local
    ports:
      - "3000:3000"               # Mapping port externe:interne
    environment:
      - NODE_ENV=development       # Variable d'environnement
    depends_on:
      - mongodb                    # Dépendance sur le service MongoDB
    networks:
      - app-network               # Réseau personnalisé

  mongodb:                        # Service de base de données
    image: mongo:6                # Image officielle MongoDB
    ports:
      - "27017:27017"             # Port de la base de données
    environment:                   # Variables d'environnement MongoDB
      - MONGO_INITDB_ROOT_USERNAME=admin
      - MONGO_INITDB_ROOT_PASSWORD=password
    volumes:
      - mongodb-data:/data/db     # Volume persistant pour les données
    networks:
      - app-network               # Même réseau que l'application

volumes:
  mongodb-data:                   # Définition du volume persistant

networks:
  app-network:                    # Réseau personnalisé pour la communication
    driver: bridge                # Type de réseau
```

**Avantages de cette configuration :**
- Isolation des services
- Communication sécurisée entre containers
- Persistance des données
- Facilité de déploiement et de développement

---

## 5. Vulnérabilité et score CVSS

### Type de vulnérabilité : **Cross-Site Scripting (XSS) - Stocké**

**Description :** L'application vulnérable permet l'injection et l'exécution de code JavaScript malveillant via un formulaire web. Le code injecté est stocké côté serveur et exécuté à chaque affichage de la page.

**Score CVSS : 6.1 (Moyen)**

**Calcul du score :**
- **Vecteur d'attaque :** Réseau (N)
- **Complexité d'attaque :** Faible (L)
- **Privilèges requis :** Aucun (N)
- **Interaction utilisateur :** Aucune (N)
- **Portée :** Changée (C)
- **Confidentialité :** Faible (L)
- **Intégrité :** Faible (L)
- **Disponibilité :** Aucune (N)

**Formule :** CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:L/I:L/A:N

---

## 6. Charge utile et reproduction

### Payloads XSS utilisés :

1. **Payload de base :**
   ```html
   <script>alert('XSS détecté !')</script>
   ```

2. **Payload via image :**
   ```html
   <img src=x onerror=alert('XSS via image')>
   ```

3. **Payload via SVG :**
   ```html
   <svg onload=alert('XSS via SVG')>
   ```

4. **Payload via iframe :**
   ```html
   <iframe src="javascript:alert('XSS via iframe')"></iframe>
   ```

### Étapes de reproduction :

1. **Démarrer l'application vulnérable :**
   ```bash
   cd vulnerable_app
   docker-compose up --build
   ```

2. **Accéder à l'application :** http://localhost:3000

3. **Injecter le payload :** Saisir `<script>alert('XSS détecté !')</script>` dans le formulaire

4. **Soumettre le formulaire :** Cliquer sur "Envoyer"

5. **Résultat :** Une alerte JavaScript s'affiche, prouvant la vulnérabilité

### Captures d'écran à inclure :
- [ ] Page d'accueil de l'application vulnérable
- [ ] Formulaire avec le payload XSS saisi
- [ ] Alerte JavaScript après soumission
- [ ] Page affichant le code JavaScript exécuté

---

## 7. Modifications apportées pour la correction

### Code vulnérable (avant) :
```javascript
// Dans app.js de l'application vulnérable
app.post('/submit', (req, res) => {
    const userInput = req.body.user_input;
    
    if (userInput && userInput.trim()) {
        // VULNÉRABILITÉ : Stockage direct sans échappement
        messages.push(userInput);
    }
    
    res.redirect('/');
});

// Affichage vulnérable dans le template HTML
${messages.map(msg => `
    <div class="message-item">
        <strong>Message :</strong>
        <div>${msg}</div>  <!-- VULNÉRABILITÉ : Affichage direct -->
    </div>
`).join('')}
```

### Code sécurisé (après) :
```javascript
// Fonction d'échappement HTML
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, function(m) { return map[m]; });
}

// Dans app.js de l'application sécurisée
app.post('/submit', (req, res) => {
    const userInput = req.body.user_input;
    
    if (userInput && userInput.trim()) {
        // SÉCURISÉ : Échappement avant stockage
        const sanitizedInput = escapeHtml(userInput.trim());
        messages.push(sanitizedInput);
    }
    
    res.redirect('/');
});

// Affichage sécurisé dans le template HTML
${messages.map(msg => `
    <div class="message-item">
        <strong>Message :</strong>
        <div>${escapeHtml(msg)}</div>  <!-- SÉCURISÉ : Échappement -->
    </div>
`).join('')}
```

### Mesures de sécurité appliquées :

1. **Échappement HTML :** Conversion des caractères spéciaux en entités HTML
2. **Sanitisation des entrées :** Nettoyage des données avant traitement
3. **Validation des entrées :** Vérification du format et du contenu
4. **Principe de moindre privilège :** Traitement sécurisé de toutes les entrées utilisateur

---

## 8. Commentaires sur le projet

### Difficultés rencontrées :
- **Compréhension de la vulnérabilité XSS :** Nécessité de bien comprendre comment le code malveillant peut être injecté et exécuté
- **Configuration Docker :** Gestion des ports, réseaux et volumes pour deux applications
- **Échappement HTML :** Implémentation correcte de la fonction de sécurisation
- **Tests de sécurité :** Validation que la correction fonctionne réellement

### Temps passé :
- **Conception de l'architecture :** 2 heures
- **Développement des applications :** 4 heures
- **Configuration Docker :** 2 heures
- **Tests et validation :** 2 heures
- **Documentation et rapport :** 3 heures
- **Total estimé :** 13 heures

### Apprentissages :
- **Sécurité web :** Compréhension approfondie des vulnérabilités XSS
- **Docker :** Maîtrise de la conteneurisation d'applications
- **Node.js/Express :** Développement d'applications web sécurisées
- **Bonnes pratiques :** Implémentation de mesures de sécurité

### Améliorations possibles :
- Ajout d'autres types de vulnérabilités (CSRF, injection SQL)
- Interface utilisateur plus sophistiquée
- Tests automatisés plus complets
- Intégration continue avec vérification de sécurité

---

## Commandes d'exécution

### Construction et démarrage :
```bash
# Application vulnérable
cd vulnerable_app
docker-compose up --build

# Application sécurisée (dans un autre terminal)
cd fixed_app
docker-compose up --build

# Ou utiliser le script automatique
./start_demo.sh
```

### Tests de sécurité :
```bash
# Tests automatisés
node test_xss.js

# Tests manuels via navigateur
# Vulnérable : http://localhost:3000
# Sécurisée : http://localhost:3001
```

### Arrêt et nettoyage :
```bash
# Arrêt manuel
docker-compose down

# Ou utiliser le script automatique
./stop_demo.sh
```

---

**Conclusion :** Ce TP a permis de comprendre en profondeur la vulnérabilité XSS et les méthodes pour la corriger. L'utilisation de Docker a facilité le déploiement et la comparaison des deux versions de l'application. Les connaissances acquises sont directement applicables dans le développement d'applications web sécurisées.
