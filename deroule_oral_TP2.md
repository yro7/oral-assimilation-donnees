# Déroulé de l'oral : partie TP2 (filtres de Kalman d'ensemble)

9 slides, environ 5 min 25. Chaque slide porte une seule idée.

Pour chaque slide :
- **Sur la slide** : le texte affiché et la figure ;
- **À dire** : le texte oral ;
- **Source** : l'endroit du notebook d'où viennent les chiffres.

Les chiffres viennent de `notebooks/TP2_experiences.ipynb`. Les figures sont dans `figs/oral_tp2_*.png` et sont produites par la section 4 du notebook. Protocole : 200 trajectoires vraies, moyenne sur $t \in [20, 40]$, graine 51 ; l'incertitude sur chaque moyenne vaut au plus $\pm 0{,}04$ (intervalle de confiance à 95 %). « RMS » désigne toujours l'erreur RMS normalisée $\|\bar{x}^f - x^t\| / \|x^t\|$.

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

Si le temps manque, la slide 3 (protocole) peut passer seulement à l'oral, ou dans les questions : on retombe à 4 min 55.

---

## Slide 1 (35 s)

### Sur la slide

**Du TP1 au TP2 : propager la covariance par un ensemble**

| TP1 | TP2 |
|---|---|
| Modèle linéaire, erreurs gaussiennes | Lorenz 63 : non linéaire, chaotique |
| $P^f = M P^a M^T + Q$ : Kalman exact | Pas de matrice $M$ |

**Idée** : faire avancer $N$ états dans le vrai modèle, puis estimer $P^f_e = \frac{1}{N-1} A^f (A^f)^T$ à partir de leur dispersion.

Sans assimilation, même avec le modèle exact : RMS de $0{,}56$.

![Cycle prévision / analyse d'un ensemble](figs/oral_tp2_1_ensemble.png)

### À dire
> Au TP1, le modèle était linéaire et les erreurs gaussiennes : le filtre de Kalman était exact, et on propageait la covariance avec la matrice du modèle. Au TP2, on passe à Lorenz 63, un système non linéaire et chaotique. Il n'y a plus de matrice pour propager la covariance. Et le chaos rend l'assimilation indispensable : sans observations, même avec le modèle exact, une petite erreur initiale donne une erreur de 56 % de la norme de l'état. L'idée des filtres d'ensemble : faire avancer $N$ états dans le vrai modèle, et estimer la covariance à partir de leur dispersion. Sur la figure, l'ensemble s'écarte entre deux observations, et chaque analyse le recentre, y compris sur $y$, qui n'est jamais observé.

### Source
Section 2, ligne « sans assimilation », modèle parfait : $0{,}559$. La figure est une illustration sur une seule trajectoire (ETKF, $N = 20$, modèle parfait).

---

## Slide 2 (35 s)

### Sur la slide

**Objectif : de quoi dépend la performance d'un filtre d'ensemble ?**

1. Combien de membres $N$ ?
2. Quel schéma d'analyse : EnKF ou ETKF ?
3. Quoi observer, et à quelle fréquence ?
4. Que faire si le modèle est faux ?

**Cadre** : vérité Lorenz 63 avec $\rho = 28$ ; $x$ et $z$ observés toutes les $0{,}5$ unités de temps ; $\sigma_o^2 = 0{,}09$ ; $N = 30$ ; $P_0 = 3I$.

**Diagnostics**
- RMS normalisée $\|\bar{x}^f - x^t\| / \|x^t\|$ : la précision.
- Variance $\mathrm{Tr}(P^f_e)$ : l'incertitude que le filtre s'attribue.
- Dispersion / erreur $= \sqrt{\langle \mathrm{Tr}(P^f_e) \rangle} \,/\, \sqrt{\langle \|\bar{x}^f - x^t\|^2 \rangle}$ : vaut 1 si le filtre connaît sa propre erreur.

**Référence à battre** : RMS de $0{,}56$ sans assimilation.

### À dire
> Notre question : de quoi dépend la précision d'un filtre d'ensemble, et que se passe-t-il quand le modèle est faux ? On la décline en quatre : combien de membres, quel schéma d'analyse, quel réseau d'observation, et que faire face à l'erreur de modèle. Le cadre est celui de l'énoncé : on observe $x$ et $z$ toutes les 0,5 unités de temps, avec 30 membres. On suit trois diagnostics : l'erreur RMS normalisée, qui mesure la précision ; la variance de l'ensemble, qui mesure l'incertitude que le filtre s'attribue ; et le rapport entre les deux, qui vaut 1 quand le filtre connaît bien sa propre erreur. La référence à battre : 56 % d'erreur sans assimilation.

### Source
Section 2, ligne « sans assimilation », modèle parfait : $0{,}559$.

---

## Slide 3 (30 s)

### Sur la slide

**Une seule trajectoire ne suffit pas pour conclure**

- Modèle faux, $N = 30$ : selon la trajectoire, la RMS va de $0{,}1$ à $0{,}9$.
- En moyenne, les deux filtres sont à égalité ($0{,}53$). Pourtant, sur une trajectoire donnée, l'ETKF gagne 52 % du temps et perd 48 % du temps.
- **Protocole** : 200 trajectoires, avec les mêmes vérités, ébauches et bruits pour chaque réglage ; moyenne sur $t \in [20, 40]$.

![Une trajectoire ne suffit pas](figs/oral_tp2_3_une_trajectoire.png)

### À dire
> Avant de comparer des réglages, une précaution. Lorenz 63 est chaotique : le même filtre donne 10 % d'erreur sur une trajectoire et 90 % sur une autre. Chaque point est une trajectoire : l'erreur de l'EnKF en abscisse, celle de l'ETKF en ordonnée. Les points sont de part et d'autre de la diagonale : avec une seule trajectoire, on aurait pu conclure dans un sens comme dans l'autre, alors qu'en moyenne les deux filtres sont à égalité. Toutes nos expériences sont donc moyennées sur 200 trajectoires, en régime établi, ce qui donne chaque moyenne à quelques centièmes près.

### Source
Section 1, tableaux (ligne « biaisé, EnKF » / « biaisé, ETKF », fenêtre $[20, 40]$).

---

## Slide 4 (35 s)

### Sur la slide

**Avec un modèle parfait, le filtre marche si $N$ est assez grand**

| $N$ | 3 | 5 | 12 | 30 | 100 |
|---|---|---|---|---|---|
| RMS (EnKF) | $0{,}675$ | $0{,}410$ | $0{,}096$ | $0{,}051$ | $0{,}048$ |

- $N = 3$ : pire que sans assimilation ($0{,}559$), car $\mathrm{rang}(P^f_e) \le N - 1 = 2 < 3$.
- Au-delà de $N \approx 20$ : presque plus de gain.

![Effet de la taille de l'ensemble](figs/oral_tp2_4_taille_ensemble.png)

### À dire
> Commençons dans le cas favorable : le modèle du filtre est exact. Avec 3 membres, le filtre fait pire que pas d'assimilation du tout : $P^f$ est de rang au plus $N - 1$, soit 2, donc l'ensemble ignore une direction de l'espace d'état. Dès 12 membres, l'erreur tombe sous 10 %, et elle plafonne vers 5 % à partir de 20 membres. Le coût, lui, croît linéairement : chaque membre est une intégration complète du modèle.

### Source
Section 2, « Taille de l'ensemble », colonne « parfait EnKF ».

---

## Slide 5 (40 s)

### Sur la slide

**EnKF contre ETKF : l'ordre s'inverse quand $N$ grandit**

| $N$ | 5 | 12 | 30 | 100 |
|---|---|---|---|---|
| EnKF | $0{,}410$ | $0{,}096$ | $0{,}051$ | $0{,}048$ |
| ETKF | $0{,}208$ | $0{,}072$ | $0{,}078$ | $0{,}100$ |
| ETKF + rotation | $0{,}173$ | $0{,}062$ | $0{,}047$ | $0{,}046$ |

- **Petit $N$** : l'ETKF gagne, car il n'ajoute pas le bruit des observations perturbées.
- **Grand $N$** : l'ETKF isole un membre. À $N = 30$, un seul membre porte plus de la moitié de la variance dans 15 % des analyses, contre 0 % pour l'EnKF.
- Une rotation aléatoire des membres, qui conserve moyenne et covariance, supprime l'écart.
- Résultat connu sur Lorenz 63 : Lei, Bickel et Snyder (2010).

![EnKF contre ETKF selon N](figs/oral_tp2_5_enkf_etkf.png)

### À dire
> Comparons les deux filtres. À petit ensemble, l'ETKF divise l'erreur par deux : il n'ajoute pas le bruit des observations perturbées. Mais au-delà d'une vingtaine de membres, l'ordre s'inverse, et l'écart ne se résorbe pas : la convergence des deux filtres vers le filtre de Kalman n'est garantie qu'en linéaire gaussien. Ici, l'ETKF laisse parfois un membre s'isoler loin des autres : dans 15 % des analyses, un seul membre porte plus de la moitié de la variance. Si on mélange les membres par une rotation aléatoire, qui ne change ni la moyenne ni la covariance, l'ETKF repasse au niveau de l'EnKF. Ce comportement est documenté par Lei, Bickel et Snyder en 2010.

### Source
Section 2, « Taille de l'ensemble », colonnes « parfait » ; section 3 (rotation et part du membre isolé).

---

## Slide 6 (40 s)

### Sur la slide

**Le réseau d'observation : quoi observer, et à quelle fréquence**

| Observé | $x, y, z$ | $x, z$ | $y$ | $x$ | $z$ |
|---|---|---|---|---|---|
| RMS | $0{,}024$ | $0{,}051$ | $0{,}076$ | $0{,}121$ | $0{,}475$ |

| $\Delta t$ | $0{,}1$ | $0{,}25$ | $0{,}5$ | $1$ | $1{,}5$ |
|---|---|---|---|---|---|
| RMS | $0{,}008$ | $0{,}021$ | $0{,}051$ | $0{,}155$ | $0{,}272$ |

- $z$ seul échoue : $(x, y, z) \mapsto (-x, -y, z)$ laisse Lorenz 63 invariant.
- L'erreur grimpe quand $\Delta t$ approche le temps de Lyapunov, $\tau_L \approx 1{,}1$.

![Réseau d'observation](figs/oral_tp2_6_reseau.png)

### À dire
> Deuxième hyperparamètre : le réseau d'observation. Observer les trois variables donne 2 % d'erreur ; observer $x$ et $z$, comme dans l'énoncé, 5 %. Une seule variable peut suffire, sauf $z$ : le système est symétrique par $(x, y) \to (-x, -y)$, donc $z$ seul ne permet pas de savoir dans quelle aile de l'attracteur on se trouve. Les variables non observées sont reconstruites grâce aux covariances croisées de l'ensemble. Côté fréquence, plus on observe souvent, mieux c'est, et l'erreur se dégrade nettement quand l'intervalle approche le temps de Lyapunov, environ 1,1.

### Source
Section 2, « Variables observées » et « Période d'assimilation », colonne « parfait EnKF ».

---

## Slide 7 (35 s)

### Sur la slide

**Avec un modèle faux, le filtre diverge**

Scénario de l'énoncé : vérité $\rho = 28$, filtre $\rho = 29$ ($N = 30$, $\alpha = 1{,}05$).

| | Modèle parfait | Modèle faux | Sans assimilation |
|---|---|---|---|
| RMS | $0{,}051$ | $0{,}528$ | $0{,}576$ |
| Dispersion / erreur | $0{,}82$ | $0{,}15$ | |

- $\rho = 28{,}5$, soit 2 % d'erreur sur le paramètre : déjà $0{,}405$.
- L'ensemble ignore l'erreur de modèle : $P^f$ trop petite, donc $K$ trop petit, et le filtre ignore les observations.

![Effet de l'erreur de modèle](figs/oral_tp2_7_modele_faux.png)

### À dire
> Passons au scénario de l'énoncé : le filtre utilise $\rho = 29$ alors que la vérité suit $\rho = 28$. L'erreur passe de 5 % à 53 %, à peine mieux que sans assimilation. Il suffit même de 2 % d'erreur sur $\rho$ pour atteindre 40 %. Le diagnostic clé est le rapport entre la dispersion de l'ensemble et son erreur réelle : il tombe à 0,15. L'ensemble est sûr de lui à tort. Sa covariance est trop petite, donc le gain de Kalman aussi, et le filtre ne tient presque plus compte des observations. C'est la divergence du filtre.

### Source
Section 2, « Amplitude de l'erreur de modèle », colonne EnKF.

---

## Slide 8 (45 s)

### Sur la slide

**Les remèdes : agrandir $P^f$**

| Remède (EnKF, modèle faux) | Sans | Meilleur réglage | Dispersion / erreur |
|---|---|---|---|
| Inflation $\alpha$ ($N = 10$) | $0{,}652$ | $0{,}129$ ($\alpha = 2$) | $0{,}09 \to 1{,}20$ |
| Bruit de modèle $Q = q\,dt\,I$ ($N = 30$, $\alpha = 1$) | $0{,}576$ | $0{,}106$ ($q = 1$) | $0{,}13 \to 1{,}09$ |
| $R$ surestimée : $0{,}5$ au lieu de $0{,}09$ ($N = 30$) | $0{,}528$ | $0{,}147$ | $0{,}15 \to 1{,}00$ |

- L'erreur chute quand le rapport dispersion / erreur remonte vers 1.
- Sans effet : $P_0$. En régime établi, la RMS reste à $0{,}53$ quelle que soit sa valeur.

![Les trois remèdes](figs/oral_tp2_8_remedes.png)

### À dire
> Le remède est donc d'agrandir $P^f$, et il y a trois leviers. L'inflation multiplie les anomalies : avec $\alpha = 2$, l'erreur passe de 65 % à 13 %. Le bruit de modèle $Q$ ajoute de la dispersion à chaque pas : 11 %. Surestimer $R$ marche aussi, ce qui peut surprendre : l'analyse resserre moins l'ensemble, qui garde plus de dispersion, et au fil des cycles cela agit comme une inflation. Dans les trois cas, l'erreur chute quand le rapport dispersion sur erreur revient vers 1. Les tirets montrent le modèle parfait : là, seule l'inflation aide un peu, en compensant l'erreur d'échantillonnage à 10 membres ; $Q$ et une $R$ surestimée n'apportent rien, ou dégradent. En revanche, $P_0$ ne joue que sur le transitoire : le filtre oublie son initialisation.

### Source
Section 2, « Inflation », « Bruit de modèle $Q$ », « $R$ mal spécifiée », colonnes « biaisé EnKF » et « parfait EnKF » ; $P_0$ : « Covariance initiale », colonne « biaisé, établi ».

---

## Slide 9 (30 s)

### Sur la slide

**Limites et transition vers le TP3**

- **Taille d'ensemble** : $\mathrm{rang}(P^f_e) \le N - 1$. Ici $n = 3$ et $N \approx 20$ suffit. En météo, $n \sim 10^8$ pour $N \sim 50$ : corrélations parasites. → TP3 : localisation.
- **Réglage empirique** : le meilleur $\alpha$ vaut $1{,}35$ avec le modèle parfait et $2$ avec le modèle faux ($N = 10$).
- **Non-gaussianité** : l'analyse reste linéaire ; l'écart entre EnKF et ETKF à grand $N$ en est un symptôme.

### À dire
> Pour conclure, trois limites. D'abord la taille d'ensemble : ici, 20 membres suffisent pour un état de dimension 3, mais en prévision météo on a des centaines de millions de variables pour quelques dizaines de membres. L'erreur d'échantillonnage crée alors des corrélations parasites entre points éloignés : c'est l'objet du TP3 et de la localisation. Ensuite, les remèdes à l'erreur de modèle se règlent à la main : le bon facteur d'inflation passe de 1,35 à 2 selon que le modèle est juste ou faux. Enfin, l'analyse reste linéaire : en non gaussien, les filtres ne convergent plus vers l'optimum, comme l'a montré l'écart entre EnKF et ETKF.

### Source
Section 2, « Taille de l'ensemble » et « Inflation » (minimum de chaque colonne).

---

## Reste à faire
- Vérifier avec le trinôme que les slides 1 et 2 ne doublonnent pas leur introduction générale (diagnostics, cycle prévision / analyse).
- Reporter dans Google Slides, en gardant les noms de fichiers comme titres des images (texte alternatif `figs/oral_tp2_*.png`) pour qu'elles se mettent à jour depuis GitHub.
