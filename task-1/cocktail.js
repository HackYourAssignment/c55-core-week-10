// API documentation: https://www.thecocktaildb.com/api.php

import path from "path";
import { writeFile } from "fs/promises";

const BASE_URL = "https://www.thecocktaildb.com/api/json/v1/1";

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
    const response = await fetch(url, {
      method: "GET",
    });
    const data = await response.json();
    if (!response.ok) {
      const error = new Error(data.error || response.statusText);
      error.status = response.status;
      throw error;
    }
    if (data.drinks === null) {
      return;
    }
    const markdown = [];
    for (const drink of data.drinks) {
      const name = `## ${drink.strDrink}`;
      const image = `![${drink.strDrink}](${drink.strDrinkThumb}/medium)`;
      const category = `**Category:** ${drink.strCategory}`;
      const alcoholic = `**Alcoholic:** ${drink.strAlcoholic}`;
      const instructions = `### Instructions\n${drink.strInstructions}`;
      const glass = `**Glass:** ${drink.strGlass}`;
      let ingredients = "### Ingredients\n";
      for (let i = 1; i <= 15; i++) {
        const ingredient = drink["strIngredient" + i];
        const measure = drink["strMeasure" + i];
        if (ingredient) {
          ingredients += `- ${measure ? measure : ""}${measure ? " " : ""}${ingredient}\n`;
        }
      }
      const block =
        name +
        "\n\n" +
        image +
        "\n\n" +
        category +
        "\n" +
        alcoholic +
        "\n\n" +
        ingredients +
        "\n" +
        instructions +
        "\n\n" +
        glass;
      markdown.push(block);
    }
    const content = markdown.join("\n\n");
    await writeFile(outPath, content);
  } catch (error) {
    console.error("Failed to get or to write cocktail data:", error.message);
  }
  //return data;
}

if (!process.env.VITEST) {
  main();
}
