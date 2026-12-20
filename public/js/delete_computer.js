import { setBusy, confirmModal, sendRequest } from '/js/ui.js';

const deleteButton = document.getElementById('delete-computer');

deleteButton.addEventListener('click', askConfirmation);


// Asks the user for confirmation before deleting the PC build
function askConfirmation() {

    confirmModal('This PC build and all its components will be deleted. This cannot be undone.',
        deleteComputer, { title: 'Delete PC build', confirmText: 'Delete' });
}


// Deletes the PC build in the server (AJAX); if it works, goes to the main page
async function deleteComputer(confirmed) {

    if (!confirmed) return;

    setBusy(deleteButton, true);

    const result = await sendRequest(deleteButton.dataset.deleteUrl, { method: 'POST' },
        'The PC build could not be deleted');

    if (result) {
        location.href = '/';
        return;
    }

    setBusy(deleteButton, false);
}
