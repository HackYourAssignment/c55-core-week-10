// API documentation: https://www.thecocktaildb.com/api.php

import path from 'path';
import fs from 'node:fs';

const BASE_URL = 'https://www.thecocktaildb.com/api/json/v1/1';

// Add helper functions as needed here

function generateMarkdown(cocktail) {
  let markdown = `# Cocktail Recipes`;

  for (const drink of cocktail.drinks) {
    const ingredients = [];
    for (let i = 1; i <= 15; i++) {
      const ingredient = drink[`strIngredient${i}`];
      const measure = drink[`strMeasure${i}`];
      if (ingredient) {
        ingredients.push(
          `- ${measure ? measure.trim() + ' ' : ''}${ingredient.trim()}`,
        );
      }
    }
    markdown += `

## ${drink.strDrink}

![${drink.strDrink}](${drink.strDrinkThumb}/medium)

**Category**: ${drink.strCategory}

**Alcoholic**: ${drink.strAlcoholic === 'Alcoholic' ? 'Yes' : 'No'}

### Ingredients

${ingredients.join('\n')}

### Instructions

${drink.strInstructions}

Serve in: ${drink.strGlass}`;
  }

  return markdown;
}

export async function main() {
  if (process.argv.length < 3) {
    console.error('Please provide a cocktail name as a command line argument.');
    return;
  }

  const cocktailName = process.argv[2];
  const url = `${BASE_URL}/search.php?s=${cocktailName}`;

  const __dirname = import.meta.dirname;
  const outPath = path.join(__dirname, `./output/${cocktailName}.md`);

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const data = await response.json();
    if (data.drinks === null) {
      throw new Error('No cocktails found with that name.');
    }

    const markdown = generateMarkdown(data);

    fs.writeFileSync(outPath, markdown);
    console.log(`Successfully created: ${cocktailName}`);
  } catch (error) {
    console.error(error.message);
  }
}

// Do not change the code below
if (!process.env.VITEST) {
  main();
}
