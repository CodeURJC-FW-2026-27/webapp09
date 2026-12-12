import { setBusy, readErrors } from '/js/ui.js';

// The confirmation dialog is in show_computer.html: this script runs when the user presses "Delete" in it
const deleteModal = document.getElementById('delete-modal');
const confirmButton = document.getElementById('confirm-delete');
const errorBox = document.getElementById('delete-errors');

confirmButton.addEventListener('click', deleteComputer);
deleteModal.addEventListener('hidden.bs.modal', hideErrors);


// Deletes the PC build in the server (AJAX) and goes to the main page if everything went well
async function deleteComputer() {

    hideErrors();
    setBusy(confirmButton, true);

    try {
        const response = await fetch(confirmButton.dataset.deleteUrl, { method: 'POST' });

        if (response.ok) {
            // Success: the spinner stays visible until the browser leaves the page
            location.href = '/';
            return;
        }

        showErrors(await readErrors(response));

    } catch (error) {
        showErrors(['The server could not be reached. Please try again.']);
    }
}


// Shows the errors inside the dialog (it can be closed) and enables the button again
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


function hideErrors() {

    errorBox.classList.add('d-none');
}