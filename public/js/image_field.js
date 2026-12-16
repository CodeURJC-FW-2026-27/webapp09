import { showErrorModal } from '/js/ui.js';

// Image field of a form: preview of the selected image, remove buttons and drag and drop.
// Its markup is inside an element with the class "image-field" (see views/Component_form.html)

// Shows the preview of the selected image (or hides it if there is no image selected)
function showImagePreview(imageField) {

    const input = imageField.querySelector('input[type="file"]');
    const preview = imageField.querySelector('.image-preview');

    // "accept" only filters the file dialog, so the type must be checked here too
    if (input.files[0] && !input.files[0].type.startsWith('image/')) {
        input.value = '';
        showErrorModal(['The selected file is not an image.']);
    }

    const file = input.files[0];

    if (file) {
        preview.src = URL.createObjectURL(file);
    }

    preview.classList.toggle('d-none', !file);
    imageField.querySelector('.remove-image').classList.toggle('d-none', !file);
}


// Clears the selected image
function removeSelectedImage(imageField) {

    imageField.querySelector('input[type="file"]').value = '';
    showImagePreview(imageField);
}


// Puts the dropped file in the file input, only if it is a single image
function dropImage(event, imageField) {

    event.preventDefault();

    const files = event.dataTransfer.files;

    if (files.length !== 1) {
        showErrorModal(['Drop a single image file.']);
        return;
    }

    imageField.querySelector('input[type="file"]').files = files;
    showImagePreview(imageField);
}


// Marks the current image to be deleted when the form is saved, and hides it
function removeCurrentImage(button) {

    button.form.elements['removeImage'].value = 'true';
    button.closest('.current-image').classList.add('d-none');
}


// Hides the preview of a form after it has been reset
export function resetImageField(form) {

    showImagePreview(form.querySelector('.image-field'));
}


// Enables the image fields inside a container (it also works for the forms added to it later)
export function setupImageFields(container) {

    container.addEventListener('change', (event) => {
        const imageField = event.target.closest('.image-field');

        if (imageField) {
            showImagePreview(imageField);
        }
    });

    container.addEventListener('click', (event) => {
        const imageField = event.target.closest('.image-field');
        const currentImageButton = event.target.closest('.remove-current-image');

        if (imageField && event.target.closest('.remove-image')) {
            removeSelectedImage(imageField);
        } else if (currentImageButton) {
            removeCurrentImage(currentImageButton);
        }
    });

    // dragover must be cancelled, otherwise the browser does not allow dropping on the area
    container.addEventListener('dragover', (event) => {
        const imageField = event.target.closest('.image-field');

        if (imageField) {
            event.preventDefault();
            imageField.classList.add('border-primary');
        }
    });

    container.addEventListener('dragleave', (event) => {
        event.target.closest('.image-field')?.classList.remove('border-primary');
    });

    container.addEventListener('drop', (event) => {
        const imageField = event.target.closest('.image-field');

        if (imageField) {
            imageField.classList.remove('border-primary');
            dropImage(event, imageField);
        }
    });
}