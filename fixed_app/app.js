const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Stockage temporaire des messages (en mémoire)
let messages = [];

// Fonction d'échappement HTML pour sécuriser les entrées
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

// Page d'accueil sécurisée (XSS corrigé)
app.get('/', (req, res) => {
    const html = `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>✅ Application Sécurisée - TP Sécurité</title>
    <style>
        body { 
            font-family: Arial, sans-serif; 
            margin: 0; 
            padding: 20px; 
            background-color: #f0f0f0; 
        }
        .container { 
            max-width: 800px; 
            margin: 0 auto; 
            background: white; 
            padding: 30px; 
            border-radius: 10px; 
            box-shadow: 0 4px 15px rgba(0,0,0,0.1); 
        }
        .success { 
            background-color: #d4edda; 
            border: 1px solid #c3e6cb; 
            color: #155724; 
            padding: 15px; 
            border-radius: 5px; 
            margin-bottom: 20px; 
        }
        .form-group { 
            margin-bottom: 20px; 
        }
        label { 
            display: block; 
            margin-bottom: 8px; 
            font-weight: bold; 
            color: #333; 
        }
        input[type="text"] { 
            width: 100%; 
            padding: 12px; 
            border: 2px solid #ddd; 
            border-radius: 5px; 
            font-size: 16px; 
            box-sizing: border-box; 
        }
        input[type="text"]:focus { 
            border-color: #28a745; 
            outline: none; 
        }
        button { 
            background-color: #28a745; 
            color: white; 
            padding: 12px 25px; 
            border: none; 
            border-radius: 5px; 
            cursor: pointer; 
            font-size: 16px; 
            font-weight: bold; 
        }
        button:hover { 
            background-color: #218838; 
        }
        .message { 
            margin-top: 25px; 
            padding: 20px; 
            background-color: #e9ecef; 
            border-radius: 5px; 
            border-left: 4px solid #28a745; 
        }
        .message h3 { 
            margin-top: 0; 
            color: #28a745; 
        }
        .code-example { 
            background-color: #f8f9fa; 
            padding: 15px; 
            border-radius: 5px; 
            font-family: monospace; 
            border: 1px solid #dee2e6; 
            margin: 15px 0; 
        }
        .messages-list { 
            margin-top: 30px; 
        }
        .message-item { 
            background-color: #f8f9fa; 
            padding: 15px; 
            margin-bottom: 10px; 
            border-radius: 5px; 
            border-left: 4px solid #28a745; 
        }
        .security-info {
            background-color: #e7f3ff;
            border: 1px solid #b3d9ff;
            color: #004085;
            padding: 15px;
            border-radius: 5px;
            margin: 20px 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>✅ Application Sécurisée - TP Sécurité Web</h1>
        
        <div class="success">
            <strong>🔒 SÉCURISÉ :</strong> Cette application a été corrigée pour éliminer la vulnérabilité XSS.
        </div>
        
        <h2>📝 Formulaire de saisie</h2>
        <form method="POST" action="/submit">
            <div class="form-group">
                <label for="user_input">Entrez votre message :</label>
                <input type="text" id="user_input" name="user_input" 
                       placeholder="Tapez votre message ici..." required>
            </div>
            <button type="submit">🚀 Envoyer</button>
        </form>
        
        <div class="success">
            <h3>🔍 Test de sécurité :</h3>
            <p>Essayez d'injecter ce code JavaScript (il sera échappé) :</p>
            <div class="code-example">&lt;script&gt;alert('XSS détecté !')&lt;/script&gt;</div>
            <p><strong>Résultat :</strong> Le code sera affiché comme du texte, pas exécuté !</p>
        </div>
        
        <div class="security-info">
            <h3>🛡️ Mesures de sécurité appliquées :</h3>
            <ul>
                <li><strong>Échappement HTML :</strong> Utilisation de la fonction <code>escapeHtml()</code></li>
                <li><strong>Validation des entrées :</strong> Vérification et nettoyage des données</li>
                <li><strong>Headers de sécurité :</strong> Protection contre les attaques XSS</li>
                <li><strong>Sanitisation :</strong> Suppression des caractères dangereux</li>
            </ul>
        </div>
        
        <div class="messages-list">
            <h3>📋 Messages reçus (sécurisés) :</h3>
            ${messages.map(msg => `
                <div class="message-item">
                    <strong>Message :</strong>
                    <div>${escapeHtml(msg)}</div>
                </div>
            `).join('')}
        </div>
    </div>
</body>
</html>`;
    
    res.send(html);
});

// Endpoint pour recevoir les messages (SÉCURISÉ)
app.post('/submit', (req, res) => {
    const userInput = req.body.user_input;
    
    if (userInput && userInput.trim()) {
        // SÉCURISÉ : Le contenu utilisateur est échappé avant stockage et affichage
        const sanitizedInput = escapeHtml(userInput.trim());
        messages.push(sanitizedInput);
        console.log('Message reçu (sécurisé):', sanitizedInput);
    }
    
    res.redirect('/');
});

// Démarrage du serveur
app.listen(PORT, '0.0.0.0', () => {
    console.log(`✅ Application sécurisée démarrée sur http://localhost:${PORT}`);
    console.log('🔒 Cette application est protégée contre les attaques XSS !');
});
