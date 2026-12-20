
// Reusable UI helpers shared by all the pages.
// The dialog markup is in views/modal.html.

// Opens the generic dialog.
// The callback receives true if the user confirmed it, false otherwise.
function openDialog({ title, messages, confirmText, confirmClass = 'btn-primary', showCancel }, callback) {

    const element = document.getElementById('ui-modal');
    const confirmButton = document.getElementById('ui-modal-confirm');
    const cancelButton = document.getElementById('ui-modal-cancel');

    // Set dialog title
    element.querySelector('#ui-modal-title').textContent = title;

    // Create the list of messages
    const list = document.createElement('ul');
    list.className = 'mb-0';

    for (const message of messages) {
        const item = document.createElement('li');
        item.textContent = message;
        list.appendChild(item);
    }

    // Insert the messages into the dialog
    const body = element.querySelector('#ui-modal-body');
    body.innerHTML = '';
    body.appendChild(list);

    // Configure dialog buttons
    confirmButton.textContent = confirmText;
    confirmButton.className = `btn ${confirmClass}`;
    cancelButton.classList.toggle('d-none', !showCancel);

    const modal = bootstrap.Modal.getOrCreateInstance(element);

    let confirmed = false;

    // Function executed when the user confirms
    function confirmAction() {
        confirmed = true;
        modal.hide();
    }

    // Function executed when the dialog is closed
    function closeAction() {
        confirmButton.removeEventListener('click', confirmAction);

        callback(confirmed);
    }

    // Register event listeners
    confirmButton.addEventListener('click', confirmAction);
    element.addEventListener('hidden.bs.modal', closeAction, { once: true });

    // Display the dialog
    modal.show();
}


// Shows a dialog with a list of errors
export function showErrorModal(errors, title = 'Error') {

    openDialog({
        title: title,
        messages: errors,
        confirmText: 'Close',
        confirmClass: 'btn-secondary',
        showCancel: false
    }, function() {});

}


// Shows an informative message
export function showMessageModal(message, title = 'Done') {

    openDialog({
        title: title,
        messages: [message],
        confirmText: 'OK',
        showCancel: false
    }, function() {});

}


// Asks the user for confirmation
// The callback receives true if the user accepts, false otherwise
export function confirmModal(message, callback, { title = 'Are you sure?', confirmText = 'Accept' } = {}) {

    openDialog({
        title: title,
        messages: [message],
        confirmText: confirmText,
        confirmClass: 'btn-danger',
        showCancel: true
    }, callback);

}


// Disables a button and displays a spinner while a request is running
export function setBusy(button, busy) {

    let spinner = button.querySelector('.spinner-border');

    if (!spinner) {
        spinner = document.createElement('span');
        spinner.className = 'spinner-border spinner-border-sm me-2';
        spinner.setAttribute('role', 'status');
        spinner.setAttribute('aria-hidden', 'true');
        button.prepend(spinner);
    }

    spinner.classList.toggle('d-none', !busy);
    button.disabled = busy;

}


// Sends a request to the server. Returns the JSON answer, or null after showing the errors in a dialog
export async function sendRequest(url, options, errorTitle) {

    const response = await fetch(url, options);
    const isJson = response.headers.get('content-type')?.includes('application/json');

    if (response.ok && isJson) {
        return await response.json();
    }

    // The errors of the server come in JSON; any other answer is an unexpected error
    const body = isJson ? await response.json() : null;
    showErrorModal(body?.errors ?? ['Unexpected server error. Please try again.'], errorTitle);

    return null;
}
