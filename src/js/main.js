import { OpajView } from './views/OpajView.js';
import { FrenchView } from './views/FrenchView.js';
import { QuizView } from './views/QuizView.js';
import { CourseSelectionView } from './views/CourseSelectionView.js';

class App {
    constructor() {
        this.contentArea = document.getElementById('main-content');
        this.navItems = document.querySelectorAll('.nav-item');
        this.state = {
            view: 'dashboard',
            progress: JSON.parse(localStorage.getItem('prep_progress')) || {},
            scores: JSON.parse(localStorage.getItem('prep_scores')) || []
        };
        
        window.app = this; // Global access for inline onclick
        this.init();
    }

    init() {
        this.render();
        this.updateStats();
    }

    navigateTo(view) {
        this.state.view = view;
        this.render();
        this.updateNav();
        window.scrollTo(0, 0);
    }

    updateNav() {
        this.navItems.forEach(item => {
            const onclick = item.getAttribute('onclick');
            if (onclick && onclick.includes(`'${this.state.view}'`)) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    }

    updateStats() {
        const progressEl = document.getElementById('stat-progress');
        const scoreEl = document.getElementById('stat-score');
        
        if (progressEl) {
            const total = 50; // Estimated total lessons
            const completed = Object.keys(this.state.progress).length;
            const percent = Math.round((completed / total) * 100);
            progressEl.innerText = `${percent}%`;
        }
        
        if (scoreEl && this.state.scores.length > 0) {
            const avg = Math.round(this.state.scores.reduce((a, b) => a + b, 0) / this.state.scores.length);
            scoreEl.innerText = `${avg}/20`;
        }
    }

    async startQuiz(category = 'all', count = 10) {
        const { QuizUtils } = await import('./utils/QuizUtils.js');
        let questions = await QuizUtils.loadQuestions();
        if (category !== 'all') {
            questions = questions.filter(q => q.category === category);
        }
        const total = Math.min(count, questions.length);
        this.state.currentQuiz = {
            questions: QuizUtils.shuffle(questions).slice(0, total),
            currentIndex: 0,
            score: 0,
            total: total,
            category: category
        };
        this.renderQuestion();
    }

    renderQuestion() {
        const quiz = this.state.currentQuiz;
        const q = quiz.questions[quiz.currentIndex];
        const progress = Math.round(((quiz.currentIndex) / quiz.total) * 100);
        const catLabel = q.category === 'OPAJ' ? '⚖️' : '✏️';
        
        this.contentArea.innerHTML = `
            <div class="fade-in">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                    <span style="font-weight: bold; color: var(--primary-color);">Question ${quiz.currentIndex + 1}/${quiz.total}</span>
                    <button class="btn" onclick="app.navigateTo('exam')">Quitter</button>
                </div>
                <div style="background: #e0e0e0; border-radius: 10px; height: 6px; margin-bottom: 1.5rem;">
                    <div style="background: var(--primary-color); width: ${progress}%; height: 100%; border-radius: 10px; transition: width 0.3s;"></div>
                </div>
                
                <div class="stat-card" style="text-align: left; align-items: flex-start; padding: 2rem;">
                    <span style="font-size: 0.8rem; color: var(--text-muted);">${catLabel} ${q.category || ''} — ${q.chapter || ''}</span>
                    <h3 style="margin: 1rem 0 1.5rem;">${q.question}</h3>
                    <div class="options-list" style="width: 100%; display: flex; flex-direction: column; gap: 1rem;">
                        ${q.options.map((opt, i) => `
                            <button class="btn" style="text-align: left; border: 1px solid #ddd; background: white; padding: 1rem; border-radius: 8px;" onclick="app.checkAnswer(${i})">
                                ${opt}
                            </button>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    async checkAnswer(index) {
        const { SmartLearn } = await import('./utils/SmartLearn.js');
        const quiz = this.state.currentQuiz;
        const q = quiz.questions[quiz.currentIndex];
        const isCorrect = index === q.answer;
        const pointsPerQ = Math.round(20 / quiz.total);
        
        SmartLearn.recordAnswer(q, isCorrect);
        if (isCorrect) quiz.score += pointsPerQ;
        const isLast = quiz.currentIndex >= quiz.total - 1;

        this.contentArea.innerHTML = `
            <div class="fade-in">
                <div class="stat-card" style="text-align: left; align-items: flex-start; padding: 2rem; border-bottom: 4px solid ${isCorrect ? '#43a047' : '#e53935'}">
                    <h2 style="color: ${isCorrect ? '#43a047' : '#e53935'}">${isCorrect ? '✅ Correct !' : '❌ Incorrect'}</h2>
                    <p style="margin: 1rem 0; padding: 1rem; background: ${isCorrect ? '#e8f5e9' : '#ffebee'}; border-radius: 8px;">${q.explanation}</p>
                    <button class="btn btn-primary" style="width: 100%; margin-top: 1rem;" onclick="app.nextQuestion()">
                        ${isLast ? 'Voir les résultats' : 'Question suivante →'}
                    </button>
                </div>
            </div>
        `;
    }

    nextQuestion() {
        const quiz = this.state.currentQuiz;
        if (quiz.currentIndex < quiz.total - 1) {
            quiz.currentIndex++;
            this.renderQuestion();
        } else {
            this.finishQuiz();
        }
    }

    finishQuiz() {
        const quiz = this.state.currentQuiz;
        const finalScore = Math.min(quiz.score, 20);
        this.state.scores.push(finalScore);
        localStorage.setItem('prep_scores', JSON.stringify(this.state.scores));
        const emoji = finalScore >= 16 ? '🏆' : finalScore >= 10 ? '👍' : '📚';
        
        this.contentArea.innerHTML = `
            <div class="fade-in" style="text-align: center; padding: 2rem 0;">
                <div style="font-size: 4rem;">${emoji}</div>
                <h1 style="font-size: 3rem; color: var(--primary-color); margin: 1rem 0;">${finalScore}/20</h1>
                <p style="margin: 1rem 0; font-size: 1.2rem;">${finalScore >= 16 ? 'Excellent ! Vous êtes prêt pour le concours !' : finalScore >= 10 ? 'Bien ! Continuez sur cette lancée.' : 'Courage ! Relisez vos cours et réessayez.'}</p>
                <div style="display: flex; gap: 1rem; margin-top: 2rem; flex-wrap: wrap; justify-content: center;">
                    <button class="btn btn-primary" onclick="app.startQuiz('${quiz.category}', ${quiz.total})">
                        🔄 Recommencer
                    </button>
                    <button class="btn" style="border: 1px solid #ddd;" onclick="app.navigateTo('exam')">
                        Retour aux examens
                    </button>
                </div>
            </div>
        `;
        this.updateStats();
    }

    async startFlashcards() {
        const { QuizUtils } = await import('./utils/QuizUtils.js');
        const questions = await QuizUtils.loadQuestions();
        this.state.flashcards = {
            cards: QuizUtils.shuffle(questions),
            currentIndex: 0,
            revealed: false
        };
        this.renderFlashcard();
    }

    renderFlashcard() {
        const fc = this.state.flashcards;
        const card = fc.cards[fc.currentIndex];
        
        this.contentArea.innerHTML = `
            <div class="fade-in">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                    <span style="font-weight: bold; color: #ffb300;">Carte ${fc.currentIndex + 1}/${fc.cards.length}</span>
                    <button class="btn" onclick="app.navigateTo('exam')">Quitter</button>
                </div>
                
                <div class="stat-card" style="padding: 2.5rem; text-align: center; min-height: 250px; display: flex; flex-direction: column; justify-content: center; cursor: pointer; border-left: 5px solid #ffb300;"
                     onclick="app.revealFlashcard()">
                    <h3 style="margin-bottom: 1.5rem; font-size: 1.2rem;">${card.question}</h3>
                    <div id="flashcard-answer" style="display: ${fc.revealed ? 'block' : 'none'}; margin-top: 1rem; padding: 1rem; background: #fff9c4; border-radius: 8px;">
                        <p style="font-weight: bold; color: #43a047;">✅ ${card.options[card.answer]}</p>
                        <p style="margin-top: 0.5rem; font-size: 0.9rem; color: #555;">${card.explanation}</p>
                    </div>
                    ${!fc.revealed ? '<p style="color: var(--text-muted); font-size: 0.9rem; margin-top: 1rem;">👆 Touchez pour révéler la réponse</p>' : ''}
                </div>
                
                <div style="display: flex; gap: 1rem; margin-top: 1.5rem;">
                    <button class="btn" style="flex:1; border: 1px solid #e53935; color: #e53935;" onclick="app.nextFlashcard()">
                        ❌ Pas sûr
                    </button>
                    <button class="btn" style="flex:1; border: 1px solid #43a047; color: #43a047;" onclick="app.nextFlashcard()">
                        ✅ Je sais
                    </button>
                </div>
            </div>
        `;
    }

    revealFlashcard() {
        this.state.flashcards.revealed = true;
        const el = document.getElementById('flashcard-answer');
        if (el) el.style.display = 'block';
    }

    nextFlashcard() {
        const fc = this.state.flashcards;
        if (fc.currentIndex < fc.cards.length - 1) {
            fc.currentIndex++;
            fc.revealed = false;
            this.renderFlashcard();
        } else {
            this.contentArea.innerHTML = `
                <div class="fade-in" style="text-align: center; padding: 3rem 0;">
                    <div style="font-size: 4rem;">🎉</div>
                    <h2>Toutes les cartes ont été parcourues !</h2>
                    <button class="btn btn-primary" onclick="app.navigateTo('exam')" style="margin-top: 2rem;">
                        Retour
                    </button>
                </div>
            `;
        }
    }

    async renderLesson(type, cIdx, sIdx, pIdx) {
        const response = await fetch(`/src/data/${type}.json`);
        const data = await response.json();
        let content, title;
        
        if (type === 'opaj') {
            const chapter = data[cIdx];
            const section = chapter.sections[sIdx];
            const para = section.paragraphs[pIdx];
            title = para.title || section.title;
            content = para.content;
        } else {
            const partie = data[cIdx];
            const lecon = partie.lecons[sIdx];
            title = lecon.title;
            content = lecon.content;
        }

        // Mark as progress
        this.state.progress[`${type}-${cIdx}-${sIdx}-${pIdx}`] = true;
        localStorage.setItem('prep_progress', JSON.stringify(this.state.progress));

        // Format content: Bold terms before a colon
        const formattedContent = content.map(p => {
            if (p.includes(':')) {
                const parts = p.split(':');
                if (parts[0].length < 60) {
                    return `<p><strong>${parts[0]} :</strong> ${parts.slice(1).join(':')}</p>`;
                }
            }
            return `<p>${p}</p>`;
        }).join('');

        this.contentArea.innerHTML = `
            <div class="sticky-nav">
                <button class="btn btn-primary" onclick="app.navigateTo('${type}')">
                    <i class="fas fa-arrow-left"></i> Retour
                </button>
                <button class="btn" style="background: #ffb300; color: white;" onclick="document.getElementById('teacher-section').scrollIntoView({behavior: 'smooth'})">
                    <i class="fas fa-chalkboard-teacher"></i> Professeur
                </button>
            </div>
            <div class="fade-in">
                
                <div class="lesson-card">
                    <h1 class="lesson-title">${title}</h1>
                    <div class="lesson-body">
                        ${formattedContent}
                    </div>
                </div>

                <div id="teacher-section" class="teacher-box">
                    <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1.5rem;">
                        <div style="width: 50px; height: 50px; background: #ffb300; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.5rem;">👨‍🏫</div>
                        <div>
                            <h3 style="margin: 0;">Professeur Particulier</h3>
                            <small style="color: #666;">Enseignement sur mesure</small>
                        </div>
                    </div>
                    
                    <div style="width: 100%;">
                        <textarea id="teacher-input" placeholder="Posez une question sur ce cours..." style="width: 100%; padding: 1.2rem; border-radius: 12px; border: 1px solid #ddd; min-height: 100px; font-family: inherit; margin-bottom: 1rem; font-size: 1rem;"></textarea>
                        <button class="btn btn-primary" style="width: 100%; background: #ffb300; padding: 1rem; font-size: 1rem;" onclick="app.askTeacher('${title.replace(/'/g, "\\'")}')">
                            <i class="fas fa-paper-plane"></i> Poser ma question
                        </button>
                    </div>
                    <div id="teacher-response" style="margin-top: 1.5rem; width: 100%; display: none;">
                        <div style="padding: 1.5rem; background: white; border-radius: 12px; border-left: 5px solid #ffb300; box-shadow: var(--shadow);">
                            <div id="teacher-text" style="line-height: 1.7; font-size: 1.05rem;"></div>
                        </div>
                    </div>
                </div>

                <button class="btn btn-primary" onclick="app.navigateTo('${type}')" style="margin-top: 2rem; width: 100%; height: 60px; font-size: 1.1rem; background: var(--primary-dark);">
                    Terminer et revenir au programme
                </button>
            </div>
        `;
        this.updateStats();
    }

    async render() {
        this.contentArea.innerHTML = '<div class="loader">Chargement...</div>';
        
        if (this.state.view.startsWith('lesson-')) {
            const parts = this.state.view.split('-');
            this.renderLesson(parts[1], parseInt(parts[2]), parseInt(parts[3]), parseInt(parts[4]));
            return;
        }

        switch (this.state.view) {
            case 'dashboard':
                this.renderDashboard();
                break;
            case 'courses':
                this.contentArea.innerHTML = await CourseSelectionView.render();
                break;
            case 'opaj':
                this.contentArea.innerHTML = await OpajView.render();
                break;
            case 'french':
                this.contentArea.innerHTML = await FrenchView.render();
                break;
            case 'exam':
                this.contentArea.innerHTML = await QuizView.render();
                break;
            case 'revision':
                this.startSmartRevision();
                break;
            case 'ai':
                this.renderAI();
                break;
            case 'settings':
                this.renderStats();
                break;
            default:
                this.renderDashboard();
        }
    }

    async renderDashboard() {
        const { SmartLearn } = await import('./utils/SmartLearn.js');
        const stats = SmartLearn.getStats();
        const weakChapters = stats.weakChapters.slice(0, 3);
        
        let weakHTML = '';
        if (weakChapters.length > 0) {
            weakHTML = `
            <div style="margin-bottom: 2rem;" class="fade-in">
                <h3 style="margin-bottom: 1rem; color: #e53935;">🎯 Points à travailler</h3>
                ${weakChapters.map(ch => `
                    <div style="background: white; padding: 1rem; border-radius: 8px; margin-bottom: 0.5rem; box-shadow: var(--shadow); display: flex; justify-content: space-between; align-items: center;">
                        <span>${ch.name}</span>
                        <div style="display: flex; align-items: center; gap: 0.5rem;">
                            <div style="width: 80px; height: 6px; background: #eee; border-radius: 3px;">
                                <div style="width: ${ch.percent}%; height: 100%; background: ${ch.percent >= 70 ? '#43a047' : ch.percent >= 40 ? '#ffb300' : '#e53935'}; border-radius: 3px;"></div>
                            </div>
                            <span style="font-size: 0.8rem; font-weight: bold; color: ${ch.percent >= 70 ? '#43a047' : ch.percent >= 40 ? '#ffb300' : '#e53935'};">${ch.percent}%</span>
                        </div>
                    </div>
                `).join('')}
                <button class="btn btn-primary" style="width: 100%; margin-top: 0.5rem; background: #e53935;" onclick="app.startSmartRevision()">
                    🧠 Révision intelligente de mes faiblesses
                </button>
            </div>`;
        }

        this.contentArea.innerHTML = `
            <div class="welcome-section fade-in">
                <h2>Bonjour, Futur Adjoint !</h2>
                <p>Prêt pour votre session de révision d'aujourd'hui ?</p>
            </div>

            <div class="stats-grid fade-in">
                <div class="stat-card">
                    <div class="value" id="stat-progress">0%</div>
                    <div class="label">Progression Totale</div>
                </div>
                <div class="stat-card">
                    <div class="value" id="stat-score">--</div>
                    <div class="label">Moyenne Quiz</div>
                </div>
                <div class="stat-card">
                    <div class="value">${stats.successRate}%</div>
                    <div class="label">Taux de réussite</div>
                </div>
                <div class="stat-card">
                    <div class="value">${stats.totalAnswered}</div>
                    <div class="label">Questions répondues</div>
                </div>
            </div>

            ${weakHTML}

            <div class="menu-grid fade-in">
                <div class="menu-item opaj" onclick="app.navigateTo('opaj')">
                    <i class="fas fa-balance-scale fa-2x" style="color: #1e88e5;"></i>
                    <h3>Cours OPAJ</h3>
                    <p>Organisation Politique, Administrative et Judiciaire de CI.</p>
                </div>
                <div class="menu-item french" onclick="app.navigateTo('french')">
                    <i class="fas fa-pen-nib fa-2x" style="color: #e53935;"></i>
                    <h3>Mise au Net</h3>
                    <p>Orthographe, Grammaire et Conjugaison française.</p>
                </div>
                <div class="menu-item exam" onclick="app.navigateTo('exam')">
                    <i class="fas fa-file-signature fa-2x" style="color: #43a047;"></i>
                    <h3>Simulation Examen</h3>
                    <p>Testez vos connaissances en conditions réelles.</p>
                </div>
                <div class="menu-item ai" onclick="app.navigateTo('ai')">
                    <i class="fas fa-brain fa-2x" style="color: #ffb300;"></i>
                    <h3>Assistant Intelligent</h3>
                    <p>Questions rapides sur les points clés du syllabus.</p>
                </div>
            </div>
        `;
        this.updateStats();
    }

    async renderAI() {
        const { AIUtils } = await import('./utils/AIUtils.js');
        const tip = await AIUtils.getRandomTip();
        
        this.contentArea.innerHTML = `
            <div class="sticky-nav">
                <button class="btn btn-primary" onclick="app.navigateTo('dashboard')">
                    <i class="fas fa-arrow-left"></i> Retour
                </button>
            </div>
            <div class="fade-in">
                <div class="stat-card" style="text-align: left; align-items: flex-start; padding: 2rem;">
                    <h3>Assistant Intelligent</h3>
                    <div style="background: #fff9c4; padding: 1rem; border-radius: 8px; margin: 1rem 0; width: 100%;">
                        <strong>💡 Conseil Flash :</strong><br>
                        <small>${tip.source}</small><br>
                        <p style="margin-top: 0.5rem;">${tip.content}</p>
                    </div>
                    <p style="margin-bottom: 1rem; color: var(--text-muted);">
                        Recherchez un concept dans le programme :
                    </p>
                    <div id="ai-chat" style="width: 100%;">
                        <input type="text" id="ai-input" placeholder="Ex: Conseil Constitutionnel, Pluriel..." style="width: 100%; padding: 1rem; border-radius: 8px; border: 1px solid #ddd;">
                        <button class="btn btn-primary" style="margin-top: 1rem; width: 100%;" onclick="app.handleAIQuestion()">Rechercher</button>
                    </div>
                    <div id="ai-results" style="margin-top: 1.5rem; width: 100%;"></div>
                </div>
            </div>
        `;
    }

    async handleAIQuestion() {
        const input = document.getElementById('ai-input');
        const resultsEl = document.getElementById('ai-results');
        if (!input || !input.value) return;
        
        resultsEl.innerHTML = '<p>Recherche en cours...</p>';
        const { AIUtils } = await import('./utils/AIUtils.js');
        const results = await AIUtils.askQuestion(input.value);
        
        if (results.length === 0) {
            resultsEl.innerHTML = '<p>Aucun résultat trouvé dans le programme actuel.</p>';
        } else {
            resultsEl.innerHTML = results.map(r => `
                <div style="background: #f0f4f8; padding: 1rem; border-radius: 8px; margin-bottom: 1rem; border-left: 4px solid ${r.category === 'OPAJ' ? '#003366' : '#e53935'};">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                        <h4 style="color: var(--primary-color); margin: 0;">${r.title}</h4>
                        <span style="font-size: 0.7rem; font-weight: bold; padding: 0.2rem 0.5rem; border-radius: 4px; background: ${r.category === 'OPAJ' ? '#003366' : '#e53935'}; color: white;">
                            ${r.category}
                        </span>
                    </div>
                    <p style="font-size: 0.9rem; color: #444;">${r.content.join(' ')}...</p>
                </div>
            `).join('');
        }
    }

    async askTeacher(context) {
        const input = document.getElementById('teacher-input');
        const responseEl = document.getElementById('teacher-response');
        const textEl = document.getElementById('teacher-text');
        
        if (!input || !input.value) return;
        
        textEl.innerText = "Le professeur réfléchit...";
        responseEl.style.display = 'block';
        
        const { AIUtils } = await import('./utils/AIUtils.js');
        const response = await AIUtils.getPedagogicalResponse(input.value, context);
        
        textEl.innerHTML = `<strong>Réponse du Professeur :</strong><br>${response}`;
        input.value = '';
    }

    async startSmartRevision() {
        const { QuizUtils } = await import('./utils/QuizUtils.js');
        const { SmartLearn } = await import('./utils/SmartLearn.js');
        let allQuestions = await QuizUtils.loadQuestions();
        let hardQuestions = SmartLearn.getHardQuestions(allQuestions);
        
        // If no weak questions yet, use random ones
        if (hardQuestions.length < 5) {
            hardQuestions = QuizUtils.shuffle(allQuestions);
        }
        
        const total = Math.min(15, hardQuestions.length);
        this.state.currentQuiz = {
            questions: hardQuestions.slice(0, total),
            currentIndex: 0,
            score: 0,
            total: total,
            category: 'revision'
        };

        this.contentArea.innerHTML = `
            <div class="fade-in" style="text-align: center; padding: 2rem 0;">
                <div style="font-size: 4rem;">🧠</div>
                <h2 style="margin: 1rem 0;">Révision Intelligente</h2>
                <p style="color: var(--text-muted); margin-bottom: 2rem;">
                    L'application a identifié vos <strong>points faibles</strong>.<br>
                    Ces ${total} questions portent sur les sujets que vous maîtrisez le moins.<br>
                    <em>Prenez votre temps, lisez bien chaque explication.</em>
                </p>
                <button class="btn btn-primary" style="background: #e53935;" onclick="app.renderQuestion()">
                    Commencer la révision
                </button>
            </div>
        `;
    }

    async renderStats() {
        const { SmartLearn } = await import('./utils/SmartLearn.js');
        const stats = SmartLearn.getStats();
        const chapters = stats.weakChapters;

        this.contentArea.innerHTML = `
            <div class="sticky-nav">
                <button class="btn btn-primary" onclick="app.navigateTo('dashboard')">
                    <i class="fas fa-arrow-left"></i> Retour
                </button>
            </div>
            <div class="fade-in">
                <h2 style="margin-bottom: 1.5rem;">Mon Profil</h2>

                <div class="stats-grid" style="margin-bottom: 2rem;">
                    <div class="stat-card">
                        <div class="value">${stats.totalAnswered}</div>
                        <div class="label">Questions répondues</div>
                    </div>
                    <div class="stat-card">
                        <div class="value">${stats.successRate}%</div>
                        <div class="label">Taux de réussite</div>
                    </div>
                </div>

                <h3 style="margin-bottom: 1rem;">📊 Performance par chapitre</h3>
                ${chapters.length === 0 ? '<p style="color: var(--text-muted);">Faites quelques quiz pour voir vos stats !</p>' : 
                    chapters.map(ch => `
                    <div style="background: white; padding: 1rem; border-radius: 8px; margin-bottom: 0.5rem; box-shadow: var(--shadow);">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                            <span style="font-weight: 600;">${ch.name}</span>
                            <span style="font-weight: bold; color: ${ch.percent >= 70 ? '#43a047' : ch.percent >= 40 ? '#ffb300' : '#e53935'};">${ch.percent}%</span>
                        </div>
                        <div style="width: 100%; height: 8px; background: #eee; border-radius: 4px;">
                            <div style="width: ${ch.percent}%; height: 100%; background: ${ch.percent >= 70 ? '#43a047' : ch.percent >= 40 ? '#ffb300' : '#e53935'}; border-radius: 4px; transition: width 0.5s;"></div>
                        </div>
                        <div style="display: flex; justify-content: space-between; margin-top: 0.3rem; font-size: 0.8rem; color: var(--text-muted);">
                            <span>✅ ${ch.right} bonnes</span>
                            <span>❌ ${ch.wrong} erreurs</span>
                        </div>
                    </div>
                `).join('')}

                <button class="btn" style="width: 100%; margin-top: 2rem; border: 1px solid #e53935; color: #e53935;" onclick="if(confirm('Réinitialiser toutes vos statistiques ?')) { localStorage.removeItem('smart_learn'); localStorage.removeItem('prep_scores'); localStorage.removeItem('prep_progress'); app.state.scores=[]; app.state.progress={}; app.navigateTo('dashboard'); }">
                    🗑️ Réinitialiser mes statistiques
                </button>
            </div>
        `;
    }
}

const app = new App();
export default app;
