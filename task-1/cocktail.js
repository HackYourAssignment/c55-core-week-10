// API documentation: https://www.thecocktaildb.com/api.php

import path from "path";
import fs from "fs/promises";

const BASE_URL = "https://www.thecocktaildb.com/api/json/v1/1";

// Add helper functions as needed here

function generatedMarkdown(data) {
  return (
    "# Cocktail Recipes\n" +
    data
      .map(
        (drink) => `
## ${drink.strDrink}

![${drink.strDrink}](${drink.strDrinkThumb}/medium)

**Category**: ${drink.strCategory}

**Alcoholic**: ${drink.strAlcoholic === "Alcoholic" ? "Yes" : "No"}

### Ingredients

${Array.from({ length: 15 }, (_, i) => i + 1)
  .filter((i) => drink[`strIngredient${i}`])
  .map((i) =>
    drink[`strMeasure${i}`]
      ? `- ${drink[`strMeasure${i}`]}${drink[`strIngredient${i}`]}`
      : `- ${drink[`strIngredient${i}`]}`,
  )
  .join("\n")}

### Instructions

${drink.strInstructions}

Serve in: ${drink.strGlass}
`,
      )
      .join("\n")
  );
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
    const response = await fetch(url);
    if (!response.ok) {
      const error = new Error(data.error || response.statusText);
      error.status = response.status;
      throw error;
    }
    const data = await response.json();
    console.log(data);
    if (!data?.drinks) {
      throw new Error("No cocktails found with that name.");
    }

    const normalisedData = generatedMarkdown(data.drinks);

    const res = await fs.writeFile(outPath, normalisedData);
    return res;
    // 1. Fetch data from the API at the given URL
    // 2. Generate markdown content to match the examples
    // 3. Write the generated content to a markdown file as given by outPath
  } catch (error) {
    console.error(error.message);
  }
}

// Do not change the code below
if (!process.env.VITEST) {
  main();
}
