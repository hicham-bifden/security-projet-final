#!/usr/bin/env python3
"""
Script de test pour démontrer la vulnérabilité XSS
"""

import requests
import time

def test_xss_vulnerability():
    """Test de la vulnérabilité XSS sur l'application vulnérable"""
    
    print("🔍 Test de vulnérabilité XSS")
    print("=" * 50)
    
    # URL de l'application vulnérable
    url = "http://localhost:5000"
    
    # Payload XSS à tester
    xss_payloads = [
        "<script>alert('XSS détecté !')</script>",
        "<img src=x onerror=alert('XSS via image')>",
        "<svg onload=alert('XSS via SVG')>",
        "<iframe src='javascript:alert(\"XSS via iframe\")'></iframe>"
    ]
    
    try:
        # Test de connexion
        response = requests.get(url, timeout=5)
        if response.status_code == 200:
            print("✅ Application vulnérable accessible")
        else:
            print(f"❌ Erreur de connexion: {response.status_code}")
            return
            
        # Test de chaque payload
        for i, payload in enumerate(xss_payloads, 1):
            print(f"\n🧪 Test {i}: {payload}")
            
            # Envoi du payload via POST
            data = {"user_input": payload}
            response = requests.post(url, data=data, timeout=5)
            
            if response.status_code == 200:
                # Vérifier si le payload est présent dans la réponse
                if payload in response.text:
                    print(f"⚠️  VULNÉRABILITÉ DÉTECTÉE: Le payload est présent dans la réponse")
                    print(f"   Cela signifie que l'application est vulnérable au XSS")
                else:
                    print(f"✅ Payload échappé correctement")
            else:
                print(f"❌ Erreur lors de l'envoi: {response.status_code}")
                
    except requests.exceptions.ConnectionError:
        print("❌ Impossible de se connecter à l'application")
        print("   Assurez-vous que l'application vulnérable est démarrée:")
        print("   cd vulnerable_app && docker-compose up --build")
    except Exception as e:
        print(f"❌ Erreur: {e}")

def test_fixed_application():
    """Test de l'application corrigée"""
    
    print("\n\n🔒 Test de l'application sécurisée")
    print("=" * 50)
    
    # URL de l'application corrigée
    url = "http://localhost:5001"
    
    # Payload XSS à tester
    xss_payload = "<script>alert('XSS détecté !')</script>"
    
    try:
        # Test de connexion
        response = requests.get(url, timeout=5)
        if response.status_code == 200:
            print("✅ Application sécurisée accessible")
        else:
            print(f"❌ Erreur de connexion: {response.status_code}")
            return
            
        # Test du payload
        print(f"\n🧪 Test de sécurité: {xss_payload}")
        
        # Envoi du payload via POST
        data = {"user_input": xss_payload}
        response = requests.post(url, data=data, timeout=5)
        
        if response.status_code == 200:
            # Vérifier si le payload est échappé
            if xss_payload in response.text:
                print(f"⚠️  ATTENTION: Le payload est encore présent (vérifiez la correction)")
            else:
                print(f"✅ SÉCURISÉ: Le payload a été échappé correctement")
                print(f"   L'application n'est plus vulnérable au XSS")
        else:
            print(f"❌ Erreur lors de l'envoi: {response.status_code}")
                
    except requests.exceptions.ConnectionError:
        print("❌ Impossible de se connecter à l'application sécurisée")
        print("   Assurez-vous que l'application corrigée est démarrée:")
        print("   cd fixed_app && docker-compose up --build")
    except Exception as e:
        print(f"❌ Erreur: {e}")

if __name__ == "__main__":
    print("🚀 Démarrage des tests de sécurité XSS")
    print("Assurez-vous que les applications sont démarrées avant de lancer ce script")
    
    # Test de l'application vulnérable
    test_xss_vulnerability()
    
    # Test de l'application corrigée
    test_fixed_application()
    
    print("\n\n📋 Résumé des tests:")
    print("- L'application vulnérable doit montrer le payload XSS dans la réponse")
    print("- L'application sécurisée doit échapper le payload XSS")
    print("- Vérifiez visuellement dans le navigateur pour confirmer les résultats")
