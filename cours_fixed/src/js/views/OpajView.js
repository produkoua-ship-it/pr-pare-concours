export const OpajView = {
    async render() {
        try {
            const response = await fetch('/src/data/opaj.json');
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();

            let html = `
                <div class="sticky-nav">
                    <button class="btn btn-primary" onclick="app.navigateTo('courses')">
                        <i class="fas fa-arrow-left"></i> Retour
                    </button>
                </div>
                <div class="fade-in">
                    <h2 style="margin-bottom:1.5rem;color:var(--primary-dark);">Cours OPAJ</h2>
                    <div class="lessons-list">
            `;

            let canAccess = true;
            data.forEach((chapter, cIdx) => {
                html += `
                    <div class="chapter-card" style="background:white;padding:1.5rem;border-radius:12px;margin-bottom:1rem;box-shadow:var(--shadow);">
                        <h3 style="color:var(--primary-color);border-bottom:2px solid #eee;padding-bottom:0.5rem;margin-bottom:1rem;">
                            ${chapter.title}
                        </h3>
                        <div class="sections">
                `;
                (chapter.sections || []).forEach((section, sIdx) => {
                    html += `
                        <div class="section-item" style="margin-bottom:1rem;">
                            <h4 style="font-size:1rem;color:#333;margin-bottom:0.5rem;">${section.title}</h4>
                            <ul style="list-style:none;padding-left:0.5rem;">
                    `;
                    (section.paragraphs || []).forEach((para, pIdx) => {
                        const lessonId = `opaj-${cIdx}-${sIdx}-${pIdx}`;
                        const score = app.state.lessonScores[lessonId] || 0;
                        const isLocked = false; // Tout déverrouillé !
                        const isPassed = score >= 80;

                        html += `
                            <li style="margin-bottom:0.8rem;font-size:0.95rem;display:flex;align-items:center;gap:0.8rem;cursor:${isLocked ? 'not-allowed' : 'pointer'};padding:0.8rem;background:${isLocked ? '#f0f0f0' : '#f8f9fa'};border-radius:8px;border-left:3px solid ${isLocked ? '#ccc' : (isPassed ? '#43a047' : '#eee')};opacity:${isLocked ? '0.6' : '1'};"
                                ${!isLocked ? `onclick="app.navigateTo('lesson-${lessonId}')"` : ''}>
                                <i class="fas ${isPassed ? 'fa-check-circle' : 'fa-book-open'}" style="font-size:0.9rem;color:${isPassed ? '#43a047' : 'var(--primary-color)'};"></i>
                                <div style="display:flex;flex-direction:column;flex:1;">
                                    <span style="font-weight:600;">${para.title || 'Lecture du cours'}</span>
                                    ${score > 0 ? `<span style="font-size:0.75rem;color:${isPassed ? '#43a047' : '#e65100'};font-weight:bold;">Score: ${score}%</span>` : ''}
                                </div>
                                ${isPassed ? '<i class="fas fa-check-circle" style="color:#43a047;"></i>' : ''}
                            </li>
                        `;
                        
                        // Update canAccess for the NEXT lesson
                        canAccess = isPassed;
                    });
                    html += `</ul></div>`;
                });
                html += `</div></div>`;
            });

            html += `</div></div>`;
            return html;
        } catch (e) {
            console.error('Erreur OpajView:', e);
            return `<div style="text-align:center;padding:2rem;color:#e53935;">
                <p>⚠️ Impossible de charger les cours OPAJ.</p>
                <button class="btn btn-primary" onclick="app.navigateTo('dashboard')" style="margin-top:1rem;">Retour à l'accueil</button>
            </div>`;
        }
    }
};
