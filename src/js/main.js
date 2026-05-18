import { OpajView } from './views/OpajView.js';
import { FrenchView } from './views/FrenchView.js';
import { QuizView } from './views/QuizView.js';
import { CourseSelectionView } from './views/CourseSelectionView.js';
import { AIUtils } from './utils/AIUtils.js';
import { QuizUtils } from './utils/QuizUtils.js';
import { SmartLearn } from './utils/SmartLearn.js';

class App {
    constructor() {
        window.app = this;
        this.contentArea = document.getElementById('main-content');
        this.navItems = document.querySelectorAll('.nav-item');
        this.state = {
            view: 'dashboard',
            progress: JSON.parse(localStorage.getItem('prep_progress')) || {},
            scores: JSON.parse(localStorage.getItem('prep_scores')) || []
        };

        this.init();
    }

    init() {
        this.render();
        this.updateStats();
    }

    async navigateTo(view) {
        try {
            this.state.view = view;
            await this.render();
            this.updateNav();
            window.scrollTo(0, 0);
        } catch (err) {
            console.error("Navigation error:", err);
        }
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
            const total = 50;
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
        const catLabel = q.category === 'OPAJ' ? '\u2696\uFE0F' : '\u270F\uFE0F';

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
                    <span style="font-size: 0.8rem; color: var(--text-muted);">${catLabel} ${q.category || ''} &mdash; ${q.chapter || ''}</span>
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
                    <h2 style="color: ${isCorrect ? '#43a047' : '#e53935'}">${isCorrect ? 'Correct!' : 'Incorrect'}</h2>
                    <p style="margin: 1rem 0; padding: 1rem; background: ${isCorrect ? '#e8f5e9' : '#ffebee'}; border-radius: 8px;">${q.explanation}</p>
                    <button class="btn btn-primary" style="width: 100%; margin-top: 1rem;" onclick="app.nextQuestion()">
                        ${isLast ? 'Voir les resultats' : 'Question suivante'}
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
        const emoji = finalScore >= 16 ? '\uD83C\uDFC6' : finalScore >= 10 ? '\uD83D\uDC4D' : '\uD83D\uDCDA';

        this.contentArea.innerHTML = `
            <div class="fade-in" style="text-align: center; padding: 2rem 0;">
                <div style="font-size: 4rem;">${emoji}</div>
                <h1 style="font-size: 3rem; color: var(--primary-color); margin: 1rem 0;">${finalScore}/20</h1>
                <p style="margin: 1rem 0; font-size: 1.2rem;">${finalScore >= 16 ? 'Excellent ! Vous etes pret pour le concours !' : finalScore >= 10 ? 'Bien ! Continuez sur cette lancee.' : 'Courage ! Relisez vos cours et reessayez.'}</p>
                <div style="display: flex; gap: 1rem; margin-top: 2rem; flex-wrap: wrap; justify-content: center;">
                    <button class="btn btn-primary" onclick="app.startQuiz('${quiz.category}', ${quiz.total})">
                        Recommencer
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
                        <p style="font-weight: bold; color: #43a047;">${card.options[card.answer]}</p>
                        <p style="margin-top: 0.5rem; font-size: 0.9rem; color: #555;">${card.explanation}</p>
                    </div>
                    ${!fc.revealed ? '<p style="color: var(--text-muted); font-size: 0.9rem; margin-top: 1rem;">Touchez pour reveler la reponse</p>' : ''}
                </div>

                <div style="display: flex; gap: 1rem; margin-top: 1.5rem;">
                    <button class="btn" style="flex:1; border: 1px solid #e53935; color: #e53935;" onclick="app.nextFlashcard()">
                        Pas sur
                    </button>
                    <button class="btn" style="flex:1; border: 1px solid #43a047; color: #43a047;" onclick="app.nextFlashcard()">
                        Je sais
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
                    <div style="font-size: 4rem;">\uD83C\uDF89</div>
                    <h2>Toutes les cartes ont ete parcourues !</h2>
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

        this.state.progress[`${type}-${cIdx}-${sIdx}-${pIdx}`] = true;
        localStorage.setItem('prep_progress', JSON.stringify(this.state.progress));

        let exerciseIndex = content.findIndex(line =>
            line.toLowerCase().includes("exercice") ||
            line.toLowerCase().includes("auto-evaluation") ||
            line.toLowerCase().includes("test d'application") ||
            line.toLowerCase().includes("testez-vous") ||
            line.toLowerCase().includes("quizz")
        );

        let rawExerciseText = "";
        if (exerciseIndex !== -1) {
            rawExerciseText = content.slice(exerciseIndex).join("\n");
        }

        const formattedContent = content.map(p => {
            if (p.includes(':')) {
                const parts = p.split(':');
                if (parts[0].length < 60) {
                    return `<p><strong>${parts[0]} :</strong> ${parts.slice(1).join(':')}</p>`;
                }
            }
            if (p.toLowerCase().includes("exercice") && p.length < 30) {
                return `<h3 class="exercise-header" style="margin-top: 2rem; color: var(--primary-color); border-bottom: 2px solid #eee; padding-bottom: 0.5rem;">${p}</h3>`;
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
                <button class="btn" style="background: #43a047; color: white;" onclick="app.handleExplainClick()">
                    <i class="fas fa-lightbulb"></i> Comprendre mieux
                </button>
                <button class="btn" style="background: #ffb300; color: white;" onclick="document.getElementById('teacher-section').scrollIntoView({behavior: 'smooth'})">
                    <i class="fas fa-chalkboard-teacher"></i> Professeur
                </button>
            </div>
            <div class="fade-in">

                <div class="lesson-card">
                    <h1 class="lesson-title">${title}</h1>
                    <div id="ai-explanation-box" style="display: none; margin-bottom: 2rem; padding: 1.5rem; background: #e8f5e9; border-radius: 12px; border-left: 5px solid #43a047; animation: fadeIn 0.5s;">
                        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem;">
                            <h4 style="margin: 0; color: #2e7d32;">Explication Simplifiee</h4>
                            <button class="btn" style="padding: 0.2rem 0.5rem; font-size: 0.8rem;" onclick="document.getElementById('ai-explanation-box').style.display='none'">Fermer</button>
                        </div>
                        <div id="ai-explanation-text" style="line-height: 1.6;"></div>
                    </div>
                    <div class="lesson-body">
                        ${formattedContent}
                    </div>
                </div>

                <div id="lesson-exercises-container" style="display: none; margin-top: 2rem;">
                    <div class="exercise-section" id="exercise-section">
                        <h3 style="margin-bottom: 1.5rem; color: var(--primary-dark); display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-tasks" style="color: var(--primary-color);"></i> Auto-Evaluation interactive
                        </h3>
                        <div id="exercise-loading">
                            <p><em>Prof Concour prepare vos questions...</em></p>
                        </div>
                        <div id="exercise-interactive-content"></div>
                    </div>
                </div>

                <div id="lesson-completion-section" style="margin-top: 3rem; text-align: center; padding: 2rem; background: #f8f9fa; border-radius: 12px; border: 2px dashed #ddd;">
                    <h3 style="margin-bottom: 1rem;">Bravo ! Vous avez lu cette lecon.</h3>
                    <p style="color: #666; margin-bottom: 1.5rem;">Pret a verifier vos connaissances avec un petit test ?</p>
                    <button class="btn btn-primary" id="btn-finish-lesson" style="width: 100%; height: 60px; font-size: 1.1rem; background: #43a047;"
                            onclick="app.finishLessonAndShowQuiz()">
                        <i class="fas fa-check-circle"></i> Terminer le cours et s'entrainer
                    </button>
                </div>

                <div id="teacher-section" class="teacher-box" style="margin-top: 3rem;">
                    <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1.5rem;">
                        <div style="width: 50px; height: 50px; background: #ffb300; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.5rem;">\uD83D\uDC68\u200D\uD83C\uDFEB</div>
                        <div>
                            <h3 style="margin: 0;">Professeur Particulier</h3>
                            <small style="color: #666;">Enseignement sur mesure</small>
                        </div>
                    </div>

                    <div style="width: 100%;">
                        <textarea id="teacher-input" placeholder="Posez une question sur ce cours..." style="width: 100%; padding: 1.2rem; border-radius: 12px; border: 1px solid #ddd; min-height: 100px; font-family: inherit; margin-bottom: 1rem; font-size: 1rem;"></textarea>
                        <button class="btn btn-primary" style="width: 100%; background: #ffb300; padding: 1rem; font-size: 1rem;" onclick="app.handleTeacherClick()">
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
        if (!textToUse || textToUse === "undefined" || textToUse.length < 10) {
            const lessonBody = document.querySelector('.lesson-body');
            textToUse = lessonBody ? lessonBody.innerText : "Contenu du cours";
        }

        if (quizContainer) quizContainer.style.display = 'block';
        if (completionSection) completionSection.style.display = 'none';

        requestAnimationFrame(() => {
            if (quizContainer) quizContainer.scrollIntoView({ behavior: 'smooth' });
        });

        await this.initLessonExercises(textToUse);
    }

    async initLessonExercises(rawText) {
        const loadingEl = document.getElementById('exercise-loading');
        const contentEl = document.getElementById('exercise-interactive-content');
        if (!loadingEl) return;

        loadingEl.innerHTML = `
            <div style="text-align: center; padding: 2rem;">
                <div class="loader" style="margin: 0 auto 1rem; border-top: 4px solid var(--primary-color);"></div>
                <p style="color: var(--primary-color); font-weight: 500;">Prof Concour analyse le cours...</p>
            </div>
        `;

        const isOffline = !navigator.onLine;
        const structuredData = await AIUtils.structureExercise(rawText);

        if (!structuredData || !structuredData.questions || structuredData.questions.length === 0) {
            if (isOffline) {
                loadingEl.innerHTML = `
                    <div style="padding: 1.5rem; background: #fff3e0; border-radius: 12px; border: 1px solid #ffe0b2; margin-bottom: 2rem;">
                        <p style="color: #e65100; font-weight: bold;">Mode hors ligne</p>
                        <p style="font-size: 0.9rem; margin-top: 0.5rem; color: #666;">Les exercices interactifs necessitent une connexion Internet. En attendant, utilisez les exercices ecrits dans le cours ci-dessus ou lancez un quiz depuis le menu Examen.</p>
                        <button class="btn btn-primary" style="margin-top: 1rem; background: #43a047;" onclick="app.navigateTo('exam')">Aller aux quiz</button>
                    </div>
                `;
            } else {
                loadingEl.innerHTML = `
                    <div style="padding: 1.5rem; background: #fff3e0; border-radius: 12px; border: 1px solid #ffe0b2; margin-bottom: 2rem;">
                        <p style="color: #e65100; font-weight: bold;">Desole, Prof Concour a eu un petit souci technique.</p>
                        <p style="font-size: 0.9rem; margin-top: 0.5rem; color: #666;">Utilisez les exercices ecrits dans le cours ci-dessus en attendant.</p>
                        <button class="btn btn-primary" style="margin-top: 1rem; background: #e65100;" onclick="app.finishLessonAndShowQuiz()">Reessayer</button>
                    </div>
                `;
            }
            return;
        }

        this.state.currentLessonExercises = structuredData.questions;
        loadingEl.innerHTML = '<p style="color: #43a047; font-size: 0.95rem; margin-bottom: 1.5rem; font-weight: bold;"><i class="fas fa-check-circle"></i> Mode Interactif Active ! Repondez ci-dessous :</p>';

        const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
        contentEl.innerHTML = structuredData.questions.map((ex, i) => {
            const type = ex.type || (Array.isArray(ex.answer) && typeof ex.answer[0] !== 'object' ? 'order' : 'qcm');

            if (type === 'match') {
                return `
                    <div class="stat-card" style="text-align: left; align-items: flex-start; padding: 1.8rem; margin-bottom: 2.5rem; background: white; border: 1px solid #eee; width: 100%; box-shadow: 0 10px 30px rgba(0,0,0,0.08); border-radius: 20px;">
                        <h4 style="margin-bottom: 1.8rem; color: #1a237e; font-size: 1.15rem; line-height: 1.5; font-weight: 700;">${ex.question}</h4>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; width: 100%;">
                            <div id="match-left-${i}" style="display: flex; flex-direction: column; gap: 0.8rem;">
                                ${ex.options.left.map((opt, idx) => `
                                    <button class="btn match-option left" onclick="app.handleMatchClick(${i}, 'left', ${idx})" style="padding: 0.8rem; font-size: 0.9rem; border: 2px solid #f0f0f0; background: #fff; border-radius: 10px; width: 100%; text-align: left;">
                                        ${opt}
                                    </button>
                                `).join('')}
                            </div>
                            <div id="match-right-${i}" style="display: flex; flex-direction: column; gap: 0.8rem;">
                                ${ex.options.right.map((opt, idx) => `
                                    <button class="btn match-option right" onclick="app.handleMatchClick(${i}, 'right', ${idx})" style="padding: 0.8rem; font-size: 0.9rem; border: 2px solid #f0f0f0; background: #fff; border-radius: 10px; width: 100%; text-align: left;">
                                        ${opt}
                                    </button>
                                `).join('')}
                            </div>
                        </div>
                        <div id="exercise-correction-${i}" class="correction-box" style="display: none; margin-top: 1.8rem; padding: 1.5rem; border-radius: 14px;"></div>
                    </div>
                `;
            }

            return `
                <div class="stat-card" style="text-align: left; align-items: flex-start; padding: 1.8rem; margin-bottom: 2.5rem; background: white; border: 1px solid #eee; width: 100%; box-shadow: 0 10px 30px rgba(0,0,0,0.08); border-radius: 20px;">
                    <h4 style="margin-bottom: 1.8rem; color: #1a237e; font-size: 1.15rem; line-height: 1.5; font-weight: 700;">${ex.question}</h4>
                    <div class="options-list" style="width: 100%; display: flex; flex-direction: column; gap: 1.2rem;">
                        ${ex.options.map((opt, optIdx) => {
                const label = letters[optIdx] || '';
                const cleanOpt = opt.replace(/^[A-D]\s*[-.:]\s*/i, '');
                return `
                                <button class="btn exercise-option" style="display: flex; align-items: center; text-align: left; padding: 1.2rem; border-radius: 14px; border: 2px solid #f5f5f5; background: #fff; transition: all 0.2s; font-weight: 500; font-size: 1rem; box-shadow: 0 2px 5px rgba(0,0,0,0.02);"
                                        onclick="app.checkLessonExercise(${i}, ${optIdx})">
                                    <span style="background: #1a237e; color: white; width: 34px; height: 34px; min-width: 34px; display: flex; align-items: center; justify-content: center; border-radius: 10px; margin-right: 15px; font-weight: 900; font-size: 0.9rem;">
                                        ${label}
                                    </span>
                                    <span>${cleanOpt}</span>
                                </button>
                            `;
            }).join('')}
                    </div>
                    <div id="exercise-correction-${i}" class="correction-box" style="display: none; margin-top: 1.8rem; padding: 1.5rem; border-radius: 14px;"></div>
                </div>
            `;
        }).join('');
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
        const stats = SmartLearn.getStats();
        const weakChapters = stats.weakChapters.slice(0, 3);

        let weakHTML = '';
        if (weakChapters.length > 0) {
            weakHTML = `
            <div style="margin-bottom: 2rem;" class="fade-in">
                <h3 style="margin-bottom: 1rem; color: #e53935;">Points a travailler</h3>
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
                    Revision intelligente de mes faiblesses
                </button>
            </div>`;
        }

        this.contentArea.innerHTML = `
            <div class="welcome-section fade-in">
                <h2>Bonjour, Futur Adjoint !</h2>
                <p>Pret pour votre session de revision d'aujourd'hui ?</p>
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
                    <div class="label">Taux de reussite</div>
                </div>
                <div class="stat-card">
                    <div class="value">${stats.totalAnswered}</div>
                    <div class="label">Questions repondues</div>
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
                    <p>Orthographe, Grammaire et Conjugaison francaise.</p>
                </div>
                <div class="menu-item exam" onclick="app.navigateTo('exam')">
                    <i class="fas fa-file-signature fa-2x" style="color: #43a047;"></i>
                    <h3>Simulation Examen</h3>
                    <p>Testez vos connaissances en conditions reelles.</p>
                </div>
                <div class="menu-item ai" onclick="app.navigateTo('ai')">
                    <i class="fas fa-brain fa-2x" style="color: #ffb300;"></i>
                    <h3>Assistant Intelligent</h3>
                    <p>Questions rapides sur les points cles du syllabus.</p>
                </div>
            </div>
        `;
        this.updateStats();
    }

    async renderAI() {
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
                        <strong>Conseil Flash :</strong><br>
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
        const results = await AIUtils.askQuestion(input.value);

        if (results.length === 0) {
            resultsEl.innerHTML = '<p>Aucun resultat trouve dans le programme actuel.</p>';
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

        textEl.innerText = "Le professeur reflechit...";
        responseEl.style.display = 'block';

        const response = await AIUtils.getPedagogicalResponse(input.value, context);

        textEl.innerHTML = `<strong>Reponse du Professeur :</strong><br>${response}`;
        input.value = '';
    }

    async explainLesson(title, content) {
        const box = document.getElementById('ai-explanation-box');
        const text = document.getElementById('ai-explanation-text');

        box.style.display = 'block';
        text.innerHTML = '<em>Le professeur prepare une explication simplifiee...</em>';
        box.scrollIntoView({ behavior: 'smooth', block: 'center' });

        const explanation = await AIUtils.getDeepExplanation(title, content);

        text.innerHTML = explanation;
    }

    handleMatchClick(exIdx, side, idx) {
        if (!this.state.matchSelections) this.state.matchSelections = {};
        if (!this.state.matchSelections[exIdx]) this.state.matchSelections[exIdx] = { left: null, right: null, pairs: [] };

        const state = this.state.matchSelections[exIdx];
        const card = document.querySelectorAll(`#exercise-interactive-content .stat-card`)[exIdx];
        const sideBox = card.querySelector(`#match-${side}-${exIdx}`);
        const btn = sideBox.querySelectorAll('.match-option')[idx];

        if (state[side] === idx) {
            state[side] = null;
            btn.style.borderColor = '#f0f0f0';
            btn.style.background = '#fff';
            return;
        }

        if (state[side] !== null) {
            const oldBtn = sideBox.querySelectorAll('.match-option')[state[side]];
            oldBtn.style.borderColor = '#f0f0f0';
            oldBtn.style.background = '#fff';
        }

        state[side] = idx;
        btn.style.borderColor = 'var(--primary-color)';
        btn.style.background = '#e8eaf6';

        if (state.left !== null && state.right !== null) {
            state.pairs.push([state.left, state.right]);

            const leftBtn = card.querySelector(`#match-left-${exIdx}`).querySelectorAll('.match-option')[state.left];
            const rightBtn = card.querySelector(`#match-right-${exIdx}`).querySelectorAll('.match-option')[state.right];

            const color = ['#e8f5e9', '#fff3e0', '#f3e5f5', '#e1f5fe'][state.pairs.length % 4];
            const pairNum = state.pairs.length;

            [leftBtn, rightBtn].forEach(b => {
                b.disabled = true;
                b.style.background = color;
                b.style.borderColor = '#43a047';
                b.innerHTML += ` <span style="float:right; font-weight:bold;">(${pairNum})</span>`;
            });

            state.left = null;
            state.right = null;

            const ex = this.state.currentLessonExercises[exIdx];
            if (state.pairs.length === ex.options.left.length) {
                const userPairs = [...state.pairs].sort((a, b) => a[0] - b[0]);
                const correctPairs = [...ex.answer].sort((a, b) => a[0] - b[0]);
                const isCorrect = JSON.stringify(userPairs) === JSON.stringify(correctPairs);
                this.showExerciseResult(exIdx, isCorrect, ex.explanation);
            }
        }
    }

    checkLessonExercise(exIdx, optIdx) {
        if (!this.state.currentLessonExercises) return;
        const ex = this.state.currentLessonExercises[exIdx];
        if (!ex) return;

        const type = ex.type || (Array.isArray(ex.answer) && typeof ex.answer[0] !== 'object' ? 'order' : 'qcm');

        if (type === 'order') {
            if (!this.state.orderSelections) this.state.orderSelections = {};
            if (!this.state.orderSelections[exIdx]) this.state.orderSelections[exIdx] = [];

            const currentSelection = this.state.orderSelections[exIdx];
            if (currentSelection.includes(optIdx)) return;

            currentSelection.push(optIdx);

            const card = document.querySelectorAll(`#exercise-interactive-content .stat-card`)[exIdx];
            const btn = card.querySelectorAll('.exercise-option')[optIdx];
            if (btn) {
                btn.innerHTML = `<span style="background: var(--primary-color); color: white; width: 24px; height: 24px; display: inline-flex; align-items: center; justify-content: center; border-radius: 50%; margin-right: 10px;">${currentSelection.length}</span> ${ex.options[optIdx]}`;
                btn.style.borderColor = 'var(--primary-color)';
            }

            if (currentSelection.length === ex.answer.length) {
                const isCorrect = currentSelection.every((val, index) => val === ex.answer[index]);
                this.showExerciseResult(exIdx, isCorrect, ex.explanation);
            }
        } else {
            const isCorrect = optIdx === ex.answer;
            this.showExerciseResult(exIdx, isCorrect, ex.explanation, optIdx);
        }
    }

    showExerciseResult(exIdx, isCorrect, explanation, optIdx) {
        var correctionEl = document.getElementById('exercise-correction-' + exIdx);
        var card = document.querySelectorAll('#exercise-interactive-content .stat-card')[exIdx];
        if (!card || !correctionEl) return;
        var options = card.querySelectorAll('.exercise-option');
        for (var b = 0; b < options.length; b++) {
            options[b].disabled = true;
            options[b].style.opacity = '0.6';
            options[b].style.cursor = 'not-allowed';
        }
        if (optIdx !== null && options[optIdx]) {
            options[optIdx].style.opacity = '1';
            options[optIdx].style.border = '3px solid ' + (isCorrect ? '#43a047' : '#e53935');
            options[optIdx].style.background = isCorrect ? '#e8f5e9' : '#ffebee';
        }
        correctionEl.style.display = 'block';
        correctionEl.className = 'correction-box ' + (isCorrect ? 'correction-success' : 'correction-error');
        var txt = { expl: explanation || "Pas d'explication disponible." };
        var htmlStr = '<div style="display:flex;align-items:flex-start;gap:1rem;">';
        htmlStr += '<div style="font-size:2rem;">' + (isCorrect ? '\u2705' : '\u274C') + '</div>';
        htmlStr += '<div style="flex:1;">';
        htmlStr += '<strong style="font-size:1.1rem;">' + (isCorrect ? 'F\u00e9licitations !' : "Oups, ce n'est pas \u00e7a.") + '</strong>';
        htmlStr += '<p style="margin-top:0.8rem;font-size:1rem;line-height:1.6;">' + txt.expl + '</p>';
        if (!isCorrect) {
            htmlStr += '<button class="btn" style="margin-top:1.2rem;background:#fff;border:1px solid #ddd;color:#333;padding:0.5rem 1rem;" onclick="app.resetExercise(' + exIdx + ')"><i class="fas fa-undo"></i> R\u00e9essayer la question</button>';
        }
        htmlStr += '</div></div>';
        correctionEl.innerHTML = htmlStr;
    }

    resetExercise(exIdx) {
        if (this.state.orderSelections) delete this.state.orderSelections[exIdx];
        const card = document.querySelectorAll('#exercise-interactive-content .stat-card')[exIdx];
        const options = card.querySelectorAll('.exercise-option');
        const correctionEl = document.getElementById('exercise-correction-' + exIdx);
        const ex = this.state.currentLessonExercises[exIdx];

        correctionEl.style.display = 'none';
        options.forEach((btn, i) => {
            btn.disabled = false;
            btn.style.opacity = '1';
            btn.style.cursor = 'pointer';
            btn.style.border = '1px solid #ddd';
            btn.style.background = 'white';
            btn.innerText = ex.options[i];
        });
    }

    async startSmartRevision() {
        let allQuestions = await QuizUtils.loadQuestions();
        let hardQuestions = SmartLearn.getHardQuestions(allQuestions);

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

        var h = '<div class="fade-in" style="text-align:center;padding:2rem 0;">';
        h += '<div style="font-size:4rem;">\uD83E\uDDE0</div>';
        h += '<h2 style="margin:1rem 0;">R\u00e9vision Intelligente</h2>';
        h += '<p style="color:var(--text-muted);margin-bottom:2rem;">';
        h += "L'application a identifi\u00e9 vos <strong>points faibles</strong>.<br>";
        h += 'Ces ' + total + ' questions portent sur les sujets que vous ma\u00eetrisez le moins.<br>';
        h += '<em>Prenez votre temps, lisez bien chaque explication.</em></p>';
        h += '<button class="btn btn-primary" style="background:#e53935;" onclick="app.renderQuestion()">Commencer la r\u00e9vision</button>';
        h += '</div>';
        this.contentArea.innerHTML = h;
    }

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
                <h2 style="margin-bottom: 1.5rem;">Mon Profil</h2>

                <div class="stats-grid" style="margin-bottom: 2rem;">
                    <div class="stat-card">
                        <div class="value">${stats.totalAnswered}</div>
                        <div class="label">Questions repondues</div>
                    </div>
                    <div class="stat-card">
                        <div class="value">${stats.successRate}%</div>
                        <div class="label">Taux de reussite</div>
                    </div>
                </div>

                <h3 style="margin-bottom: 1rem;">Performance par chapitre</h3>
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
                            <span>\u2705 ${ch.right} bonnes</span>
                            <span>\u274C ${ch.wrong} erreurs</span>
                        </div>
                    </div>
                `).join('')}

                <button class="btn" style="width: 100%; margin-top: 2rem; border: 1px solid #e53935; color: #e53935;" onclick="if(confirm('Reinitialiser toutes vos statistiques ?')) { localStorage.removeItem('smart_learn'); localStorage.removeItem('prep_scores'); localStorage.removeItem('prep_progress'); app.state.scores=[]; app.state.progress={}; app.navigateTo('dashboard'); }">
                    Reinitialiser mes statistiques
                </button>
            </div>
        `;
    }
}

const app = new App();
export default app;