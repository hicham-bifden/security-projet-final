# 🚀 DÉMARRAGE RAPIDE - TP SÉCURITÉ WEB

## ⚡ Démarrage en 3 étapes

### 1. Démarrer tout automatiquement
```bash
./start_demo.sh
```

### 2. Tester la vulnérabilité
- Allez sur **http://localhost:3000** (application vulnérable)
- Entrez : `<script>alert('XSS détecté !')</script>`
- Cliquez "Envoyer"
- **Résultat :** Une alerte JavaScript s'affiche ! 🚨

### 3. Vérifier la correction
- Allez sur **http://localhost:3001** (application sécurisée)
- Entrez le même code
- **Résultat :** Le code est affiché comme du texte, pas exécuté ! ✅

## 🛑 Arrêt rapide
```bash
./stop_demo.sh
```

## 📋 Structure du projet
```
tp_securite_web/
├── vulnerable_app/     # 🚨 Application vulnérable (port 3000)
├── fixed_app/          # ✅ Application sécurisée (port 3001)
├── start_demo.sh       # 🚀 Script de démarrage automatique
├── stop_demo.sh        # 🛑 Script d'arrêt automatique
├── test_xss.js         # 🧪 Tests automatisés
└── README.md           # 📖 Documentation complète
```

## 🧪 Tests automatisés
```bash
node test_xss.js
```

## 🔍 Vulnérabilité démontrée
- **Type :** Cross-Site Scripting (XSS) - Stocké
- **Score CVSS :** 6.1 (Moyen)
- **Impact :** Exécution de code JavaScript malveillant

## 🛡️ Correction appliquée
- Fonction d'échappement HTML
- Sanitisation des entrées utilisateur
- Validation des données

## 📚 Documentation complète
- **README.md** : Guide détaillé
- **RAPPORT_TP.md** : Modèle de rapport pour le TP
- **test_xss.js** : Script de test automatisé

---
**💡 Conseil :** Commencez par `./start_demo.sh` puis testez manuellement dans votre navigateur !
