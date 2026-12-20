// Reusable helpers to validate forms. The errors are shown below each field with the Bootstrap classes.
// A validator receives the value of a field and returns an error message ('' if the value is valid).

// Shows (or clears) the error below a field
export function showFieldError(field, message) {

    const feedback = field.parentElement.querySelector('.invalid-feedback');
    feedback.textContent = message;

    field.classList.toggle('is-invalid', message !== '');
    field.classList.toggle('is-valid', message === '');
}


// Validates one field with its validator (found by the name of the field). Returns true if it is valid
export function validateField(field, validators) {

    const message = validators[field.name](field.value);
    showFieldError(field, message);

    return message === '';
}


// Validates all the fields (all of them, so every error is shown). Returns true if the form is valid
export function validateForm(form, validators) {

    let valid = true;

    for (const name of Object.keys(validators)) {
        if (!validateField(form.elements[name], validators)) {
            valid = false;
        }
    }
    return valid;
}


// Removes the marks and the messages of the validation
export function clearValidation(form) {

    for (const field of form.querySelectorAll('.is-valid, .is-invalid')) {
        showFieldError(field, '');
        field.classList.remove('is-valid');
    }
}


// Asks the server if the value of a field is available (name, type...). Returns true only if it is
export async function checkAvailability(field, url, params) {

    const value = field.value;

    const response = await fetch(`${url}?${new URLSearchParams(params)}`);
    const result = await response.json();

    // Ignore the answer if the user has changed the value while waiting for the server
    if (field.value !== value) {
        return false;
    }

    showFieldError(field, result.message);

    return result.valid;
}