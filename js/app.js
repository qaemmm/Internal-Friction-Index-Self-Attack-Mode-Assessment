// UI控制模块

class QuizApp {
    constructor() {
        this.questions = [];
        this.results = {};
        this.currentQuestion = 0;
        this.answers = {};
        this.startTime = null;

        this.init();
    }

    async init() {
        // 加载数据
        await this.loadData();

        // 初始化页面
        this.showLandingPage();

        // 绑定事件
        this.bindEvents();
    }

    async loadData() {
        try {
            // 加载题库
            const questionsResponse = await fetch('./data/questions.json?t=' + Date.now());
            this.questions = await questionsResponse.json();

            // 加载结果模板
            const resultsResponse = await fetch('./data/results.json?t=' + Date.now());
            this.results = await resultsResponse.json();
        } catch (error) {
            console.error('数据加载失败:', error);
            alert('加载失败，请刷新页面重试');
        }
    }

    bindEvents() {
        // 开始测评按钮
        const startBtn = document.getElementById('startBtn');
        if (startBtn) {
            startBtn.addEventListener('click', () => this.startQuiz());
        }

        // 上一题按钮
        const prevBtn = document.getElementById('prevBtn');
        if (prevBtn) {
            prevBtn.addEventListener('click', () => this.prevQuestion());
        }

        // 下一题按钮
        const nextBtn = document.getElementById('nextBtn');
        if (nextBtn) {
            nextBtn.addEventListener('click', () => this.nextQuestion());
        }

        // 重新测评按钮
        const retakeBtn = document.getElementById('retakeBtn');
        if (retakeBtn) {
            retakeBtn.addEventListener('click', () => this.restart());
        }
    }

    showLandingPage() {
        this.hideAllPages();
        document.getElementById('landingPage').classList.remove('hidden');
    }

    showQuizPage() {
        this.hideAllPages();
        document.getElementById('quizPage').classList.remove('hidden');
    }

    showResultPage() {
        this.hideAllPages();
        document.getElementById('resultPage').classList.remove('hidden');
    }

    hideAllPages() {
        document.querySelectorAll('.page').forEach(page => {
            page.classList.add('hidden');
        });
    }

    startQuiz() {
        this.currentQuestion = 0;
        this.answers = {};
        this.startTime = Date.now();

        this.showQuizPage();
        this.renderQuestion();
    }

    renderQuestion() {
        const question = this.questions[this.currentQuestion];
        const progress = ((this.currentQuestion + 1) / this.questions.length) * 100;

        // 更新进度条
        document.getElementById('progressFill').style.width = `${progress}%`;
        document.getElementById('progressText').textContent =
            `${this.currentQuestion + 1} / ${this.questions.length}`;

        // 更新题目文本
        document.getElementById('questionText').textContent = question.text;

        // 渲染选项
        this.renderOptions();

        // 更新导航按钮状态
        this.updateNavButtons();
    }

    renderOptions() {
        const optionsList = document.getElementById('optionsList');
        const question = this.questions[this.currentQuestion];
        const currentAnswer = this.answers[question.id];

        const options = [
            { value: 1, label: '非常不同意' },
            { value: 2, label: '比较不同意' },
            { value: 3, label: '一般 / 说不清' },
            { value: 4, label: '比较同意' },
            { value: 5, label: '非常同意' }
        ];

        optionsList.innerHTML = options.map(option => `
      <div class="option-item ${currentAnswer === option.value ? 'selected' : ''}" 
           data-value="${option.value}">
        ${option.label}
      </div>
    `).join('');

        // 绑定选项点击事件
        optionsList.querySelectorAll('.option-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const value = parseInt(e.target.dataset.value);
                this.selectOption(value);
            });
        });
    }

    selectOption(value) {
        const question = this.questions[this.currentQuestion];
        this.answers[question.id] = value;

        // 更新选中状态
        this.renderOptions();

        // 更新导航按钮状态
        this.updateNavButtons();

        // 自动跳转下一题（延迟300ms）
        if (this.currentQuestion < this.questions.length - 1) {
            setTimeout(() => {
                this.nextQuestion();
            }, 300);
        }
    }

    updateNavButtons() {
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');

        // 第一题禁用上一题按钮
        prevBtn.disabled = this.currentQuestion === 0;

        // 检查当前题是否已回答
        const question = this.questions[this.currentQuestion];
        const answered = this.answers[question.id] !== undefined;

        // 最后一题且已回答，显示完成
        if (this.currentQuestion === this.questions.length - 1 && answered) {
            nextBtn.textContent = '查看结果';
            nextBtn.disabled = false;
        } else {
            nextBtn.textContent = '下一题';
            nextBtn.disabled = !answered;
        }
    }

    prevQuestion() {
        if (this.currentQuestion > 0) {
            this.currentQuestion--;
            this.renderQuestion();
        }
    }

    nextQuestion() {
        const question = this.questions[this.currentQuestion];

        // 检查是否已回答
        if (this.answers[question.id] === undefined) {
            alert('请先选择一个选项');
            return;
        }

        // 如果是最后一题，提交
        if (this.currentQuestion === this.questions.length - 1) {
            this.submitQuiz();
            return;
        }

        this.currentQuestion++;
        this.renderQuestion();
    }

    submitQuiz() {
        // 检查是否全部回答
        if (Object.keys(this.answers).length < this.questions.length) {
            alert('请完成所有题目');
            return;
        }

        // 计算结果
        const result = calculateResult(this.answers);

        // 保存结果
        this.saveResult(result);

        // 显示结果页
        this.displayResult(result);
    }

    saveResult(result) {
        const savedResults = JSON.parse(localStorage.getItem('quizResults') || '[]');
        savedResults.push({
            timestamp: Date.now(),
            duration: Date.now() - this.startTime,
            result: result
        });
        localStorage.setItem('quizResults', JSON.stringify(savedResults));
    }

    displayResult(result) {
        const { scores, levels, personaType } = result;
        const personaData = this.results.personaTypes[personaType];
        const dimensionDescs = this.results.dimensionDescriptions;

        // 设置人格类型
        document.getElementById('personaType').textContent = personaData.name;

        // 设置总体等级
        const levelBadge = document.getElementById('totalLevel');
        levelBadge.textContent = levels.Total === 'low' ? '低' :
            levels.Total === 'medium' ? '中' : '高';
        levelBadge.className = `result-level ${levels.Total}`;

        // 设置摘要
        document.getElementById('personaSummary').textContent = personaData.summary;

        // 渲染维度详情
        this.renderDimensions(scores, levels);

        // 渲染特征
        this.renderCharacteristics(personaData.characteristics);

        // 渲染风险
        this.renderRisks(personaData.risks);

        // 渲染建议
        this.renderSuggestions(personaData.suggestions);

        // 绘制雷达图
        this.drawRadarChart(scores);

        // 显示结果页
        this.showResultPage();
    }

    renderDimensions(scores, levels) {
        const dimensionNames = {
            R: '反刍过度思考',
            S: '自我攻击/自责',
            P: '完美主义恐惧',
            A: '行动瘫痪拖延'
        };

        const levelTexts = {
            low: '低',
            medium: '中',
            high: '高'
        };

        const html = Object.entries(dimensionNames).map(([key, name]) => `
      <div class="dimension-item">
        <span class="dimension-name">${name}</span>
        <div class="dimension-score">
          <span class="score-value">${scores[key]}分</span>
          <span class="score-badge ${levels[key]}">${levelTexts[levels[key]]}</span>
        </div>
      </div>
    `).join('');

        document.getElementById('dimensionsList').innerHTML = html;
    }

    renderCharacteristics(characteristics) {
        if (!characteristics || characteristics.length === 0) {
            document.getElementById('characteristicsSection').style.display = 'none';
            return;
        }

        const html = characteristics.map(item => `<li>${item}</li>`).join('');
        document.getElementById('characteristicsList').innerHTML = html;
    }

    renderRisks(risks) {
        if (!risks || risks.length === 0) {
            document.getElementById('risksSection').style.display = 'none';
            return;
        }

        const html = risks.map(item => `<li>${item}</li>`).join('');
        document.getElementById('risksList').innerHTML = html;
    }

    renderSuggestions(suggestions) {
        if (!suggestions || suggestions.length === 0) {
            document.getElementById('suggestionsSection').style.display = 'none';
            return;
        }

        const html = suggestions.map(item => `
      <div class="suggestion-item">
        <div class="suggestion-title">${item.title}</div>
        <div class="suggestion-content">${item.content}</div>
      </div>
    `).join('');

        document.getElementById('suggestionsList').innerHTML = html;
    }

    drawRadarChart(scores) {
        const canvas = document.getElementById('radarChart');
        const ctx = canvas.getContext('2d');

        // 如果Chart.js可用，使用Chart.js
        if (typeof Chart !== 'undefined') {
            new Chart(ctx, {
                type: 'radar',
                data: {
                    labels: ['反刍思考', '自我攻击', '完美主义', '行动瘫痪'],
                    datasets: [{
                        label: '你的得分',
                        data: [scores.R, scores.S, scores.P, scores.A],
                        backgroundColor: 'rgba(168, 218, 220, 0.2)',
                        borderColor: '#A8DADC',
                        borderWidth: 2,
                        pointBackgroundColor: '#74B9BD',
                        pointBorderColor: '#fff',
                        pointHoverBackgroundColor: '#fff',
                        pointHoverBorderColor: '#74B9BD'
                    }]
                },
                options: {
                    scales: {
                        r: {
                            min: 0,
                            max: 5,
                            ticks: {
                                stepSize: 1
                            }
                        }
                    },
                    plugins: {
                        legend: {
                            display: false
                        }
                    }
                }
            });
        }
    }

    restart() {
        this.showLandingPage();
        this.currentQuestion = 0;
        this.answers = {};
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    window.quizApp = new QuizApp();
});
