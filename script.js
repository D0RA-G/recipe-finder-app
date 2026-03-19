document.addEventListener("DOMContentLoaded", function(){
    const searchInput = document.getElementById("searchInput");
    const searchBtn = document.getElementById("searchBtn");
    const results = document.getElementById("results");
    const clearBtn = document.getElementById("clearBtn");

    function showRecipeDetails(meal){
        const ingredientsList = [];
       
        for (let i = 1; i<=20; i++){
            const ingredient = meal[`strIngredient${i}`];
            const measure = meal[`strMeasure${i}`];

            if(ingredient && ingredient.trim() !== ""){
                ingredientsList.push(`<li>${ingredient} - ${measure}</li>`);
            }
        }

        results.innerHTML = `
            <div class="recipe-details">
                <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
                <h2>${meal.strMeal}</h2>
                <p><strong>Category:</strong> ${meal.strCategory}</p>
                <p><strong>Area:</strong> ${meal.strArea}</p>
                <h3>Ingredients</h3>
                    <ul class="ingredients-list">
                        ${ingredientsList.join("")}
                    </ul>
                <p><strong>Instructions:</strong> ${meal.strInstructions}</p>
                <button id="backBtn">Back</button>
            </div>
        `;

        const backBtn = document.getElementById("backBtn");
        backBtn.addEventListener("click", function(){
            localStorage.removeItem("selectedRecipeId");
            searchRecipes();
        });
    }

    function searchRecipes(){
        const query = searchInput.value.trim();
        localStorage.setItem("lastRecipeSearch", query);

        if (query === ""){
            results.textContent = "Please enter a recepie name.";
            return;
        }

        results.innerHTML = `<p class="status-message">Loading recipes...</p>`;

        fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`)
            .then(response => response.json())
            .then(data => {
                if (!data.meals){
                    results.innerHTML = `<p class="status-message">No recipes found. Try another search.</p>`;
                    return;
                }

                results.innerHTML = "";

                data.meals.forEach(meal => {
                    const recipeCard = document.createElement("div");
                    recipeCard.classList.add("recipe-card");

                    recipeCard.innerHTML = `
                        <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
                        <h3>${meal.strMeal}</h3>
                        <p>${meal.strCategory}</p>
                    `;

                    recipeCard.addEventListener("click", function(){
                        localStorage.setItem("selectedRecipeId",meal.idMeal);
                        showRecipeDetails(meal);
                    });

                    results.appendChild(recipeCard);
                });
            })

            .catch(error =>{
                results.innerHTML = `<p class="status-message">Something went wrong. Please try again.</p>`;
                console.log(error);
            });
    }

    searchBtn.addEventListener("click", searchRecipes);

    searchInput.addEventListener("keydown", function(event){
        if (event.key === "Enter"){
            event.preventDefault();
            searchRecipes();
        }
    });

    clearBtn.addEventListener("click", function(){
        results.innerHTML = "";
        searchInput.value = "";

        localStorage.removeItem("lastRecipeSearch");
        localStorage.removeItem("selectedRecipeId");
    });

    const savedSearch = localStorage.getItem("lastRecipeSearch");
    const savedRecipeId = localStorage.getItem("selectedRecipeId");

        if(savedSearch){
            searchInput.value = savedSearch;

            fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${savedSearch}`)
            .then(response => response.json())
            .then(data => {
                if(!data.meals){
                    searchRecipes();
                    return;
                }

                if (savedRecipeId){
                    const selectedMeal = data.meals.find(meal => meal.idMeal === savedRecipeId);

                    if (selectedMeal){
                        showRecipeDetails(selectedMeal);
                    } else{
                        searchRecipes();
                    }
                } else {
                    searchRecipes();
                }
            });
    }
    
});

