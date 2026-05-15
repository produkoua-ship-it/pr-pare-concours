export const OpajView = {
    async render() {
        try {
            const response = await fetch('/src/data/opaj.json');
            const data = await response.json();
            
            let html = `
                <div class="sticky-nav">
                    <button class="btn btn-primary" onclick="app.navigateTo('courses')">
                        <i class="fas fa-arrow-left"></i> Retour
                    </button>
                </div>
                <div class="fade-in">
                    <h2 style="margin-bottom: 1.5rem; color: var(--primary-dark);">Cours OPAJ</h2>
                    <div class="lessons-list">
            `;
            
            data.forEach((chapter, cIdx) => {
                html += `
                    <div class="chapter-card" style="background: white; padding: 1.5rem; border-radius: 12px; margin-bottom: 1rem; box-shadow: var(--shadow);">
                        <h3 style="color: var(--primary-color); border-bottom: 2px solid #eee; padding-bottom: 0.5rem; margin-bottom: 1rem;">
                            ${chapter.title}
                        </h3>
                        <div class="sections">
                `;
                
                chapter.sections.forEach((section, sIdx) => {
                    html += `
                        <div class="section-item" style="margin-bottom: 1rem;">
                            <h4 style="font-size: 1rem; color: #333; margin-bottom: 0.5rem;">${section.title}</h4>
                            <ul style="list-style: none; padding-left: 0.5rem;">
                    `;
                    
                    section.paragraphs.forEach((para, pIdx) => {
                        html += `
                            <li style="margin-bottom: 0.8rem; font-size: 0.95rem; display: flex; align-items: center; gap: 0.8rem; cursor: pointer; padding: 0.8rem; background: #f8f9fa; border-radius: 8px; border-left: 3px solid #eee;" 
                                onclick="app.navigateTo('lesson-opaj-${cIdx}-${sIdx}-${pIdx}')">
                                <i class="fas fa-book-open" style="font-size: 0.9rem; color: var(--primary-color);"></i>
                                <div style="display: flex; flex-direction: column;">
                                    <span style="font-weight: 600;">${para.title || 'Lecture du cours'}</span>
                                    ${!para.title ? `<span style="font-size: 0.8rem; color: #666; margin-top: 0.2rem;">${para.content[0].substring(0, 60)}...</span>` : ''}
                                </div>
                            </li>
                        `;
                    });
                    
                    html += `</ul></div>`;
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
