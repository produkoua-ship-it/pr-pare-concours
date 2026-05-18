import { OpajView } from './views/OpajView.js';
import { FrenchView } from './views/FrenchView.js';
import { QuizView } from './views/QuizView.js';
import { CourseSelectionView } from './views/CourseSelectionView.js';
import { AIUtils } from './utils/AIUtils.js';
import { QuizUtils } from './utils/QuizUtils.js';
import { SmartLearn } from './utils/SmartLearn.js';

class App {
    constructor() {
        window.app = this; // Accès global IMMÉDIAT avant tout le reste
        this.contentArea = document.getElementById('main-content');
        this.navItems = document.querySelectorAll('.nav-item');
        this.state = {
            view: 'dashboard',
            progress: this._safeGet('prep_progress', {}),
            scores: this._safeGet('prep_scores', []),
            currentQuiz: null,
            flashcards: null,
            currentLessonData: null,
            lastRawExerciseText: '',
            currentLessonExercises: null,
            lessonQuizzes: {},
            currentLessonId: null,
            lessonScores: this._safeGet('prep_lesson_scores', {}),
            currentLessonAnswers: {},
            matchSelections: {},
            orderSelections: {}
        };
        this.init();
    }

    _safeGet(key, fallback) {
        try {
            return JSON.parse(localStorage.getItem(key)) || fallback;
        } catch (e) {
            return fallback;
        }
    }

    _safeSet(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {
            console.warn('localStorage inaccessible:', e);
        }
    }

    async init() {
        try {
            await this.loadLessonQuizzes();
            await this.render();
            this.updateStats();
        } catch (err) {
            console.error('Erreur init:', err);
            if (this.contentArea) {
                this.contentArea.innerHTML = `
                    <div style="text-align:center;padding:3rem;">
                        <div style="font-size:3rem;">⚠️</div>
                        <h2 style="margin:1rem 0;color:#e53935;">Erreur de démarrage</h2>
                        <p style="color:#666;">Assurez-vous d'ouvrir l'application via un serveur HTTP (pas en double-cliquant sur index.html).</p>
                        <p style="font-size:0.85rem;color:#999;margin-top:1rem;">VS Code : clic droit sur index.html → "Open with Live Server"<br>Terminal : <code>python -m http.server 8000</code></p>
                    </div>
                `;
            }
        }
    }

    async loadLessonQuizzes() {
        try {
            const res = await fetch('src/data/lesson_quizzes.json');
            if (res.ok) {
                this.state.lessonQuizzes = await res.json();
                console.log("Lesson quizzes loaded:", Object.keys(this.state.lessonQuizzes).length);
            }
        } catch(e) {
            console.warn("Could not load lesson_quizzes.json", e);
        }
    }

    async navigateTo(view) {
        try {
            this.state.view = view;
            this.state.matchSelections = {};
            this.state.orderSelections = {};
            await this.render();
            this.updateNav();
            window.scrollTo(0, 0);
        } catch (err) {
            console.error('Erreur navigation:', err);
        }
    }

    updateNav() {
        this.navItems.forEach(item => {
            const onclick = item.getAttribute('onclick') || '';
            item.classList.toggle('active', onclick.includes(`'${this.state.view}'`));
        });
    }

    updateStats() {
        const progressEl = document.getElementById('stat-progress');
        const scoreEl = document.getElementById('stat-score');

        if (progressEl) {
            const completed = Object.keys(this.state.progress).length;
            // Estimation : 50 leçons est une valeur raisonnable pour ce syllabus
            const total = 50;
            const percent = Math.min(100, Math.round((completed / total) * 100));
            progressEl.innerText = `${percent}%`;
        }
        if (scoreEl && this.state.scores.length > 0) {
            const avg = Math.round(this.state.scores.reduce((a, b) => a + b, 0) / this.state.scores.length);
            scoreEl.innerText = `${avg}/20`;
        }
    }

    // ─── RENDER PRINCIPAL ────────────────────────────────────────────────────────

    async render() {
        if (!this.contentArea) return;
        this.contentArea.innerHTML = `
            <div style="text-align:center;padding:3rem;">
                <div class="loader" style="margin:0 auto;border:4px solid #eee;border-top:4px solid var(--primary-color);border-radius:50%;width:40px;height:40px;animation:spin 0.8s linear infinite;"></div>
                <p style="color:var(--text-muted);margin-top:1rem;">Chargement...</p>
            </div>
        `;

        try {
            if (this.state.view.startsWith('lesson-')) {
                const parts = this.state.view.split('-');
                // Format : lesson-{type}-{cIdx}-{sIdx}-{pIdx}
                const type = parts[1];
                const cIdx = parseInt(parts[2]) || 0;
                const sIdx = parseInt(parts[3]) || 0;
                // pIdx peut être NaN pour les leçons Français (non utilisé) → 0
                const pIdx = parseInt(parts[4]);
                await this.renderLesson(type, cIdx, sIdx, isNaN(pIdx) ? 0 : pIdx);
                return;
            }

            switch (this.state.view) {
                case 'dashboard':
                    await this.renderDashboard();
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
                    await this.startSmartRevision();
                    break;
                case 'ai':
                    await this.renderAI();
                    break;
                case 'settings':
                    await this.renderStats();
                    break;
                default:
                    await this.renderDashboard();
            }
        } catch (err) {
            console.error('Erreur render:', err);
            this.contentArea.innerHTML = `
                <div style="text-align:center;padding:2rem;">
                    <div style="font-size:3rem;">⚠️</div>
                    <h3 style="margin:1rem 0;color:#e53935;">Erreur de chargement</h3>
                    <p style="color:#666;margin-bottom:1.5rem;">${err.message || 'Une erreur inattendue est survenue.'}</p>
                    <button class="btn btn-primary" onclick="app.navigateTo('dashboard')">
                        <i class="fas fa-home"></i> Retour à l'accueil
                    </button>
                </div>
            `;
        }
    }

    // ─── DASHBOARD ───────────────────────────────────────────────────────────────

    async renderDashboard() {
        const stats = SmartLearn.getStats();
        const weakChapters = stats.weakChapters.slice(0, 3);

        let weakHTML = '';
        if (weakChapters.length > 0) {
            weakHTML = `
            <div style="margin-bottom:2rem;" class="fade-in">
                <h3 style="margin-bottom:1rem;color:#e53935;">🎯 Points à travailler</h3>
                ${weakChapters.map(ch => `
                    <div style="background:white;padding:1rem;border-radius:8px;margin-bottom:0.5rem;box-shadow:var(--shadow);display:flex;justify-content:space-between;align-items:center;">
                        <span>${ch.name}</span>
                        <div style="display:flex;align-items:center;gap:0.5rem;">
                            <div style="width:80px;height:6px;background:#eee;border-radius:3px;">
                                <div style="width:${ch.percent}%;height:100%;background:${ch.percent >= 70 ? '#43a047' : ch.percent >= 40 ? '#ffb300' : '#e53935'};border-radius:3px;"></div>
                            </div>
                            <span style="font-size:0.8rem;font-weight:bold;color:${ch.percent >= 70 ? '#43a047' : ch.percent >= 40 ? '#ffb300' : '#e53935'};">${ch.percent}%</span>
                        </div>
                    </div>
                `).join('')}
                <button class="btn btn-primary" style="width:100%;margin-top:0.5rem;background:#e53935;" onclick="app.navigateTo('revision')">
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
                    <i class="fas fa-balance-scale fa-2x" style="color:#1e88e5;"></i>
                    <h3>Cours OPAJ</h3>
                    <p>Organisation Politique, Administrative et Judiciaire de CI.</p>
                </div>
                <div class="menu-item french" onclick="app.navigateTo('french')">
                    <i class="fas fa-pen-nib fa-2x" style="color:#e53935;"></i>
                    <h3>Mise au Net</h3>
                    <p>Orthographe, Grammaire et Conjugaison française.</p>
                </div>
                <div class="menu-item exam" onclick="app.navigateTo('exam')">
                    <i class="fas fa-file-signature fa-2x" style="color:#43a047;"></i>
                    <h3>Simulation Examen</h3>
                    <p>Testez vos connaissances en conditions réelles.</p>
                </div>
                <div class="menu-item ai" onclick="app.navigateTo('ai')">
                    <i class="fas fa-brain fa-2x" style="color:#ffb300;"></i>
                    <h3>Assistant Intelligent</h3>
                    <p>Questions rapides sur les points clés du syllabus.</p>
                </div>
            </div>
        `;
        this.updateStats();
    }

    // ─── QUIZ ────────────────────────────────────────────────────────────────────

    async startQuiz(category = 'all', count = 10) {
        let questions = await QuizUtils.loadQuestions();
        if (!questions.length) {
            this.contentArea.innerHTML = `<div style="text-align:center;padding:2rem;"><p>⚠️ Impossible de charger les questions. Vérifiez votre connexion.</p><button class="btn btn-primary" onclick="app.navigateTo('exam')" style="margin-top:1rem;">Retour</button></div>`;
            return;
        }
        if (category !== 'all') {
            questions = questions.filter(q => q.category === category);
        }
        if (!questions.length) {
            this.contentArea.innerHTML = `<div style="text-align:center;padding:2rem;"><p>⚠️ Aucune question pour cette catégorie.</p><button class="btn btn-primary" onclick="app.navigateTo('exam')" style="margin-top:1rem;">Retour</button></div>`;
            return;
        }
        const total = Math.min(count, questions.length);
        this.state.currentQuiz = {
            questions: QuizUtils.shuffle(questions).slice(0, total),
            currentIndex: 0,
            correctCount: 0, // Correction : comptage exact pour score/20
            total,
            category
        };
        this.renderQuestion();
    }

    renderQuestion() {
        if (!this.state.currentQuiz) return;
        const quiz = this.state.currentQuiz;
        const q = quiz.questions[quiz.currentIndex];
        if (!q) return;
        const progress = Math.round((quiz.currentIndex / quiz.total) * 100);
        const catLabel = q.category === 'OPAJ' ? '⚖️' : '✏️';

        this.contentArea.innerHTML = `
            <div class="fade-in">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem;">
                    <span style="font-weight:bold;color:var(--primary-color);">Question ${quiz.currentIndex + 1}/${quiz.total}</span>
                    <button class="btn" onclick="app.navigateTo('exam')">Quitter</button>
                </div>
                <div style="background:#e0e0e0;border-radius:10px;height:6px;margin-bottom:1.5rem;">
                    <div style="background:var(--primary-color);width:${progress}%;height:100%;border-radius:10px;transition:width 0.3s;"></div>
                </div>
                <div class="stat-card" style="text-align:left;align-items:flex-start;padding:2rem;">
                    <span style="font-size:0.8rem;color:var(--text-muted);">${catLabel} ${q.category || ''} — ${q.chapter || ''}</span>
                    <h3 style="margin:1rem 0 1.5rem;">${q.question}</h3>
                    <div style="width:100%;display:flex;flex-direction:column;gap:1rem;">
                        ${(q.options || []).map((opt, i) => `
                            <button class="btn" style="text-align:left;border:1px solid #ddd;background:white;padding:1rem;border-radius:8px;" onclick="app.checkAnswer(${i})">
                                ${opt}
                            </button>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    async checkAnswer(index) {
        if (!this.state.currentQuiz) return;
        const quiz = this.state.currentQuiz;
        const q = quiz.questions[quiz.currentIndex];
        if (!q) return;
        const isCorrect = index === q.answer;
        const isLast = quiz.currentIndex >= quiz.total - 1;

        SmartLearn.recordAnswer(q, isCorrect);
        if (isCorrect) quiz.correctCount++;

        // Désactiver tous les boutons pour éviter le double-clic
        const buttons = this.contentArea.querySelectorAll('.btn');
        buttons.forEach(b => { b.disabled = true; });

        this.contentArea.innerHTML = `
            <div class="fade-in">
                <div class="stat-card" style="text-align:left;align-items:flex-start;padding:2rem;border-bottom:4px solid ${isCorrect ? '#43a047' : '#e53935'}">
                    <h2 style="color:${isCorrect ? '#43a047' : '#e53935'}">${isCorrect ? '✅ Correct !' : '❌ Incorrect'}</h2>
                    <p style="margin:1rem 0;padding:1rem;background:${isCorrect ? '#e8f5e9' : '#ffebee'};border-radius:8px;">${q.explanation || 'Pas d\'explication disponible.'}</p>
                    <p style="font-size:0.9rem;color:#666;margin-bottom:1rem;">
                        La bonne réponse était : <strong>${(q.options || [])[q.answer] || ''}</strong>
                    </p>
                    <button class="btn btn-primary" style="width:100%;" onclick="app.nextQuestion()">
                        ${isLast ? 'Voir les résultats' : 'Question suivante →'}
                    </button>
                </div>
            </div>
        `;
    }

    nextQuestion() {
        if (!this.state.currentQuiz) return;
        const quiz = this.state.currentQuiz;
        if (quiz.currentIndex < quiz.total - 1) {
            quiz.currentIndex++;
            this.renderQuestion();
        } else {
            this.finishQuiz();
        }
    }

    finishQuiz() {
        if (!this.state.currentQuiz) return;
        const quiz = this.state.currentQuiz;
        // Score corrigé : (bonnes réponses / total) × 20
        const finalScore = Math.round((quiz.correctCount / quiz.total) * 20);
        this.state.scores.push(finalScore);
        this._safeSet('prep_scores', this.state.scores);

        const emoji = finalScore >= 16 ? '🏆' : finalScore >= 10 ? '👍' : '📚';
        const msg = finalScore >= 16 ? 'Excellent ! Vous êtes prêt pour le concours !'
                  : finalScore >= 10 ? 'Bien ! Continuez sur cette lancée.'
                  : 'Courage ! Relisez vos cours et réessayez.';

        this.contentArea.innerHTML = `
            <div class="fade-in" style="text-align:center;padding:2rem 0;">
                <div style="font-size:4rem;">${emoji}</div>
                <h1 style="font-size:3rem;color:var(--primary-color);margin:1rem 0;">${finalScore}/20</h1>
                <p style="margin:0.5rem 0;">${quiz.correctCount} bonnes réponses sur ${quiz.total}</p>
                <p style="margin:1rem 0;font-size:1.2rem;">${msg}</p>
                <div style="display:flex;gap:1rem;margin-top:2rem;flex-wrap:wrap;justify-content:center;">
                    <button class="btn btn-primary" onclick="app.startQuiz('${quiz.category}', ${quiz.total})">
                        🔄 Recommencer
                    </button>
                    <button class="btn" style="border:1px solid #ddd;" onclick="app.navigateTo('exam')">
                        Retour aux examens
                    </button>
                </div>
            </div>
        `;
        this.updateStats();
    }

    // ─── FLASHCARDS ───────────────────────────────────────────────────────────────

    async startFlashcards() {
        const questions = await QuizUtils.loadQuestions();
        if (!questions.length) {
            this.contentArea.innerHTML = `<div style="text-align:center;padding:2rem;"><p>⚠️ Impossible de charger les flashcards.</p><button class="btn btn-primary" onclick="app.navigateTo('exam')" style="margin-top:1rem;">Retour</button></div>`;
            return;
        }
        this.state.flashcards = { cards: QuizUtils.shuffle(questions), currentIndex: 0, revealed: false };
        this.renderFlashcard();
    }

    renderFlashcard() {
        if (!this.state.flashcards) return;
        const fc = this.state.flashcards;
        const card = fc.cards[fc.currentIndex];
        if (!card) return;

        this.contentArea.innerHTML = `
            <div class="fade-in">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;">
                    <span style="font-weight:bold;color:#ffb300;">Carte ${fc.currentIndex + 1}/${fc.cards.length}</span>
                    <button class="btn" onclick="app.navigateTo('exam')">Quitter</button>
                </div>
                <div class="stat-card" style="padding:2.5rem;text-align:center;min-height:250px;display:flex;flex-direction:column;justify-content:center;cursor:pointer;border-left:5px solid #ffb300;"
                     onclick="app.revealFlashcard()">
                    <h3 style="margin-bottom:1.5rem;font-size:1.2rem;">${card.question}</h3>
                    <div id="flashcard-answer" style="display:${fc.revealed ? 'block' : 'none'};margin-top:1rem;padding:1rem;background:#fff9c4;border-radius:8px;">
                        <p style="font-weight:bold;color:#43a047;">✅ ${(card.options || [])[card.answer] || ''}</p>
                        <p style="margin-top:0.5rem;font-size:0.9rem;color:#555;">${card.explanation || ''}</p>
                    </div>
                    ${!fc.revealed ? '<p style="color:var(--text-muted);font-size:0.9rem;margin-top:1rem;">👆 Touchez pour révéler la réponse</p>' : ''}
                </div>
                <div style="display:flex;gap:1rem;margin-top:1.5rem;">
                    <button class="btn" style="flex:1;border:1px solid #e53935;color:#e53935;" onclick="app.nextFlashcard()">❌ Pas sûr</button>
                    <button class="btn" style="flex:1;border:1px solid #43a047;color:#43a047;" onclick="app.nextFlashcard()">✅ Je sais</button>
                </div>
            </div>
        `;
    }

    revealFlashcard() {
        if (!this.state.flashcards) return;
        this.state.flashcards.revealed = true;
        const el = document.getElementById('flashcard-answer');
        if (el) el.style.display = 'block';
    }

    nextFlashcard() {
        if (!this.state.flashcards) return;
        const fc = this.state.flashcards;
        if (fc.currentIndex < fc.cards.length - 1) {
            fc.currentIndex++;
            fc.revealed = false;
            this.renderFlashcard();
        } else {
            this.contentArea.innerHTML = `
                <div class="fade-in" style="text-align:center;padding:3rem 0;">
                    <div style="font-size:4rem;">🎉</div>
                    <h2>Toutes les cartes ont été parcourues !</h2>
                    <button class="btn btn-primary" onclick="app.navigateTo('exam')" style="margin-top:2rem;">Retour</button>
                </div>
            `;
        }
    }

    // ─── LEÇON ───────────────────────────────────────────────────────────────────

    async renderLesson(type, cIdx, sIdx, pIdx) {
        let data, content, title;
        try {
            const response = await fetch(`/src/data/${type}.json`);
            if (!response.ok) throw new Error(`Fichier ${type}.json introuvable (HTTP ${response.status})`);
            data = await response.json();

            if (type === 'opaj') {
                const chapter = data[cIdx];
                if (!chapter) throw new Error('Chapitre introuvable');
                const section = chapter.sections?.[sIdx];
                if (!section) throw new Error('Section introuvable');
                const para = section.paragraphs?.[pIdx];
                if (!para) throw new Error('Paragraphe introuvable');
                title = para.title || section.title;
                content = para.content || [];
            } else {
                const partie = data[cIdx];
                if (!partie) throw new Error('Partie introuvable');
                const lecon = partie.lecons?.[sIdx];
                if (!lecon) throw new Error('Leçon introuvable');
                title = lecon.title;
                content = lecon.content || [];
            }
        } catch (err) {
            console.error('Erreur renderLesson:', err);
            this.contentArea.innerHTML = `
                <div style="text-align:center;padding:2rem;">
                    <p style="color:#e53935;">⚠️ ${err.message}</p>
                    <button class="btn btn-primary" onclick="app.navigateTo('${type}')" style="margin-top:1rem;">Retour</button>
                </div>
            `;
            return;
        }

        // Sauvegarder la progression
        const lessonId = type === 'opaj' ? `${type}-${cIdx}-${sIdx}-${pIdx}` : `${type}-${cIdx}-${sIdx}`;
        this.state.currentLessonId = lessonId;
        this.state.progress[lessonId] = true;
        this._safeSet('prep_progress', this.state.progress);

        // Détecter les exercices dans le texte
        const exerciseIndex = content.findIndex(line =>
            line.toLowerCase().includes('exercice') ||
            line.toLowerCase().includes('auto-evaluation') ||
            line.toLowerCase().includes("test d'application") ||
            line.toLowerCase().includes('testez-vous') ||
            line.toLowerCase().includes('quizz')
        );
        const rawExerciseText = exerciseIndex !== -1 ? content.slice(exerciseIndex).join('\n') : '';

        // Formater le contenu
        const formattedContent = content.map(p => {
            if (p.toLowerCase().includes('exercice') && p.length < 30) {
                return `<h3 style="margin-top:2rem;color:var(--primary-color);border-bottom:2px solid #eee;padding-bottom:0.5rem;">${p}</h3>`;
            }
            if (p.includes(':')) {
                const parts = p.split(':');
                if (parts[0].length < 60) {
                    return `<p><strong>${parts[0]} :</strong> ${parts.slice(1).join(':')}</p>`;
                }
            }
            return `<p>${p}</p>`;
        }).join('');

        this.state.currentLessonData = { title, content };
        this.state.lastRawExerciseText = rawExerciseText;

        this.contentArea.innerHTML = `
            <div class="sticky-nav">
                <button class="btn btn-primary" onclick="app.navigateTo('${type}')">
                    <i class="fas fa-arrow-left"></i> Retour
                </button>
                <button class="btn" style="background:#43a047;color:white;" onclick="app.handleExplainClick()">
                    <i class="fas fa-lightbulb"></i> Comprendre mieux
                </button>
                <button class="btn" style="background:#ffb300;color:white;" onclick="document.getElementById('teacher-section').scrollIntoView({behavior:'smooth'})">
                    <i class="fas fa-chalkboard-teacher"></i> Professeur
                </button>
            </div>
            <div class="fade-in">
                <div class="lesson-card">
                    <h1 class="lesson-title">${title}</h1>
                    <div id="ai-explanation-box" style="display:none;margin-bottom:2rem;padding:1.5rem;background:#e8f5e9;border-radius:12px;border-left:5px solid #43a047;">
                        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:1rem;">
                            <h4 style="margin:0;color:#2e7d32;">💡 Explication Simplifiée</h4>
                            <button class="btn" style="padding:0.2rem 0.5rem;font-size:0.8rem;" onclick="document.getElementById('ai-explanation-box').style.display='none'">Fermer</button>
                        </div>
                        <div id="ai-explanation-text" style="line-height:1.6;"></div>
                    </div>
                    <div class="lesson-body">${formattedContent}</div>
                </div>

                <div id="lesson-exercises-container" style="display:none;margin-top:2rem;">
                    <div class="exercise-section">
                        <h3 style="margin-bottom:1.5rem;color:var(--primary-dark);display:flex;align-items:center;gap:0.5rem;">
                            <i class="fas fa-tasks" style="color:var(--primary-color);"></i> Auto-Évaluation interactive
                        </h3>
                        <div id="exercise-loading"></div>
                        <div id="exercise-interactive-content"></div>
                    </div>
                </div>

                <div id="lesson-completion-section" style="margin-top:3rem;text-align:center;padding:2rem;background:#f8f9fa;border-radius:12px;border:2px dashed #ddd;">
                    <h3 style="margin-bottom:1rem;">Bravo ! Vous avez lu cette leçon.</h3>
                    <p style="color:#666;margin-bottom:1.5rem;">Prêt à vérifier vos connaissances avec un petit test ?</p>
                    <button class="btn btn-primary" id="btn-finish-lesson" style="width:100%;height:60px;font-size:1.1rem;background:#43a047;"
                            onclick="app.finishLessonAndShowQuiz()">
                        <i class="fas fa-check-circle"></i> Terminer le cours et s'entraîner
                    </button>
                </div>

                <div id="teacher-section" class="teacher-box" style="margin-top:3rem;">
                    <div style="display:flex;align-items:center;gap:1rem;margin-bottom:1.5rem;">
                        <div style="width:50px;height:50px;background:#ffb300;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:1.5rem;">👨‍🏫</div>
                        <div>
                            <h3 style="margin:0;">Professeur Particulier</h3>
                            <small style="color:#666;">Enseignement sur mesure</small>
                        </div>
                    </div>
                    <div style="width:100%;">
                        <textarea id="teacher-input" placeholder="Posez une question sur ce cours..." style="width:100%;padding:1.2rem;border-radius:12px;border:1px solid #ddd;min-height:100px;font-family:inherit;margin-bottom:1rem;font-size:1rem;"></textarea>
                        <button class="btn btn-primary" style="width:100%;background:#ffb300;padding:1rem;font-size:1rem;" onclick="app.handleTeacherClick()">
                            <i class="fas fa-paper-plane"></i> Poser ma question
                        </button>
                    </div>
                    <div id="teacher-response" style="margin-top:1.5rem;width:100%;display:none;">
                        <div style="padding:1.5rem;background:white;border-radius:12px;border-left:5px solid #ffb300;box-shadow:var(--shadow);">
                            <div id="teacher-text" style="line-height:1.7;font-size:1.05rem;"></div>
                        </div>
                    </div>
                </div>

                <button class="btn btn-primary" onclick="app.navigateTo('${type}')" style="margin-top:2rem;width:100%;height:60px;font-size:1.1rem;background:var(--primary-dark);">
                    Revenir au programme
                </button>
            </div>
        `;
        this.updateStats();
    }

    handleExplainClick() {
        if (this.state.currentLessonData) {
            this.explainLesson(this.state.currentLessonData.title, this.state.currentLessonData.content.join(' '));
        }
    }

    handleTeacherClick() {
        if (this.state.currentLessonData) {
            this.askTeacher(this.state.currentLessonData.title);
        }
    }

    async finishLessonAndShowQuiz() {
        const rawText = this.state.lastRawExerciseText;
        const quizContainer = document.getElementById('lesson-exercises-container');
        const completionSection = document.getElementById('lesson-completion-section');

        let textToUse = rawText;
        if (!textToUse || textToUse.length < 10) {
            const lessonBody = document.querySelector('.lesson-body');
            textToUse = lessonBody ? lessonBody.innerText : 'Contenu du cours';
        }

        if (quizContainer) {
            quizContainer.style.display = 'block';
            quizContainer.style.visibility = 'visible';
            quizContainer.style.opacity = '1';
        }
        if (completionSection) completionSection.style.display = 'none';

        requestAnimationFrame(() => {
            if (quizContainer) quizContainer.scrollIntoView({ behavior: 'smooth' });
        });

        await this.initLessonExercises(textToUse);
    }

    async initLessonExercises(rawText) {
        const loadingEl = document.getElementById('exercise-loading');
        const contentEl = document.getElementById('exercise-interactive-content');
        if (!loadingEl || !contentEl) return;

        this.state.currentLessonAnswers = {};
        let structuredData = null;
        
        // 1. Essayer d'utiliser les quiz pré-compilés pour un affichage instantané
        if (this.state.currentLessonId && this.state.lessonQuizzes[this.state.currentLessonId]) {
            structuredData = { questions: this.state.lessonQuizzes[this.state.currentLessonId] };
        } 
        // 2. Sinon, générer via l'IA en temps réel
        else {
            loadingEl.innerHTML = `
                <div style="text-align:center;padding:2rem;">
                    <div class="loader" style="margin:0 auto 1rem;border:4px solid #eee;border-top:4px solid var(--primary-color);border-radius:50%;width:36px;height:36px;animation:spin 0.8s linear infinite;"></div>
                    <p style="color:var(--primary-color);font-weight:500;">Prof Concour analyse le cours...</p>
                </div>
            `;
            structuredData = await AIUtils.structureExercise(rawText);
        }

        if (!structuredData?.questions?.length) {
            loadingEl.innerHTML = `
                <div style="padding:1.5rem;background:#fff3e0;border-radius:12px;border:1px solid #ffe0b2;margin-bottom:2rem;">
                    <p style="color:#e65100;font-weight:bold;">⚠️ Prof Concour a eu un souci technique.</p>
                    <p style="font-size:0.9rem;margin-top:0.5rem;color:#666;">Utilisez les exercices écrits dans le cours ci-dessus.</p>
                    <button class="btn btn-primary" style="margin-top:1rem;background:#e65100;" onclick="app.finishLessonAndShowQuiz()">🔄 Réessayer</button>
                </div>
            `;
            return;
        }

        this.state.currentLessonExercises = structuredData.questions;
        console.log('[DEBUG] Rendering', structuredData.questions.length, 'questions for', this.state.currentLessonId);
        loadingEl.innerHTML = '<p style="color:#43a047;font-size:1.1rem;margin-bottom:1.5rem;font-weight:bold;text-align:center;"><i class="fas fa-magic"></i> C\'est prêt ! À toi de jouer ! 👇</p>';

        // Vider le contenu précédent
        contentEl.innerHTML = '';
        contentEl.style.display = 'block';

        const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
        contentEl.innerHTML = structuredData.questions.map((ex, i) => {
            const type = ex.type || 'qcm';
            if (type === 'match') {
                return `
                    <div class="stat-card" style="text-align:left;align-items:flex-start;padding:1.8rem;margin-bottom:2.5rem;background:white;border:1px solid #eee;width:100%;box-shadow:0 10px 30px rgba(0,0,0,0.08);border-radius:20px;">
                        <h4 style="margin-bottom:1.8rem;color:#1a237e;font-size:1.15rem;line-height:1.5;">${ex.question}</h4>
                        <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;width:100%;">
                            <div id="match-left-${i}" style="display:flex;flex-direction:column;gap:0.8rem;">
                                ${(ex.options?.left || []).map((opt, idx) => `
                                    <button class="btn match-option left" onclick="app.handleMatchClick(${i},'left',${idx})" style="padding:0.8rem;font-size:0.9rem;border:2px solid #f0f0f0;background:#fff;border-radius:10px;width:100%;text-align:left;">${opt}</button>
                                `).join('')}
                            </div>
                            <div id="match-right-${i}" style="display:flex;flex-direction:column;gap:0.8rem;">
                                ${(ex.options?.right || []).map((opt, idx) => `
                                    <button class="btn match-option right" onclick="app.handleMatchClick(${i},'right',${idx})" style="padding:0.8rem;font-size:0.9rem;border:2px solid #f0f0f0;background:#fff;border-radius:10px;width:100%;text-align:left;">${opt}</button>
                                `).join('')}
                            </div>
                        </div>
                        <div id="exercise-correction-${i}" class="correction-box" style="display:none;margin-top:1.8rem;padding:1.5rem;border-radius:14px;"></div>
                    </div>
                `;
            }
            if (type === 'order') {
                return `
                    <div class="stat-card" style="text-align:left;align-items:flex-start;padding:1.8rem;margin-bottom:2.5rem;background:white;border:1px solid #eee;width:100%;box-shadow:0 10px 30px rgba(0,0,0,0.08);border-radius:20px;">
                        <h4 style="margin-bottom:1.8rem;color:#1a237e;font-size:1.15rem;line-height:1.5;">${ex.question}</h4>
                        <div style="width:100%;display:flex;flex-direction:column;gap:0.8rem;">
                            <p style="font-size:0.9rem;color:#666;margin-bottom:1rem;"><i class="fas fa-info-circle"></i> Cliquez sur les éléments dans le bon ordre :</p>
                            ${(ex.options || []).map((opt, optIdx) => `
                                <button id="order-opt-${i}-${optIdx}" class="btn exercise-option" style="display:flex;align-items:center;text-align:left;padding:1rem;border-radius:12px;border:2px solid #f5f5f5;background:#fff;"
                                        onclick="app.handleOrderClick(${i},${optIdx})">
                                    <span class="order-badge" style="background:#eee;color:#999;width:30px;height:30px;min-width:30px;display:flex;align-items:center;justify-content:center;border-radius:8px;margin-right:15px;font-weight:900;">?</span>
                                    <span>${opt}</span>
                                </button>
                            `).join('')}
                        </div>
                        <div id="exercise-correction-${i}" class="correction-box" style="display:none;margin-top:1.8rem;padding:1.5rem;border-radius:14px;"></div>
                    </div>
                `;
            }
            return `
                <div class="stat-card" style="text-align:left;align-items:flex-start;padding:1.8rem;margin-bottom:2.5rem;background:white;border:1px solid #eee;width:100%;box-shadow:0 10px 30px rgba(0,0,0,0.08);border-radius:20px;">
                    <h4 style="margin-bottom:1.8rem;color:#1a237e;font-size:1.15rem;line-height:1.5;">${ex.question}</h4>
                    <div style="width:100%;display:flex;flex-direction:column;gap:1.2rem;">
                        ${(ex.options || []).map((opt, optIdx) => {
                            const label = letters[optIdx] || String(optIdx + 1);
                            const cleanOpt = opt.replace(/^[A-D]\s*[-.:]?\s*/i, '');
                            return `
                                <button class="btn exercise-option" style="display:flex;align-items:center;text-align:left;padding:1.2rem;border-radius:14px;border:2px solid #f5f5f5;background:#fff;font-weight:500;font-size:1rem;"
                                        onclick="app.handleQCMClick(${i},${optIdx})">
                                    <span style="background:#1a237e;color:white;width:34px;height:34px;min-width:34px;display:flex;align-items:center;justify-content:center;border-radius:10px;margin-right:15px;font-weight:900;font-size:0.9rem;">${label}</span>
                                    <span>${cleanOpt}</span>
                                </button>
                            `;
                        }).join('')}
                    </div>
                    <div id="exercise-correction-${i}" class="correction-box" style="display:none;margin-top:1.8rem;padding:1.5rem;border-radius:14px;"></div>
                </div>
            `;
        }).join('');

        // Défilement automatique vers le début des exercices
        setTimeout(() => {
            contentEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
    }

    // ─── IA ───────────────────────────────────────────────────────────────────────

    async renderAI() {
        const tip = await AIUtils.getRandomTip();
        this.contentArea.innerHTML = `
            <div class="sticky-nav">
                <button class="btn btn-primary" onclick="app.navigateTo('dashboard')">
                    <i class="fas fa-arrow-left"></i> Retour
                </button>
            </div>
            <div class="fade-in">
                <div class="stat-card" style="text-align:left;align-items:flex-start;padding:2rem;">
                    <h3>Assistant Intelligent</h3>
                    <div style="background:#fff9c4;padding:1rem;border-radius:8px;margin:1rem 0;width:100%;">
                        <strong>💡 Conseil Flash :</strong><br>
                        <small>${tip.source}</small><br>
                        <p style="margin-top:0.5rem;">${tip.content}</p>
                    </div>
                    <p style="margin-bottom:1rem;color:var(--text-muted);">Recherchez un concept dans le programme :</p>
                    <div style="width:100%;">
                        <input type="text" id="ai-input" placeholder="Ex: Conseil Constitutionnel, Pluriel..." style="width:100%;padding:1rem;border-radius:8px;border:1px solid #ddd;">
                        <button class="btn btn-primary" style="margin-top:1rem;width:100%;" onclick="app.handleAIQuestion()">Rechercher</button>
                    </div>
                    <div id="ai-results" style="margin-top:1.5rem;width:100%;"></div>
                </div>
            </div>
        `;
    }

    async handleAIQuestion() {
        const input = document.getElementById('ai-input');
        const resultsEl = document.getElementById('ai-results');
        if (!input?.value?.trim() || !resultsEl) return;

        resultsEl.innerHTML = '<p>Recherche en cours...</p>';
        const results = await AIUtils.askQuestion(input.value);

        if (!results.length) {
            resultsEl.innerHTML = '<p>Aucun résultat trouvé dans le programme actuel.</p>';
        } else {
            resultsEl.innerHTML = results.map(r => `
                <div style="background:#f0f4f8;padding:1rem;border-radius:8px;margin-bottom:1rem;border-left:4px solid ${r.category === 'OPAJ' ? '#003366' : '#e53935'};">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem;">
                        <h4 style="color:var(--primary-color);margin:0;">${r.title}</h4>
                        <span style="font-size:0.7rem;font-weight:bold;padding:0.2rem 0.5rem;border-radius:4px;background:${r.category === 'OPAJ' ? '#003366' : '#e53935'};color:white;">${r.category}</span>
                    </div>
                    <p style="font-size:0.9rem;color:#444;">${(r.content || []).join(' ')}</p>
                </div>
            `).join('');
        }
    }

    async askTeacher(context) {
        const input = document.getElementById('teacher-input');
        const responseEl = document.getElementById('teacher-response');
        const textEl = document.getElementById('teacher-text');
        if (!input?.value?.trim() || !textEl) return;

        textEl.innerText = 'Le professeur réfléchit...';
        if (responseEl) responseEl.style.display = 'block';

        const response = await AIUtils.getPedagogicalResponse(input.value, context);
        if (textEl) textEl.innerHTML = `<strong>Réponse du Professeur :</strong><br>${response}`;
        if (input) input.value = '';
    }

    async explainLesson(title, content) {
        const box = document.getElementById('ai-explanation-box');
        const text = document.getElementById('ai-explanation-text');
        if (!box || !text) return;

        box.style.display = 'block';
        text.innerHTML = '<em>Le professeur prépare une explication simplifiée...</em>';
        box.scrollIntoView({ behavior: 'smooth', block: 'center' });

        const explanation = await AIUtils.getDeepExplanation(title, content);
        if (text) text.innerHTML = explanation;
    }

    // ─── EXERCICES INTERACTIFS ────────────────────────────────────────────────────

    handleMatchClick(exIdx, side, idx) {
        if (!this.state.matchSelections[exIdx]) {
            this.state.matchSelections[exIdx] = { left: null, right: null, pairs: [] };
        }
        const state = this.state.matchSelections[exIdx];
        const cards = this.contentArea.querySelectorAll('#exercise-interactive-content .stat-card');
        const card = cards[exIdx];
        if (!card) return;

        const sideBox = card.querySelector(`#match-${side}-${exIdx}`);
        if (!sideBox) return;
        const btn = sideBox.querySelectorAll('.match-option')[idx];
        if (!btn) return;

        if (state[side] === idx) {
            state[side] = null;
            btn.style.borderColor = '#f0f0f0';
            btn.style.background = '#fff';
            return;
        }
        if (state[side] !== null) {
            const oldBtn = sideBox.querySelectorAll('.match-option')[state[side]];
            if (oldBtn) { oldBtn.style.borderColor = '#f0f0f0'; oldBtn.style.background = '#fff'; }
        }
        state[side] = idx;
        btn.style.borderColor = 'var(--primary-color)';
        btn.style.background = '#e8eaf6';

        if (state.left !== null && state.right !== null) {
            state.pairs.push([state.left, state.right]);
            const leftBtn = card.querySelector(`#match-left-${exIdx}`)?.querySelectorAll('.match-option')[state.left];
            const rightBtn = card.querySelector(`#match-right-${exIdx}`)?.querySelectorAll('.match-option')[state.right];
            const color = ['#e8f5e9', '#fff3e0', '#f3e5f5', '#e1f5fe'][state.pairs.length % 4];
            const pairNum = state.pairs.length;
            [leftBtn, rightBtn].forEach(b => {
                if (b) { b.disabled = true; b.style.background = color; b.style.borderColor = '#43a047'; b.innerHTML += ` <span style="float:right;font-weight:bold;">(${pairNum})</span>`; }
            });
            state.left = null;
            state.right = null;
            const ex = this.state.currentLessonExercises?.[exIdx];
            if (ex && state.pairs.length === (ex.options?.left || []).length) {
                const userPairs = [...state.pairs].sort((a, b) => a[0] - b[0]);
                const correctPairs = [...(ex.answer || [])].sort((a, b) => a[0] - b[0]);
                this.showExerciseResult(exIdx, JSON.stringify(userPairs) === JSON.stringify(correctPairs), ex.explanation);
            }
        }
    }

    handleOrderClick(exIdx, optIdx) {
        if (!this.state.currentLessonExercises) return;
        const ex = this.state.currentLessonExercises[exIdx];
        if (!ex) return;

        if (!this.state.orderSelections[exIdx]) this.state.orderSelections[exIdx] = [];
        const currentSelection = this.state.orderSelections[exIdx];
        if (currentSelection.includes(optIdx)) return;
        currentSelection.push(optIdx);

        const cards = this.contentArea.querySelectorAll('#exercise-interactive-content .stat-card');
        const card = cards[exIdx];
        const btn = card?.querySelectorAll('.exercise-option')[optIdx];
        if (btn) {
            btn.innerHTML = `<span style="background:var(--primary-color);color:white;width:24px;height:24px;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;margin-right:10px;">${currentSelection.length}</span> ${ex.options[optIdx]}`;
            btn.style.borderColor = 'var(--primary-color)';
        }
        if (currentSelection.length === (ex.answer || []).length) {
            const isCorrect = currentSelection.every((val, index) => val === ex.answer[index]);
            this.showExerciseResult(exIdx, isCorrect, ex.explanation);
        }
    }

    handleQCMClick(exIdx, optIdx) {
        if (!this.state.currentLessonExercises) return;
        const ex = this.state.currentLessonExercises[exIdx];
        if (!ex) return;
        this.showExerciseResult(exIdx, optIdx === ex.answer, ex.explanation, optIdx);
    }

    showExerciseResult(exIdx, isCorrect, explanation, optIdx = null) {
        const ex = this.state.currentLessonExercises?.[exIdx];
        const correctionEl = document.getElementById(`exercise-correction-${exIdx}`);
        const cards = this.contentArea.querySelectorAll('#exercise-interactive-content .stat-card');
        const card = cards[exIdx];
        if (!card || !correctionEl) return;

        // Enregistrer la réponse
        this.state.currentLessonAnswers[exIdx] = isCorrect;

        const options = card.querySelectorAll('.exercise-option');
        options.forEach(btn => { btn.disabled = true; btn.style.opacity = '0.6'; btn.style.cursor = 'not-allowed'; });

        if (optIdx !== null && options[optIdx]) {
            options[optIdx].style.opacity = '1';
            options[optIdx].style.border = `3px solid ${isCorrect ? '#43a047' : '#e53935'}`;
            options[optIdx].style.background = isCorrect ? '#e8f5e9' : '#ffebee';
        }

        correctionEl.style.display = 'block';
        correctionEl.className = `correction-box ${isCorrect ? 'correction-success' : 'correction-error'}`;
        correctionEl.innerHTML = `
            <div style="display:flex;align-items:flex-start;gap:1rem;">
                <div style="font-size:2rem;">${isCorrect ? '✅' : '❌'}</div>
                <div style="flex:1;">
                    <strong style="font-size:1.1rem;">${isCorrect ? 'Félicitations !' : "Oups, ce n'est pas ça."}</strong>
                    <p style="margin-top:0.8rem;font-size:1rem;line-height:1.6;">${explanation || "Pas d'explication disponible."}</p>
                    ${!isCorrect ? `<button class="btn" style="margin-top:1.2rem;background:#fff;border:1px solid #ddd;color:#333;padding:0.5rem 1rem;" onclick="app.resetExercise(${exIdx})"><i class="fas fa-undo"></i> Réessayer</button>` : ''}
                </div>
            </div>
        `;

        // Vérifier si toutes les questions sont répondues
        const totalQuestions = this.state.currentLessonExercises.length;
        const answeredCount = Object.keys(this.state.currentLessonAnswers).length;

        if (answeredCount === totalQuestions) {
            this.showLessonQuizSummary();
        }
    }

    showLessonQuizSummary() {
        const total = this.state.currentLessonExercises.length;
        const correct = Object.values(this.state.currentLessonAnswers).filter(v => v === true).length;
        const percentage = Math.round((correct / total) * 100);
        const passed = percentage >= 80;

        if (passed) {
            this.state.lessonScores[this.state.currentLessonId] = percentage;
            this._safeSet('prep_lesson_scores', this.state.lessonScores);
        }

        const summaryDiv = document.createElement('div');
        summaryDiv.id = 'lesson-quiz-summary';
        summaryDiv.style.cssText = `
            margin-top: 3rem;
            padding: 2rem;
            background: ${passed ? '#e8f5e9' : '#fff3e0'};
            border-radius: 16px;
            border: 2px solid ${passed ? '#43a047' : '#fb8c00'};
            text-align: center;
            animation: slideUp 0.5s ease-out;
        `;

        summaryDiv.innerHTML = `
            <div style="font-size:3rem;margin-bottom:1rem;">${passed ? '🏆' : '⚠️'}</div>
            <h2 style="color:${passed ? '#2e7d32' : '#e65100'};margin-bottom:0.5rem;">
                ${passed ? 'Bravo ! Score : ' + percentage + '%' : 'Presque ! Score : ' + percentage + '%'}
            </h2>
            <p style="margin-bottom:1.5rem;font-size:1.1rem;">
                ${passed 
                    ? 'Vous avez obtenu plus de 80%. Le cours suivant est maintenant débloqué !' 
                    : 'Vous devez obtenir au moins 80% pour débloquer la suite du programme.'}
            </p>
            <div style="display:flex;gap:1rem;justify-content:center;">
                <button class="btn btn-primary" style="background:${passed ? '#43a047' : '#fb8c00'};padding:1rem 2rem;" 
                        onclick="${passed ? "app.navigateTo('" + (this.state.currentLessonId.startsWith('opaj') ? 'opaj' : 'french') + "')" : "app.retryLessonQuiz()"}">
                    ${passed ? '<i class="fas fa-arrow-left"></i> Retour au programme' : '<i class="fas fa-sync"></i> Réessayer le quiz'}
                </button>
            </div>
        `;

        const container = document.getElementById('lesson-exercises-container');
        if (container) {
            // Supprimer l'ancien résumé s'il existe
            const oldSummary = document.getElementById('lesson-quiz-summary');
            if (oldSummary) oldSummary.remove();
            container.appendChild(summaryDiv);
            summaryDiv.scrollIntoView({ behavior: 'smooth' });
        }
    }

    retryLessonQuiz() {
        this.state.currentLessonAnswers = {};
        const cards = this.contentArea.querySelectorAll('#exercise-interactive-content .stat-card');
        cards.forEach((_, i) => this.resetExercise(i));
        const summary = document.getElementById('lesson-quiz-summary');
        if (summary) summary.remove();
        window.scrollTo({ top: document.getElementById('lesson-exercises-container').offsetTop - 100, behavior: 'smooth' });
    }

    resetExercise(exIdx) {
        delete this.state.orderSelections[exIdx];
        const cards = this.contentArea.querySelectorAll('#exercise-interactive-content .stat-card');
        const card = cards[exIdx];
        if (!card) return;
        const options = card.querySelectorAll('.exercise-option');
        const correctionEl = document.getElementById(`exercise-correction-${exIdx}`);
        const ex = this.state.currentLessonExercises?.[exIdx];
        if (!ex) return;

        if (correctionEl) correctionEl.style.display = 'none';
        options.forEach((btn, i) => {
            btn.disabled = false;
            btn.style.opacity = '1';
            btn.style.cursor = 'pointer';
            btn.style.border = '1px solid #ddd';
            btn.style.background = 'white';
            if (ex.options?.[i]) btn.innerHTML = `<span style="background:#1a237e;color:white;width:34px;height:34px;min-width:34px;display:flex;align-items:center;justify-content:center;border-radius:10px;margin-right:15px;font-weight:900;font-size:0.9rem;">${['A','B','C','D','E','F'][i] || i+1}</span><span>${ex.options[i]}</span>`;
        });
    }

    // ─── RÉVISION INTELLIGENTE ────────────────────────────────────────────────────

    async startSmartRevision() {
        const allQuestions = await QuizUtils.loadQuestions();
        let hardQuestions = SmartLearn.getHardQuestions(allQuestions);
        if (hardQuestions.length < 5) {
            hardQuestions = QuizUtils.shuffle(allQuestions);
        }
        const total = Math.min(15, hardQuestions.length);
        this.state.currentQuiz = {
            questions: hardQuestions.slice(0, total),
            currentIndex: 0,
            correctCount: 0,
            total,
            category: 'revision'
        };
        this.contentArea.innerHTML = `
            <div class="fade-in" style="text-align:center;padding:2rem 0;">
                <div style="font-size:4rem;">🧠</div>
                <h2 style="margin:1rem 0;">Révision Intelligente</h2>
                <p style="color:var(--text-muted);margin-bottom:2rem;">
                    ${total} questions sur vos <strong>points faibles</strong>.<br>
                    Prenez votre temps, lisez bien chaque explication.
                </p>
                <button class="btn btn-primary" style="background:#e53935;" onclick="app.renderQuestion()">
                    Commencer la révision
                </button>
            </div>
        `;
    }

    // ─── STATS / PROFIL ───────────────────────────────────────────────────────────

    async renderStats() {
        const stats = SmartLearn.getStats();
        const chapters = stats.weakChapters;
        this.contentArea.innerHTML = `
            <div class="sticky-nav">
                <button class="btn btn-primary" onclick="app.navigateTo('dashboard')">
                    <i class="fas fa-arrow-left"></i> Retour
                </button>
            </div>
            <div class="fade-in">
                <h2 style="margin-bottom:1.5rem;">Mon Profil</h2>
                <div class="stats-grid" style="margin-bottom:2rem;">
                    <div class="stat-card"><div class="value">${stats.totalAnswered}</div><div class="label">Questions répondues</div></div>
                    <div class="stat-card"><div class="value">${stats.successRate}%</div><div class="label">Taux de réussite</div></div>
                </div>
                <h3 style="margin-bottom:1rem;">📊 Performance par chapitre</h3>
                ${chapters.length === 0
                    ? '<p style="color:var(--text-muted);">Faites quelques quiz pour voir vos stats !</p>'
                    : chapters.map(ch => `
                        <div style="background:white;padding:1rem;border-radius:8px;margin-bottom:0.5rem;box-shadow:var(--shadow);">
                            <div style="display:flex;justify-content:space-between;margin-bottom:0.5rem;">
                                <span style="font-weight:600;">${ch.name}</span>
                                <span style="font-weight:bold;color:${ch.percent >= 70 ? '#43a047' : ch.percent >= 40 ? '#ffb300' : '#e53935'};">${ch.percent}%</span>
                            </div>
                            <div style="width:100%;height:8px;background:#eee;border-radius:4px;">
                                <div style="width:${ch.percent}%;height:100%;background:${ch.percent >= 70 ? '#43a047' : ch.percent >= 40 ? '#ffb300' : '#e53935'};border-radius:4px;transition:width 0.5s;"></div>
                            </div>
                            <div style="display:flex;justify-content:space-between;margin-top:0.3rem;font-size:0.8rem;color:var(--text-muted);">
                                <span>✅ ${ch.right} bonnes</span>
                                <span>❌ ${ch.wrong} erreurs</span>
                            </div>
                        </div>
                    `).join('')}
                <button class="btn" style="width:100%;margin-top:2rem;border:1px solid #e53935;color:#e53935;"
                    onclick="if(confirm('Réinitialiser toutes vos statistiques ?')){localStorage.removeItem('smart_learn');localStorage.removeItem('prep_scores');localStorage.removeItem('prep_progress');app.state.scores=[];app.state.progress={};app.navigateTo('dashboard');}">
                    🗑️ Réinitialiser mes statistiques
                </button>
            </div>
        `;
    }
}

// Ajouter l'animation du spinner CSS si elle n'existe pas
if (!document.getElementById('app-spinner-style')) {
    const style = document.createElement('style');
    style.id = 'app-spinner-style';
    style.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
    document.head.appendChild(style);
}

const app = new App();
export default app;
