// Infinite scroll of the main page: when the sentinel (below the grid) becomes visible,
// the next page of computers is requested to the server and appended to the grid

const FIRST_LOADED_PAGE = 1;
// Start loading a bit before the user reaches the end of the page
const PRELOAD_MARGIN = '300px';

const sentinel = document.getElementById('scroll-sentinel');

// The sentinel only exists when the server has more pages than the one already rendered
if (sentinel) {
    startInfiniteScroll(sentinel);
}

function startInfiniteScroll(sentinel) {

    const grid = document.getElementById('computers-grid');
    const spinner = sentinel.querySelector('.spinner-border');
    const errorBox = sentinel.querySelector('.alert');

    let nextPage = FIRST_LOADED_PAGE + 1;
    let loading = false;

    const observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
            loadNextPage();
        }
    }, { rootMargin: PRELOAD_MARGIN });

    // Search and category are kept: they are read from the URL of the main page
    function buildPageUrl() {

        const params = new URLSearchParams(location.search);
        params.set('page', nextPage);
        return `/computers/page?${params}`;
    }

    function showStatus({ isLoading, failed }) {

        spinner.classList.toggle('d-none', !isLoading);
        errorBox.classList.toggle('d-none', !failed);
    }

    async function loadNextPage() {

        // Avoid asking for two pages at the same time
        if (loading) return;
        loading = true;
        showStatus({ isLoading: true, failed: false });

        try {
            const response = await fetch(buildPageUrl());
            if (!response.ok) throw new Error(`Unexpected status ${response.status}`);

            grid.insertAdjacentHTML('beforeend', await response.text());
            nextPage++;

            if (response.headers.get('X-Has-More') !== 'true') {
                // No more results: stop asking
                observer.disconnect();
                sentinel.remove();
                return;
            }
            showStatus({ isLoading: false, failed: false });
        } catch (error) {
            // Stop observing so a failing server is not asked again and again; the user can retry
            observer.unobserve(sentinel);
            showStatus({ isLoading: false, failed: true });
        } finally {
            loading = false;
        }

        // If the sentinel is still visible (tall screens) observe it again to load another page
        if (sentinel.isConnected && errorBox.classList.contains('d-none')) {
            observer.unobserve(sentinel);
            observer.observe(sentinel);
        }
    }

    errorBox.querySelector('button').addEventListener('click', () => {
        showStatus({ isLoading: false, failed: false });
        observer.observe(sentinel);
    });

    observer.observe(sentinel);
}