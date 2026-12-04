import express from 'express';
import multer from 'multer';
import fs from 'node:fs/promises';

import * as board from './board.js';

const router = express.Router();
export default router;

const upload = multer({ dest: board.UPLOADS_FOLDER })

// Available categories for the form (value is what the form stores in the database)
const FORM_CATEGORIES = ['High End', 'Low End', 'Modern Computer'];

// Available component types for the component form
const COMPONENT_TYPES = [
    'CPU', 'GPU', 'Motherboard', 'RAM',
    'Storage', 'Power supply', 'Case', 'Cooler'
];

// Deletes an uploaded image from the uploads folder (does nothing if there is no filename)
async function removeUpload(filename) {

    if (filename) {
        await fs.rm(board.UPLOADS_FOLDER + '/' + filename, { force: true });
    }
}

// Shows the error page with a list of errors, a back button and a link to the next page
function showError(res, errors, backUrl, backText) {

    res.status(400).render('error', { errors, backUrl, backText });
}

// Shows a confirmation page with a message and a link to the next page
function showMessage(res, title, message, nextUrl, nextText) {

    res.render('message', { title, message, nextUrl, nextText });
}

// minimum and maximum length of the description field
const MIN_DESCRIPTION = 20;
const MAX_DESCRIPTION = 500;

// A date is valid if it is not empty and can be parsed
function isValidDate(date) {

    return Boolean(date) && !Number.isNaN(Date.parse(date));
}

// Checks the form data and returns a list of errors (empty if everything is fine)
async function validateComputer(data, currentId = null) {

    const errors = [];
    const name = data.name?.trim();
    const price = Number(data.price);
    const description = data.description?.trim();

    if (!name) {
        errors.push('El nombre es obligatorio.');
    } else {
        // The name must start with a capital letter
        if (!/^[A-ZÁÉÍÓÚÑ]/.test(name)) {
            errors.push('El nombre debe empezar por mayúscula.');
        }
        // The name cannot match another PC build's name
        const existing = await board.getComputerByName(name);
        if (existing && existing._id.toString() !== currentId) {
            errors.push('Ya existe un ordenador con ese nombre.');
        }
    }

    if (!data.company?.trim()) {
        errors.push('La compañía es obligatoria.');
    }

    if (data.category && !FORM_CATEGORIES.includes(data.category)) {
        errors.push('La categoría no es válida.');
    }

    if (!isValidDate(data.date)) {
        errors.push('La fecha no es válida.');
    }

    if (!data.price?.trim() || !Number.isFinite(price) || price < 0 || price > 10000) {
        errors.push('El precio debe ser un número entre 0 y 10000.');
    }

    if (!description || description.length < MIN_DESCRIPTION || description.length > MAX_DESCRIPTION) {
        errors.push(`La descripción debe tener entre ${MIN_DESCRIPTION} y ${MAX_DESCRIPTION} caracteres.`);
    }

    return errors;
}

// Number of PC builds shown on each page of the main page
const COMPUTERS_PER_PAGE = 6;

// Categories offered as filter buttons (same values as the form)
const CATEGORIES = FORM_CATEGORIES.map(name => ({ value: name, label: name }));

// Builds a main page URL keeping the current search and category
function buildUrl({ search, category, page }) {

    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category) params.set('category', category);
    if (page > 1) params.set('page', page);

    const query = params.toString();
    return query ? '/?' + query : '/';
}

// Saves a PC build: serves both for creating (without id) and editing (with id)
async function saveComputer(req, res) {

    const id = req.params.id;
    const isEdit = Boolean(id);
    const formUrl = isEdit ? `/computer/${id}/edit` : '/computer/new';

    // We validate the data and, if there are errors, we delete the uploaded image (if any) and show the error page
    const errors = await validateComputer(req.body, id);

    if (errors.length > 0) {
        await removeUpload(req.file?.filename);
        return showError(res, errors, formUrl, 'Volver al formulario');
    }

    const { company, date, price, category } = req.body;

    // Fields to save in the database (trimmed and converted to the correct type)
    // "used" comes from a checkbox: it is only sent when it is checked
    const fields = {
        name: req.body.name.trim(),
        company: company.trim(),
        date: date.trim(),
        price: Number(price),
        description: req.body.description.trim(),
        used: Boolean(req.body.used),
        ...(category && { category })
    };

    // Creating a new PC build
    if (!isEdit) {
        if (req.file) fields.imageFilename = req.file.filename;

        const result = await board.addComputer(fields);

        return showMessage(res, 'Ordenador creado', 'El ordenador ha sido creado correctamente.',
            `/computer/${result.insertedId}`, 'Ver el ordenador');
    }

    // Editing an existing PC build
    const oldComputer = await board.getComputer(id);

    if (!oldComputer) {
        await removeUpload(req.file?.filename);
        return showError(res, ['El ordenador no existe.'], '/', 'Ir a la página principal');
    }

    // If a new image is uploaded, replace the previous one; otherwise, keep the current image
    if (req.file) {
        fields.imageFilename = req.file.filename;
        await removeUpload(oldComputer.imageFilename);
    }

    await board.updateComputer(id, fields);

    showMessage(res, 'Ordenador actualizado', 'El ordenador ha sido actualizado correctamente.',
        `/computer/${id}`, 'Volver al ordenador');
}

router.get('/', async (req, res) => {

    // Query parameters are optional; ignore anything that is not plain text
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';

    const total = await board.countComputers({ search, category });
    const totalPages = Math.max(1, Math.ceil(total / COMPUTERS_PER_PAGE));

    // Keep the requested page inside the valid range
    const requested = parseInt(req.query.page, 10);
    const page = Number.isInteger(requested) ? Math.min(Math.max(requested, 1), totalPages) : 1;

    const computers = await board.getComputersPage({
        search,
        category,
        skip: (page - 1) * COMPUTERS_PER_PAGE,
        limit: COMPUTERS_PER_PAGE
    });

    // One link per page, with the current one marked
    const pages = [];
    for (let number = 1; number <= totalPages; number++) {
        pages.push({
            number,
            url: buildUrl({ search, category, page: number }),
            current: number === page
        });
    }

    // Category buttons: changing the category always goes back to page 1
    const categories = CATEGORIES.map(c => ({
        label: c.label,
        url: buildUrl({ search, category: c.value }),
        active: c.value.toLowerCase() === category.toLowerCase()
    }));

    res.render('index', {
        computers,
        search,
        category,
        categories,
        allCategoriesUrl: buildUrl({ search }),
        allCategoriesActive: !category,
        filtered: Boolean(search || category),
        pages,
        showPagination: totalPages > 1,
        hasPrevious: page > 1,
        previousUrl: buildUrl({ search, category, page: page - 1 }),
        hasNext: page < totalPages,
        nextUrl: buildUrl({ search, category, page: page + 1 })
    });
});

// new PC build form
router.get('/computer/new', (req, res) => {

    renderForm(res, 'New PC Build', '/computer/new', {}, '/');
});

// create a new PC build
router.post('/computer/new', upload.single('image'), saveComputer);

router.get('/computer/:id', async (req, res) => {

    const computer = await board.getComputer(req.params.id);

    if (!computer) {
        return showError(res, ['El ordenador no existe.'], '/', 'Ir a la página principal');
    }

    const components = await board.getComponentsByComputer(req.params.id);
    const detailUrl = `/computer/${req.params.id}`;

    res.render('show_computer', {
        computer,
        components,
        componentForm: componentFormData(`${detailUrl}/component/new`, {}, detailUrl)
    });
});

// Edit form, filled with the current values of the PC build
router.get('/computer/:id/edit', async (req, res) => {

    const computer = await board.getComputer(req.params.id);

    if (!computer) {
        return showError(res, ['El ordenador no existe.'], '/', 'Ir a la página principal');
    }

    renderForm(res, 'Edit PC Build', `/computer/${req.params.id}/edit`, computer, `/computer/${req.params.id}`);
});

// Save the edited PC build
router.post('/computer/:id/edit', upload.single('image'), saveComputer);

router.post('/computer/:id/delete', async (req, res) => {

    const computer = await board.deleteComputer(req.params.id);

    if (!computer) {
        return showError(res, ['El ordenador no existe.'], '/', 'Ir a la página principal');
    }

    // if the PC build had an image, we also delete the file from uploads
    await removeUpload(computer.imageFilename);

    // If the PC build had components, we delete them and their images as well
    const oldComponents = await board.deleteComponentsByComputer(req.params.id);
    for (const component of oldComponents) {
        await removeUpload(component.imageFilename);
    }

    showMessage(res, 'Ordenador eliminado', 'El ordenador ha sido eliminado correctamente.', '/', 'Ir a la página principal');
});

// Renders the form for creating or editing a PC build, with the current values filled in
function renderForm(res, formTitle, action, computer, cancelUrl) {

    const categories = FORM_CATEGORIES.map(name => ({ name, selected: name === computer.category }));

    res.render('computer_form', { formTitle, action, computer, categories, cancelUrl, isEdit: Boolean(computer._id) });
}

router.get('/computer/:id/image', async (req, res) => {

    const computer = await board.getComputer(req.params.id);

    if (!computer?.imageFilename) {
        return showError(res, ['El ordenador no tiene imagen.'], `/computer/${req.params.id}`, 'Volver al ordenador');
    }

    res.download(board.UPLOADS_FOLDER + '/' + computer.imageFilename);
});

// ---------- Components (secondary entity of each PC build) ----------

// Data needed by the component form (shared by the "new component" and the "edit component" pages)
function componentFormData(action, component, cancelUrl) {

    const types = COMPONENT_TYPES.map(name => ({ name, selected: name === component.type }));

    return { action, component, types, cancelUrl, isEdit: Boolean(component._id) };
}

const MIN_COMPONENT_DESCRIPTION = 10;
const MAX_COMPONENT_DESCRIPTION = 1000;
const MAX_COMPONENT_MODEL = 100;
const MAX_COMPONENT_PRICE = 5000;

// Checks the component data and returns a list of errors (empty if everything is fine)
async function validateComponent(data, computerId, currentId = null) {

    const errors = [];
    const price = Number(data.price);
    const type = data.type?.trim();
    const model = data.model?.trim();
    const description = data.description?.trim();

    if (!type || COMPONENT_TYPES.indexOf(type) === -1) {
        errors.push('El tipo de componente no es válido.');
    } else {
        // The type cannot match another component of the same PC build
        const existing = await board.getComponentByType(computerId, type);
        if (existing && existing._id.toString() !== currentId) {
            errors.push('Este ordenador ya tiene un componente de ese tipo.');
        }
    }

    if (!model) {
        errors.push('El modelo es obligatorio.');
    } else if (model.length > MAX_COMPONENT_MODEL) {
        errors.push(`El modelo no puede tener más de ${MAX_COMPONENT_MODEL} caracteres.`);
    }

    if (!data.price?.trim() || isNaN(price) || price < 0 || price > MAX_COMPONENT_PRICE) {
        errors.push(`El precio debe ser un número entre 0 y ${MAX_COMPONENT_PRICE}.`);
    }

    if (!description || description.length < MIN_COMPONENT_DESCRIPTION || description.length > MAX_COMPONENT_DESCRIPTION) {
        errors.push(`La descripción debe tener entre ${MIN_COMPONENT_DESCRIPTION} y ${MAX_COMPONENT_DESCRIPTION} caracteres.`);
    }

    return errors;
}

// Saves a component: serves both for creating (without componentId) and editing (with componentId)
async function saveComponent(req, res) {

    const { id: computerId, componentId } = req.params;
    const isEdit = Boolean(componentId);
    const detailUrl = `/computer/${computerId}`;
    // The form for creating is in the PC build detail page; the one for editing is on its own page
    const formUrl = isEdit ? `${detailUrl}/component/${componentId}/edit` : detailUrl;

    const computer = await board.getComputer(computerId);
    const oldComponent = isEdit ? await board.getComponent(componentId) : null;

    // The PC build must exist and, when editing, the component must belong to that PC build
    if (!computer || (isEdit && oldComponent?.computerId.toString() !== computerId)) {
        await removeUpload(req.file?.filename);
        return showError(res, ['El ordenador o el componente no existe.'], '/', 'Ir a la página principal');
    }

    const errors = await validateComponent(req.body, computerId, componentId);

    if (errors.length > 0) {
        await removeUpload(req.file?.filename);
        return showError(res, errors, formUrl, 'Volver al formulario');
    }

    const fields = {
        type: req.body.type.trim(),
        model: req.body.model.trim(),
        price: Number(req.body.price),
        description: req.body.description.trim()
    };

    // If a new image is uploaded, it replaces the previous one; otherwise, the current image is kept
    if (req.file) {
        fields.imageFilename = req.file.filename;
    }

    if (isEdit) {
        await board.updateComponent(componentId, fields);

        if (req.file) {
            await removeUpload(oldComponent.imageFilename);
        }

        return showMessage(res, 'Componente actualizado', 'El componente ha sido actualizado correctamente.',
            detailUrl, 'Volver al ordenador');
    }

    await board.addComponent({ ...fields, computerId: computer._id });

    showMessage(res, 'Componente creado', 'El componente ha sido creado correctamente.', detailUrl, 'Volver al ordenador');
}

// Create a new component for the PC build
router.post('/computer/:id/component/new', upload.single('image'), saveComponent);

router.post('/computer/:id/component/:componentId/delete', async (req, res) => {

    const detailUrl = `/computer/${req.params.id}`;
    const component = await board.getComponent(req.params.componentId);

    if (!component || component.computerId.toString() !== req.params.id) {
        return showError(res, ['El componente no existe.'], detailUrl, 'Volver al ordenador');
    }

    await board.deleteComponent(req.params.componentId);

    // If the component had an image, we also delete the file from uploads
    await removeUpload(component.imageFilename);

    showMessage(res, 'Componente eliminado', 'El componente ha sido eliminado correctamente.', detailUrl, 'Volver al ordenador');
});

// Edit form, filled with the current values of the component
router.get('/computer/:id/component/:componentId/edit', async (req, res) => {

    const component = await board.getComponent(req.params.componentId);

    if (!component || component.computerId.toString() !== req.params.id) {
        return showError(res, ['El componente no existe.'], '/', 'Ir a la página principal');
    }

    const detailUrl = `/computer/${req.params.id}`;

    res.render('edit_component', {
        componentForm: componentFormData(`${detailUrl}/component/${component._id}/edit`, component, detailUrl)
    });
});

// Save the edited component
router.post('/computer/:id/component/:componentId/edit', upload.single('image'), saveComponent);

router.get('/computer/:id/component/:componentId/image', async (req, res) => {

    const component = await board.getComponent(req.params.componentId);

    if (!component || component.computerId.toString() !== req.params.id || !component.imageFilename) {
        return showError(res, ['El componente no tiene imagen.'], `/computer/${req.params.id}`, 'Volver al ordenador');
    }

    res.download(board.UPLOADS_FOLDER + '/' + component.imageFilename);
});
