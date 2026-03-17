// API documentation: https://www.thecocktaildb.com/api.php

import path from 'path';
import fs from 'fs/promises';

const BASE_URL = 'https://www.thecocktaildb.com/api/json/v1/1';

function generateMarkdown(drinks) {
  let markdown = '';

  for (const drink of drinks) {
    markdown += `## ${drink.strDrink}\n\n`;

    markdown += `![${drink.strDrink}](${drink.strDrinkThumb}/medium)\n\n`;

    markdown += `**Category:** ${drink.strCategory}\n\n`;
    markdown += `**Alcoholic:** ${drink.strAlcoholic}\n\n`;

    markdown += `**Ingredients:**\n`;

    for (let i = 1; i <= 15; i++) {
      const ingredient = drink[`strIngredient${i}`];
      const measure = drink[`strMeasure${i}`];

      if (!ingredient) break;

      markdown += `- ${measure || ''} ${ingredient}\n`;
    }

    markdown += `\n**Instructions:** ${drink.strInstructions}\n\n`;
    markdown += `**Glass:** ${drink.strGlass}\n\n`;
    markdown += `---\n\n`;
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
      throw new Error('Failed to fetch data from API');
    }

    const data = await response.json();

    if (!data.drinks) {
      throw new Error('No cocktails found');
    }

    const markdown = generateMarkdown(data.drinks);

    await fs.writeFile(outPath, markdown);

  } catch (error) {
    console.error('Error:', error.message);
  }
}

if (!process.env.VITEST) {
  main();
}