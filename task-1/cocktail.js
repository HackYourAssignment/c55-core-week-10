// API documentation: https://www.thecocktaildb.com/api.php

import fs from 'fs/promises';
import path from 'path';

const BASE_URL = 'https://www.thecocktaildb.com/api/json/v1/1';

// Add helper functions as needed here

function toAlcoholicLabel(alcoholicValue) {
  return alcoholicValue === 'Alcoholic' ? 'Yes' : 'No';
}

function getIngredients(drink) {
  const ingredients = [];

  for (let i = 1; i <= 15; i += 1) {
    const ingredient = drink[`strIngredient${i}`]?.trim();
    if (!ingredient) {
      break;
    }

    const measure = drink[`strMeasure${i}`]?.trim() ?? '';
    const line = `${measure} ${ingredient}`.trim();
    ingredients.push(`- ${line}`);
  }

  return ingredients;
}

function formatDrinkMarkdown(drink) {
  const ingredients = getIngredients(drink);

  return [
    `## ${drink.strDrink}`,
    '',
    `![${drink.strDrink}](${drink.strDrinkThumb}/medium)`,
    '',
    `**Category**: ${drink.strCategory}`,
    '',
    `**Alcoholic**: ${toAlcoholicLabel(drink.strAlcoholic)}`,
    '',
    '### Ingredients',
    '',
    ...ingredients,
    '',
    '### Instructions',
    '',
    drink.strInstructions,
    '',
    `Serve in: ${drink.strGlass}`,
  ].join('\n');
}

function formatMarkdown(drinks) {
  const sections = drinks.map((drink) => formatDrinkMarkdown(drink));
  return `# Cocktail Recipes\n\n${sections.join('\n\n')}\n`;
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
    // 1. Fetch data from the API at the given URL
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch cocktails: ${response.status}`);
    }

    const data = await response.json();
    if (!data.drinks) {
      console.error('No cocktails found with that name.');
      return;
    }

    // 2. Generate markdown content to match the examples
    const markdownContent = formatMarkdown(data.drinks);

    // 3. Write the generated content to a markdown file as given by outPath
    await fs.writeFile(outPath, markdownContent, 'utf-8');
  } catch (error) {
    // 4. Handle errors
    console.error(`Error: ${error.message}`);
  }
}

// Do not change the code below
if (!process.env.VITEST) {
  main();
}
