# EAN-13 Generator

Extension Chrome moderne pour générer et valider des codes-barres EAN-13.

## 📋 Description

EAN-13 Generator est une extension Chrome légère et intuitive qui permet de :
- **Générer** des codes-barres EAN-13 à partir de 12 chiffres
- **Valider** des codes EAN-13 existants (13 chiffres)
- Afficher les codes-barres avec une interface moderne et élégante

## ✨ Fonctionnalités

- 🎯 **Génération EAN-13** : Entrez 12 chiffres pour générer un code EAN-13 complet avec sa clé de contrôle
- ✅ **Validation EAN-13** : Entrez 13 chiffres pour vérifier si un code EAN-13 est valide
- 🎨 **Interface moderne** : Design élégant avec dégradés et animations fluides
- 💬 **Messages intégrés** : Feedback visuel sans alertes popup intrusives
- ⚡ **Validation en temps réel** : Feedback immédiat pendant la saisie
- ⌨️ **Raccourci clavier** : Appuyez sur Entrée pour générer le code

## 🚀 Installation

### Depuis le Chrome Web Store (recommandé)

1. Visitez la page de l'extension sur le Chrome Web Store
2. Cliquez sur **Ajouter à Chrome**
3. Confirmez l'installation

### Mode développeur (pour tester)

1. Ouvrez Google Chrome
2. Allez dans `chrome://extensions/` (ou Menu → Extensions → Gérer les extensions)
3. Activez le **Mode développeur** (toggle en haut à droite)
4. Cliquez sur **Charger l'extension non empaquetée**
5. Sélectionnez le dossier contenant les fichiers de l'extension
6. L'extension apparaît dans la liste

## 📖 Utilisation

### Générer un code EAN-13

1. Cliquez sur l'icône de l'extension dans la barre d'outils Chrome
2. Entrez **12 chiffres** dans le champ de saisie
3. Cliquez sur **Générer** ou appuyez sur **Entrée**
4. Le code-barres EAN-13 complet (13 chiffres) s'affiche avec le code-barres

**Exemple :**
- Entrée : `123456789012`
- Résultat : `1234567890128` (avec code-barres)

### Valider un code EAN-13

1. Cliquez sur l'icône de l'extension
2. Entrez **13 chiffres** dans le champ de saisie
3. Cliquez sur **Générer** ou appuyez sur **Entrée**
4. Si le code est valide, le code-barres s'affiche avec un message de confirmation
5. Si le code est invalide, un message d'erreur s'affiche

**Exemples de validation :**
- ✅ `1234567890128` → Code valide
- ❌ `1234567890129` → Code invalide (clé de contrôle incorrecte)

## 🧪 Tests

### Exemples de génération

Pour vérifier que l'algorithme fonctionne correctement, testez avec ces exemples :

| Entrée (12 chiffres) | Résultat attendu (13 chiffres) |
|---------------------|-------------------------------|
| `123456789012` | `1234567890128` |
| `200123456789` | `2001234567892` |
| `590123412345` | `5901234123457` |

### Exemples de validation

| Code EAN-13 (13 chiffres) | Résultat |
|--------------------------|----------|
| `1234567890128` | ✅ Valide |
| `2001234567892` | ✅ Valide |
| `5901234123457` | ✅ Valide |
| `1234567890129` | ❌ Invalide |

## 📁 Structure du projet

```
CODEBAR_GENERATOR/
├── icons/
│   ├── icon16.png      # Icône 16x16
│   ├── icon32.png      # Icône 32x32
│   ├── icon48.png      # Icône 48x48
│   └── icon128.png     # Icône 128x128
├── JsBarcode.all.min.js # Bibliothèque JsBarcode (local)
├── manifest.json        # Configuration de l'extension
├── popup.html           # Interface utilisateur
├── popup.js             # Logique de génération/validation EAN-13
├── popup.css            # Styles de l'interface
└── README.md            # Documentation
```

## 🔧 Technologies utilisées

- **JavaScript** (ES6+) - Logique de l'extension
- **HTML5** - Structure de l'interface
- **CSS3** - Styles et animations
- **JsBarcode** - Génération des codes-barres
- **Chrome Extension Manifest V3** - API d'extension Chrome

## 📝 Notes techniques

- L'extension utilise **JsBarcode** localement (pas de dépendance externe)
- Compatible avec **Chrome Extension Manifest V3**
- Aucune permission requise (fonctionne hors ligne)
- Code optimisé et prêt pour la production

## 👤 Auteur

**Aziz Thioune**

- GitHub: [@azizthioune](https://github.com/azizthioune)
- LinkedIn: [aziz-thioune-1708a4139](https://www.linkedin.com/in/aziz-thioune-1708a4139)
- Twitter: [@athioune_](https://twitter.com/athioune_)

## 📄 Licence

Ce projet est sous licence MIT. Vous êtes libre d'utiliser, modifier et distribuer ce code.

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à ouvrir une issue ou soumettre une pull request.

## 📮 Support

Pour toute question ou problème, veuillez ouvrir une issue sur GitHub.

---

**Version :** 1.3.1  
**Dernière mise à jour :** Février 2026
