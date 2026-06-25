const SUPABASE_URL = "https://btqhuvojrbqlxqcwdure.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ0cWh1dm9qcmJxbHhxY3dkdXJlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI0MTIwNjgsImV4cCI6MjA5Nzk4ODA2OH0.Hcwy93UYorKQErtQ-fhRydP4MgzAzKuDY4TGo6J6RPU";

// Variables globales
let supabaseClient;
let questions = [];
let currentQuestionIndex = 0;
let score = 0;

// Variables del DOM
let loadingEl, quizCardEl, questionTextEl, optionsContainerEl, nextBtnEl, progressTextEl, resultCardEl, scoreTextEl, restartBtnEl;

async function iniciarTrivia() {
    // 1. Vincular los elementos HTML
    loadingEl = document.getElementById('loading');
    quizCardEl = document.getElementById('quiz-card');
    questionTextEl = document.getElementById('question-text');
    optionsContainerEl = document.getElementById('options-container');
    nextBtnEl = document.getElementById('next-btn');
    progressTextEl = document.getElementById('progress-text');
    resultCardEl = document.getElementById('result-card');
    scoreTextEl = document.getElementById('score-text');
    restartBtnEl = document.getElementById('restart-btn');

    // Asignar eventos de botones
    nextBtnEl.onclick = avanzarPregunta;
    restartBtnEl.onclick = iniciarTrivia;

    // 2. Preparar la pantalla
    loadingEl.className = "loading";
    loadingEl.innerText = "Estado: Conectando y descargando preguntas...";
    loadingEl.classList.remove('hidden');
    quizCardEl.classList.add('hidden');
    resultCardEl.classList.add('hidden');

    try {
        // 3. Inicializar cliente
        supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        
        // 4. Intentar la consulta
        const { data, error, status } = await supabaseClient
            .from('preguntas')
            .select('*');

        if (error) {
            loadingEl.innerText = `❌ Error en la consulta (Código ${status}): ` + error.message;
            return;
        } 
        
        if (data && data.length === 0) {
            loadingEl.innerText = "⚠️ Conexión exitosa, pero la tabla 'preguntas' está VACÍA.";
            return;
        }

        // 5. Si todo sale bien, arranca el juego
        questions = data;
        currentQuestionIndex = 0;
        score = 0;
        
        loadingEl.classList.add('hidden');
        quizCardEl.classList.remove('hidden');
        mostrarPregunta();

    } catch (err) {
        loadingEl.innerText = "❌ Error crítico: " + (err.message || err);
    }
}

function mostrarPregunta() {
    // Limpiar anterior
    nextBtnEl.classList.add('hidden');
    optionsContainerEl.innerHTML = '';

    const currentQuestion = questions[currentQuestionIndex];
    
    progressTextEl.innerText = `Pregunta ${currentQuestionIndex + 1} de ${questions.length}`;
    questionTextEl.innerText = currentQuestion.pregunta;
    
    const options = [
        { key: 'a', text: currentQuestion.opcion_a },
        { key: 'b', text: currentQuestion.opcion_b },
        { key: 'c', text: currentQuestion.opcion_c },
        { key: 'd', text: currentQuestion.opcion_d }
    ];
    
    options.forEach(option => {
        const btn = document.createElement('button');
        btn.innerText = option.text;
        btn.className = 'option-btn';
        btn.dataset.key = option.key; 
        btn.onclick = seleccionarOpcion;
        optionsContainerEl.appendChild(btn);
    });
}

function seleccionarOpcion(e) {
    const selectedButton = e.target;
    const selectedAnswer = selectedButton.dataset.key;
    const correctAnswer = questions[currentQuestionIndex].correcta;
    
    const buttons = optionsContainerEl.querySelectorAll('.option-btn');
    
    buttons.forEach(btn => {
        btn.disabled = true; 
        if (btn.dataset.key === correctAnswer) {
            btn.classList.add('correct'); 
        }
    });
    
    if (selectedAnswer === correctAnswer) {
        score++;
    } else {
        selectedButton.classList.add('incorrect'); 
    }
    
    nextBtnEl.classList.remove('hidden');
    if (currentQuestionIndex === questions.length - 1) {
        nextBtnEl.innerText = "Ver Resultados";
    } else {
        nextBtnEl.innerText = "Siguiente Pregunta";
    }
}

function avanzarPregunta() {
    currentQuestionIndex++;
    if (currentQuestionIndex < questions.length) {
        mostrarPregunta();
    } else {
        quizCardEl.classList.add('hidden');
        resultCardEl.classList.remove('hidden');
        scoreTextEl.innerText = `Contestaste bien ${score} de ${questions.length} preguntas.`;
    }
}

// 6. Correr automáticamente al abrir el archivo
window.onload = iniciarTrivia;