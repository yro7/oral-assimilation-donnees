# Oral d'assimilation de données

Notebooks et figures de l'oral. Les images des slides viennent de `figs/`.

## Modifier une figure

1. Modifier le code dans `notebooks/`, section **« Figures de l'oral »** (en fin de notebook).
2. Exécuter cette section, sans relancer le haut du notebook : l'image change dans `figs/`.
   Durée : environ 5 min pour le TP1, moins d'une minute pour les TP2 et TP3.
3. Enregistrer, puis :

   ```sh
   git add -A && git commit -m "Mise à jour des figures" && git push
   ```

Les slides se mettent à jour en une dizaine de minutes au plus. Pour ne pas attendre : menu
**Figures > Actualiser depuis GitHub** dans Google Slides.

Garder les mêmes proportions (`figsize`) : une image de forme différente est réduite pour tenir dans le cadre.

## Ajouter une figure aux slides

L'insérer, puis clic droit > **Texte alternatif** > Titre : `figs/nom_de_la_figure.png`.

## Installation

```sh
python3.12 -m venv .venv && .venv/bin/pip install -r requirements.txt
```

## Contenu

| Dossier | Contenu |
|---|---|
| `notebooks/` | les trois TP et le code des figures |
| `figs/` | figures générées, utilisées par les slides |
| `reference/` | figures et données d'origine, qui servent à contrôler les valeurs (ne pas modifier) |
| `slides/Code.gs` | copie du script installé dans Google Slides |

`notebooks/base_svd_Pt.npy` est nécessaire au TP3.
