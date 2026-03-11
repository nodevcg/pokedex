const typeColors = { normal: "#A8A77A", fire: "#EE8130", water: "#6390F0", electric: "#F7D02C", grass: "#7AC74C", ice: "#96D9D6", fighting: "#C22E28", poison: "#A33EA1", ground: "#E2BF65", flying: "#A98FF3", psychic: "#F95587", bug: "#A6B91A", rock: "#B6A136", ghost: "#735797", dragon: "#6F35FC", dark: "#705746", steel: "#B7B7CE", fairy: "#D685AD", };

let controller;
let actualPage = 1;

async function listPokemons() {
    // Caso a função seja executada novamente, os fetches param de ser executados.
    if (controller) {
        controller.abort();
    }

    controller = new AbortController();
    const signal = controller.signal;

    // Função
    const cards = document.getElementById("cards");
    cards.innerHTML = "";

    const searchValue = document.getElementById("search").value;
    const pagination = document.getElementById("pagination");
    pagination.innerHTML = `
    <button id="pagination-back" disabled><img src="./img/back.png" class="img-pagination">Anterior</button>
    <div id="pages"></div><br>
    <button id="pagination-next">Próximo<img src="./img/next.png" class="img-pagination"></button>`;
    
    const nextPageButton = document.getElementById("pagination-next");
    const backPageButton = document.getElementById("pagination-back");

    const paginationContainer = document.getElementById("pages");
    
    let pokemonsList;
    try {
        pokemonsList = await matchPokemonName(searchValue.trim().toLowerCase(), signal);
    } catch (error) {
        cards.textContent = "Erro:", error
    }
    
    const pagesNumber = Math.trunc(pokemonsList.length / 18) + 1;
    
    nextPageButton.addEventListener("click", () => {
        actualPage++
        const pageButtonBeforeClick = document.querySelector(".actual-page");
        pageButtonBeforeClick.classList.remove("actual-page");
        const buttonActualPage = document.getElementById(actualPage);
        buttonActualPage.classList.add("actual-page");
        actualPage != 1 ? backPageButton.disabled = false : backPageButton.disabled = true;
        actualPage != pagesNumber ? nextPageButton.disabled = false : nextPageButton.disabled = true;
        listPokemonsInPage(pokemonsList, signal);
    })

    backPageButton.addEventListener("click", () => {
        actualPage--
        const pageButtonBeforeClick = document.querySelector(".actual-page");
        pageButtonBeforeClick.classList.remove("actual-page");
        const buttonActualPage = document.getElementById(actualPage);
        buttonActualPage.classList.add("actual-page");
        actualPage != 1 ? backPageButton.disabled = false : backPageButton.disabled = true;
        actualPage != pagesNumber ? nextPageButton.disabled = false : nextPageButton.disabled = true;
        listPokemonsInPage(pokemonsList, signal);
    })
    if (!pokemonsList.length) {
        cards.textContent = "Nenhum pokemon por aqui...";
        return;
    }

    for (let i = 1; i <= pagesNumber; i++) {
        const newButton = document.createElement("button");
        newButton.textContent = i;
        newButton.setAttribute("id", i)
        if (i == 1) {
            newButton.classList.add("actual-page");
        }
        newButton.addEventListener("click", () => {
            const pageButtonBeforeClick = document.querySelector(".actual-page");
            pageButtonBeforeClick.classList.remove("actual-page");

            newButton.classList.add("actual-page");
           
            actualPage = Number(newButton.textContent);
            
            actualPage != 1 ? backPageButton.disabled = false : backPageButton.disabled = true;
            actualPage != pagesNumber ? nextPageButton.disabled = false : nextPageButton.disabled = true;

            listPokemonsInPage(pokemonsList, signal);
        })
        paginationContainer.appendChild(newButton);
    }

    listPokemonsInPage(pokemonsList, signal);
}

async function listPokemonsInPage(list, signal) {
    let pokemonsInPage = await list.slice((actualPage - 1) * 18, actualPage * 18);
    document.getElementById("cards").innerHTML = "";
    
    for (const element of pokemonsInPage) {
        if (signal.aborted) break;


        const pokemon = await fetchPokemon(element.url, signal);
        let newElement = document.createElement("div");
        newElement.classList.add("card");
        cards.appendChild(newElement);
        newElement.innerHTML = `<div id="top-card">
            <span style="color: ${typeColors[pokemon.type]}">${upperCaseFirstChar(pokemon.type)}</span>
            <span>#${pokemon.id}</span>
        </div>
        <div style="text-align: center";>
            <img src="${pokemon.sprite}" alt="${pokemon.name}" width="143px">
            <br><br>
            <span>${pokemonNameTreatment(pokemon.name)}</span>
        </div>
        `
    }
}

// Função que puxa os pokemons e procura de acordo com o parâmetro passado
async function matchPokemonName(search, signal) {
    const results = await fetch("https://pokeapi.co/api/v2/pokemon/?limit=100000", { signal });
    const data = await results.json();

    let matchPokemonData = [];

    const searchTreat = search.replaceAll(" ", "-");

    data["results"].forEach(element => {
        if (element.name.endsWith(searchTreat) || element.name.startsWith(searchTreat)) {
            matchPokemonData.push(element)
        }
    });

    return matchPokemonData;
}

async function fetchPokemon(url, signal) {
    const response = await fetch(url, { signal });
    const pokemon = await response.json();

    const name = pokemon.name;
    const sprite = pokemon.sprites.other["official-artwork"].front_default;
    const id = pokemon.id;
    const type = pokemon.types[0].type.name;

    return {
        sprite: sprite,
        name: name,
        id: id,
        type: type
    }
}

function upperCaseFirstChar(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
}

function pokemonNameTreatment(string) {
    const removingTraces = string.replaceAll("-", " ");
    const separating = removingTraces.split(" ");
    const fullName = [];
    for (const element of separating) {
        fullName.push(upperCaseFirstChar(element))
    }
    return fullName.join(" ");
}

document.addEventListener("DOMContentLoaded", () => {
    const input = document.getElementById("search");

    input.addEventListener("keyup", (event) => {
        if (event.key === "Enter") {
            listPokemons();
        }
    })
})

