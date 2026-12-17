# Déroulé de l'oral : partie TP2 (filtres de Kalman d'ensemble)

9 slides, environ 5 min 20. Chaque slide porte une seule idée.

Les chiffres viennent de `notebooks/TP2_experiences.ipynb`, sauf mention contraire. Protocole : 200 trajectoires vraies, moyenne sur $t \in [20, 40]$, graine 51. L'incertitude sur chaque moyenne vaut au plus $\pm 0{,}04$ (intervalle de confiance à 95 %). « RMS » désigne toujours l'erreur RMS normalisée $\|\bar{x}^f - x^t\| / \|x^t\|$.

| # | Idée | Durée |
|---|---|---|
| 1 | Du TP1 au TP2 : propager la covariance par un ensemble | 35 s |
| 2 | Objectif : de quoi dépend la performance d'un filtre d'ensemble ? | 35 s |
| 3 | Une seule trajectoire ne suffit pas pour conclure | 30 s |
| 4 | Avec un modèle parfait, le filtre marche si $N$ est assez grand | 35 s |
| 5 | EnKF contre ETKF : l'ordre s'inverse quand $N$ grandit | 40 s |
| 6 | Le réseau d'observation : quoi observer, et à quelle fréquence | 40 s |
| 7 | Avec un modèle faux, le filtre diverge | 35 s |
| 8 | Les remèdes : agrandir $P^f$ | 45 s |
| 9 | Limites et transition vers le TP3 | 30 s |
| | **Total** | **5 min 25** |

Si le temps manque, la slide 3 (protocole) peut passer à l'oral seulement, dans les questions : on retombe à 4 min 55.

---

## Slide 1 : du TP1 au TP2, propager la covariance par un ensemble (35 s)

**Contenu de la slide**
- Gauche, le TP1 : modèle linéaire, erreurs gaussiennes. $P^f = M P^a M^T + Q$, et le filtre de Kalman est exact.
- Droite, le TP2 : Lorenz 63, non linéaire et chaotique. Pas de matrice $M$.
- Schéma : $N$ points autour de l'ébauche. Chacun avance dans le vrai modèle ; au temps d'observation, la dispersion du nuage donne $P^f_e = \frac{1}{N-1} A^f (A^f)^T$, puis l'analyse corrige le nuage.
- Bandeau chiffré : sans assimilation, une erreur initiale de variance 3 sur chaque composante donne une RMS de $0{,}56$ en régime établi, même avec le modèle exact.

**Texte**
> Au TP1, le modèle était linéaire et les erreurs gaussiennes : le filtre de Kalman était exact, et on propageait la covariance avec la matrice du modèle. Au TP2, on passe à Lorenz 63, un système non linéaire et chaotique. Il n'y a plus de matrice pour propager la covariance. Et le chaos rend l'assimilation indispensable : sans observations, même avec le modèle exact, une petite erreur initiale donne une erreur de 56 % de la norme de l'état. L'idée des filtres d'ensemble : faire avancer $N$ états dans le vrai modèle, et estimer la covariance à partir de leur dispersion.

**Chiffres** : section 2, ligne « sans assimilation », modèle parfait : $0{,}559$.

**Figure** : schéma à dessiner (nuage, flèches de prévision, observation, nuage corrigé).

---

## Slide 2 : objectif, de quoi dépend la performance d'un filtre d'ensemble ? (35 s)

**Contenu de la slide**
- **Question** : comment la précision d'un filtre d'ensemble dépend-elle de ses hyperparamètres, et que devient-elle quand le modèle est faux ?
- Quatre sous-questions, une par slide de résultats :
  1. combien de membres $N$ faut-il ? (slide 4)
  2. quel schéma d'analyse, EnKF ou ETKF ? (slide 5)
  3. quoi observer, et à quelle fréquence ? (slide 6)
  4. que faire si le modèle est faux ? (slides 7 et 8)
- **Cadre** : vérité Lorenz 63 avec $\rho = 28$ ; $x$ et $z$ observés toutes les $0{,}5$ unités de temps, avec $\sigma_o^2 = 0{,}09$ ; $N = 30$, $P_0 = 3I$.
- **Diagnostics** :
  - RMS normalisée $\|\bar{x}^f - x^t\| / \|x^t\|$ : la précision ;
  - variance de l'ensemble $\mathrm{Tr}(P^f_e)$ : l'incertitude que le filtre s'attribue ;
  - rapport dispersion / erreur $\sqrt{\mathrm{Tr}(P^f_e)} / \|\bar{x}^f - x^t\|$ (en moyenne) : vaut 1 si le filtre estime correctement sa propre erreur.
- **Référence à battre** : sans assimilation, RMS de $0{,}56$.

**Texte**
> Notre question : de quoi dépend la précision d'un filtre d'ensemble, et que se passe-t-il quand le modèle est faux ? On la décline en quatre : combien de membres, quel schéma d'analyse, quel réseau d'observation, et que faire face à l'erreur de modèle. Le cadre est celui de l'énoncé : on observe $x$ et $z$ toutes les 0,5 unités de temps, avec 30 membres. On suit trois diagnostics : l'erreur RMS normalisée, qui mesure la précision ; la variance de l'ensemble, qui mesure l'incertitude que le filtre s'attribue ; et le rapport entre les deux, qui vaut 1 quand le filtre connaît bien sa propre erreur. La référence à battre : 56 % d'erreur sans assimilation.

**Chiffres** : section 2, ligne « sans assimilation », modèle parfait : $0{,}559$.

**Figure** : aucune. Les quatre sous-questions en liste numérotée, les diagnostics dans un encadré.

---

## Slide 3 : une seule trajectoire ne suffit pas pour conclure (30 s)

**Contenu de la slide**
- Figure : un point par trajectoire vraie, RMS de l'ETKF avec le modèle faux. Les valeurs vont de $0{,}13$ à $0{,}88$, pour un écart-type de $0{,}165$.
- Avec une seule trajectoire, le classement EnKF / ETKF est faux une fois sur deux (52 %).
- Protocole retenu : 200 trajectoires, moyenne sur $t \in [20, 40]$, après la phase transitoire.

**Texte**
> Avant de comparer des réglages, une précaution. Lorenz 63 est chaotique : le même filtre donne une erreur de 13 % sur une trajectoire et de 88 % sur une autre. Avec une seule trajectoire, on se tromperait une fois sur deux en comparant les deux filtres. Toutes les expériences sont donc moyennées sur 200 trajectoires vraies, avec les mêmes trajectoires, ébauches et bruits d'observation pour chaque réglage, assez pour connaître chaque moyenne à quelques centièmes près. On mesure aussi en régime établi : sur les 10 premières unités de temps, l'erreur n'est pas encore stabilisée ($0{,}40$ au lieu de $0{,}53$).

**Chiffres** : section 1, tableau et figure `figs/tp2_exp_0_protocole.png` (panneau de droite).

**Figure** : panneau de droite de `tp2_exp_0_protocole.png`, limité à la colonne « ETKF biaisé ».

---

## Slide 4 : avec un modèle parfait, le filtre marche si $N$ est assez grand (35 s)

**Contenu de la slide**
- Modèle parfait ($\rho = 28$), EnKF :

| $N$ | 3 | 5 | 12 | 30 | 100 |
|---|---|---|---|---|---|
| RMS | $0{,}675$ | $0{,}410$ | $0{,}096$ | $0{,}051$ | $0{,}048$ |

- Sans assimilation : $0{,}559$. À $N = 3$, le filtre fait **pire** que rien.
- La raison : $\mathrm{rang}(P^f_e) \le N - 1$. À $N = 3$, l'ensemble ne couvre que 2 des 3 directions.
- À partir de $N \approx 20$, gagner encore en $N$ ne sert presque plus.

**Texte**
> Commençons dans le cas favorable : le modèle du filtre est exact. Avec 3 membres, le filtre fait pire que pas d'assimilation du tout : $P^f$ est de rang au plus $N-1$, soit 2, donc l'ensemble ignore une direction de l'espace d'état. Dès 12 membres, l'erreur tombe sous 10 %, et elle plafonne vers 5 % à partir de 20 membres. Le coût, lui, croît linéairement : chaque membre est une intégration complète du modèle.

**Chiffres** : section 2, « Taille de l'ensemble », colonne « parfait EnKF ».

**Figure** : RMS en fonction de $N$, modèle parfait seul, EnKF et ETKF, avec la ligne « sans assimilation ». C'est la colonne de gauche de `tp2_exp_1_N.png`, ligne du haut, à extraire.

---

## Slide 5 : EnKF contre ETKF, l'ordre s'inverse quand $N$ grandit (40 s)

**Contenu de la slide**
- Modèle parfait :

| $N$ | 5 | 12 | 30 | 100 |
|---|---|---|---|---|
| EnKF | $0{,}410$ | $0{,}096$ | $0{,}051$ | $0{,}048$ |
| ETKF | $0{,}208$ | $0{,}072$ | $0{,}078$ | $0{,}100$ |

- Petit $N$ : l'ETKF gagne, car il n'ajoute pas le bruit des perturbations d'observation.
- Grand $N$ : l'EnKF gagne. Dans l'ETKF, un seul membre porte plus de la moitié de la variance dans 15 % des analyses (0 % pour l'EnKF). Une rotation aléatoire des anomalies, qui conserve moyenne et covariance, ramène l'ETKF à $0{,}047$.
- C'est connu : Lei, Bickel et Snyder (2010), sur Lorenz 63.

**Texte**
> Comparons les deux filtres. À petit ensemble, l'ETKF divise l'erreur par deux : il n'ajoute pas le bruit des observations perturbées. Mais au-delà d'une vingtaine de membres, l'ordre s'inverse, et l'écart ne se résorbe pas : la convergence des deux filtres vers le filtre de Kalman n'est garantie qu'en linéaire gaussien. Ici, l'ETKF laisse parfois un membre s'isoler loin des autres. Si on mélange les membres par une rotation aléatoire, qui ne change ni la moyenne ni la covariance, l'écart disparaît. Ce comportement est documenté par Lei, Bickel et Snyder en 2010.

**Chiffres** : section 2, « Taille de l'ensemble », colonnes « parfait ». Test de rotation : `outlier.py`, hors notebook, **à intégrer au notebook**.

**Figure** : même graphe que la slide 4, avec une flèche au croisement des courbes vers $N \approx 15$.

---

## Slide 6 : le réseau d'observation, quoi observer et à quelle fréquence (40 s)

**Contenu de la slide**
- Modèle parfait, EnKF, $N = 30$.
- Variables observées :

| Observé | $x, y, z$ | $x, z$ | $y$ | $x$ | $z$ |
|---|---|---|---|---|---|
| RMS | $0{,}024$ | $0{,}051$ | $0{,}076$ | $0{,}121$ | $0{,}475$ |

- $z$ seul ne suffit pas : $(x, y, z) \mapsto (-x, -y, z)$ laisse Lorenz 63 invariant, donc $z$ ne dit pas dans quelle aile se trouve l'état.
- Période d'assimilation $\Delta t$ (rappel : temps de Lyapunov $\tau_L \approx 1{,}1$) :

| $\Delta t$ | $0{,}1$ | $0{,}25$ | $0{,}5$ | $1$ | $1{,}5$ |
|---|---|---|---|---|---|
| RMS | $0{,}008$ | $0{,}021$ | $0{,}051$ | $0{,}155$ | $0{,}272$ |

**Texte**
> Deuxième hyperparamètre : le réseau d'observation. Observer les trois variables donne 2 % d'erreur ; observer $x$ et $z$, comme dans l'énoncé, 5 %. Une seule variable peut suffire, sauf $z$ : le système est symétrique par $(x, y) \to (-x, -y)$, donc $z$ seul ne permet pas de savoir dans quelle aile de l'attracteur on se trouve. Les observations reconstruisent aussi la variable cachée, grâce aux covariances croisées de l'ensemble. Côté fréquence, plus on observe souvent, mieux c'est, et l'erreur se dégrade nettement quand l'intervalle approche le temps de Lyapunov, environ 1,1.

**Chiffres** : section 2, « Variables observées » et « Période d'assimilation », colonne « parfait EnKF ».

**Figure** : deux petits graphes côte à côte, RMS selon $H$ (points, sans traits) et RMS selon $\Delta t$. Colonne de gauche, ligne du haut, de `tp2_exp_3_H.png` et `tp2_exp_4_dt.png`.

---

## Slide 7 : avec un modèle faux, le filtre diverge (35 s)

**Contenu de la slide**
- Scénario de l'énoncé : vérité $\rho = 28$, filtre $\rho = 29$. $N = 30$, $\alpha = 1{,}05$.

| | Modèle parfait | Modèle faux | Sans assimilation |
|---|---|---|---|
| RMS | $0{,}051$ | $0{,}528$ | $0{,}576$ |
| Dispersion / erreur | $0{,}82$ | $0{,}15$ | |

- Même $\rho = 28{,}5$, soit 2 % d'erreur sur le paramètre, donne déjà $0{,}405$.
- Mécanisme : l'ensemble ne voit que l'incertitude initiale, pas l'erreur de modèle. $P^f$ est trop petite, donc $K$ aussi : le filtre ignore les observations.

**Texte**
> Passons au scénario de l'énoncé : le filtre utilise $\rho = 29$ alors que la vérité suit $\rho = 28$. L'erreur passe de 5 % à 53 %, à peine mieux que sans assimilation. Il suffit même de 2 % d'erreur sur $\rho$ pour atteindre 40 %. Le diagnostic clé est le rapport entre la dispersion de l'ensemble et son erreur réelle : il tombe à 0,15. L'ensemble est sûr de lui à tort. Sa covariance est trop petite, donc le gain de Kalman aussi, et le filtre ne tient presque plus compte des observations. C'est la divergence du filtre.

**Chiffres** : section 2, « Amplitude de l'erreur de modèle », colonne EnKF.

**Figure** : RMS en fonction du $\rho$ du filtre (panneau gauche de `tp2_exp_9_rho.png`), ou le tableau seul.

---

## Slide 8 : les remèdes, agrandir $P^f$ (45 s)

**Contenu de la slide**
- Modèle faux. Trois façons d'agrandir la covariance :

| Remède | Sans | Meilleur réglage | Dispersion / erreur |
|---|---|---|---|
| Inflation $\alpha$ (EnKF, $N = 10$) | $0{,}652$ | $0{,}129$ ($\alpha = 2$) | $0{,}09 \to 1{,}20$ |
| Bruit de modèle $Q = q\,dt\,I$ (EnKF, $N = 30$, $\alpha = 1$) | $0{,}576$ | $0{,}106$ ($q = 1$) | $0{,}13 \to 1{,}09$ |
| $R$ surestimée : $0{,}5$ au lieu de $0{,}09$ (EnKF, $N = 30$) | $0{,}528$ | $0{,}147$ | $0{,}15 \to 1{,}00$ |

- L'erreur chute quand le rapport dispersion / erreur remonte vers 1.
- Ce qui ne marche pas : $P_0$. Elle ne change que le début ; en régime établi, la RMS reste à $0{,}53$ pour toutes les valeurs testées.

**Texte**
> Le remède est donc d'agrandir $P^f$, et il y a trois leviers. L'inflation multiplie les anomalies : avec $\alpha = 2$, l'erreur passe de 65 % à 13 %. Le bruit de modèle $Q$ ajoute de la dispersion à chaque pas : 11 %. Surestimer $R$ marche aussi, ce qui peut surprendre : l'analyse resserre moins l'ensemble, qui garde plus de dispersion, et au fil des cycles cela agit comme une inflation. Dans les trois cas, l'erreur chute quand le rapport dispersion sur erreur revient vers 1. En revanche, $P_0$ ne joue que sur le transitoire : le filtre oublie son initialisation.

**Chiffres** : section 2, « Inflation », « Bruit de modèle $Q$ », « $R$ mal spécifiée », colonnes « biaisé EnKF ». $P_0$ : section « Covariance initiale », colonne « biaisé, établi ».

**Figure** : **à créer.** Trois panneaux (RMS selon $\alpha$, selon $q$, selon la $R$ du filtre), avec deux lignes de référence : « sans assimilation » et « modèle parfait ».

---

## Slide 9 : limites et transition vers le TP3 (30 s)

**Contenu de la slide**
- **Taille d'ensemble** : $\mathrm{rang}(P^f_e) \le N - 1$. Ici $n = 3$ suffit à $N \approx 20$. En météo, $n \sim 10^8$ pour $N \sim 50$ : erreur d'échantillonnage, corrélations parasites à longue distance. → TP3, localisation.
- **Réglage empirique** : le meilleur $\alpha$ vaut $1{,}35$ avec le modèle parfait et $2$ avec le modèle faux ($N = 10$). Il faut le régler pour chaque système.
- **Non-gaussianité** : l'analyse reste linéaire. L'écart entre EnKF et ETKF à grand $N$ en est un symptôme.

**Texte**
> Pour conclure, trois limites. D'abord la taille d'ensemble : ici, 20 membres suffisent pour un état de dimension 3, mais en prévision météo on a des centaines de millions de variables pour quelques dizaines de membres. L'erreur d'échantillonnage crée alors des corrélations parasites entre points éloignés : c'est l'objet du TP3 et de la localisation. Ensuite, les remèdes à l'erreur de modèle se règlent à la main : le bon facteur d'inflation passe de 1,35 à 2 selon que le modèle est juste ou faux. Enfin, l'analyse reste linéaire : en non gaussien, les filtres ne convergent plus vers l'optimum, comme l'a montré l'écart entre EnKF et ETKF.

**Chiffres** : section 2, « Taille de l'ensemble » et « Inflation » (minimum de chaque colonne).

**Figure** : aucune, trois blocs de texte.

---

## Reste à faire avant les slides
- Intégrer au notebook le test de rotation de l'ETKF (slide 5).
- Créer la figure des remèdes (slide 8) et les figures simplifiées des slides 3, 4, 6 et 7.
- Vérifier avec le trinôme que les slides 1 et 2 ne doublonnent pas leur introduction générale (diagnostics, cycle prévision / analyse).
