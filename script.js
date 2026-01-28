// ============================================
// آلة حاسبة Liquid Glass - تعمل أونلاين وأوفلاين
// ============================================

// حالة الآلة الحاسبة
const calculator = {
    currentOperand: '0',
    previousOperand: '',
    operation: undefined,
    shouldResetScreen: false,
    darkMode: false,
    isOnline: navigator.onLine
};

// عناصر DOM
const currentDisplay = document.getElementById('currentDisplay');
const previousOperation = document.getElementById('previousOperation');
const buttonsGrid = document.getElementById('buttonsGrid');
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const themeStatus = document.getElementById('themeStatus');
const connectionIndicator = document.getElementById('connectionIndicator');
const connectionStatus = document.getElementById('connectionStatus');
const connectionDot = document.getElementById('connectionDot');
const installBtn = document.getElementById('installBtn');

// متغير PWA
let deferredPrompt;

// ========== التهيئة ==========
function initCalculator() {
    console.log('🚀 بدء تشغيل الآلة الحاسبة...');
    
    // تحميل التفضيلات
    loadPreferences();
    
    // إنشاء الأزرار
    createButtons();
    
    // تحديث العرض
    updateDisplay();
    
    // إعداد مراقبة الاتصال
    setupConnectionMonitoring();
    
    // إعداد PWA
    setupPWA();
    
    // إعداد الأحداث
    setupEventListeners();
    
    // إعداد زر التبديل
    themeToggle.addEventListener('click', toggleTheme);
    
    console.log('✅ الآلة الحاسبة جاهزة!');
}

// ========== مراقبة حالة الاتصال ==========
function setupConnectionMonitoring() {
    // تحديث الحالة المبدئية
    updateConnectionStatus();
    
    // مراقبة تغيرات الاتصال
    window.addEventListener('online', () => {
        calculator.isOnline = true;
        updateConnectionStatus();
        showNotification('✅ عودة الاتصال بالإنترنت');
    });
    
    window.addEventListener('offline', () => {
        calculator.isOnline = false;
        updateConnectionStatus();
        showNotification('📶 العمل في وضع أوفلاين');
    });
}

function updateConnectionStatus() {
    if (calculator.isOnline) {
        connectionStatus.innerHTML = '<i class="fas fa-wifi"></i> متصل';
        connectionStatus.className = 'connection-status online';
        connectionDot.className = 'connection-dot';
        console.log('🌐 حالة الاتصال: متصل');
    } else {
        connectionStatus.innerHTML = '<i class="fas fa-wifi-slash"></i> أوفلاين';
        connectionStatus.className = 'connection-status offline';
        connectionDot.className = 'connection-dot offline';
        console.log('📴 حالة الاتصال: أوفلاين');
    }
}

// ========== إدارة الوضع الليلي ==========
function toggleTheme() {
    calculator.darkMode = !calculator.darkMode;
    
    if (calculator.darkMode) {
        // تفعيل الوضع الليلي
        document.documentElement.setAttribute('data-theme', 'dark');
        themeIcon.className = 'fas fa-sun';
        themeStatus.textContent = 'الوضع الليلي';
        console.log('🌙 تم تفعيل الوضع الليلي');
    } else {
        // تفعيل الوضع النهاري
        document.documentElement.setAttribute('data-theme', 'light');
        themeIcon.className = 'fas fa-moon';
        themeStatus.textContent = 'الوضع النهاري';
        console.log('☀️ تم تفعيل الوضع النهاري');
    }
    
    // حفظ التفضيل
    savePreferences();
}

// ========== PWA Functions ==========
function setupPWA() {
    // Before install prompt
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        installBtn.style.display = 'flex';
        console.log('📲 PWA: جاهز للتثبيت');
    });
    
    // Install button click
    installBtn.addEventListener('click', async () => {
        if (!deferredPrompt) return;
        
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        
        if (outcome === 'accepted') {
            console.log('✅ PWA: تم تثبيت التطبيق');
            installBtn.style.display = 'none';
            showNotification('✅ تم تثبيت التطبيق على جهازك');
        }
        
        deferredPrompt = null;
    });
    
    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
        console.log('📱 PWA: يعمل كتطبيق مثبت');
        installBtn.style.display = 'none';
    }
}

// ========== إنشاء الأزرار ==========
function createButtons() {
    const buttons = [
        { text: 'C', type: 'clear', class: 'btn-clear' },
        { text: '⌫', type: 'backspace', class: 'btn-function' },
        { text: '%', type: 'percent', class: 'btn-function' },
        { text: '÷', type: 'divide', class: 'btn-operator' },
        
        { text: '7', type: 'number', class: 'btn-number' },
        { text: '8', type: 'number', class: 'btn-number' },
        { text: '9', type: 'number', class: 'btn-number' },
        { text: '×', type: 'multiply', class: 'btn-operator' },
        
        { text: '4', type: 'number', class: 'btn-number' },
        { text: '5', type: 'number', class: 'btn-number' },
        { text: '6', type: 'number', class: 'btn-number' },
        { text: '-', type: 'subtract', class: 'btn-operator' },
        
        { text: '1', type: 'number', class: 'btn-number' },
        { text: '2', type: 'number', class: 'btn-number' },
        { text: '3', type: 'number', class: 'btn-number' },
        { text: '+', type: 'add', class: 'btn-operator' },
        
        { text: '±', type: 'plusminus', class: 'btn-function' },
        { text: '0', type: 'number', class: 'btn-number' },
        { text: '.', type: 'decimal', class: 'btn-function' },
        { text: '=', type: 'equals', class: 'btn-equals' }
    ];
    
    buttonsGrid.innerHTML = '';
    
    buttons.forEach(button => {
        const btn = document.createElement('button');
        btn.textContent = button.text;
        btn.classList.add('btn', button.class);
        btn.dataset.type = button.type;
        btn.dataset.value = button.text;
        
        btn.addEventListener('click', (event) => handleButtonClick(button.type, button.text, event));
        buttonsGrid.appendChild(btn);
    });
}

// ========== معالجة الأزرار ==========
function handleButtonClick(type, value, event) {
    // تأثير الاهتزاز
    if (navigator.vibrate) navigator.vibrate(30);
    
    // تأثير مرئي
    event.target.classList.add('pulse');
    setTimeout(() => event.target.classList.remove('pulse'), 500);
    
    // معالجة الزر
    switch (type) {
        case 'number':
            appendNumber(value);
            break;
        case 'decimal':
            appendDecimal();
            break;
        case 'clear':
            clearCalculator();
            break;
        case 'backspace':
            deleteLastDigit();
            break;
        case 'percent':
            calculatePercentage();
            break;
        case 'plusminus':
            toggleSign();
            break;
        case 'add':
        case 'subtract':
        case 'multiply':
        case 'divide':
            chooseOperation(value);
            break;
        case 'equals':
            compute();
            break;
    }
    
    updateDisplay();
    saveData();
}

// ========== العمليات الحسابية ==========
function appendNumber(number) {
    if (calculator.currentOperand === '0' || calculator.shouldResetScreen) {
        calculator.currentOperand = number;
        calculator.shouldResetScreen = false;
    } else {
        calculator.currentOperand += number;
    }
}

function appendDecimal() {
    if (calculator.shouldResetScreen) {
        calculator.currentOperand = '0.';
        calculator.shouldResetScreen = false;
        return;
    }
    
    if (!calculator.currentOperand.includes('.')) {
        calculator.currentOperand += '.';
    }
}

function chooseOperation(operation) {
    if (calculator.currentOperand === '') return;
    
    if (calculator.previousOperand !== '') {
        compute();
    }
    
    calculator.operation = operation;
    calculator.previousOperand = calculator.currentOperand;
    calculator.currentOperand = '';
}

function compute() {
    let computation;
    const prev = parseFloat(calculator.previousOperand);
    const current = parseFloat(calculator.currentOperand);
    
    if (isNaN(prev) || isNaN(current)) return;
    
    switch (calculator.operation) {
        case '+':
            computation = prev + current;
            break;
        case '-':
            computation = prev - current;
            break;
        case '×':
            computation = prev * current;
            break;
        case '÷':
            computation = current !== 0 ? prev / current : 'Error';
            break;
    }
    
    // حفظ في السجل
    if (computation !== 'Error') {
        saveToHistory(`${prev} ${calculator.operation} ${current} = ${computation}`);
    }
    
    calculator.currentOperand = computation.toString();
    calculator.operation = undefined;
    calculator.previousOperand = '';
    calculator.shouldResetScreen = true;
}

// ========== وظائف مساعدة ==========
function clearCalculator() {
    calculator.currentOperand = '0';
    calculator.previousOperand = '';
    calculator.operation = undefined;
    calculator.shouldResetScreen = false;
}

function deleteLastDigit() {
    if (calculator.currentOperand.length > 1) {
        calculator.currentOperand = calculator.currentOperand.slice(0, -1);
    } else {
        calculator.currentOperand = '0';
    }
}

function calculatePercentage() {
    const current = parseFloat(calculator.currentOperand);
    if (isNaN(current)) return;
    
    calculator.currentOperand = (current / 100).toString();
    saveToHistory(`${current}% = ${calculator.currentOperand}`);
}

function toggleSign() {
    if (calculator.currentOperand.startsWith('-')) {
        calculator.currentOperand = calculator.currentOperand.substring(1);
    } else {
        calculator.currentOperand = '-' + calculator.currentOperand;
    }
}

function updateDisplay() {
    currentDisplay.textContent = formatDisplayNumber(calculator.currentOperand);
    previousOperation.textContent = calculator.previousOperand 
        ? `${calculator.previousOperand} ${calculator.operation || ''}` 
        : '';
    
    // ضبط حجم الخط
    const length = calculator.currentOperand.length;
    currentDisplay.style.fontSize = length > 15 ? '36px' : length > 10 ? '42px' : '56px';
}

function formatDisplayNumber(number) {
    if (number === 'Error') return 'Error';
    if (isNaN(number)) return 'NaN';
    
    const num = parseFloat(number);
    
    if (Math.abs(num) > 999999999999) {
        return num.toExponential(6);
    }
    
    let formatted = num.toString();
    if (!formatted.includes('.') && formatted.length > 3) {
        formatted = formatted.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
    
    return formatted;
}

// ========== التخزين المحلي ==========
function loadPreferences() {
    try {
        const savedTheme = localStorage.getItem('calculatorTheme');
        if (savedTheme === 'dark') {
            calculator.darkMode = true;
            document.documentElement.setAttribute('data-theme', 'dark');
            themeIcon.className = 'fas fa-sun';
            themeStatus.textContent = 'الوضع الليلي';
        }
        
        const savedState = localStorage.getItem('calculatorState');
        if (savedState) {
            const state = JSON.parse(savedState);
            calculator.currentOperand = state.currentOperand || '0';
            calculator.previousOperand = state.previousOperand || '';
            calculator.operation = state.operation;
            calculator.shouldResetScreen = state.shouldResetScreen || false;
        }
    } catch (e) {
        console.log('⚠️ تعذر تحميل التفضيلات:', e);
    }
}

function savePreferences() {
    try {
        localStorage.setItem('calculatorTheme', calculator.darkMode ? 'dark' : 'light');
    } catch (e) {
        console.log('⚠️ تعذر حفظ التفضيلات:', e);
    }
}

function saveData() {
    try {
        localStorage.setItem('calculatorState', JSON.stringify({
            currentOperand: calculator.currentOperand,
            previousOperand: calculator.previousOperand,
            operation: calculator.operation,
            shouldResetScreen: calculator.shouldResetScreen
        }));
    } catch (e) {
        console.log('⚠️ تعذر حفظ البيانات:', e);
    }
}

function saveToHistory(entry) {
    try {
        let history = JSON.parse(localStorage.getItem('calculatorHistory')) || [];
        history.unshift({
            id: Date.now(),
            operation: entry,
            timestamp: new Date().toLocaleString('ar-SA')
        });
        
        if (history.length > 50) history = history.slice(0, 50);
        localStorage.setItem('calculatorHistory', JSON.stringify(history));
    } catch (e) {
        console.log('⚠️ تعذر حفظ السجل:', e);
    }
}

// ========== إشعارات ==========
function showNotification(message) {
    // إنشاء عنصر الإشعار
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: rgba(0,0,0,0.8);
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        z-index: 10000;
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255,255,255,0.2);
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // إزالة الإشعار بعد 3 ثواني
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ========== إعداد الأحداث ==========
function setupEventListeners() {
    // دعم لوحة المفاتيح
    document.addEventListener('keydown', (event) => {
        const key = event.key;
        
        if (['+', '-', '*', '/', 'Enter', '=', '.', 'Escape', 'Backspace', '%'].includes(key)) {
            event.preventDefault();
        }
        
        if (key >= '0' && key <= '9') appendNumber(key);
        else if (key === '.') appendDecimal();
        else if (key === '+') chooseOperation('+');
        else if (key === '-') chooseOperation('-');
        else if (key === '*') chooseOperation('×');
        else if (key === '/') chooseOperation('÷');
        else if (key === 'Enter' || key === '=') compute();
        else if (key === 'Escape' || key === 'Delete') clearCalculator();
        else if (key === 'Backspace') deleteLastDigit();
        else if (key === '%') calculatePercentage();
        
        updateDisplay();
        saveData();
    });
}

// ========== بدء التشغيل ==========
document.addEventListener('DOMContentLoaded', initCalculator);