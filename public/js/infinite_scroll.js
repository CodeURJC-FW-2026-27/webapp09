
// Fetch and append another page when the sentinel is visible.

const FIRST_LOADED_PAGE = 1;
const PRELOAD_MARGIN = '0px';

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

    const observer = new IntersectionObserver(function(entries) {

        for (const entry of entries) {
            if (entry.isIntersecting) {
                loadNextPage();
            }
        }

    }, { rootMargin: PRELOAD_MARGIN });


    // Build the URL for the next page
    function buildPageUrl() {

        const params = new URLSearchParams(location.search);
        params.set('page', nextPage);

        return `/computers/page?${params}`;
    }


    // Show or hide the loading and error messages
    function showStatus(isLoading, failed) {

        spinner.classList.toggle('d-none', !isLoading);
        errorBox.classList.toggle('d-none', !failed);
    }


    // Load the next page
    async function loadNextPage() {

        if (loading) {
            return;
        }

        loading = true;
        showStatus(true, false);

        const response = await fetch(buildPageUrl());

        // Check whether the request was successful
        if (!response.ok) {

            loading = false;
            showStatus(false, true);

            observer.unobserve(sentinel);
            return;
        }

        // Get the HTML returned by the server
        const pageContent = await response.text();

        // Add the new computers to the grid
        grid.insertAdjacentHTML('beforeend', pageContent);

        nextPage++;

        // Check whether there are more pages
        if (response.headers.get('X-Has-More') !== 'true') {

            observer.disconnect();
            sentinel.remove();

            loading = false;
            return;
        }

        showStatus(false, false);
        loading = false;

        // Observe the sentinel again
        if (sentinel.isConnected) {
            observer.unobserve(sentinel);
            observer.observe(sentinel);
        }
    }


    // Allow the user to retry after an HTTP error
    errorBox.querySelector('button').addEventListener('click', function() {

        showStatus(false, false);
        observer.observe(sentinel);

    });


    observer.observe(sentinel);
}
