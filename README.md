# TP Sécurité Web - Application Vulnérable et Sécurisée

## 🎯 Objectif
Ce TP démontre une vulnérabilité XSS (Cross-Site Scripting) dans une application web Node.js/Express et montre comment la corriger.

## 📁 Structure du projet
```
tp_securite_web/
├── vulnerable_app/          # Application avec vulnérabilité XSS
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── app.js
│   └── package.json
├── fixed_app/               # Application corrigée
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── app.js
│   └── package.json
├── test_xss.js              # Script de test automatisé
└── README.md
```

## 🚀 Instructions d'utilisation

### 1. Tester l'application vulnérable

```bash
cd vulnerable_app
docker-compose up --build
```

L'application sera accessible sur : http://localhost:3000

### 2. Tester l'application sécurisée

```bash
cd fixed_app
docker-compose up --build
```

L'application sera accessible sur : http://localhost:3001

### 3. Démontrer la vulnérabilité XSS

Dans l'application vulnérable, entrez ce payload dans le formulaire :
```html
<script>alert('XSS détecté !')</script>
```

**Résultat attendu :** Une alerte JavaScript s'affichera, prouvant la vulnérabilité.

### 4. Vérifier la correction

Dans l'application sécurisée, entrez le même payload :
```html
<script>alert('XSS détecté !')</script>
```

**Résultat attendu :** Le code sera affiché comme du texte, pas exécuté.

### 5. Tests automatisés

```bash
# Avec Node.js installé
node test_xss.js
```

## 🛑 Arrêter les applications

```bash
# Dans chaque répertoire
docker-compose down
```

## 🔍 Vulnérabilité démontrée

**Type :** Cross-Site Scripting (XSS) - Stocké
**Score CVSS :** 6.1 (Moyen)
**Vecteur d'attaque :** Injection de code JavaScript via formulaire
**Impact :** Exécution de code arbitraire côté client

## 🛡️ Correction appliquée

1. **Fonction d'échappement HTML :** `escapeHtml()` pour convertir les caractères spéciaux
2. **Sanitisation des entrées :** Nettoyage des données avant stockage
3. **Validation des entrées :** Vérification et traitement des données utilisateur
4. **Échappement automatique :** Protection contre l'injection de code

## 📋 Commandes Docker utiles

```bash
# Construire l'image
docker build -t tp-securite .

# Lister les containers
docker ps

# Voir les logs
docker-compose logs

# Nettoyer
docker-compose down -v
docker system prune -f
```

## 🧪 Tests de sécurité

### Payloads XSS à tester :
- `<script>alert('XSS détecté !')</script>`
- `<img src=x onerror=alert('XSS via image')>`
- `<svg onload=alert('XSS via SVG')>`
- `<iframe src="javascript:alert('XSS via iframe')"></iframe>`

### Résultats attendus :
- **Application vulnérable :** Les payloads sont exécutés (alertes JavaScript)
- **Application sécurisée :** Les payloads sont affichés comme du texte

## 🔧 Technologies utilisées

- **Backend :** Node.js + Express.js
- **Containers :** Docker + Docker Compose
- **Base de données :** MongoDB (pour démontrer l'utilisation de plusieurs containers)
- **Tests :** Script Node.js natif (pas de dépendances externes)

## 📝 Notes importantes

- Les deux applications utilisent le port 3000 en interne
- L'application vulnérable est accessible sur le port 3000
- L'application sécurisée est accessible sur le port 3001
- MongoDB est utilisé pour démontrer l'utilisation de plusieurs containers
- Tous les tests peuvent être effectués via le navigateur ou le script automatisé
