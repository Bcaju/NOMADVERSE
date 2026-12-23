const explore = document.querySelector('#explore');
const filters = explore.querySelector('.explore-filters');
const buttons = filters.querySelectorAll('button[data-filter]');
const statusMessage = explore.querySelector('#explore-status');

function filterCards(category) {
    let visibleCount = 0;

    for (const card of explore.querySelectorAll('.feature-card')) {
        card.hidden = category !== 'all' && card.dataset.category !== category;
        if (!card.hidden) visibleCount++;
    }

    for (const button of buttons) {
        button.setAttribute('aria-pressed', String(button.dataset.filter === category));
    }

    statusMessage.textContent = visibleCount ? '' : 'Тохирох карт олдсонгүй. Өөр ангилал сонгоно уу.';
}

for (const button of buttons) {
    button.addEventListener('click', () => filterCards(button.dataset.filter));
}

filterCards('all');
filters.hidden = false;
