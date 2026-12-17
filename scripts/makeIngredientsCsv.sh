#!/bin/bash

# Make a very simple csv with all the extracted ingredients from all test recipes.
#
# From the project's root, simply run `./scripts/makeIngredientsCsv.sh > test-results/ingredients.csv`

for f in `cut -f1 testdata/_control.csv`; do tsx scripts/extract-jsonld-recipes.ts ${f/#/testdata/}; done |
	jq -r ".[0].recipeIngredients[]" |
	sed -e "s/\"/\"\"/g;s/^/\"/;s/$/\",,/"
