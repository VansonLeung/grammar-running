export class QuestionManager {
    constructor() {
        this.QUESTION_INTERVAL = 3.0;
        this.questions = [];
        this.currentQuestionIndex = 0;
        this.questionTimer = 0.0;
        this.listeners = [];
        this.loaded = false;

        this.loadQuestions();
    }

    async loadQuestions() {
        try {
            const response = await fetch('/data/questions.json');
            const data = await response.json();
            this.questions = data.questions;
            this.shuffle();
            this.loaded = true;
        } catch (error) {
            console.error('Failed to load questions:', error);
        }
    }

    shuffle() {
        for (let i = this.questions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.questions[i], this.questions[j]] = [this.questions[j], this.questions[i]];
        }
    }

    update(delta) {
        if (!this.loaded || this.questions.length === 0) return;

        this.questionTimer += delta;
        if (this.questionTimer >= this.QUESTION_INTERVAL) {
            this.questionTimer = 0.0;
            this.emitNextQuestion();
        }
    }

    emitNextQuestion() {
        if (this.questions.length === 0) return;

        const question = this.questions[this.currentQuestionIndex];
        this.notifyListeners(question);

        this.currentQuestionIndex = (this.currentQuestionIndex + 1) % this.questions.length;

        // Reshuffle when we loop back
        if (this.currentQuestionIndex === 0) {
            this.shuffle();
        }
    }

    onNewQuestion(callback) {
        this.listeners.push(callback);
    }

    notifyListeners(question) {
        this.listeners.forEach(callback => callback(question));
    }

    reset() {
        this.questionTimer = 0.0;
        this.currentQuestionIndex = 0;
        this.shuffle();
    }
}
