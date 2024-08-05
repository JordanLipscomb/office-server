// Simple character count function for the meassage textbox
function updateCharCount() {
    var textarea = document.getElementById('message');
    var charCount = document.getElementById('charCount');
    charCount.textContent = textarea.value.length + "/250";
}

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
        window.location.href = "https://perforce.gaim.ucf.edu/officehours";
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

// Ensure the DOM is fully loaded
document.addEventListener('DOMContentLoaded', function() {
    var textarea = document.getElementById('message');
    textarea.addEventListener('input', updateCharCount);
    inactivityTime();
});