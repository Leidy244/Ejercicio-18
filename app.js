// --- 1. REFERENCIAS A ELEMENTOS DEL DOM ---
const languageSelect = document.getElementById('languageSelect');
const statusContainer = document.getElementById('statusContainer');

// Referencias a los contenedores de estado
const emptyState = document.getElementById('emptyState');
const loadingState = document.getElementById('loadingState');
const errorState = document.getElementById('errorState');
const successState = document.getElementById('successState');

// Referencias a botones
const retryButton = document.getElementById('retryButton');
const refreshButton = document.getElementById('refreshButton');

// Referencias a elementos dentro del Success State para llenar los datos
const repoLinkElement = document.getElementById('repoLink'); // NUEVO: Enlace del repositorio
const repoDescriptionElement = document.getElementById('repoDescription');
const repoLanguageTagElement = document.getElementById('repoLanguageTag');
const starCountElement = document.getElementById('starCount');
const forkCountElement = document.getElementById('forkCount');
const issueCountElement = document.getElementById('issueCount');
const forksCountTopElement = document.getElementById('forksCountTop'); 

// --- 2. FUNCIÓN DE GESTIÓN DE ESTADOS ---

/**
 * Muestra el estado de UI deseado y oculta todos los demás.
 * @param {HTMLElement} activeState - El elemento de estado que debe ser visible.
 */
function displayState(activeState) {
    // Oculta todos los estados
    emptyState.classList.add('hidden');
    loadingState.classList.add('hidden');
    errorState.classList.add('hidden');
    successState.classList.add('hidden');

    // Muestra el estado activo
    activeState.classList.remove('hidden');
}

// --- 3. FUNCIÓN DE LLAMADA A LA API DE GITHUB ---

/**
 * Busca un repositorio aleatorio para el lenguaje seleccionado.
 */
async function fetchRandomRepository(language) {
    // 1. Mostrar estado de carga (Loading State)
    displayState(loadingState);

    // Consulta de la API: Buscamos por lenguaje y ordenamos por estrellas.
    // GitHub limita la búsqueda a la página 1 (máx 100 elementos) para usuarios no autenticados.
    const apiUrl = `https://api.github.com/search/repositories?q=language:${language}&sort=stars&order=desc&per_page=100`;

    try {
        const response = await fetch(apiUrl);
        if (!response.ok) {
            // Lanza un error si la respuesta HTTP no es exitosa
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();

        if (data.items.length === 0) {
            // Si no hay resultados para ese lenguaje
            throw new Error("No repositories found for this language.");
        }

        // Lógica de "Repositorio Aleatorio": 
        // Seleccionamos un índice aleatorio de los resultados de la primera página (máx. 100)
        const randomIndex = Math.floor(Math.random() * data.items.length);
        const repo = data.items[randomIndex];

        // 2. Mostrar estado de éxito y actualizar la UI
        updateSuccessState(repo);
        displayState(successState);

    } catch (error) {
        console.error("Error fetching repository:", error);
        // 3. Mostrar estado de error
        displayState(errorState);
    }
}

/**
 * Actualiza los elementos del Success State con los datos del repositorio.
 */
function updateSuccessState(repo) {
    // 1. Actualiza el nombre y el enlace del repositorio
    repoLinkElement.textContent = repo.name;
    repoLinkElement.href = repo.html_url; // **AQUÍ SE ESTABLECE LA URL DE GITHUB**

    // 2. Llenar los demás datos
    repoDescriptionElement.textContent = repo.description || "No description available.";
    repoLanguageTagElement.textContent = repo.language || 'N/A';
    
    // Metadatos: Estrellas, Forks (Tenedores), Issues Abiertas
    starCountElement.textContent = `⭐ ${repo.stargazers_count.toLocaleString()}`;
    forkCountElement.textContent = `🌱 ${repo.forks_count.toLocaleString()}`; 
    issueCountElement.textContent = `💡 ${repo.open_issues_count.toLocaleString()}`;
    forksCountTopElement.textContent = repo.forks_count.toLocaleString();
}


// --- 4. MANEJO DE EVENTOS ---

/**
 * Maneja la selección del lenguaje.
 */
languageSelect.addEventListener('change', () => {
    const selectedLanguage = languageSelect.value;
    if (selectedLanguage) {
        // Inicia la búsqueda cuando se selecciona un lenguaje
        fetchRandomRepository(selectedLanguage);
    } else {
        // Vuelve al estado vacío si se deselecciona
        displayState(emptyState);
    }
});

/**
 * Maneja el clic en los botones 'Refresh' y 'Click to retry'.
 */
function handleRefreshAndRetry() {
    const selectedLanguage = languageSelect.value;
    if (selectedLanguage) {
        fetchRandomRepository(selectedLanguage);
    }
}

refreshButton.addEventListener('click', handleRefreshAndRetry);
retryButton.addEventListener('click', handleRefreshAndRetry);


// --- 5. INICIALIZACIÓN ---

// Asegura que al cargar la página, el estado inicial sea el Empty State.
displayState(emptyState);