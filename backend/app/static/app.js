const form = document.getElementById("diet-form");
const submitBtn = document.getElementById("submit-btn");
const statusBox = document.getElementById("status-box");
const results = document.getElementById("results");

const summaryGrid = document.getElementById("summary-grid");
const macroBars = document.getElementById("macro-bars");
const mealPlan = document.getElementById("meal-plan");
const foodCards = document.getElementById("food-cards");
const recipeCards = document.getElementById("recipe-cards");
const tipsList = document.getElementById("tips-list");

const formatLabel = (value) => value.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

const renderSummary = (data) => {
  const summaryItems = [
    { label: "BMI", value: data.bmi, hint: data.bmi_category },
    { label: "Daily Calories", value: `${data.daily_calorie_target} kcal`, hint: "Suggested intake" },
    { label: "Protein", value: `${data.macros.protein} g`, hint: "Daily goal" },
    {
      label: "Carbs / Fat",
      value: `${data.macros.carbs} g / ${data.macros.fat} g`,
      hint: "Daily nutrition target",
    },
  ];

  summaryGrid.innerHTML = summaryItems
    .map(
      (item) => `
        <article class="stat-card">
          <small>${item.label}</small>
          <strong>${item.value}</strong>
          <p>${item.hint}</p>
        </article>
      `
    )
    .join("");
};

const renderMacros = (macros) => {
  const maxValue = Math.max(macros.protein, macros.carbs, macros.fat);
  const rows = [
    { label: "Protein", value: macros.protein },
    { label: "Carbohydrates", value: macros.carbs },
    { label: "Fat", value: macros.fat },
  ];

  macroBars.innerHTML = rows
    .map(
      (row) => `
        <div class="macro-row">
          <div class="macro-labels">
            <span>${row.label}</span>
            <span>${row.value} g</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill" style="width:${(row.value / maxValue) * 100}%"></div>
          </div>
        </div>
      `
    )
    .join("");
};

const renderMealPlan = (items) => {
  mealPlan.innerHTML = items
    .map(
      (meal) => `
        <article class="card">
          <h4>${meal.meal}</h4>
          <p>Aim for about ${meal.calories} kcal during this meal.</p>
          <div class="meta-line">
            <span>Protein ${meal.protein} g</span>
            <span>Carbs ${meal.carbs} g</span>
            <span>Fat ${meal.fat} g</span>
          </div>
        </article>
      `
    )
    .join("");
};

const renderFoods = (items) => {
  foodCards.innerHTML = items
    .map(
      (food) => `
        <article class="card">
          <h4>${food.Food_Item}</h4>
          <p>${food.Category} - a good pick for ${food.Meal_Type.toLowerCase()}.</p>
          <div class="meta-line">
            <span>${food.Calories} kcal</span>
            <span>P ${food.Protein_g} g</span>
            <span>C ${food.Carbs_g} g</span>
            <span>F ${food.Fat_g} g</span>
          </div>
        </article>
      `
    )
    .join("");
};

const renderRecipes = (items) => {
  recipeCards.innerHTML = items
    .map(
      (recipe) => `
        <article class="card recipe-card">
          <h4>${recipe.recipe_name}</h4>
          <p>${recipe.description}</p>
          <div class="meta-line">
            <span>${recipe.calories} kcal</span>
            <span>P ${recipe.protein} g</span>
            <span>C ${recipe.carbs} g</span>
            <span>F ${recipe.fat} g</span>
            <span>${recipe.prep_time} min</span>
          </div>
          <div class="recipe-block">
            <strong>Ingredients</strong>
            <ul class="recipe-list">
              ${recipe.ingredients.map((item) => `<li>${item}</li>`).join("")}
            </ul>
          </div>
          <div class="recipe-block">
            <strong>Steps</strong>
            <ol class="recipe-list">
              ${recipe.steps.map((step) => `<li>${step}</li>`).join("")}
            </ol>
          </div>
        </article>
      `
    )
    .join("");
};

const renderTips = (tips) => {
  tipsList.innerHTML = tips.map((tip) => `<div class="tip-pill">${tip}</div>`).join("");
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  submitBtn.disabled = true;
  submitBtn.textContent = "Generating...";
  statusBox.textContent = "Creating your personalized food plan...";
  results.classList.add("hidden");

  const formData = new FormData(form);
  const payload = {
    age: Number(formData.get("age")),
    weight: Number(formData.get("weight")),
    height: Number(formData.get("height")),
    fitness_goal: formData.get("fitness_goal"),
    activity_level: formData.get("activity_level"),
    dietary_preferences: formData.get("dietary_preferences")?.trim() || null,
  };

  try {
    const response = await fetch("/api/recommendations/public-generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error("Unable to generate recommendation.");
    }

    const data = await response.json();
    renderSummary(data);
    renderMacros(data.macros);
    renderMealPlan(data.meal_plan);
    renderFoods(data.recommended_foods);
    renderRecipes(data.recommended_recipes);
    renderTips(data.tips);

    statusBox.textContent = `Your ${formatLabel(payload.fitness_goal)} plan is ready.`;
    results.classList.remove("hidden");
  } catch (error) {
    statusBox.textContent = error.message || "Something went wrong while generating the recommendation.";
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Show Recommendation";
  }
});
