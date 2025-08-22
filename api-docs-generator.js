// API Documentation Generator JavaScript
document.addEventListener('DOMContentLoaded', function() {
    initializeAPIDocsGenerator();
});

function initializeAPIDocsGenerator() {
    setupModeSelector();
    setupFormValidation();
    setupCharacterCounters();
    setupEventListeners();
    setupToastContainer();
    
    // Set default mode
    switchMode('comprehensive');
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
    
    // Action button listeners
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('copy-btn')) {
            copyAPIDocumentation();
        } else if (e.target.classList.contains('download-btn')) {
            downloadAPIDocumentation();
        } else if (e.target.classList.contains('export-html-btn')) {
            exportHTMLDocumentation();
        } else if (e.target.classList.contains('new-docs-btn')) {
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

// Generate API Documentation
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
        
        const apiDocs = generateAPIDocumentation(formData, mode);
        displayAPIDocumentation(apiDocs);
        
        // Scroll to output
        document.getElementById('output-section').scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
        
        showToast('API documentation generated successfully!', 'success');
        
    } catch (error) {
        console.error('Error generating API documentation:', error);
        showToast('Error generating API documentation. Please try again.', 'error');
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
    
    if (mode === 'comprehensive') {
        // API Overview
        data.apiName = getValue('api-name');
        data.apiVersion = getValue('api-version');
        data.baseUrl = getValue('base-url');
        data.apiType = getValue('api-type');
        data.apiDescription = getValue('api-description');
        data.contactInfo = getValue('contact-info');
        
        // Authentication
        data.authType = getValue('auth-type');
        data.authDescription = getValue('auth-description');
        data.authHeader = getValue('auth-header');
        data.authFormat = getValue('auth-format');
        
        // Endpoints
        data.endpoints = [];
        for (let i = 1; i <= 3; i++) {
            const method = getValue(`endpoint-${i}-method`);
            const path = getValue(`endpoint-${i}-path`);
            if (method && path) {
                data.endpoints.push({
                    method: method,
                    path: path,
                    description: getValue(`endpoint-${i}-description`),
                    parameters: getValue(`endpoint-${i}-parameters`),
                    response: getValue(`endpoint-${i}-response`)
                });
            }
        }
        
        // Error Handling
        data.errorFormat = getValue('error-format');
        data.commonErrors = getValue('common-errors');
        
        // Rate Limiting
        data.rateLimit = getValue('rate-limit');
        data.rateLimitHeaders = getValue('rate-limit-headers');
        data.rateLimitDescription = getValue('rate-limit-description');
        
        // Code Examples
        data.codeLanguage = getValue('code-language');
        data.codeExample = getValue('code-example');
        
    } else if (mode === 'quick') {
        // Quick Reference mode
        data.apiName = getValue('quick-api-name');
        data.baseUrl = getValue('quick-base-url');
        data.apiDescription = getValue('quick-description');
        data.authType = getValue('quick-auth');
        data.dataFormat = getValue('quick-format');
        data.endpoints = getValue('quick-endpoints');
        data.sampleResponse = getValue('quick-example');
        data.commonErrors = getValue('quick-errors');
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
    if (mode === 'comprehensive') {
        const requiredFields = ['apiName', 'apiVersion', 'baseUrl', 'apiDescription', 'authType'];
        const basicFieldsValid = requiredFields.every(field => data[field] && data[field].length > 0);
        const hasEndpoints = data.endpoints.length > 0;
        return basicFieldsValid && hasEndpoints;
    } else if (mode === 'quick') {
        const requiredFields = ['apiName', 'baseUrl', 'apiDescription', 'authType', 'endpoints'];
        return requiredFields.every(field => data[field] && data[field].length > 0);
    }
    return false;
}

// Generate API Documentation
function generateAPIDocumentation(data, mode) {
    if (mode === 'comprehensive') {
        return generateComprehensiveDocumentation(data);
    } else {
        return generateQuickDocumentation(data);
    }
}

function generateComprehensiveDocumentation(data) {
    return {
        title: data.apiName,
        version: data.apiVersion,
        baseUrl: data.baseUrl,
        description: data.apiDescription,
        contact: data.contactInfo,
        type: data.apiType,
        
        authentication: {
            type: data.authType,
            description: data.authDescription,
            header: data.authHeader,
            format: data.authFormat
        },
        
        endpoints: data.endpoints.map(endpoint => ({
            ...endpoint,
            parameters: parseParameters(endpoint.parameters),
            fullUrl: `${data.baseUrl}${endpoint.path}`
        })),
        
        errorHandling: {
            format: data.errorFormat,
            commonErrors: parseErrorCodes(data.commonErrors)
        },
        
        rateLimiting: {
            limit: data.rateLimit,
            headers: data.rateLimitHeaders,
            description: data.rateLimitDescription
        },
        
        codeExamples: {
            language: data.codeLanguage,
            example: data.codeExample
        },
        
        tableOfContents: generateTableOfContents(data)
    };
}

function generateQuickDocumentation(data) {
    const endpoints = parseQuickEndpoints(data.endpoints);
    
    return {
        title: data.apiName,
        baseUrl: data.baseUrl,
        description: data.apiDescription,
        authType: data.authType,
        dataFormat: data.dataFormat,
        endpoints: endpoints,
        sampleResponse: data.sampleResponse,
        errorCodes: parseErrorCodes(data.commonErrors),
        isQuickMode: true
    };
}

// Parsing Helper Functions
function parseParameters(paramString) {
    if (!paramString) return [];
    
    return paramString.split('\n')
        .filter(line => line.trim())
        .map(line => {
            const parts = line.trim().split(':');
            if (parts.length >= 2) {
                const name = parts[0].trim();
                const description = parts.slice(1).join(':').trim();
                const isRequired = description.toLowerCase().includes('required');
                const type = extractParameterType(name);
                
                return {
                    name: name.replace(/\s*\([^)]*\)/g, ''), // Remove type annotations
                    type: type,
                    description: description,
                    required: isRequired
                };
            }
            return null;
        })
        .filter(param => param !== null);
}

function extractParameterType(paramName) {
    if (paramName.includes('(query)')) return 'query';
    if (paramName.includes('(path)')) return 'path';
    if (paramName.includes('(body)')) return 'body';
    if (paramName.includes('(header)')) return 'header';
    return 'query'; // default
}

function parseErrorCodes(errorString) {
    if (!errorString) return [];
    
    return errorString.split('\n')
        .filter(line => line.trim())
        .map(line => {
            const match = line.trim().match(/^(\d+)[:\-\s]+(.+)$/);
            if (match) {
                return {
                    code: match[1],
                    description: match[2].trim()
                };
            }
            return { code: '400', description: line.trim() };
        });
}

function parseQuickEndpoints(endpointsString) {
    if (!endpointsString) return [];
    
    return endpointsString.split('\n')
        .filter(line => line.trim())
        .map(line => {
            const match = line.trim().match(/^(GET|POST|PUT|PATCH|DELETE)\s+([^\s]+)\s*-?\s*(.*)$/i);
            if (match) {
                return {
                    method: match[1].toUpperCase(),
                    path: match[2],
                    description: match[3] || 'No description provided'
                };
            }
            return null;
        })
        .filter(endpoint => endpoint !== null);
}

function generateTableOfContents(data) {
    const toc = [
        { title: 'Authentication', anchor: 'authentication' },
        { title: 'Endpoints', anchor: 'endpoints' }
    ];
    
    if (data.errorFormat || data.commonErrors) {
        toc.push({ title: 'Error Handling', anchor: 'error-handling' });
    }
    
    if (data.rateLimit) {
        toc.push({ title: 'Rate Limiting', anchor: 'rate-limiting' });
    }
    
    if (data.codeExample) {
        toc.push({ title: 'Code Examples', anchor: 'code-examples' });
    }
    
    return toc;
}

// Display API Documentation
function displayAPIDocumentation(apiDocs) {
    const outputSection = document.getElementById('output-section');
    const apiOutput = document.getElementById('api-output');
    
    let html = '';
    
    if (apiDocs.isQuickMode) {
        html = generateQuickHTML(apiDocs);
    } else {
        html = generateComprehensiveHTML(apiDocs);
    }
    
    apiOutput.innerHTML = html;
    outputSection.style.display = 'block';
    
    // Initialize syntax highlighting if Prism is available
    if (typeof Prism !== 'undefined') {
        Prism.highlightAll();
    }
}

function generateComprehensiveHTML(apiDocs) {
    return `
        <div class="api-header">
            <h1>${apiDocs.title}</h1>
            <div class="version">Version ${apiDocs.version}</div>
            <div class="base-url">${apiDocs.baseUrl}</div>
            <div class="description">${apiDocs.description}</div>
            ${apiDocs.contact ? `<div class="contact">Contact: ${apiDocs.contact}</div>` : ''}
        </div>
        
        ${generateTableOfContentsHTML(apiDocs.tableOfContents)}
        ${generateAuthenticationHTML(apiDocs.authentication)}
        ${generateEndpointsHTML(apiDocs.endpoints)}
        ${generateErrorHandlingHTML(apiDocs.errorHandling)}
        ${generateRateLimitingHTML(apiDocs.rateLimiting)}
        ${generateCodeExamplesHTML(apiDocs.codeExamples)}
    `;
}

function generateQuickHTML(apiDocs) {
    return `
        <div class="api-header">
            <h1>${apiDocs.title}</h1>
            <div class="base-url">${apiDocs.baseUrl}</div>
            <div class="description">${apiDocs.description}</div>
        </div>
        
        <div class="api-section" id="quick-overview">
            <h3>📋 Quick Overview</h3>
            <p><strong>Authentication:</strong> ${apiDocs.authType}</p>
            <p><strong>Data Format:</strong> ${apiDocs.dataFormat}</p>
        </div>
        
        ${generateQuickEndpointsHTML(apiDocs.endpoints, apiDocs.baseUrl)}
        
        ${apiDocs.sampleResponse ? `
        <div class="api-section" id="sample-response">
            <h3>📄 Sample Response</h3>
            <div class="code-block">
                <pre><code class="language-json">${apiDocs.sampleResponse}</code></pre>
            </div>
        </div>
        ` : ''}
        
        ${apiDocs.errorCodes.length > 0 ? `
        <div class="api-section" id="error-codes">
            <h3>⚠️ Error Codes</h3>
            <div class="error-codes">
                ${apiDocs.errorCodes.map(error => `
                    <div class="error-item">
                        <div class="error-code">${error.code}</div>
                        <div class="error-description">${error.description}</div>
                    </div>
                `).join('')}
            </div>
        </div>
        ` : ''}
    `;
}

function generateTableOfContentsHTML(toc) {
    if (!toc || toc.length === 0) return '';
    
    return `
        <div class="toc">
            <h4>📑 Table of Contents</h4>
            <ul>
                ${toc.map(item => `<li><a href="#${item.anchor}">${item.title}</a></li>`).join('')}
            </ul>
        </div>
    `;
}

function generateAuthenticationHTML(auth) {
    if (!auth || !auth.type) return '';
    
    return `
        <div class="api-section" id="authentication">
            <h3>🔐 Authentication</h3>
            <div class="auth-info">
                <div class="auth-type">${auth.type}</div>
                ${auth.description ? `<p>${auth.description}</p>` : ''}
                ${auth.header && auth.format ? `
                    <div class="auth-example">
                        ${auth.header}: ${auth.format}
                    </div>
                ` : ''}
            </div>
        </div>
    `;
}

function generateEndpointsHTML(endpoints) {
    if (!endpoints || endpoints.length === 0) return '';
    
    return `
        <div class="api-section" id="endpoints">
            <h3>🔗 API Endpoints</h3>
            ${endpoints.map(endpoint => `
                <div class="endpoint-card">
                    <div class="endpoint-header">
                        <span class="http-method method-${endpoint.method.toLowerCase()}">${endpoint.method}</span>
                        <span class="endpoint-path">${endpoint.path}</span>
                    </div>
                    <div class="endpoint-description">${endpoint.description}</div>
                    
                    ${endpoint.parameters.length > 0 ? `
                        <div class="parameters-section">
                            <h4>Parameters</h4>
                            <div class="parameters-list">
                                ${endpoint.parameters.map(param => `
                                    <div class="parameter">
                                        <span class="param-name">${param.name}</span>
                                        <span class="param-type">(${param.type})</span>
                                        ${param.required ? '<span class="param-required">*required</span>' : ''}
                                        <div class="param-description">${param.description}</div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    ` : ''}
                    
                    ${endpoint.response ? `
                        <div class="response-example">
                            <div class="response-header">Response Example:</div>
                            <div class="code-block">
                                <pre><code class="language-json">${endpoint.response}</code></pre>
                            </div>
                        </div>
                    ` : ''}
                </div>
            `).join('')}
        </div>
    `;
}

function generateQuickEndpointsHTML(endpoints, baseUrl) {
    if (!endpoints || endpoints.length === 0) return '';
    
    return `
        <div class="api-section" id="endpoints">
            <h3>🔗 Endpoints</h3>
            ${endpoints.map(endpoint => `
                <div class="endpoint-card">
                    <div class="endpoint-header">
                        <span class="http-method method-${endpoint.method.toLowerCase()}">${endpoint.method}</span>
                        <span class="endpoint-path">${endpoint.path}</span>
                    </div>
                    <div class="endpoint-description">${endpoint.description}</div>
                    <div class="auth-example">${baseUrl}${endpoint.path}</div>
                </div>
            `).join('')}
        </div>
    `;
}

function generateErrorHandlingHTML(errorHandling) {
    if (!errorHandling || (!errorHandling.format && !errorHandling.commonErrors.length)) return '';
    
    return `
        <div class="api-section" id="error-handling">
            <h3>⚠️ Error Handling</h3>
            
            ${errorHandling.format ? `
                <h4>Error Response Format</h4>
                <div class="code-block">
                    <pre><code class="language-json">${errorHandling.format}</code></pre>
                </div>
            ` : ''}
            
            ${errorHandling.commonErrors.length > 0 ? `
                <h4>Common Error Codes</h4>
                <div class="error-codes">
                    ${errorHandling.commonErrors.map(error => `
                        <div class="error-item">
                            <div class="error-code">${error.code}</div>
                            <div class="error-description">${error.description}</div>
                        </div>
                    `).join('')}
                </div>
            ` : ''}
        </div>
    `;
}

function generateRateLimitingHTML(rateLimiting) {
    if (!rateLimiting || !rateLimiting.limit) return '';
    
    return `
        <div class="api-section" id="rate-limiting">
            <h3>🚦 Rate Limiting</h3>
            <div class="rate-limit-info">
                <div class="rate-limit-value">${rateLimiting.limit}</div>
                ${rateLimiting.description ? `<p>${rateLimiting.description}</p>` : ''}
                ${rateLimiting.headers ? `
                    <h4>Rate Limit Headers</h4>
                    <div class="code-block">
                        <pre><code>${rateLimiting.headers}</code></pre>
                    </div>
                ` : ''}
            </div>
        </div>
    `;
}

function generateCodeExamplesHTML(codeExamples) {
    if (!codeExamples || !codeExamples.example) return '';
    
    return `
        <div class="api-section" id="code-examples">
            <h3>💻 Code Examples</h3>
            <h4>${getLanguageName(codeExamples.language)} Example</h4>
            <div class="code-block">
                <pre><code class="language-${codeExamples.language}">${codeExamples.example}</code></pre>
            </div>
        </div>
    `;
}

function getLanguageName(lang) {
    const languages = {
        'javascript': 'JavaScript',
        'python': 'Python',
        'curl': 'cURL',
        'php': 'PHP',
        'ruby': 'Ruby',
        'java': 'Java',
        'csharp': 'C#'
    };
    return languages[lang] || lang;
}

// Utility Functions
function setLoadingState(button, isLoading) {
    if (isLoading) {
        button.disabled = true;
        button.innerHTML = `
            <div class="btn-loading">
                <div class="spinner"></div>
                Generating Documentation...
            </div>
        `;
    } else {
        button.disabled = false;
        button.innerHTML = button.textContent.includes('Quick') ? 'Generate Quick Reference' : 'Generate API Documentation';
    }
}

function copyAPIDocumentation() {
    const apiContent = document.querySelector('.api-document');
    if (apiContent) {
        const text = apiContent.innerText;
        navigator.clipboard.writeText(text).then(() => {
            showToast('API documentation copied to clipboard!', 'success');
        }).catch(() => {
            showToast('Failed to copy to clipboard', 'error');
        });
    }
}

function downloadAPIDocumentation() {
    const apiContent = document.querySelector('.api-document');
    if (apiContent) {
        const text = apiContent.innerText;
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'api-documentation.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showToast('API documentation downloaded!', 'success');
    }
}

function exportHTMLDocumentation() {
    const apiContent = document.querySelector('.api-document');
    if (apiContent) {
        const htmlContent = apiContent.innerHTML;
        const fullHtml = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>API Documentation</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; background: #f9f9f9; }
                    h1, h2, h3, h4 { color: #333; margin-top: 20px; }
                    .api-header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #ddd; padding-bottom: 20px; }
                    .api-header h1 { color: #2563eb; font-size: 2.5rem; }
                    .version { color: #22c55e; font-size: 1.1rem; margin: 10px 0; }
                    .base-url { background: #f3f4f6; padding: 8px 16px; border-radius: 6px; font-family: monospace; }
                    .endpoint-card { margin-bottom: 25px; padding: 20px; border: 1px solid #ddd; border-radius: 8px; background: white; }
                    .endpoint-header { display: flex; align-items: center; gap: 10px; margin-bottom: 15px; }
                    .http-method { padding: 4px 8px; border-radius: 4px; font-weight: bold; text-transform: uppercase; color: white; }
                    .method-get { background: #22c55e; }
                    .method-post { background: #3b82f6; }
                    .method-put { background: #f59e0b; }
                    .method-patch { background: #8b5cf6; }
                    .method-delete { background: #ef4444; }
                    .endpoint-path { font-family: monospace; font-weight: bold; color: #059669; }
                    .code-block { background: #1e293b; color: #e2e8f0; padding: 20px; border-radius: 8px; margin: 15px 0; overflow-x: auto; }
                    .code-block pre { margin: 0; font-family: monospace; }
                    .parameters-list { background: #f8fafc; padding: 15px; border-radius: 8px; margin: 10px 0; }
                    .parameter { margin-bottom: 10px; padding-bottom: 10px; border-bottom: 1px solid #e5e7eb; }
                    .param-name { font-family: monospace; font-weight: bold; color: #059669; }
                    .param-type { color: #3b82f6; font-size: 0.9rem; }
                    .param-required { color: #ef4444; font-size: 0.9rem; }
                    .error-codes { background: #fef2f2; padding: 15px; border-radius: 8px; border: 1px solid #fecaca; }
                    .error-item { display: flex; gap: 10px; margin-bottom: 8px; }
                    .error-code { font-family: monospace; font-weight: bold; color: #dc2626; min-width: 40px; }
                    .auth-info { background: #eff6ff; padding: 20px; border-radius: 8px; margin: 15px 0; }
                    .auth-type { font-size: 1.2rem; font-weight: bold; color: #2563eb; margin-bottom: 10px; }
                    .auth-example { background: #1e293b; color: #22c55e; padding: 10px; border-radius: 4px; font-family: monospace; }
                    .toc { background: #f8fafc; padding: 20px; border-radius: 8px; margin-bottom: 25px; }
                    .toc ul { list-style: none; padding: 0; }
                    .toc li { margin-bottom: 8px; }
                    .toc a { color: #2563eb; text-decoration: none; }
                    .toc a:hover { text-decoration: underline; }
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
        a.download = 'api-documentation.html';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showToast('HTML documentation exported!', 'success');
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
    switchMode('comprehensive');
    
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
