//Variables
let searchQuery = '';  // Store the user's search query
let timeout = null;    // Reset the search query after a short delay

function stopEnterKey(event) {
    if (event.key === 'Enter') {
        event.preventDefault();
    }
}
// Simple character count function for the meassage textbox
function updateCharCount() {
    var textarea = document.getElementById('message');
    var charCount = document.getElementById('charCount');
    charCount.textContent = textarea.value.length + "/250";
}
// Page refresh after inavtivity
let inactivityTime = function () {
    let time;
    let inactivityDuration = 180000; // 3 minutes of inactivity

    // Reset the timer
    function resetTimer() {
        clearTimeout(time);
        time = setTimeout(triggerInactivity, inactivityDuration);
    }

    // Action to perform after inactivity period
    function triggerInactivity() {
        // Redirect to the desired page
        window.location.href = "https://net5056.gaim.ucf.edu/officehours";
    }

    // Event listeners for user activity
    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('mousedown', resetTimer);
    window.addEventListener('keydown', resetTimer);
    window.addEventListener('touchstart', resetTimer);
    window.addEventListener('touchmove', resetTimer);

    // Initialize the timer
    resetTimer();
};
// Search for personnel option by typing
function charSearch(e, selectElement){
    // Ignore special keys like Tab, Shift, Ctrl, etc.
    if (e.key.length === 1 && !e.ctrlKey && !e.altKey) {
        searchQuery += e.key.toLowerCase();  // Build the search query
        
        // Reset the search query after 1 second of inactivity
        clearTimeout(timeout);
        timeout = setTimeout(() => searchQuery = '', 1000);

        // Loop through options and find the first match
        const options = Array.from(selectElement.options);
        const match = options.find(option => 
            option.text.toLowerCase().includes(searchQuery)
        );

        if (match) {
            selectElement.value = match.value;  // Set the matched value
        }

        e.preventDefault();  // Prevent default behavior
    }
}
// Ensure the DOM is fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Char counter and stop enter key
    var textarea = document.getElementById('message');
    textarea.addEventListener('input', updateCharCount);
    textarea.addEventListener('keydown', stopEnterKey);
    // Page refresh
    inactivityTime();
    // Search by typing
    const selectElement = document.getElementById('selectPerson');
    selectElement.addEventListener('keydown', (e) => charSearch(e, selectElement));
});