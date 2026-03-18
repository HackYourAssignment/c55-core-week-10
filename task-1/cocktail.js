// API documentation: https://www.thecocktaildb.com/api.php

import path from "path";
import fsPromises from "node:fs/promises";

const BASE_URL = "https://www.thecocktaildb.com/api/json/v1/1";

// Add helper functions as needed here

function getAlcoString(strAlcoholic) {
  if (strAlcoholic === "Alcoholic") {
    return "Yes";
  } else {
    return "No";
  }
}

function generateMarkdown(data) {
  const drinks = data.drinks;
  let markdown = "# Cocktail Recipes";
  for (const drink of drinks) {
    markdown += generateDrinkMarkdown(drink);
  }
  return markdown;
}

function getIngredients(drink) {
  let ingredients = "";

  for (let i = 1; i <= 15; i++) {
    const ingredient = drink["strIngredient" + i];
    const measure = (drink["strMeasure" + i] ?? "").trim();

    if (!ingredient) break;
    if (measure) {
      ingredients += `- ${measure} ${ingredient}\n`;
    } else {
      ingredients += `- ${ingredient}\n`;
    }
  }

  return ingredients;
}

function generateDrinkMarkdown(drink) {
  return `

  
## ${drink.strDrink}

![${drink.strDrink}](${drink.strDrinkThumb}/medium)

**Category**: ${drink.strCategory}

**Alcoholic**: ${getAlcoString(drink.strAlcoholic)}

### Ingredients

${getIngredients(drink)}


### Instructions

${drink.strInstructions}

Serve in: ${drink.strGlass}


`;
}

export async function main() {
  if (process.argv.length < 3) {
    console.error("Please provide a cocktail name as a command line argument.");
    return;
  }

  const cocktailName = process.argv[2];
  const url = `${BASE_URL}/search.php?s=${cocktailName}`;

  const __dirname = import.meta.dirname;
  const outPath = path.join(__dirname, `./output/${cocktailName}.md`);

  try {
    // 1. Fetch data from the API at the given URL

    const responce = await fetch(url);
    if (!responce.ok) {
      throw new Error("not ok" + responce.status);
    }
    const data = await responce.json();
    console.log(JSON.stringify(data.drinks[0], null, 2));
    // 2. Generate markdown content to match the examples
    const str = generateMarkdown(data);

    // 3. Write the generated content to a markdown file as given by outPath
    await fsPromises.writeFile(outPath, str);
  } catch (error) {
    // 4. Handle errors
    console.error("No cocktails found with that name.");
  }
}

// Do not change the code below
if (!process.env.VITEST) {
  main();
}
