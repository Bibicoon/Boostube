// Variable pour stocker les projets
let projects = [];
// Variable pour stocker l'image en base64 temporairement
let currentThumbnailData = null;

// --- CHARGEMENT INITIAL ---
window.onload = function() {
    loadProjectsFromStorage(); 
    showPage('projects'); // On démarre sur les projets
};

// Fonction pour récupérer les données du LocalStorage
function loadProjectsFromStorage() {
    const storedProjects = localStorage.getItem('boostube_projects');
    if (storedProjects) {
        projects = JSON.parse(storedProjects);
    }
}

// Fonction pour sauvegarder dans le LocalStorage
function saveProjectsToStorage() {
    try {
        localStorage.setItem('boostube_projects', JSON.stringify(projects));
    } catch (e) {
        alert("Attention : Le stockage est plein. L'image est peut-être trop lourde.");
        console.error("Erreur de sauvegarde LocalStorage", e);
    }
}

// --- NAVIGATION ---
function showPage(pageName) {
    // 1. Cacher toutes les pages
    document.querySelectorAll('.page-view').forEach(page => page.classList.remove('active'));
    // 2. Désactiver tous les items de nav
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active-nav'));

    // 3. Activer la page correspondante
    const page = document.getElementById(`${pageName}-view`);
    if (page) page.classList.add('active');

    // Mise à jour de l'état actif dans le header (sauf pour create-project)
    if (pageName !== 'create-project') {
        const navItem = document.querySelector(`.nav-item[onclick="showPage('${pageName}')"]`);
        if (navItem) navItem.classList.add('active-nav');
    }

    // Actions spécifiques
    if (pageName === 'projects') {
        renderProjects();
    } else if (pageName === 'create-project') {
        resetProjectForm();
    }
}

// --- GESTION DU FORMULAIRE PROJET ---
function resetProjectForm() {
    document.getElementById('proj-title').value = '';
    document.getElementById('proj-desc').value = '';
    document.getElementById('proj-thumb-input').value = '';
    removeThumbnail();
}

// Gérer l'upload de fichier
document.getElementById('proj-thumb-input').addEventListener('change', function(event) {
    const file = event.target.files[0];
    if (file) {
        if (!file.type.startsWith('image/')) {
            alert('Veuillez sélectionner un fichier image.');
            return;
        }
        if (file.size > 2 * 1024 * 1024) { 
             alert("Attention : Cette image est lourde (>2Mo). Risque de non-sauvegarde.");
        }

        const reader = new FileReader();
        reader.onload = function(e) {
            currentThumbnailData = e.target.result;
            const previewImg = document.getElementById('thumb-preview');
            previewImg.src = currentThumbnailData;
            document.getElementById('preview-container').classList.remove('hidden');
            document.getElementById('upload-label').classList.add('hidden');
        };
        reader.readAsDataURL(file);
    }
});

function removeThumbnail() {
    document.getElementById('proj-thumb-input').value = '';
    currentThumbnailData = null;
    document.getElementById('preview-container').classList.add('hidden');
    document.getElementById('upload-label').classList.remove('hidden');
}

// --- LOGIQUE PRINCIPALE : SAUVEGARDER & SUPPRIMER ---

function saveProject() {
    const title = document.getElementById('proj-title').value;
    const desc = document.getElementById('proj-desc').value;

    if (title.trim() === "") {
        alert("Le titre est obligatoire.");
        return;
    }
    if (currentThumbnailData === null) {
        alert("Veuillez choisir une miniature pour votre projet.");
        return;
    }

    const newProject = {
        id: Date.now(),
        title: title,
        thumbnail: currentThumbnailData,
        description: desc || "Aucune description."
    };

    projects.unshift(newProject);
    saveProjectsToStorage();
    showPage('projects');
}

function deleteProject(projectId) {
    if(confirm("Êtes-vous sûr de vouloir supprimer ce projet ?")) {
        projects = projects.filter(p => p.id !== projectId);
        saveProjectsToStorage();
        renderProjects();
    }
}

function renderProjects() {
    const grid = document.getElementById('projects-grid');
    grid.innerHTML = "";

    if (projects.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #777; padding: 40px;">Aucun projet pour le moment. À toi de jouer !</p>';
        return;
    }

    projects.forEach(project => {
        const card = document.createElement('div');
        card.className = 'project-card';
        const truncatedDesc = project.description.length > 100 ? project.description.substring(0, 100) + '...' : project.description;

        card.innerHTML = `
            <div class="project-thumb-container">
                <img src="${project.thumbnail}" alt="${project.title}">
                <button class="delete-btn" onclick="deleteProject(${project.id})" title="Supprimer">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="project-info">
                <h3>${project.title}</h3>
                <p>${truncatedDesc}</p>
            </div>
        `;
        grid.appendChild(card);
    });
}