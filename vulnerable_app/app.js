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

// Page d'accueil avec vulnérabilité XSS
app.get('/', (req, res) => {
    const html = `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>🚨 Application Vulnérable - TP Sécurité</title>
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
        .warning { 
            background-color: #fff3cd; 
            border: 1px solid #ffeaa7; 
            color: #856404; 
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
            border-color: #007bff; 
            outline: none; 
        }
        button { 
            background-color: #dc3545; 
            color: white; 
            padding: 12px 25px; 
            border: none; 
            border-radius: 5px; 
            cursor: pointer; 
            font-size: 16px; 
            font-weight: bold; 
            margin-right: 10px; 
        }
        button:hover { 
            background-color: #c82333; 
        }
        .clear-btn { 
            background-color: #6c757d; 
        }
        .clear-btn:hover { 
            background-color: #5a6268; 
        }
        .message { 
            margin-top: 25px; 
            padding: 20px; 
            background-color: #e9ecef; 
            border-radius: 5px; 
            border-left: 4px solid #007bff; 
        }
        .message h3 { 
            margin-top: 0; 
            color: #007bff; 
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
        .no-messages { 
            text-align: center; 
            color: #6c757d; 
            font-style: italic; 
            padding: 20px; 
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🚨 Application Vulnérable - TP Sécurité Web</h1>
        
        <div class="warning">
            <strong>⚠️ ATTENTION :</strong> Cette application contient une vulnérabilité XSS intentionnelle pour le TP.
        </div>
        
        <h2>📝 Formulaire de saisie</h2>
        <form method="POST" action="/submit">
            <div class="form-group">
                <label for="user_input">Entrez votre message :</label>
                <input type="text" id="user_input" name="user_input" 
                       placeholder="Tapez votre message ici..." required>
            </div>
            <button type="submit">🚀 Envoyer</button>
            <a href="/clear" class="clear-btn" style="text-decoration: none; display: inline-block; padding: 12px 25px; background-color: #6c757d; color: white; border-radius: 5px; font-size: 16px; font-weight: bold;">🗑️ Effacer tous les messages</a>
        </form>
        
        <div class="warning">
            <h3>🔍 Test de vulnérabilité XSS :</h3>
            <p>Essayez d'injecter ce code JavaScript :</p>
            <div class="code-example">&lt;script&gt;alert('XSS détecté !')&lt;/script&gt;</div>
            <p><strong>Résultat attendu :</strong> Une alerte JavaScript s'affichera, prouvant la vulnérabilité.</p>
        </div>
        
        <div class="messages-list">
            <h3>📋 Messages reçus :</h3>
            ${messages.length === 0 ? 
                '<div class="no-messages">Aucun message pour le moment. Entrez votre premier message ci-dessus !</div>' :
                messages.map(msg => `
                    <div class="message-item">
                        <strong>Message :</strong>
                        <div>${msg}</div>
                    </div>
                `).join('')
            }
        </div>
    </div>
</body>
</html>`;
    
    res.send(html);
});

// Endpoint pour recevoir les messages (VULNÉRABLE)
app.post('/submit', (req, res) => {
    const userInput = req.body.user_input;
    
    if (userInput && userInput.trim()) {
        // VULNÉRABILITÉ XSS : Le contenu utilisateur est stocké et affiché sans échappement
        messages.push(userInput);
        console.log('Message reçu (vulnérable):', userInput);
    }
    
    res.redirect('/');
});

// Endpoint pour effacer tous les messages
app.get('/clear', (req, res) => {
    messages = [];
    console.log('Tous les messages ont été effacés');
    res.redirect('/');
});

// Démarrage du serveur
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚨 Application vulnérable démarrée sur http://localhost:${PORT}`);
    console.log('⚠️  Cette application contient une vulnérabilité XSS intentionnelle !');
});
