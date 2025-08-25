#!/bin/bash

echo "🛑 Arrêt du TP Sécurité Web - XSS"
echo "=================================="

# Arrêter l'application vulnérable
echo ""
echo "🔍 Arrêt de l'application vulnérable..."
cd vulnerable_app
docker-compose down
cd ..

# Arrêter l'application sécurisée
echo ""
echo "🔒 Arrêt de l'application sécurisée..."
cd fixed_app
docker-compose down
cd ..

# Nettoyer les volumes et réseaux
echo ""
echo "🧹 Nettoyage des ressources Docker..."
docker system prune -f

echo ""
echo "✅ Toutes les applications ont été arrêtées !"
echo "🌐 Les applications ne sont plus accessibles"
