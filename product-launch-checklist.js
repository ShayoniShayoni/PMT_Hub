// Product Launch Checklist JavaScript
document.addEventListener('DOMContentLoaded', function() {
    initializeLaunchChecklist();
});

function initializeLaunchChecklist() {
    setupTypeSelector();
    setupCheckboxListeners();
    setupActionButtons();
    setupToastContainer();
    setupFormListeners();
    loadSavedProgress();
    updateAllProgress();
    
    // Set default type
    switchType('comprehensive');
}

// Type Management
function setupTypeSelector() {
    const typeBtns = document.querySelectorAll('.type-btn');
    
    typeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const type = btn.dataset.type;
            switchType(type);
        });
    });
}

function switchType(type) {
    const typeBtns = document.querySelectorAll('.type-btn');
    
    typeBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.type === type);
    });
    
    // Update checklist based on type
    updateChecklistForType(type);
    updateAllProgress();
}

function updateChecklistForType(type) {
    const allItems = document.querySelectorAll('.checklist-item');
    
    allItems.forEach(item => {
        item.style.display = 'block'; // Show all items by default
    });
    
    if (type === 'feature') {
        // Hide some items not relevant for feature launches
        hideItemsForFeatureLaunch();
    } else if (type === 'beta') {
        // Hide some items not relevant for beta launches
        hideItemsForBetaLaunch();
    }
}

function hideItemsForFeatureLaunch() {
    const itemsToHide = [
        'legal-1', 'legal-2', 'legal-3', 'legal-4', // Most legal items
        'mkt-2', 'mkt-6', // Press release and influencer outreach
        'infra-3', 'infra-4', 'infra-5' // Some infrastructure items
    ];
    
    itemsToHide.forEach(id => {
        const item = document.getElementById(id)?.closest('.checklist-item');
        if (item) item.style.display = 'none';
    });
}

function hideItemsForBetaLaunch() {
    const itemsToHide = [
        'mkt-2', 'mkt-3', 'mkt-4', 'mkt-5', 'mkt-6', // Most marketing items
        'legal-3', 'legal-4', // Some legal items
        'launch-4', 'launch-5', 'launch-6', // Marketing launch activities
        'comm-3', 'comm-4' // External communications
    ];
    
    itemsToHide.forEach(id => {
        const item = document.getElementById(id)?.closest('.checklist-item');
        if (item) item.style.display = 'none';
    });
}

// Checkbox Management
function setupCheckboxListeners() {
    const checkboxes = document.querySelectorAll('.checklist-item input[type="checkbox"]');
    
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', handleCheckboxChange);
    });
}

function handleCheckboxChange(e) {
    const checkbox = e.target;
    const item = checkbox.closest('.checklist-item');
    
    // Update item appearance
    if (checkbox.checked) {
        item.classList.add('completed');
        showToast('Task completed! ✓', 'success');
    } else {
        item.classList.remove('completed');
        showToast('Task marked as incomplete', 'info');
    }
    
    // Update progress
    updateAllProgress();
    
    // Save progress
    saveProgress();
    
    // Check for phase completion
    checkPhaseCompletion();
}

// Progress Calculation
function updateAllProgress() {
    updatePhaseProgress('pre-launch-section');
    updatePhaseProgress('launch-section');
    updatePhaseProgress('post-launch-section');
    updateOverallProgress();
    updateProgressSummary();
}

function updatePhaseProgress(phaseId) {
    const phaseSection = document.getElementById(phaseId);
    const visibleCheckboxes = phaseSection.querySelectorAll('.checklist-item:not([style*="display: none"]) input[type="checkbox"]');
    const checkedBoxes = phaseSection.querySelectorAll('.checklist-item:not([style*="display: none"]) input[type="checkbox"]:checked');
    
    const total = visibleCheckboxes.length;
    const completed = checkedBoxes.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    // Update progress bar
    const progressText = phaseSection.querySelector('.progress-text');
    const progressFill = phaseSection.querySelector('.progress-fill');
    
    if (progressText) progressText.textContent = `${percentage}% Complete`;
    if (progressFill) progressFill.style.width = `${percentage}%`;
    
    // Update phase status
    updatePhaseStatus(phaseSection, percentage);
}

function updatePhaseStatus(phaseSection, percentage) {
    phaseSection.classList.remove('completed', 'in-progress');
    
    if (percentage === 100) {
        phaseSection.classList.add('completed');
    } else if (percentage > 0) {
        phaseSection.classList.add('in-progress');
    }
}

function updateOverallProgress() {
    const allVisibleCheckboxes = document.querySelectorAll('.checklist-item:not([style*="display: none"]) input[type="checkbox"]');
    const allCheckedBoxes = document.querySelectorAll('.checklist-item:not([style*="display: none"]) input[type="checkbox"]:checked');
    
    const total = allVisibleCheckboxes.length;
    const completed = allCheckedBoxes.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    document.getElementById('overall-progress').textContent = `${percentage}%`;
}

function updateProgressSummary() {
    const allVisibleCheckboxes = document.querySelectorAll('.checklist-item:not([style*="display: none"]) input[type="checkbox"]');
    const allCheckedBoxes = document.querySelectorAll('.checklist-item:not([style*="display: none"]) input[type="checkbox"]:checked');
    const highPriorityUnchecked = document.querySelectorAll('.checklist-item:not([style*="display: none"])[data-priority="high"] input[type="checkbox"]:not(:checked)');
    
    const total = allVisibleCheckboxes.length;
    const completed = allCheckedBoxes.length;
    const remaining = total - completed;
    const highPriorityRemaining = highPriorityUnchecked.length;
    
    document.getElementById('total-completed').textContent = completed;
    document.getElementById('total-remaining').textContent = remaining;
    document.getElementById('high-priority-remaining').textContent = highPriorityRemaining;
}

function checkPhaseCompletion() {
    const phases = ['pre-launch-section', 'launch-section', 'post-launch-section'];
    
    phases.forEach(phaseId => {
        const phaseSection = document.getElementById(phaseId);
        const visibleCheckboxes = phaseSection.querySelectorAll('.checklist-item:not([style*="display: none"]) input[type="checkbox"]');
        const checkedBoxes = phaseSection.querySelectorAll('.checklist-item:not([style*="display: none"]) input[type="checkbox"]:checked');
        
        if (visibleCheckboxes.length > 0 && checkedBoxes.length === visibleCheckboxes.length) {
            const phaseName = phaseSection.querySelector('h2').textContent.trim();
            showToast(`🎉 ${phaseName} completed!`, 'success');
        }
    });
}

// Form Management
function setupFormListeners() {
    const inputs = document.querySelectorAll('#product-name, #launch-date, #launch-type, #target-audience, #launch-goals');
    
    inputs.forEach(input => {
        input.addEventListener('change', saveProgress);
        input.addEventListener('input', saveProgress);
    });
}

// Action Buttons
function setupActionButtons() {
    document.querySelector('.export-btn').addEventListener('click', exportChecklist);
    document.querySelector('.progress-btn').addEventListener('click', generateProgressReport);
    document.querySelector('.reset-btn').addEventListener('click', resetChecklist);
    document.querySelector('.save-btn').addEventListener('click', saveProgressManually);
}

function exportChecklist() {
    const launchInfo = getLaunchInfo();
    const checklistData = getChecklistData();
    
    const exportData = {
        launchInfo: launchInfo,
        phases: checklistData,
        exportDate: new Date().toLocaleString(),
        overallProgress: document.getElementById('overall-progress').textContent
    };
    
    const content = generateChecklistText(exportData);
    downloadFile(content, `${launchInfo.productName || 'product'}-launch-checklist.txt`, 'text/plain');
    
    showToast('Checklist exported successfully!', 'success');
}

function generateProgressReport() {
    const launchInfo = getLaunchInfo();
    const progressData = getProgressData();
    
    const reportContent = generateProgressReportHTML(launchInfo, progressData);
    downloadFile(reportContent, `${launchInfo.productName || 'product'}-progress-report.html`, 'text/html');
    
    showToast('Progress report generated!', 'success');
}

function resetChecklist() {
    if (confirm('Are you sure you want to reset all progress? This action cannot be undone.')) {
        // Uncheck all checkboxes
        const checkboxes = document.querySelectorAll('.checklist-item input[type="checkbox"]');
        checkboxes.forEach(checkbox => {
            checkbox.checked = false;
            checkbox.closest('.checklist-item').classList.remove('completed');
        });
        
        // Clear form fields
        document.getElementById('product-name').value = '';
        document.getElementById('launch-date').value = '';
        document.getElementById('launch-type').value = '';
        document.getElementById('target-audience').value = '';
        document.getElementById('launch-goals').value = '';
        
        // Update progress
        updateAllProgress();
        
        // Clear saved data
        localStorage.removeItem('launchChecklistProgress');
        
        showToast('Checklist reset successfully!', 'success');
    }
}

function saveProgressManually() {
    saveProgress();
    showToast('Progress saved!', 'success');
}

// Data Collection
function getLaunchInfo() {
    return {
        productName: document.getElementById('product-name').value,
        launchDate: document.getElementById('launch-date').value,
        launchType: document.getElementById('launch-type').value,
        targetAudience: document.getElementById('target-audience').value,
        launchGoals: document.getElementById('launch-goals').value
    };
}

function getChecklistData() {
    const phases = [];
    const phaseElements = document.querySelectorAll('.phase-section');
    
    phaseElements.forEach(phase => {
        const phaseName = phase.querySelector('h2').textContent.trim();
        const categories = [];
        
        const categoryElements = phase.querySelectorAll('.category-section');
        categoryElements.forEach(category => {
            const categoryName = category.querySelector('h3').textContent.trim();
            const items = [];
            
            const itemElements = category.querySelectorAll('.checklist-item:not([style*="display: none"])');
            itemElements.forEach(item => {
                const checkbox = item.querySelector('input[type="checkbox"]');
                const label = item.querySelector('.item-text').textContent;
                const priority = item.dataset.priority;
                
                items.push({
                    text: label,
                    completed: checkbox.checked,
                    priority: priority
                });
            });
            
            categories.push({
                name: categoryName,
                items: items
            });
        });
        
        phases.push({
            name: phaseName,
            categories: categories
        });
    });
    
    return phases;
}

function getProgressData() {
    const phases = ['pre-launch-section', 'launch-section', 'post-launch-section'];
    const progressData = [];
    
    phases.forEach(phaseId => {
        const phaseSection = document.getElementById(phaseId);
        const phaseName = phaseSection.querySelector('h2').textContent.trim();
        const visibleCheckboxes = phaseSection.querySelectorAll('.checklist-item:not([style*="display: none"]) input[type="checkbox"]');
        const checkedBoxes = phaseSection.querySelectorAll('.checklist-item:not([style*="display: none"]) input[type="checkbox"]:checked');
        const highPriorityItems = phaseSection.querySelectorAll('.checklist-item:not([style*="display: none"])[data-priority="high"] input[type="checkbox"]');
        const highPriorityCompleted = phaseSection.querySelectorAll('.checklist-item:not([style*="display: none"])[data-priority="high"] input[type="checkbox"]:checked');
        
        const total = visibleCheckboxes.length;
        const completed = checkedBoxes.length;
        const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
        const highPriorityPercentage = highPriorityItems.length > 0 ? Math.round((highPriorityCompleted.length / highPriorityItems.length) * 100) : 0;
        
        progressData.push({
            name: phaseName,
            total: total,
            completed: completed,
            percentage: percentage,
            highPriorityTotal: highPriorityItems.length,
            highPriorityCompleted: highPriorityCompleted.length,
            highPriorityPercentage: highPriorityPercentage
        });
    });
    
    return progressData;
}

// Export Functions
function generateChecklistText(data) {
    let content = '';
    
    content += `PRODUCT LAUNCH CHECKLIST\n`;
    content += `${'='.repeat(50)}\n\n`;
    
    content += `LAUNCH INFORMATION:\n`;
    content += `Product/Feature: ${data.launchInfo.productName || 'Not specified'}\n`;
    content += `Launch Date: ${data.launchInfo.launchDate || 'Not specified'}\n`;
    content += `Launch Type: ${data.launchInfo.launchType || 'Not specified'}\n`;
    content += `Target Audience: ${data.launchInfo.targetAudience || 'Not specified'}\n`;
    content += `Launch Goals: ${data.launchInfo.launchGoals || 'Not specified'}\n\n`;
    
    content += `OVERALL PROGRESS: ${data.overallProgress}\n`;
    content += `Export Date: ${data.exportDate}\n\n`;
    
    data.phases.forEach(phase => {
        content += `${phase.name.toUpperCase()}\n`;
        content += `${'-'.repeat(phase.name.length)}\n\n`;
        
        phase.categories.forEach(category => {
            content += `${category.name}\n`;
            
            category.items.forEach(item => {
                const status = item.completed ? '[✓]' : '[ ]';
                const priority = item.priority ? `[${item.priority.toUpperCase()}]` : '';
                content += `${status} ${item.text} ${priority}\n`;
            });
            
            content += '\n';
        });
        
        content += '\n';
    });
    
    return content;
}

function generateProgressReportHTML(launchInfo, progressData) {
    const overallProgress = document.getElementById('overall-progress').textContent;
    const totalCompleted = document.getElementById('total-completed').textContent;
    const totalRemaining = document.getElementById('total-remaining').textContent;
    const highPriorityRemaining = document.getElementById('high-priority-remaining').textContent;
    
    return `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Product Launch Progress Report</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
                h1 { color: #2563eb; border-bottom: 2px solid #ddd; padding-bottom: 10px; }
                h2 { color: #1f2937; margin-top: 30px; }
                .info-section { background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0; }
                .progress-bar { width: 100%; height: 20px; background: #e5e7eb; border-radius: 10px; margin: 10px 0; }
                .progress-fill { height: 100%; background: #22c55e; border-radius: 10px; }
                .stats { display: flex; gap: 20px; margin: 20px 0; }
                .stat-card { background: #f3f4f6; padding: 15px; border-radius: 8px; text-align: center; flex: 1; }
                .stat-number { font-size: 2rem; font-weight: bold; color: #2563eb; }
                .phase-section { margin: 30px 0; padding: 20px; border: 1px solid #d1d5db; border-radius: 8px; }
                .high-priority { color: #dc2626; font-weight: bold; }
                .medium-priority { color: #f59e0b; font-weight: bold; }
                .low-priority { color: #2563eb; font-weight: bold; }
            </style>
        </head>
        <body>
            <h1>Product Launch Progress Report</h1>
            
            <div class="info-section">
                <h2>Launch Information</h2>
                <p><strong>Product/Feature:</strong> ${launchInfo.productName || 'Not specified'}</p>
                <p><strong>Launch Date:</strong> ${launchInfo.launchDate || 'Not specified'}</p>
                <p><strong>Launch Type:</strong> ${launchInfo.launchType || 'Not specified'}</p>
                <p><strong>Target Audience:</strong> ${launchInfo.targetAudience || 'Not specified'}</p>
                <p><strong>Launch Goals:</strong> ${launchInfo.launchGoals || 'Not specified'}</p>
                <p><strong>Report Generated:</strong> ${new Date().toLocaleString()}</p>
            </div>
            
            <h2>Overall Progress: ${overallProgress}</h2>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${overallProgress}"></div>
            </div>
            
            <div class="stats">
                <div class="stat-card">
                    <div class="stat-number">${totalCompleted}</div>
                    <div>Tasks Completed</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">${totalRemaining}</div>
                    <div>Tasks Remaining</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">${highPriorityRemaining}</div>
                    <div>High Priority Remaining</div>
                </div>
            </div>
            
            <h2>Phase Progress</h2>
            ${progressData.map(phase => `
                <div class="phase-section">
                    <h3>${phase.name}</h3>
                    <p><strong>Progress:</strong> ${phase.completed}/${phase.total} tasks (${phase.percentage}%)</p>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${phase.percentage}%"></div>
                    </div>
                    <p><strong>High Priority:</strong> ${phase.highPriorityCompleted}/${phase.highPriorityTotal} tasks (${phase.highPriorityPercentage}%)</p>
                </div>
            `).join('')}
            
        </body>
        </html>
    `;
}

function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Local Storage
function saveProgress() {
    const progressData = {
        launchInfo: getLaunchInfo(),
        checklist: getChecklistState(),
        lastSaved: new Date().toISOString()
    };
    
    localStorage.setItem('launchChecklistProgress', JSON.stringify(progressData));
}

function loadSavedProgress() {
    const savedData = localStorage.getItem('launchChecklistProgress');
    
    if (savedData) {
        try {
            const progressData = JSON.parse(savedData);
            
            // Restore launch info
            if (progressData.launchInfo) {
                document.getElementById('product-name').value = progressData.launchInfo.productName || '';
                document.getElementById('launch-date').value = progressData.launchInfo.launchDate || '';
                document.getElementById('launch-type').value = progressData.launchInfo.launchType || '';
                document.getElementById('target-audience').value = progressData.launchInfo.targetAudience || '';
                document.getElementById('launch-goals').value = progressData.launchInfo.launchGoals || '';
            }
            
            // Restore checklist state
            if (progressData.checklist) {
                Object.keys(progressData.checklist).forEach(id => {
                    const checkbox = document.getElementById(id);
                    if (checkbox) {
                        checkbox.checked = progressData.checklist[id];
                        if (checkbox.checked) {
                            checkbox.closest('.checklist-item').classList.add('completed');
                        }
                    }
                });
            }
            
            showToast('Previous progress loaded', 'info');
        } catch (error) {
            console.error('Error loading saved progress:', error);
        }
    }
}

function getChecklistState() {
    const checkboxes = document.querySelectorAll('.checklist-item input[type="checkbox"]');
    const state = {};
    
    checkboxes.forEach(checkbox => {
        state[checkbox.id] = checkbox.checked;
    });
    
    return state;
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

// Utility Functions
function updateCategoryProgress() {
    const categories = document.querySelectorAll('.category-section');
    
    categories.forEach(category => {
        const checkboxes = category.querySelectorAll('.checklist-item:not([style*="display: none"]) input[type="checkbox"]');
        const checkedBoxes = category.querySelectorAll('.checklist-item:not([style*="display: none"]) input[type="checkbox"]:checked');
        
        if (checkboxes.length > 0 && checkedBoxes.length === checkboxes.length) {
            category.classList.add('completed');
        } else {
            category.classList.remove('completed');
        }
    });
}
