# JobLens – Agent de présélection des candidats

JobLens (aussi appelé NueraHire) est une plateforme de recrutement intelligente. Elle s'appuie sur des agents IA pour automatiser l'analyse des CV, la mise en correspondance candidat/offre, la préparation d'entretiens, la génération de lettres de motivation et les recommandations de carrière.

Elle s'adresse à deux types d'utilisateurs :

- **Candidats** : inscription, dépôt de CV, recherche d'offres, candidature, lettre de motivation, conseils de carrière et entraînement aux entretiens.
- **Recruteurs** : création d'offres, consultation des candidats classés par score de compatibilité, rapports détaillés et génération de questions d'entretien.

## Fonctionnalités

- **Analyse de CV** : extraction des informations (coordonnées, expérience, compétences, formation) à partir d'un PDF, puis calcul d'un embedding.
- **Analyse d'offres** : extraction des compétences et exigences d'une offre, puis calcul d'un embedding.
- **Matching** : score de compatibilité entre un CV et une offre, avec rapport détaillé.
- **Recommandations** : offres pertinentes pour un candidat, et tendances du marché.
- **Lettres de motivation** : génération personnalisée, exportable en PDF.
- **Parcours de carrière** : suggestions d'évolution et plan d'apprentissage personnalisé.
- **Entretiens** : génération de questions à partir du CV et de l'offre, simulateur d'entretien et retour (feedback).
- **Tableau de bord recruteur** : statistiques et candidatures par offre.

## Architecture

| Partie | Technologies | Rôle |
|---|---|---|
| Backend | FastAPI, Uvicorn | API REST et routes des agents |
| Agents IA | CrewAI, LangChain, OpenAI, Google GenAI, Sentence Transformers | Analyse, matching, génération de texte |
| Recherche vectorielle | FAISS, pgvector | Stockage et recherche des embeddings |
| Base de données | MongoDB (via `motor`), SQLAlchemy/PostgreSQL | Utilisateurs, offres, candidatures |
| Documents | PyMuPDF, pdfminer.six, python-docx, fpdf2 | Lecture des CV et export PDF |
| Frontend | Next.js, React, TypeScript, Tailwind CSS | Interface candidats et recruteurs |

Les agents sont définis dans `app/definitions/` (`agents.yml`, `tasks.yml`, `prompt.yml`) et implémentés dans `app/agents/`. Les routes sont dans `app/routes/`.

## Structure du projet

```
JobLnes_full_project/
├── app/
│   ├── agents/             # Agents IA (CV, offres, matching, lettres, carrière...)
│   ├── core/               # Configuration et connexion à la base de données
│   ├── definitions/        # Définitions YAML des agents, tâches et prompts
│   ├── orchestrator/       # Orchestration des agents (CrewAI)
│   ├── routes/             # Routes FastAPI
│   ├── schemas/            # Modèles Pydantic
│   └── scripts/            # Calcul des embeddings
├── joblens_frontend/       # Application Next.js
├── scripts/                # Scripts utilitaires (nettoyage, données d'entraînement...)
├── architecture.md         # Spécification détaillée du frontend
├── requirements.txt
└── .gitignore
```

## Prérequis

- Python 3.10 ou plus
- Node.js 18 ou plus
- MongoDB en local sur le port `27017`
- Une clé API Google GenAI et/ou OpenAI

## Installation

### 1. Backend

```bash
cd JobLnes_full_project
python -m venv .venv
source .venv/bin/activate        # Windows : .venv\Scripts\activate
pip install -r requirements.txt
```

Crée un fichier `.env` à la racine de `JobLnes_full_project/` :

```env
GOOGLE_GENAI_API_KEY=ta_cle_api
DEV_MODE=false
```

Ne versionne jamais ce fichier : il doit figurer dans `.gitignore`.

### 2. Frontend

```bash
cd joblens_frontend
npm install
```

## Lancement

Démarre MongoDB, puis l'API :

```bash
cd JobLnes_full_project
uvicorn app.main:app --reload --port 8000
```

La documentation interactive de l'API est disponible sur http://127.0.0.1:8000/docs.

Dans un second terminal, lance le frontend :

```bash
cd joblens_frontend
npm run dev
```

L'interface est disponible sur http://localhost:3000. Ce port est autorisé par le CORS de l'API.

## Principaux endpoints

| Méthode | Route | Description |
|---|---|---|
| POST | `/agents/cv/parse-and-embed` | Analyse et indexe un CV |
| POST | `/agents/job_embedding/embed` | Indexe une offre |
| POST | `/agents/matcher/match` | Score de compatibilité CV/offre |
| POST | `/agents/cover_letter/generate_pdf` | Génère une lettre de motivation en PDF |
| POST | `/agents/career_path/recommend` | Suggestions de parcours de carrière |
| POST | `/users/signup` | Création de compte |
| POST | `/users/login` | Connexion |
| GET | `/recruiter/dashboard-stats` | Statistiques du tableau de bord recruteur |

## Scripts utiles

```bash
python app/scripts/encode_cv_embeddings.py
python app/scripts/encode_job_embeddings.py
python scripts/batch_embed_jobs.py
```

Ces scripts calculent les embeddings des CV et des offres déjà présents en base.

## Points d'attention

- La configuration de MongoDB (`app/core/config.py`) pointe vers `localhost`. Pour un déploiement, utilise une variable d'environnement.
- Le CORS n'autorise que `http://localhost:3000`.
- Vérifie les versions des dépendances dans `requirements.txt` avant installation : certaines (`pandas=...`, `PyMuPDF` avec un espace en début de ligne) peuvent nécessiter une correction.
