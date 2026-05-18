export const CourseSelectionView = {
    async render() {
        return `
            <div class="fade-in">
                <h2 style="margin-bottom: 1.5rem; color: var(--primary-dark);">Sélectionnez un programme</h2>
                <div class="menu-grid">
                    <div class="menu-item opaj" onclick="app.navigateTo('opaj')" style="border-top: 5px solid #1e88e5;">
                        <i class="fas fa-balance-scale fa-2x" style="color: #1e88e5;"></i>
                        <h3>Cours OPAJ</h3>
                        <p>Organisation Politique, Administrative et Judiciaire de CI.</p>
                    </div>
                    <div class="menu-item french" onclick="app.navigateTo('french')" style="border-top: 5px solid #e53935;">
                        <i class="fas fa-pen-nib fa-2x" style="color: #e53935;"></i>
                        <h3>Mise au Net</h3>
                        <p>Orthographe, Grammaire et Conjugaison française.</p>
                    </div>
                    <div class="menu-item extra" onclick="app.navigateTo('french')" style="border-top: 5px solid #ffb300; background: #fff9c4;">
                        <i class="fas fa-edit fa-2x" style="color: #ffb300;"></i>
                        <h3>Dictées & Rédaction</h3>
                        <p>Pratique de l'écriture manuscrite et méthodologie.</p>
                    </div>
                </div>
                <button class="btn btn-primary" onclick="app.navigateTo('dashboard')" style="margin-top: 2rem; width: 100%;">
                    Retour à l'accueil
                </button>
            </div>
        `;
    }
};
