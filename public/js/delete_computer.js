
// Import the function that displays the loading spinner.
import { setBusy } from '/js/ui.js';

// Get the elements from the HTML document
const deleteModal = document.getElementById('delete-modal');
const confirmButton = document.getElementById('confirm-delete');
const errorBox = document.getElementById('delete-errors');

// Register the events
confirmButton.addEventListener('click', deleteComputer);
deleteModal.addEventListener('hidden.bs.modal', hideErrors);


// Deletes the computer from the server
async function deleteComputer() {

    hideErrors();
    setBusy(confirmButton, true);

    const response = await fetch(confirmButton.dataset.deleteUrl, {
        method: 'POST'
    });

    // Check whether the request was successful
    if (response.ok) {

        // Redirect to the main page
        location.href = '/';
        return;
    }

    // Show an error if the server returned an unsuccessful response
    showErrors(['The computer could not be deleted. Please try again.']);
}


// Shows the errors inside the dialog
function showErrors(errors) {

    const list = errorBox.querySelector('ul');
    list.innerHTML = '';

    for (const error of errors) {

        const item = document.createElement('li');
        item.textContent = error;

        list.appendChild(item);
    }

    errorBox.classList.remove('d-none');

    setBusy(confirmButton, false);
}


// Hides the error messages
function hideErrors() {

    errorBox.classList.add('d-none');
}
