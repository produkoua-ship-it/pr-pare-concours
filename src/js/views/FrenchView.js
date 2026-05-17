export const FrenchView = {
    async render() {
        try {
            const response = await fetch('/src/data/french.json');
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();

            let html = `
                <div class="sticky-nav">
                    <button class="btn btn-primary" onclick="app.navigateTo('courses')">
                        <i class="fas fa-arrow-left"></i> Retour
                    </button>
                </div>
                <div class="fade-in">
                    <h2 style="margin-bottom:1.5rem;color:#e53935;">Mise au Net (Français)</h2>
                    <div class="lessons-list">
            `;

            let canAccess = true;
            data.forEach((partie, pIdx) => {
                html += `
                    <div class="chapter-card" style="background:white;padding:1.5rem;border-radius:12px;margin-bottom:1rem;box-shadow:var(--shadow);border-left:5px solid #e53935;">
                        <h3 style="color:#e53935;border-bottom:2px solid #eee;padding-bottom:0.5rem;margin-bottom:1rem;">
                            ${partie.title}
                        </h3>
                        <div class="lecons" style="display:grid;grid-template-columns:1fr;gap:0.5rem;">
                `;
                (partie.lecons || []).forEach((lecon, lIdx) => {
                    const lessonId = `french-${pIdx}-${lIdx}`;
                    const score = app.state.lessonScores[lessonId] || 0;
                    const isLocked = false; // Tout déverrouillé !
                    const isPassed = score >= 80;

                    html += `
                        <div class="lecon-item" style="padding:1rem;background:${isLocked ? '#f5f5f5' : '#fff5f5'};border-radius:8px;cursor:${isLocked ? 'not-allowed' : 'pointer'};transition:background 0.2s;border-left:3px solid ${isLocked ? '#ccc' : '#e53935'};margin-bottom:0.5rem;display:flex;align-items:center;gap:1rem;opacity:${isLocked ? '0.6' : '1'};"
                             ${!isLocked ? `onclick="app.navigateTo('lesson-${lessonId}-0')"` : ''}>
                            <i class="fas ${isPassed ? 'fa-certificate' : 'fa-book-open'}" style="color:${isPassed ? '#ffb300' : '#e53935'};"></i>
                            <div style="flex:1;">
                                <h4 style="font-size:1rem;color:#333;">${lecon.title || 'Contenu de la leçon'}</h4>
                                ${score > 0 ? `<span style="font-size:0.75rem;color:${isPassed ? '#43a047' : '#e65100'};font-weight:bold;">Score: ${score}%</span>` : ''}
                            </div>
                            ${isPassed ? '<i class="fas fa-certificate" style="color:#ffb300;"></i>' : ''}
                        </div>
                    `;

                    // Update canAccess for the NEXT lesson
                    canAccess = isPassed;
                });
                html += `</div></div>`;
            });

            html += `</div></div>`;
            return html;
        } catch (e) {
            console.error('Erreur FrenchView:', e);
            return `<div style="text-align:center;padding:2rem;color:#e53935;">
                <p>⚠️ Impossible de charger les cours de Français.</p>
                <button class="btn btn-primary" onclick="app.navigateTo('dashboard')" style="margin-top:1rem;">Retour à l'accueil</button>
            </div>`;
        }
    }
};
