// OKR Generator JavaScript
document.addEventListener('DOMContentLoaded', function() {
    initializeOKRGenerator();
});

function initializeOKRGenerator() {
    setupModeSelector();
    setupFormValidation();
    setupCharacterCounters();
    setupEventListeners();
    setupToastContainer();
    
    // Set default mode
    switchMode('structured');
}

// Mode Management
function setupModeSelector() {
    const modeBtns = document.querySelectorAll('.mode-btn');
    
    modeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const mode = btn.dataset.mode;
            switchMode(mode);
        });
    });
}

function switchMode(mode) {
    const modeBtns = document.querySelectorAll('.mode-btn');
    const modeContents = document.querySelectorAll('.input-section');
    
    modeBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === mode);
    });
    
    modeContents.forEach(content => {
        content.style.display = content.id === `${mode}-mode` ? 'block' : 'none';
    });
}

// Character Counters
function setupCharacterCounters() {
    const textareas = document.querySelectorAll('textarea');
    
    textareas.forEach(textarea => {
        const charCount = textarea.nextElementSibling;
        if (charCount && charCount.classList.contains('char-count')) {
            updateCharacterCount(textarea, charCount);
            textarea.addEventListener('input', () => {
                updateCharacterCount(textarea, charCount);
            });
        }
    });
}

function updateCharacterCount(textarea, charCountElement) {
    const count = textarea.value.length;
    const maxLength = textarea.getAttribute('maxlength') || 'No limit';
    charCountElement.textContent = maxLength === 'No limit' ? `${count} characters` : `${count}/${maxLength}`;
}

// Event Listeners
function setupEventListeners() {
    // Generate button listeners
    const generateBtns = document.querySelectorAll('.generate-btn');
    generateBtns.forEach(btn => {
        btn.addEventListener('click', handleGenerate);
    });
    
    // Copy and download listeners
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('copy-btn')) {
            copyOKRs();
        } else if (e.target.classList.contains('download-btn')) {
            downloadOKRs();
        } else if (e.target.classList.contains('new-okr-btn')) {
            resetForm();
        }
    });
}

// Form Validation
function setupFormValidation() {
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            handleGenerate(e);
        });
    });
}

// Generate OKRs
async function handleGenerate(e) {
    e.preventDefault();
    
    const button = e.target;
    const mode = document.querySelector('.mode-btn.active').dataset.mode;
    
    try {
        setLoadingState(button, true);
        
        const formData = collectFormData(mode);
        if (!validateFormData(formData, mode)) {
            showToast('Please fill in all required fields', 'error');
            return;
        }
        
        const okrs = generateOKRs(formData, mode);
        displayOKRs(okrs);
        
        // Scroll to output
        document.getElementById('output-section').scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
        
        showToast('OKRs generated successfully!', 'success');
        
    } catch (error) {
        console.error('Error generating OKRs:', error);
        showToast('Error generating OKRs. Please try again.', 'error');
    } finally {
        setLoadingState(button, false);
    }
}

// Collect Form Data
function collectFormData(mode) {
    const data = {
        mode: mode,
        timestamp: new Date().toLocaleString()
    };
    
    if (mode === 'structured') {
        // Organization Context
        data.companyName = getValue('company-name');
        data.timePeriod = getValue('time-period');
        data.year = getValue('year');
        data.department = getValue('department');
        data.strategicContext = getValue('strategic-context');
        
        // Objectives and Key Results
        data.objectives = [];
        
        for (let i = 1; i <= 3; i++) {
            const objective = getValue(`objective-${i}`);
            if (objective) {
                const objData = {
                    number: i,
                    description: objective,
                    keyResults: []
                };
                
                for (let j = 1; j <= 3; j++) {
                    const kr = getValue(`kr-${i}-${j}`);
                    if (kr) {
                        objData.keyResults.push({
                            number: j,
                            description: kr,
                            baseline: getValue(`kr-${i}-${j}-baseline`),
                            target: getValue(`kr-${i}-${j}-target`),
                            unit: getValue(`kr-${i}-${j}-unit`)
                        });
                    }
                }
                
                data.objectives.push(objData);
            }
        }
        
    } else if (mode === 'guided') {
        // Guided Setup mode
        data.teamName = getValue('guided-team-name');
        data.period = getValue('guided-period');
        data.focusArea = getValue('guided-focus-area');
        data.challenge = getValue('guided-challenge');
        data.success = getValue('guided-success');
        data.metrics = getValue('guided-metrics');
        data.constraints = getValue('guided-constraints');
    }
    
    return data;
}

// Helper Functions
function getValue(id) {
    const element = document.getElementById(id);
    return element ? element.value.trim() : '';
}

// Validation
function validateFormData(data, mode) {
    if (mode === 'structured') {
        const requiredFields = ['companyName', 'timePeriod', 'year'];
        const basicFieldsValid = requiredFields.every(field => data[field] && data[field].length > 0);
        
        // Check that we have at least one objective with at least two key results
        const hasValidObjective = data.objectives.length > 0 && 
            data.objectives[0].keyResults.length >= 2;
        
        return basicFieldsValid && hasValidObjective;
    } else if (mode === 'guided') {
        const requiredFields = ['teamName', 'period', 'focusArea', 'challenge', 'success'];
        return requiredFields.every(field => data[field] && data[field].length > 0);
    }
    return false;
}

// Generate OKRs
function generateOKRs(data, mode) {
    if (mode === 'structured') {
        return generateStructuredOKRs(data);
    } else {
        return generateGuidedOKRs(data);
    }
}

function generateStructuredOKRs(data) {
    return {
        title: `${data.companyName} OKRs`,
        period: `${data.timePeriod} ${data.year}`,
        department: data.department,
        context: data.strategicContext,
        objectives: data.objectives.map(obj => ({
            ...obj,
            keyResults: obj.keyResults.map(kr => ({
                ...kr,
                progress: 0, // Default progress
                status: 'Not Started'
            }))
        })),
        summary: generateOKRSummary(data),
        guidelines: getOKRGuidelines()
    };
}

function generateGuidedOKRs(data) {
    const generatedObjectives = generateObjectivesFromGuidedInput(data);
    
    return {
        title: `${data.teamName} OKRs`,
        period: data.period,
        department: '',
        context: `Focus Area: ${data.focusArea}. ${data.challenge}`,
        objectives: generatedObjectives,
        summary: generateGuidedSummary(data, generatedObjectives),
        guidelines: getOKRGuidelines()
    };
}

function generateObjectivesFromGuidedInput(data) {
    const objectives = [];
    
    // Generate objectives based on focus area and inputs
    switch (data.focusArea) {
        case 'Growth':
            objectives.push({
                number: 1,
                description: `Accelerate sustainable revenue growth and market expansion`,
                keyResults: [
                    {
                        number: 1,
                        description: 'Increase monthly recurring revenue',
                        baseline: 'Current MRR',
                        target: getGrowthTarget(data.metrics, 'revenue'),
                        unit: '$',
                        progress: 0,
                        status: 'Not Started'
                    },
                    {
                        number: 2,
                        description: 'Expand customer base in target segments',
                        baseline: 'Current customers',
                        target: getGrowthTarget(data.metrics, 'customers'),
                        unit: '#',
                        progress: 0,
                        status: 'Not Started'
                    },
                    {
                        number: 3,
                        description: 'Improve customer acquisition cost efficiency',
                        baseline: 'Current CAC',
                        target: 'Reduce by 15%',
                        unit: '$',
                        progress: 0,
                        status: 'Not Started'
                    }
                ]
            });
            break;
            
        case 'Product':
            objectives.push({
                number: 1,
                description: `Deliver exceptional product experiences that drive user engagement`,
                keyResults: [
                    {
                        number: 1,
                        description: 'Increase daily active users',
                        baseline: 'Current DAU',
                        target: getGrowthTarget(data.metrics, 'users'),
                        unit: '#',
                        progress: 0,
                        status: 'Not Started'
                    },
                    {
                        number: 2,
                        description: 'Improve user satisfaction score',
                        baseline: 'Current NPS/CSAT',
                        target: '8.5+/10',
                        unit: 'score',
                        progress: 0,
                        status: 'Not Started'
                    },
                    {
                        number: 3,
                        description: 'Reduce critical bug reports',
                        baseline: 'Current monthly bugs',
                        target: 'Reduce by 50%',
                        unit: '#',
                        progress: 0,
                        status: 'Not Started'
                    }
                ]
            });
            break;
            
        case 'Customer':
            objectives.push({
                number: 1,
                description: `Create outstanding customer experiences that drive loyalty and retention`,
                keyResults: [
                    {
                        number: 1,
                        description: 'Improve customer retention rate',
                        baseline: 'Current retention',
                        target: getGrowthTarget(data.metrics, 'retention'),
                        unit: '%',
                        progress: 0,
                        status: 'Not Started'
                    },
                    {
                        number: 2,
                        description: 'Reduce average response time',
                        baseline: 'Current response time',
                        target: '< 2 hours',
                        unit: 'hours',
                        progress: 0,
                        status: 'Not Started'
                    },
                    {
                        number: 3,
                        description: 'Increase Net Promoter Score',
                        baseline: 'Current NPS',
                        target: '50+',
                        unit: 'score',
                        progress: 0,
                        status: 'Not Started'
                    }
                ]
            });
            break;
            
        default:
            objectives.push({
                number: 1,
                description: `Drive operational excellence and achieve strategic goals`,
                keyResults: [
                    {
                        number: 1,
                        description: 'Achieve key performance indicator targets',
                        baseline: 'Current KPI',
                        target: 'Improve by 25%',
                        unit: '%',
                        progress: 0,
                        status: 'Not Started'
                    },
                    {
                        number: 2,
                        description: 'Complete strategic initiative milestones',
                        baseline: '0%',
                        target: '100%',
                        unit: '%',
                        progress: 0,
                        status: 'Not Started'
                    },
                    {
                        number: 3,
                        description: 'Improve team efficiency metrics',
                        baseline: 'Current efficiency',
                        target: 'Increase by 20%',
                        unit: '%',
                        progress: 0,
                        status: 'Not Started'
                    }
                ]
            });
    }
    
    return objectives;
}

function getGrowthTarget(metrics, type) {
    if (!metrics) return 'Increase by 25%';
    
    const metricsLower = metrics.toLowerCase();
    
    if (type === 'revenue' && metricsLower.includes('revenue')) {
        return 'Increase by 30%';
    }
    if (type === 'customers' && (metricsLower.includes('customer') || metricsLower.includes('user'))) {
        return 'Increase by 40%';
    }
    if (type === 'retention' && metricsLower.includes('retention')) {
        return '90%+';
    }
    if (type === 'users' && (metricsLower.includes('user') || metricsLower.includes('dau'))) {
        return 'Increase by 50%';
    }
    
    return 'Increase by 25%';
}

function generateOKRSummary(data) {
    const totalObjectives = data.objectives.length;
    const totalKeyResults = data.objectives.reduce((sum, obj) => sum + obj.keyResults.length, 0);
    
    return {
        totalObjectives,
        totalKeyResults,
        averageKRsPerObjective: Math.round(totalKeyResults / totalObjectives * 10) / 10,
        timeframe: `${data.timePeriod} ${data.year}`
    };
}

function generateGuidedSummary(data, objectives) {
    const totalObjectives = objectives.length;
    const totalKeyResults = objectives.reduce((sum, obj) => sum + obj.keyResults.length, 0);
    
    return {
        totalObjectives,
        totalKeyResults,
        averageKRsPerObjective: Math.round(totalKeyResults / totalObjectives * 10) / 10,
        timeframe: data.period,
        focusArea: data.focusArea
    };
}

function getOKRGuidelines() {
    return [
        'Objectives should be qualitative, inspirational, and time-bound',
        'Key Results should be specific, measurable, and achievable',
        'Aim for 3-5 Key Results per Objective',
        'Track progress regularly (weekly or bi-weekly)',
        'Grade Key Results on a 0.0 to 1.0 scale at the end',
        'Celebrate achievements and learn from missed targets',
        'Align individual OKRs with team and company OKRs',
        'Update and refine OKRs based on changing priorities'
    ];
}

// Display OKRs
function displayOKRs(okrs) {
    const outputSection = document.getElementById('output-section');
    const okrOutput = document.getElementById('okr-output');
    
    let html = `
        <div class="okr-header">
            <h1>${okrs.title}</h1>
            <div class="period">${okrs.period}</div>
            ${okrs.department ? `<div class="context">${okrs.department}</div>` : ''}
            ${okrs.context ? `<div class="context">${okrs.context}</div>` : ''}
        </div>
    `;
    
    // Add summary
    html += `
        <div class="okr-summary">
            <h4>📊 OKR Summary</h4>
            <div class="summary-stats">
                <div class="stat-item">
                    <div class="stat-value">${okrs.summary.totalObjectives}</div>
                    <div class="stat-label">Objectives</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">${okrs.summary.totalKeyResults}</div>
                    <div class="stat-label">Key Results</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">${okrs.summary.averageKRsPerObjective}</div>
                    <div class="stat-label">Avg KRs/Objective</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">${okrs.summary.timeframe}</div>
                    <div class="stat-label">Time Period</div>
                </div>
            </div>
        </div>
    `;
    
    // Add objectives
    okrs.objectives.forEach(objective => {
        html += `
            <div class="objective-card">
                <div class="objective-title">🎯 Objective ${objective.number}</div>
                <div class="objective-description">${objective.description}</div>
                
                <div class="key-results">
                    <h4>📈 Key Results</h4>
                    ${objective.keyResults.map(kr => `
                        <div class="key-result">
                            <div class="kr-description">
                                <strong>KR ${objective.number}.${kr.number}:</strong> ${kr.description}
                            </div>
                            <div class="kr-metrics">
                                ${kr.baseline ? `<div class="kr-metric">Baseline: ${kr.baseline}</div>` : ''}
                                ${kr.target ? `<div class="kr-metric">Target: ${kr.target} ${kr.unit || ''}</div>` : ''}
                                <div class="kr-metric">Progress: ${kr.progress}%</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    });
    
    // Add guidelines
    html += `
        <div class="okr-guidelines">
            <h4>💡 OKR Best Practices</h4>
            <ul>
                ${okrs.guidelines.map(guideline => `<li>${guideline}</li>`).join('')}
            </ul>
        </div>
    `;
    
    okrOutput.innerHTML = html;
    outputSection.style.display = 'block';
}

// Utility Functions
function setLoadingState(button, isLoading) {
    if (isLoading) {
        button.disabled = true;
        button.innerHTML = `
            <div class="btn-loading">
                <div class="spinner"></div>
                Generating OKRs...
            </div>
        `;
    } else {
        button.disabled = false;
        button.innerHTML = button.textContent.includes('Guided') ? 'Generate Guided OKRs' : 'Generate OKRs';
    }
}

function copyOKRs() {
    const okrContent = document.querySelector('.okr-document');
    if (okrContent) {
        const text = okrContent.innerText;
        navigator.clipboard.writeText(text).then(() => {
            showToast('OKRs copied to clipboard!', 'success');
        }).catch(() => {
            showToast('Failed to copy to clipboard', 'error');
        });
    }
}

function downloadOKRs() {
    const okrContent = document.querySelector('.okr-document');
    if (okrContent) {
        const htmlContent = okrContent.innerHTML;
        const fullHtml = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>OKRs Document</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
                    h1, h2, h3, h4 { color: #333; margin-top: 20px; }
                    .okr-header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #ddd; padding-bottom: 20px; }
                    .objective-card { margin-bottom: 25px; padding: 20px; border: 1px solid #ddd; border-radius: 8px; background: #f9f9f9; }
                    .objective-title { font-size: 1.2rem; font-weight: bold; color: #d97706; margin-bottom: 10px; }
                    .objective-description { font-size: 1.1rem; margin-bottom: 15px; font-weight: 500; }
                    .key-result { margin-bottom: 10px; padding: 10px; background: white; border: 1px solid #e5e7eb; border-radius: 4px; }
                    .kr-description { font-weight: 500; margin-bottom: 5px; }
                    .kr-metrics { display: flex; gap: 10px; flex-wrap: wrap; }
                    .kr-metric { background: #e0f2fe; padding: 4px 8px; border-radius: 4px; font-size: 0.9rem; }
                    .summary-stats { display: flex; gap: 15px; margin: 15px 0; }
                    .stat-item { text-align: center; padding: 10px; background: #f3f4f6; border-radius: 4px; }
                    .stat-value { font-size: 1.5rem; font-weight: bold; color: #3b82f6; }
                    .stat-label { font-size: 0.8rem; color: #6b7280; text-transform: uppercase; }
                    .okr-guidelines { background: #f0fdf4; padding: 15px; border-radius: 8px; margin-top: 20px; }
                    .okr-guidelines ul { margin: 10px 0; padding-left: 20px; }
                    .okr-guidelines li { margin-bottom: 5px; }
                </style>
            </head>
            <body>
                ${htmlContent}
            </body>
            </html>
        `;
        
        const blob = new Blob([fullHtml], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'okrs-document.html';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showToast('OKRs downloaded!', 'success');
    }
}

function resetForm() {
    // Reset all forms
    const forms = document.querySelectorAll('form');
    forms.forEach(form => form.reset());
    
    // Reset all input fields
    const inputs = document.querySelectorAll('input, select, textarea');
    inputs.forEach(input => input.value = '');
    
    // Reset character counters
    const charCounts = document.querySelectorAll('.char-count');
    charCounts.forEach(counter => {
        const maxLength = counter.textContent.includes('/') ? counter.textContent.split('/')[1] : '';
        counter.textContent = maxLength ? `0/${maxLength}` : '0 characters';
    });
    
    // Hide output section
    document.getElementById('output-section').style.display = 'none';
    
    // Reset to first mode
    switchMode('structured');
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    showToast('Form reset successfully!', 'success');
}

// Toast Notifications
function setupToastContainer() {
    if (!document.getElementById('toast-container')) {
        const toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        document.body.appendChild(toastContainer);
    }
}

function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    toastContainer.appendChild(toast);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }
    }, 3000);
}
