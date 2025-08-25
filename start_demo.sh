#!/bin/bash

echo "Démarrage du TP Sécurité Web - XSS"
echo "======================================"

# Vérifier que Docker est installé
if ! command -v docker &> /dev/null; then
    echo "Docker n'est pas installé. Veuillez l'installer d'abord."
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo " Docker Compose n'est pas installé. Veuillez l'installer d'abord."
    exit 1
fi

echo "Docker et Docker Compose sont installés"

# Démarrer l'application vulnérable
echo ""
echo "🔍 Démarrage de l'application vulnérable..."
cd vulnerable_app
docker-compose up --build -d &
cd ..

# Attendre un peu
sleep 5

# Démarrer l'application sécurisée
echo ""
echo "Démarrage de l'application sécurisée..."
cd fixed_app
docker-compose up --build -d &
cd ..

# Attendre que les applications démarrent
echo ""
echo "⏳ Attente du démarrage des applications..."
sleep 10

# Vérifier le statut
echo ""
echo "📊 Statut des applications :"
echo ""

echo "🔍 Application vulnérable :"
docker-compose -f vulnerable_app/docker-compose.yml ps

echo ""
echo "🔒 Application sécurisée :"
docker-compose -f fixed_app/docker-compose.yml ps

echo ""
echo "Applications démarrées !"
echo ""
echo "URLs d'accès :"
echo "   Application vulnérable : http://localhost:3000"
echo "   Application sécurisée  : http://localhost:3001"
echo ""
echo "Pour tester la vulnérabilité XSS :"
echo "   1. Allez sur http://localhost:3000"
echo "   2. Entrez : <script>alert('XSS détecté !')</script>"
echo "   3. Vous devriez voir une alerte JavaScript"
echo ""
echo "Pour vérifier la correction :"
echo "   1. Allez sur http://localhost:3001"
echo "   2. Entrez le même code"
echo "   3. Le code sera affiché comme du texte"
echo ""
echo "Commandes utiles :"
echo "   Voir les logs : docker-compose -f vulnerable_app/docker-compose.yml logs"
echo "   Arrêter tout  : ./stop_demo.sh"
echo "   Tests auto     : node test_xss.js"
