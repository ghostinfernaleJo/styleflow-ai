# Présentation du Projet : StyleFlow AI (v3.0)

StyleFlow AI est une plateforme d'automatisation de la création visuelle conçue pour les agences de communication. Elle permet de générer des visuels (flyers, stories, carrousels) en respectant l'ADN visuel de chaque client en seulement 3 clics.

## Architecture Technique
- **Frontend** : React 18 + Vite + Tailwind CSS + Zustand (Gestion d'état).
- **Backend** : Python 3.12 + FastAPI.
- **Base de Données** : PostgreSQL 16 (via Docker).
- **Orchestration IA** : n8n (Docker local) intégrant Together AI (FLUX.1) et Google Gemini 2.0 Flash.
- **Stockage** : Cloudinary (CDN pour images, logos et polices).

## Fonctionnalités déjà implémentées

### 1. Fondations & Authentification (Module 01)
- Système d'inscription et de connexion avec JWT (JSON Web Tokens).
- Gestion des sessions et persistance de l'utilisateur.
- Système de crédits pour la génération.

### 2. Gestion des Clients & Identité Visuelle (Module 02 & 03)
- **Base de données clients** : Ajout, modification et suppression de clients.
- **Charte graphique** : Définition des couleurs (primaire, secondaire, accent).
- **Gestion des Assets** : Upload et stockage sur Cloudinary des logos et des polices de caractères (.ttf/.otf).

### 3. Intelligence Visuelle & Prompting (Module 09, 10 & 11)
- **Reverse Prompting** : Analyse d'images de référence via Gemini 2.0 Flash Vision pour extraire l'ADN visuel (style, lumière, composition).
- **Prompt Mère** : Génération automatique d'un prompt "source" cohérent pour chaque client.
- **Règles de Prompting** : Système à 3 niveaux (Global, Client, Type de visuel) pour une cohérence parfaite.

### 4. Génération de Contenu (Module 04, 05 & 06)
- **Moteur de génération** : Intégration avec n8n pour piloter FLUX.1.
- **Multi-formats** : Support des formats 1:1 (Post), 9:16 (Story), 16:9 (YouTube) et 4:5.
- **Carrousels** : Capacité de générer des séries de visuels cohérents (jusqu'à 8 slides).

### 5. Organisation & Productivité (Module 13 & 21)
- **Gestion de Projets** : Regroupement des jobs par projet client.
- **Calendrier Éditorial** : Importation de briefs (Word, Excel, PDF) et planification des visuels.
- **Page "Aujourd'hui"** : Tableau de bord affichant les tâches prioritaires et les actions rapides.

### 6. Interface Utilisateur (Frontend)
- **Dashboard Intelligent** : Vue d'ensemble des crédits et de l'activité.
- **Éditeur de Texte** : Superposition de texte sur les images générées.
- **Galerie & Historique** : Accès rapide à toutes les créations passées avec filtres par client.

## État actuel du projet
Le projet est en version 3.0. L'infrastructure de base est solide, les API backend sont fonctionnelles et l'interface React est connectée. Les workflows de génération IA sont prêts à être utilisés via le webhook n8n configuré.
