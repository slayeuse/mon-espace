# Mon espace — ton profil façon Myspace 2006

Deux pages :

- **`/`** : ton profil public, à partager. Les visiteurs peuvent le voir et laisser un commentaire.
- **`/edit`** : ton éditeur privé, protégé par ton e-mail et ton mot de passe. Tu peux tout y modifier et tu vois le résultat en direct.

Tant que `js/config.js` n'est pas rempli, le site tourne en **mode démo** : tu peux tout essayer, mais rien n'est enregistré.

---

## 1. Supabase (5 minutes)

1. Crée un nouveau projet sur supabase.com.
2. Va dans **SQL Editor > New query**. Colle tout le contenu de `supabase/schema.sql` **sauf le bloc final en commentaire**, puis clique sur **Run**.
3. Va dans **Authentication > Users > Add user > Create new user**. Mets ton e-mail et un mot de passe, et coche *Auto Confirm User*.
4. Dans **Authentication > Sign In / Providers**, désactive **Allow new users to sign up**. Comme ça, personne d'autre ne peut se créer de compte. Même si quelqu'un y arrivait, il ne pourrait pas modifier ton profil : seul le propriétaire a les droits.
5. De retour dans le **SQL Editor**, exécute la dernière étape. Enlève les `--` au début des lignes et mets ton e-mail :
   ```sql
   insert into public.profile (owner)
   select id from auth.users where email = 'ton-email@exemple.com'
   on conflict (id) do update set owner = excluded.owner;
   ```
6. Va dans **Project Settings > API**. Copie le *Project URL* et la clé *anon public* dans `js/config.js`. Cette clé est faite pour être publique : ce sont les règles de sécurité (RLS) du schéma qui protègent tes données.

## 2. Vercel

1. Mets le dossier sur GitHub, puis dans Vercel : **Add New > Project**, et choisis le dépôt.
2. Pour *Framework Preset*, choisis **Other**. Il n'y a ni commande de build ni dossier de sortie à régler : c'est un site statique.
3. Clique sur **Deploy**. Ton profil sera à l'adresse `https://ton-projet.vercel.app/` et ton éditeur à `/edit`.

## 3. Personnaliser

Ouvre `/edit`, connecte-toi, modifie ce que tu veux, puis clique sur **Enregistrer** (ou fais Ctrl/Cmd + S).

| Onglet | Ce qu'il contient |
|---|---|
| Profil | Nom, phrase, photo, âge, ville, humeur, « En ligne ! », langue des libellés (FR ou EN comme le vrai) |
| Intérêts | Général / Musique / Films / Télé / Livres / Héros (HTML autorisé), et les détails |
| Présentations | « À propos de moi » et « Qui j'aimerais rencontrer », avec boutons gras, couleur, défilement, image… |
| Blog | Tes articles, affichés sur le profil et sur la page `#blog` |
| Top amis | Top 4 à 24, photo et lien pour chaque ami, ordre réglable, nombre d'amis affiché |
| Musique | Playlist de MP3/M4A envoyés (50 Mo max par fichier) ou de liens YouTube / SoundCloud |
| Look | 4 thèmes prêts à l'emploi, toutes les couleurs, image de fond, police, transparence, curseur perso, paillettes, neige, nom arc-en-ciel, texte qui défile, compteur de visites |
| Code | Ton CSS perso (il écrase tout) et du HTML en haut de page, avec la liste des classes |
| Commentaires | Les commentaires reçus, avec un bouton pour supprimer |

Les classes CSS (`.profile`, `.col.left`, `.contact`, `.blurbs`, `.friends`, `.comments-table`…) sont proches de celles des layouts SpaceHey. Beaucoup de layouts trouvés en ligne marchent en les collant directement, mais certains devront être un peu adaptés.

## Bon à savoir

- **Commentaires** : ils sont publiés tout de suite. Le HTML est filtré : seules les balises `b i u s br img font center marquee` passent. Les scripts sont supprimés. Il y a aussi un anti-spam simple : 5 commentaires maximum par minute.
- **Tes propres champs** (présentations, intérêts, blog, HTML du haut, CSS) acceptent n'importe quel HTML, comme sur Myspace. N'y colle que du code dont tu connais la provenance.
- **Musique** : elle ne démarre pas toute seule. C'est voulu, et de toute façon les navigateurs bloquent la lecture automatique.
- **Stockage** : l'offre gratuite de Supabase donne 1 Go pour tes images et tes MP3.
- **Tester en local** : lance `python3 -m http.server` dans le dossier, puis ouvre `http://localhost:8000`.
