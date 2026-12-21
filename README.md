# PC Parts Catalog

**Web Fundamentals · 2nd year, Software Engineering · Academic year 2026–2027**

PC Parts Catalog is a web application to browse and manage computer builds and the hardware components that make them up. Users can search computers by name, filter them by category, browse the catalog with infinite scroll, and create, edit and delete both computers and components, including their images.

Built with **Node.js**, **Express**, **Mustache** templates, **Bootstrap 5**, **MongoDB** and client-side **JavaScript** (AJAX with `fetch`).

## Table of contents

1. [Team](#team)
2. [Functionality](#functionality)
3. [Practice 1 — HTML and CSS layout](#practice-1--html-and-css-layout)
4. [Practice 2 — Node.js and MongoDB](#practice-2--nodejs-and-mongodb)
   - [Execution instructions](#execution-instructions)
   - [Sample data and images](#sample-data-and-images)
   - [Application screenshots](#application-screenshots)
   - [Demo video](#demo-video)
   - [Team participation](#team-participation)
5. [Practice 3 — User experience with JavaScript](#practice-3--user-experience-with-javascript)
   - [Execution instructions](#execution-instructions-1)
   - [User experience improvements](#user-experience-improvements)
   - [Routes](#routes)
   - [Validation rules](#validation-rules)
   - [Project structure and file descriptions](#project-structure-and-file-descriptions)
   - [Demo script](#demo-script)
   - [Demo video](#demo-video-1)
   - [Team participation](#team-participation-1)
6. [License](#license)

## Team

| Name | University email | GitHub |
| --- | --- | --- |
| **Pablo Montes Gilete** | [p.montes.2025@alumnos.urjc.es](mailto:p.montes.2025@alumnos.urjc.es) | [pMOGI134](https://github.com/pMOGI134) |
| **Yoel Alejandro Adán González** | [ya.adan.2025@alumnos.urjc.es](mailto:ya.adan.2025@alumnos.urjc.es) | [yoelaleadan-wq](https://github.com/yoelaleadan-wq) |
| **Alvaro Pastrana Lopez** | [a.pastrana.2025@alumnos.urjc.es](mailto:a.pastrana.2025@alumnos.urjc.es) | [pastranalvaro30-png](https://github.com/pastranalvaro30-png) |

Repository: <https://github.com/CodeURJC-FW-2026-27/webapp09>

## Functionality

### Entities

The application manages two entities stored in MongoDB.

**Computer** (main entity) represents a complete computer build.

| Attribute | Description |
| --- | --- |
| `name` | Name of the computer. Unique (case-insensitive) and starts with an uppercase letter |
| `company` | Manufacturer |
| `category` | `High End`, `Modern Computer` or `Low End` |
| `date` | Release date |
| `price` | Price in euros (0 to 10000) |
| `used` | Whether the computer is second-hand |
| `description` | Description of the computer (20 to 500 characters) |
| `imageFilename` | Image of the computer (uploaded from the browser, optional) |

**Component** (secondary entity) is a hardware part that belongs to one computer.

| Attribute | Description |
| --- | --- |
| `type` | `CPU`, `GPU`, `Motherboard`, `RAM`, `Storage`, `Power supply`, `Case` or `Cooler`. A computer cannot have two components of the same type |
| `model` | Model name (up to 100 characters) |
| `price` | Price in euros (0 to 5000) |
| `description` | Description of the component (10 to 1000 characters) |
| `imageFilename` | Image of the component (uploaded from the browser, optional) |
| `computerId` | Reference to the computer it belongs to |

Each computer can have many components (**one-to-many**). Deleting a computer also deletes its components and their images.

### Images

Both computers and components can have an image. Images are uploaded from the browser, stored in the `uploads/` folder and served by the application. When an item is edited without selecting a new image, its previous image is kept; it can also be removed explicitly.

### Search and categorization

- **Search:** the text box of the navigation bar returns the computers whose name contains the typed text (case-insensitive).
- **Categorization:** the buttons of the main page filter the computers by category. Search and category can be combined.
- **Infinite scroll:** the catalog loads 6 computers at a time while the user scrolls down.

Search, category and page size are applied in the database query, not in memory.

## Practice 1 — HTML and CSS layout

Static layout of the main page, the detail page and the new-element page, built with HTML, CSS and Bootstrap.

### Contributions

| Member | Contributions |
| --- | --- |
| **Pablo Montes Gilete** | Structure of `index.html`, Bootstrap integration and general structure of the site |
| **Yoel Alejandro Adán González** | Creation of `details.html` and fixes to `Style.css` |
| **Alvaro Pastrana Lopez** | Creation of `create.html`, descriptions and photos of `index.html`, and design of the header and footer |

### Most relevant commits

**Pablo Montes Gilete**

- [`4703624`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/4703624ef1dcd1c8011cf4c450d8266ddf701779) — Creation of the index.html
- [`4066ba6`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/4066ba6d874f0847faaeefc2acb7383a9d4c6bb3) — Added search bar
- [`295ce02`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/295ce02cef85f80d5d45276310f42b70fc763028) — Added icon and some photos
- [`7f09139`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/7f09139baa02075837b34adc252ccc563c1b1a46) — Added the Bootstrap design

**Yoel Alejandro Adán González**

- [`e080fdc`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/e080fdca97f84c66572ab6896ef6c75efe48235e) — Creation of the details.html
- [`7c16fe6`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/7c16fe66f39907008ae4ae3cd78935cf7d154d52) — Add "View Details" links for each PC and create a new HTML file to create a PC
- [`e897baa`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/e897baa954feb75c88d026fd8742f55e5d4c7b87) — Modified the structure of the divs, created images of the first PC
- [`22f01c5`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/22f01c5583056d52d2798e1a0889e624a8232b20) — Enhance details page with component cards

**Alvaro Pastrana Lopez**

- [`ddd86c6`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/ddd86c65d63b893ffa977e723d4db0b23810919f) — Added PC descriptions
- [`0951881`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/09518818507e6646f93209d06474df7346c2ecfe) — Creation of the create.html
- [`9cdb552`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/9cdb55244c51db15ed8357c50962148b9a2ae74f) — Remade the whole create page
- [`ba1583e`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/ba1583e2c40160ed35ac9ac07a65fbb7fe300f58) — Fixed the footer on create

### Screenshots

<img width="720" alt="Practice 1: main page" src="https://github.com/user-attachments/assets/61ffa42c-a9fa-45bc-8359-48da10760d8a" />
<img width="720" alt="Practice 1: main page, grid" src="https://github.com/user-attachments/assets/0079595f-551f-49f8-b5e8-021dd9bf25b5" />
<img width="720" alt="Practice 1: detail page" src="https://github.com/user-attachments/assets/3df77e66-47ab-45a4-9bee-6acdb1bbc3d0" />
<img width="720" alt="Practice 1: detail page, components" src="https://github.com/user-attachments/assets/91fe6b3f-1d75-4cfd-a53b-690d4a4c781e" />
<img width="720" alt="Practice 1: new computer page" src="https://github.com/user-attachments/assets/3c7f74b3-00aa-4cae-8378-a4b1b72b38e5" />
<img width="720" alt="Practice 1: new computer page, form" src="https://github.com/user-attachments/assets/511190b5-b33b-4c58-8fd7-7a60cf7f4d37" />
<img width="720" alt="Practice 1: responsive layout" src="https://github.com/user-attachments/assets/09334f83-2f08-433f-adf9-afe2eabe85bc" />
<img width="720" alt="Practice 1: footer" src="https://github.com/user-attachments/assets/e2d55761-4b43-4878-a466-c08889cad2cd" />

## Practice 2 — Node.js and MongoDB

The application became fully functional on the server side: data lives in MongoDB, images in `uploads/`, and pages are rendered with Mustache templates that share a common header and footer through partials. Forms were sent with a regular page reload, and the results of the operations were shown in full confirmation and error pages.

### Execution instructions

See [Practice 3 — Execution instructions](#execution-instructions-1): the steps are the same.

### Sample data and images

When the application starts, it:

1. Creates the `uploads/` folder if it does not exist.
2. Copies each sample image from `data/uploads/` to `uploads/`, falling back to `public/images/` when it is not in `data/uploads/`.
3. If the `computers` collection is empty, inserts the sample computers from `data/data.json` and their components from `data/ComponentsData.json`.

If the database already contains computers, nothing is inserted. The sample data has 20 computers and 52 components. Since the catalog loads 6 computers at a time, it fills 4 pages.

`uploads/` is not stored in Git, and neither is `node_modules/`. Both are listed in `.gitignore`.

To start again from the sample data, stop the application, drop the `board` database (for example with `mongosh board --eval "db.dropDatabase()"`), delete the contents of `uploads/` and start the application again.

### Application screenshots

**Main page: search and category filter**

![Main page: search bar, category filter and result counter](public/images/search-filter.png)

![Main page: computer cards](public/images/catalog.png)

**Computer detail page with its components**

![Computer detail page with its components](public/images/computer-detail.png)

**Create and edit forms**

![Create computer form](public/images/computer-form.png)

![Component form](public/images/component-form.png)

**Confirmation pages (Practice 2 behavior)**

![Confirmation after creating a computer](public/images/confirmation.png)

![Confirmation after deleting a computer](public/images/deletion-confirmation.png)

### Demo video

[▶ Watch the Practice 2 demo on YouTube](https://youtu.be/Gp89TCgJCcU)

### Team participation

#### Pablo Montes Gilete

- [`cbc5642`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/cbc5642) — "12 AM fixes": upgraded the path for computers and components.
- [`7f09139`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/7f09139baa02075837b34adc252ccc563c1b1a46) — "Bootstrap and new UI"
- [`9bc8cef`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/9bc8cef) — "feat: update seed data and implement image handling…"

#### Yoel Alejandro Adán González

- [`1c14ef3`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/1c14ef3aa6072f84e4a5e349d3ee757ac823bef3)
- [`f7ea9d8`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/f7ea9d846ca9c9511c48b8a888aefb896a028ed2) — Update package-lock.json to add dotenv and update dependencies
- [`797b536`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/797b536cafd63b57f122c57cc159c8cb46e7435c) — Update stylesheet and icon links for consistency across HTML files (Linux)

#### Alvaro Pastrana Lopez

- [`c575705`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/c575705) — "Cambios": integrated most of the new catalog structure, routes, database, tests, views, and migrations.
- [`1c14ef3`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/1c14ef3aa6072f84e4a5e349d3ee757ac823bef3) — "Add initial project files…": added the main application logic, database connection, and initial server configuration.
- [`797b536`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/797b536cafd63b57f122c57cc159c8cb46e7435c) — "Update stylesheet and icon links…": improved visual consistency by correctly linking stylesheets and icons across all pages.

## Practice 3 — User experience with JavaScript

The client side was improved with JavaScript so that the user does not have to leave the page to create, edit or delete elements, and so that errors are reported in a clear way. The browser talks to the server with AJAX (`fetch`), and the server answers with JSON (or with HTML fragments rendered with the same Mustache templates).

### Execution instructions

**Requirements**

| Tool | Version |
| --- | --- |
| [Node.js](https://nodejs.org/) | 18 or newer |
| [MongoDB Community Server](https://www.mongodb.com/try/download/community) | Running on `localhost:27017` |
| [Git](https://git-scm.com/) | Any recent version |

**1. Download the code**

```sh
git clone https://github.com/CodeURJC-FW-2026-27/webapp09.git
cd webapp09
```

**2. Install the dependencies**

```sh
npm install
```

**3. Start MongoDB** in a separate terminal and leave it running (skip this step if MongoDB is already running as a service).

Windows (PowerShell):

```powershell
New-Item -ItemType Directory -Force mongo-data
mongod --dbpath .\mongo-data
```

macOS or Linux:

```sh
mkdir -p mongo-data
mongod --dbpath ./mongo-data
```

**4. Start the application**

```sh
npm start
```

During development, `npm run watch` restarts the server when a file changes (it uses `nodemon`).

**5. Open the application** at <http://localhost:3000/>.

The server connects to `mongodb://localhost:27017` and uses the `board` database (collections `computers` and `components`). The console prints `Demo data loaded` the first time, when the database is empty.

### User experience improvements

**Main page**

- **Infinite scroll** replaces the manual pagination. When the end of the grid becomes visible, the browser requests `/computers/page?page=N` and appends the returned cards. A spinner is shown while loading, and an error message with a *Retry* button is shown if the request fails. The current search and category are kept. The sample data has 4 pages.

**New computer and edit computer pages**

- **Validation in the browser**, with the errors shown below each field using the Bootstrap classes (`is-invalid`, `invalid-feedback`) instead of the native browser messages. The fields that HTML cannot validate (the name must start with an uppercase letter) are checked with JavaScript.
- **Validation with AJAX:** while the user types the name, the browser asks the server whether it is already used by another computer, and shows the error below the field.
- **Submission with AJAX**, with a spinner in the *Save* button while the server answers.
  - If the server returns an error, it is shown in a Bootstrap dialog that can be closed so the user can correct the data and send the form again.
  - If the submission is correct, the user is redirected to the detail page of the computer.
- **Image field:** preview of the selected image, button to remove it, and drag and drop from the file explorer. When editing, the current image can be removed, and then it is deleted on the server when the form is saved.

**Detail page**

- **Delete computer:** the *Delete* button opens a confirmation dialog. If the user accepts, the computer is deleted with AJAX (with a spinner). If the server returns an error, it is shown inside the dialog; otherwise the user is redirected to the main page.
- **Add component:** the form is validated in the browser (errors below the fields), and the *type* is also checked with AJAX because a computer cannot have two components of the same type. It is sent with AJAX and a spinner. If it is correct, the form is cleared and the new component is added to the list without reloading the page. If the server returns an error, it is shown in a dialog.
- **Edit component:** there is no separate page. When the user presses *Edit*, the card is replaced by a form with the current data (loaded with AJAX), with the same validations as when creating. If the server accepts the changes, the form is replaced by the updated card; if not, a dialog shows the error. *Cancel* shows the original card again.
- **Delete component:** done with AJAX with a spinner. If it is correct, the card disappears from the list without reloading the page; if the server returns an error, a dialog shows it.
- The components of the form also have the image field (preview, remove and drag and drop).

### Routes

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/?search=&category=` | Main page (first page of computers) with search and category filter |
| `GET` | `/computers/page?page=&search=&category=` | HTML cards of one page (infinite scroll). The header `X-Has-More` tells whether there are more pages |
| `GET` | `/computer/new` | Form to create a computer |
| `POST` | `/computer/new` | Create a computer (JSON answer) |
| `GET` | `/computer/check-name?name=&id=` | AJAX validation: is the name available? |
| `GET` | `/computer/:id` | Computer detail with its components |
| `GET` | `/computer/:id/edit` | Form to edit a computer |
| `POST` | `/computer/:id/edit` | Update a computer (JSON answer) |
| `POST` | `/computer/:id/delete` | Delete a computer, its components and their images |
| `GET` | `/computer/:id/image` | Image of a computer |
| `GET` | `/computer/:id/component/check-type?type=&componentId=` | AJAX validation: is the component type available in this computer? |
| `POST` | `/computer/:id/component/new` | Create a component (JSON answer with the rendered card) |
| `GET` | `/computer/:id/component/:componentId/edit` | Edit form of a component (JSON answer with the rendered form) |
| `POST` | `/computer/:id/component/:componentId/edit` | Update a component (JSON answer with the rendered card) |
| `POST` | `/computer/:id/component/:componentId/delete` | Delete a component (JSON answer) |
| `GET` | `/computer/:id/component/:componentId/image` | Image of a component |

The JSON answers have the form `{ "valid": true, ... }` when the operation succeeds and `{ "valid": false, "errors": [...] }` (with an HTTP error status) when it does not.

### Validation rules

The browser validates every field before sending the form, and the server repeats the validations, so invalid data is rejected even if the browser checks are bypassed.

**Computer**

| Field | Rule |
| --- | --- |
| Name | Required, starts with an uppercase letter, not used by another computer (case-insensitive) |
| Company | Required |
| Category | One of `High End`, `Low End`, `Modern Computer` |
| Release date | Valid date |
| Price | Number between 0 and 10000 |
| Description | Between 20 and 500 characters |
| Image | Optional. The browser only accepts image files |

**Component**

| Field | Rule |
| --- | --- |
| Type | One of the listed types, not used by another component of the same computer |
| Model | Required, up to 100 characters |
| Price | Number between 0 and 5000 |
| Description | Between 10 and 1000 characters |
| Image | Optional. The browser only accepts image files |

### Project structure and file descriptions

```text
webapp09/
├── data/
│   ├── data.json               Sample computers
│   ├── ComponentsData.json     Sample components
│   └── uploads/                Sample images, copied to uploads/ on start
├── public/
│   ├── css/Style.css
│   ├── images/                 Static images (logo, screenshots, fallback images)
│   └── js/                     Client-side JavaScript
├── src/
│   ├── app.js
│   ├── router.js
│   ├── board.js
│   └── load_data.js
├── views/                      Mustache templates
├── uploads/                    Uploaded images (created at runtime, not in Git)
├── .gitignore
├── LICENSE
├── package.json
└── README.md
```

**Server**

| File | Responsibility |
| --- | --- |
| `src/app.js` | Creates the Express app, configures Mustache and static files, registers the router and starts the server on port 3000 |
| `src/router.js` | All the routes: pages, AJAX validations, creation, edition and deletion of computers and components, infinite scroll pages and images. Contains the server-side validation |
| `src/board.js` | Access to MongoDB: connection, collections and the queries on computers and components |
| `src/load_data.js` | Copies the sample images to `uploads/` and loads the sample data when the database is empty |

**Client (`public/`)**

| File | Responsibility |
| --- | --- |
| `public/css/Style.css` | Site styles |
| `public/js/ui.js` | Shared dialogs (errors, messages, confirmation) and `setBusy`, which shows a spinner in a button while a request is running |
| `public/js/form_validation.js` | Shared helpers to validate a form and show the errors below the fields |
| `public/js/image_field.js` | Shared image field behavior: preview, remove, current image removal and drag and drop |
| `public/js/infinite_scroll.js` | Infinite scroll of the main page |
| `public/js/computer_form.js` | New computer and edit computer forms: validation, name check, AJAX submission and image field |
| `public/js/delete_computer.js` | Confirmation and AJAX deletion of a computer in the detail page |
| `public/js/components.js` | Components of the detail page: create, edit in place and delete with AJAX, and validation of the type |

**Views (`views/`)**

| File | Responsibility |
| --- | --- |
| `header.html`, `footer.html` | Shared head, navigation bar (with the search box) and footer. `footer.html` also loads Bootstrap |
| `modal.html` | Generic Bootstrap dialog used by `ui.js` (included from the footer) |
| `Index.html` | Main page: category filter, grid and infinite scroll sentinel |
| `computer_cards.html` | Cards of the main page, used by `Index.html` and by the infinite scroll answer |
| `show_computer.html` | Computer detail page, with the delete dialog and the new component form |
| `components_list.html`, `component_card.html` | List of components and the card of one component (also returned by AJAX) |
| `Component_form.html` | Component form, reused for creating and for editing in place |
| `computer_form.html` | Computer form, reused for creating and editing, with the error dialog |
| `error.html`, `message.html` | Full pages for errors and messages |

### Demo video

[▶ Watch the Practice 3 demo on YouTube][(https://youtu.be/uYvr-X6W3Mk)]

### Team participation

#### Pablo Montes Gilete

- [`40ad4d8`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/40ad4d8) — Refactored infinite scroll and computer deletion to improve error handling and readability.
- [`10fdedf`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/10fdedf) — Added AJAX computer deletion, confirmation and error dialogs, and loading indicators.
- [`2e448af`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/2e448af) — Implemented infinite scroll for computer listings and added reusable computer card templates.
- [`0c06695`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/0c06695) — Added a shared computer form for creating and editing computers.
- [`b9cf56a`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/b9cf56a) — Refactored computer forms and routing, and reorganized the views for computer management.

#### Yoel Alejandro Adán González

- [`301da19`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/301da19d772d6a89981114f659f236758ea739f6) — Refactored form handling and validation, shared client-side helpers, and improved delete confirmation interactions.
- [`eec3ce6`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/eec3ce63e3541819682d5706353ac453305d4c1f) — Implemented AJAX computer form submission with error handling and a loading spinner.
- [`8f2f1b9`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/8f2f1b9221e7290430358e288a14e678f301de87) — Added image uploads with preview and drag-and-drop support.
- [`2c0529b`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/2c0529b8ddd8a4ca4dc91e44c4358aba98fb78b5) — Added AJAX validation to check for duplicate computer names.
- [`cd2399d`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/cd2399d17a0027afd567021f73574e12d6b574fd) — Added validation for computer form fields.

#### Alvaro Pastrana Lopez

- [`bcfac14`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/bcfac14096c6d201470d9e431c2170fdbf6261b8) — Added image handling for components with AJAX, including preview and removal.
- [`e4a1d8d`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/e4a1d8dc21d769e95e209e944db1f6b3738ceed8) — Added component validation with AJAX, Bootstrap and JavaScript.
- [`b0548ab`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/b0548ab7c12db65c2f079aac629f5e2420e7beed) — Implemented editing components with AJAX.
- [`3e59d73`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/3e59d73465a691ee50f687c4c2750edcccb47a95) — Implemented deleting components with AJAX.
- [`8b59007`](https://github.com/CodeURJC-FW-2026-27/webapp09/commit/8b59007524c63fa4557144084b0cedcc57536265) — Implemented adding components with AJAX.

## License

This project is licensed under the [Apache License 2.0](LICENSE).
