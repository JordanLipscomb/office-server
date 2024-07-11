// Simple character count function for the meassage textbox
function updateCharCount() {
    var textarea = document.getElementById('message');
    var charCount = document.getElementById('charCount');
    charCount.textContent = textarea.value.length + "/250";
}
// Ensure the DOM is fully loaded
document.addEventListener('DOMContentLoaded', function() {
    var textarea = document.getElementById('message');
    textarea.addEventListener('input', updateCharCount);
});