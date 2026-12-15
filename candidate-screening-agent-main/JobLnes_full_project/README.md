
# NueraHire - Agent de présélection des candidats

NueraHire est une plateforme intelligente conçue pour rationaliser le processus de recrutement pour les recruteurs et améliorer l'expérience de recherche d'emploi pour les candidats. La plateforme s'appuie sur une architecture à base d'agents pour automatiser des tâches telles que l'analyse de CV, la mise en correspondance de postes et la génération de contenu.

## Scénarios d'utilisation

### Pour les candidats

**1. Inscription et création de profil transparentes**

*   **Inscription :** Les candidats peuvent créer un compte sur la plateforme NueraHire.
*   **Téléchargement de CV :** Après l'inscription, les candidats peuvent télécharger leur CV au format PDF.
*   **Remplissage automatique du profil :** Le système analyse automatiquement le CV téléchargé et remplit les informations du profil du candidat, y compris les informations personnelles, l'expérience professionnelle, la formation, les compétences, etc.
*   **Gestion du profil :** Les candidats peuvent consulter, modifier et mettre à jour les informations de leur profil à tout moment.

**2. Recherche d'emploi et candidature intelligentes**

*   **Recherche d'emploi :** Les candidats peuvent rechercher des offres d'emploi en fonction de mots-clés, de lieu et d'autres filtres.
*   **Recommandations de postes :** Le système recommande de manière proactive des offres d'emploi pertinentes aux candidats en fonction de leur profil et de leur CV.
*   **Génération de lettres de motivation :** Lorsqu'un candidat trouve un emploi qui l'intéresse, le système peut générer une lettre de motivation personnalisée et adaptée à la description du poste.

**3. Outils d'amélioration de carrière**

*   **Booster de carrière :** Les candidats peuvent recevoir des conseils personnalisés sur la manière d'améliorer leur parcours professionnel, y compris des suggestions de compétences à acquérir et de domaines sur lesquels se concentrer.
*   **Parcours d'apprentissage :** Le système peut générer un parcours d'apprentissage personnalisé pour aider les candidats à acquérir de nouvelles compétences et à atteindre leurs objectifs de carrière.
*   **Préparation aux entretiens :** Les candidats peuvent s'entraîner aux entretiens avec un agent d'entretien IA qui peut poser des questions pertinentes et fournir des commentaires.

### Pour les recruteurs

**1. Publication et analyse d'offres d'emploi sans effort**

*   **Publication d'offres d'emploi :** Les recruteurs peuvent créer et publier des offres d'emploi sur la plateforme.
*   **Analyse des descriptions de poste :** Le système analyse les descriptions de poste pour extraire les exigences, les compétences et les qualifications clés.

**2. Mise en correspondance et présélection automatisées des candidats**

*   **Mise en correspondance intelligente :** Le système met automatiquement en correspondance les candidats de la base de données avec les offres d'emploi publiées en fonction de la pertinence de leur profil et de leur CV.
*   **Présélection des candidats :** Les recruteurs peuvent consulter une liste restreinte de candidats qualifiés pour chaque offre d'emploi, ce qui leur permet d'économiser du temps et des efforts dans le processus de sélection.
*   **Consultation des profils :** Les recruteurs peuvent consulter les profils détaillés des candidats présélectionnés, y compris leur CV analysé et leurs informations de profil.

## Architecture

La plateforme NueraHire est construite sur une architecture de microservices moderne :

*   **Backend :** Développé en Python à l'aide du framework FastAPI, le backend est responsable de la logique métier principale, de l'orchestration des agents et du service des API RESTful.
*   **Frontend :** Développé en TypeScript à l'aide de la bibliothèque React, le frontend offre une interface utilisateur riche et interactive pour les candidats et les recruteurs.
*   **Agents :** Le cœur de la plateforme est constitué d'une suite d'agents intelligents, chacun étant responsable d'une tâche spécifique (par exemple, analyse de CV, analyse de description de poste, mise en correspondance, etc.). Ces agents sont construits à l'aide de bibliothèques Python telles que NLTK, spaCy et scikit-learn.
*   **Base de données :** MongoDB est utilisé comme base de données principale pour stocker les données des utilisateurs, les informations sur les postes et d'autres données d'application.

## Pour commencer

### Prérequis

*   Python 3.9+
*   Node.js 14+
*   MongoDB

### Installation

1.  **Clonez le référentiel :**
    ```bash
    git clone https://github.com/your-username/candidate-screening-agent.git
    cd candidate-screening-agent
    ```

2.  **Installez les dépendances du backend :**
    ```bash
    pip install -r requirements.txt
    ```

3.  **Installez les dépendances du frontend :**
    ```bash
    cd NueraHire
    npm install
    ```

### Exécution de l'application

1.  **Démarrez le serveur backend :**
    ```bash
    uvicorn app.main:app --reload
    ```

2.  **Démarrez l'application frontend :**
    ```bash
    cd NueraHire
    npm run dev
    ```

L'application sera alors disponible à l'adresse `http://localhost:5173`.
