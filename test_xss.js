#!/usr/bin/env node
/**
 * Script de test pour démontrer la vulnérabilité XSS
 * Utilise Node.js natif (pas de dépendances externes)
 */

const http = require('http');

// Configuration des tests
const config = {
    vulnerable: { host: 'localhost', port: 3000, name: 'Vulnérable' },
    fixed: { host: 'localhost', port: 3001, name: 'Sécurisée' }
};

// Payloads XSS à tester
const xssPayloads = [
    '<script>alert("XSS détecté !")</script>',
    '<img src=x onerror=alert("XSS via image")>',
    '<svg onload=alert("XSS via SVG")>',
    '<iframe src="javascript:alert(\'XSS via iframe\')"></iframe>',
    '<script>document.body.innerHTML="<h1>HACKED!</h1>"</script>'
];

/**
 * Effectue une requête HTTP
 */
function makeRequest(options, data = null) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => resolve({ statusCode: res.statusCode, body }));
        });
        
        req.on('error', reject);
        
        if (data) {
            req.write(data);
        }
        
        req.end();
    });
}

/**
 * Teste une application spécifique
 */
async function testApplication(appConfig) {
    console.log(`\n🔍 Test de l'application ${appConfig.name}`);
    console.log('=' .repeat(50));
    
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
        } else {
            console.log(`❌ Erreur de connexion: ${getResponse.statusCode}`);
            return;
        }
        
        // Test de chaque payload
        for (let i = 0; i < xssPayloads.length; i++) {
            const payload = xssPayloads[i];
            console.log(`\n🧪 Test ${i + 1}: ${payload}`);
            
            // Préparer les données POST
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
            
            if (postResponse.statusCode === 302 || postResponse.statusCode === 200) {
                // Récupérer la page après soumission
                const finalResponse = await makeRequest({
                    hostname: appConfig.host,
                    port: appConfig.port,
                    path: '/',
                    method: 'GET'
                });
                
                if (finalResponse.statusCode === 200) {
                    // Vérifier si le payload est présent dans la réponse
                    if (finalResponse.body.includes(payload)) {
                        console.log(`⚠️  VULNÉRABILITÉ DÉTECTÉE: Le payload est présent dans la réponse`);
                        console.log(`   Cela signifie que l'application est vulnérable au XSS`);
                    } else {
                        console.log(`✅ Payload échappé correctement`);
                    }
                }
            } else {
                console.log(`❌ Erreur lors de l'envoi: ${postResponse.statusCode}`);
            }
            
            // Petite pause entre les tests
            await new Promise(resolve => setTimeout(resolve, 500));
        }
        
    } catch (error) {
        if (error.code === 'ECONNREFUSED') {
            console.log(`❌ Impossible de se connecter à l'application ${appConfig.name}`);
            console.log(`   Assurez-vous que l'application est démarrée:`);
            console.log(`   cd ${appConfig.name === 'Vulnérable' ? 'vulnerable_app' : 'fixed_app'} && docker-compose up --build`);
        } else {
            console.log(`❌ Erreur: ${error.message}`);
        }
    }
}

/**
 * Fonction principale
 */
async function main() {
    console.log('🚀 Démarrage des tests de sécurité XSS');
    console.log('Assurez-vous que les applications sont démarrées avant de lancer ce script');
    console.log('\n📋 Commandes de démarrage:');
    console.log('   Application vulnérable: cd vulnerable_app && docker-compose up --build');
    console.log('   Application sécurisée: cd fixed_app && docker-compose up --build');
    
    // Test de l'application vulnérable
    await testApplication(config.vulnerable);
    
    // Test de l'application sécurisée
    await testApplication(config.fixed);
    
    console.log('\n\n📋 Résumé des tests:');
    console.log('- L\'application vulnérable doit montrer le payload XSS dans la réponse');
    console.log('- L\'application sécurisée doit échapper le payload XSS');
    console.log('- Vérifiez visuellement dans le navigateur pour confirmer les résultats');
    console.log('\n🌐 URLs des applications:');
    console.log(`   Vulnérable: http://localhost:${config.vulnerable.port}`);
    console.log(`   Sécurisée: http://localhost:${config.fixed.port}`);
}

// Lancement du script
if (require.main === module) {
    main().catch(console.error);
}
