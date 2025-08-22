// Simple test to check if JavaScript is loading
console.log('JavaScript file loaded successfully!');

// Test button functionality
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, setting up test...');
    
    const generateBtn = document.getElementById('generate-btn');
    const form = document.getElementById('work-item-form');
    
    console.log('Generate button found:', !!generateBtn);
    console.log('Form found:', !!form);
    
    if (generateBtn && form) {
        // Simple button click test
        generateBtn.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Button clicked!');
            alert('Button is working! JavaScript is loaded correctly.');
        });
        
        // Form submit test
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            console.log('Form submitted!');
            alert('Form submission is working!');
        });
        
        console.log('Event listeners added successfully');
    } else {
        console.error('Could not find required elements!');
        alert('Error: Could not find form or button elements');
    }
});
