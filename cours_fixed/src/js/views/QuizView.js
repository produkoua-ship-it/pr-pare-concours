export const QuizView = {
    async render() {
        return `
            <div class="sticky-nav">
                <button class="btn btn-primary" onclick="app.navigateTo('dashboard')">
                    <i class="fas fa-arrow-left"></i> Retour
                </button>
            </div>
            <div class="fade-in">
                <h2 style="margin-bottom: 1.5rem; color: var(--primary-dark);">Centre d'Examens</h2>

                <!-- Mode Examen complet -->
                <div class="stat-card" style="padding: 2rem; margin-bottom: 1.5rem; border-left: 5px solid #43a047;">
                    <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem;">
                        <i class="fas fa-file-signature fa-2x" style="color: #43a047;"></i>
                        <div>
                            <h3>Simulation Examen Complet</h3>
                            <p style="color: var(--text-muted); font-size: 0.9rem;">20 questions mixtes (OPAJ + Français) — Conditions réelles</p>
                        </div>
                    </div>
                    <button class="btn btn-primary" style="background: #43a047; width: 100%;" onclick="app.startQuiz('all', 20)">
                        Lancer la simulation
                    </button>
                </div>

                <!-- Quiz par matière -->
                <div class="stat-card" style="padding: 2rem; margin-bottom: 1.5rem; border-left: 5px solid #1e88e5;">
                    <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem;">
                        <i class="fas fa-balance-scale fa-2x" style="color: #1e88e5;"></i>
                        <div>
                            <h3>Quiz OPAJ uniquement</h3>
                            <p style="color: var(--text-muted); font-size: 0.9rem;">Testez vos connaissances en droit et institutions</p>
                        </div>
                    </div>
                    <button class="btn btn-primary" style="background: #1e88e5; width: 100%;" onclick="app.startQuiz('OPAJ', 10)">
                        10 questions OPAJ
                    </button>
                </div>

                <div class="stat-card" style="padding: 2rem; margin-bottom: 1.5rem; border-left: 5px solid #e53935;">
                    <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem;">
                        <i class="fas fa-pen-nib fa-2x" style="color: #e53935;"></i>
                        <div>
                            <h3>Quiz Français uniquement</h3>
                            <p style="color: var(--text-muted); font-size: 0.9rem;">Orthographe, grammaire et conjugaison</p>
                        </div>
                    </div>
                    <button class="btn btn-primary" style="background: #e53935; width: 100%;" onclick="app.startQuiz('Français', 10)">
                        10 questions Français
                    </button>
                </div>

                <!-- Mode Flashcards -->
                <div class="stat-card" style="padding: 2rem; border-left: 5px solid #ffb300;">
                    <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem;">
                        <i class="fas fa-clone fa-2x" style="color: #ffb300;"></i>
                        <div>
                            <h3>Mode Flashcards</h3>
                            <p style="color: var(--text-muted); font-size: 0.9rem;">Révisez avec des cartes mémo — touchez pour révéler la réponse</p>
                        </div>
                    </div>
                    <button class="btn btn-primary" style="background: #ffb300; color: #333; width: 100%;" onclick="app.startFlashcards()">
                        Démarrer les Flashcards
                    </button>
                </div>
            </div>
        `;
    }
};
