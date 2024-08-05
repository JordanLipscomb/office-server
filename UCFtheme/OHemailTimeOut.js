// Function to redirect to another page after a specified time
function redirectToPage() {
    // Set the timer for 1 minute (60000 milliseconds)
    setTimeout(function() {
        // Redirect to the desired page
        window.location.href = "https://perforce.gaim.ucf.edu/officehours";
    }, 30000);
}
// Ensure the DOM is fully loaded
document.addEventListener('DOMContentLoaded', function() {
    redirectToPage();
});