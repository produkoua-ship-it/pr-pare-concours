export const FrenchView = {
    async render() {
        try {
            const response = await fetch('/src/data/french.json');
            const data = await response.json();
            
            let html = `
                <div class="sticky-nav">
                    <button class="btn btn-primary" onclick="app.navigateTo('courses')">
                        <i class="fas fa-arrow-left"></i> Retour
                    </button>
                </div>
                <div class="fade-in">
                    <h2 style="margin-bottom: 1.5rem; color: #e53935;">Mise au Net (Français)</h2>
                    <div class="lessons-list">
            `;
            
            data.forEach((partie, pIdx) => {
                html += `
                    <div class="chapter-card" style="background: white; padding: 1.5rem; border-radius: 12px; margin-bottom: 1rem; box-shadow: var(--shadow); border-left: 5px solid #e53935;">
                        <h3 style="color: #e53935; border-bottom: 2px solid #eee; padding-bottom: 0.5rem; margin-bottom: 1rem;">
                            ${partie.title}
                        </h3>
                        <div class="lecons" style="display: grid; grid-template-columns: 1fr; gap: 0.5rem;">
                `;
                
                partie.lecons.forEach((lecon, lIdx) => {
                    html += `
                        <div class="lecon-item" style="padding: 1rem; background: #fff5f5; border-radius: 8px; cursor: pointer; transition: background 0.2s; border-left: 3px solid #e53935; margin-bottom: 0.5rem;"
                             onclick="app.navigateTo('lesson-french-${pIdx}-${lIdx}')">
                            <h4 style="font-size: 1rem; color: #333;">${lecon.title || 'Contenu de la leçon'}</h4>
                            ${!lecon.title ? `<p style="font-size: 0.85rem; color: #666; margin-top: 0.3rem;">${lecon.content[0].substring(0, 70)}...</p>` : ''}
                        </div>
                    `;
                });
                
                html += `</div></div>`;
            });
            
            html += `</div></div>`;
            return html;
        } catch (e) {
            return `<div class="error">Erreur lors du chargement des cours.</div>`;
        }
    }
};
