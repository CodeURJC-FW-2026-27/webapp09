
// Fetch and append another page when the user scrolls near the bottom.

const FIRST_LOADED_PAGE = 1;
const BOTTOM_MARGIN = 200;

const sentinel = document.getElementById('scroll-sentinel');

if (sentinel) {
    startInfiniteScroll(sentinel);
}

function startInfiniteScroll(sentinel) {

    const grid = document.getElementById('computers-grid');
    const spinner = sentinel.querySelector('.spinner-border');
    const errorBox = sentinel.querySelector('.alert');

    let nextPage = FIRST_LOADED_PAGE + 1;
    let loading = false;
    let failed = false;

    // Check whether the sentinel is near the bottom of the screen
    function isNearBottom() {

        return window.innerHeight + window.scrollY >=
            sentinel.offsetTop - BOTTOM_MARGIN;
    }


    // Build the URL for the next page
    function buildPageUrl() {

        const params = new URLSearchParams(location.search);
        params.set('page', nextPage);

        return `/computers/page?${params}`;
    }


    // Show or hide the loading and error messages
    function showStatus(isLoading, hasFailed) {

        spinner.classList.toggle('d-none', !isLoading);
        errorBox.classList.toggle('d-none', !hasFailed);
    }


    // Load the next page
    async function loadNextPage() {

        if (loading || failed) {
            return;
        }

        loading = true;
        showStatus(true, false);

        const response = await fetch(buildPageUrl());

        // Check whether the request was successful
        if (!response.ok) {

            loading = false;
            failed = true;
            showStatus(false, true);

            return;
        }

        // Get the HTML returned by the server
        const pageContent = await response.text();

        // Add the new computers to the grid
        grid.insertAdjacentHTML('beforeend', pageContent);

        nextPage++;

        // Check whether there are more pages
        if (response.headers.get('X-Has-More') !== 'true') {

            window.removeEventListener('scroll', loadIfNeeded);
            sentinel.remove();

            loading = false;
            return;
        }

        showStatus(false, false);
        loading = false;

        // Check again in case the sentinel is still near the bottom
        loadIfNeeded();
    }


    // Load another page when the user is near the bottom
    function loadIfNeeded() {

        if (isNearBottom()) {
            loadNextPage();
        }
    }


    // Allow the user to retry after an HTTP error
    function retry() {

        failed = false;
        showStatus(false, false);

        loadNextPage();
    }


    errorBox.querySelector('button').addEventListener('click', retry);

    // Detect when the user scrolls
    window.addEventListener('scroll', loadIfNeeded);

    // Check the initial page in case it does not fill the screen
    loadIfNeeded();
}
