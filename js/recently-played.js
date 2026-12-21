// ============================================
// Recently Played - Recently played management
// ============================================

import { SOUNDS, MAX_RECENTLY_PLAYED } from './constants.js';
import { state, elements } from './state.js';
import {
    loadRecentlyPlayedFromStorage,
    saveRecentlyPlayedToStorage,
    addToRecentlyPlayedArray,
    isFavorite,
} from './utils.js';
import { renderNavigation } from './navigation.js';
import { showInstallPromptAfterPlays } from './install.js';

// Load recently played from localStorage (wrapper for DOM context)
export function loadRecentlyPlayed() {
    state.recentlyPlayed = loadRecentlyPlayedFromStorage(localStorage);
}

// Save recently played to localStorage (wrapper for DOM context)
export function saveRecentlyPlayed() {
    saveRecentlyPlayedToStorage(localStorage, state.recentlyPlayed);
}

// Add a sound to recently played
export function addToRecentlyPlayed(soundFile) {
    state.recentlyPlayed = addToRecentlyPlayedArray(state.recentlyPlayed, soundFile, MAX_RECENTLY_PLAYED);
    saveRecentlyPlayed();
    renderRecentlyPlayedSection();
    renderNavigation(); // Update nav item count
    showInstallPromptAfterPlays();
}

// Render the recently played section
export function renderRecentlyPlayedSection() {
    // Remove existing section
    const existingSection = document.getElementById('category-recent');
    // Re-rendering detaches the playing button when it lives in this section
    const playingFileInSection = existingSection?.contains(state.currentlyPlaying)
        ? state.currentlyPlaying.dataset.file
        : null;
    if (existingSection) {
        existingSection.remove();
    }

    // Get sounds in the order they appear in recentlyPlayed
    const recentSounds = state.recentlyPlayed
        .map(file => SOUNDS.find(s => s.file === file))
        .filter(Boolean);

    // Generate content - either buttons or empty state
    let contentHtml;
    if (recentSounds.length === 0) {
        contentHtml = `
            <div class="favorites-empty">
                <div class="favorites-empty-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true">
                        <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
                    </svg>
                </div>
                <div class="favorites-empty-title">NO RECENT ACTIVITY</div>
                <div class="favorites-empty-text">Play any sound to populate your recent history.</div>
            </div>
        `;
    } else {
        contentHtml = recentSounds.map(sound => {
            const isFav = isFavorite(state.favorites, sound.file);
            const favAriaLabel = isFav ? `Remove ${sound.name} from favorites` : `Add ${sound.name} to favorites`;
            return `
            <div class="sound-btn-wrapper">
                <button class="sound-btn" 
                        data-file="${encodeURIComponent(sound.file)}" 
                        data-name="${sound.name}"
                        data-category="recent"
                        title="Play ${sound.name}">
                    ${sound.name}
                </button>
                <button class="share-btn" 
                        data-file="${encodeURIComponent(sound.file)}"
                        data-name="${sound.name}"
                        aria-label="Share ${sound.name}"
                        title="Share sound">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
                        <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/>
                    </svg>
                </button>
                <button class="favorite-btn ${isFav ? 'is-favorite' : ''}" 
                        data-file="${encodeURIComponent(sound.file)}"
                        aria-label="${favAriaLabel}"
                        title="${isFav ? 'Remove from favorites' : 'Add to favorites'}">${isFav ? '&#9733;' : '&#9734;'}</button>
            </div>
        `;
        }).join('');
    }

    const sectionHtml = `
        <section class="category-section recent-section" id="category-recent" data-category="recent">
            <button type="button" class="category-header" aria-expanded="true" aria-controls="category-content-recent">
                <span class="category-title">
                    <span class="category-name">RECENTLY PLAYED</span>
                    <span class="category-count">(${recentSounds.length})</span>
                </span>
                <span class="category-toggle" aria-hidden="true">&#9660;</span>
            </button>
            <div class="category-content" id="category-content-recent">
                ${contentHtml}
            </div>
        </section>
    `;

    // Insert after favorites section or at beginning
    const favoritesSection = document.getElementById('category-favorites');
    if (favoritesSection) {
        favoritesSection.insertAdjacentHTML('afterend', sectionHtml);
    } else {
        elements.contentArea.insertAdjacentHTML('afterbegin', sectionHtml);
    }

    // Carry the playing state to the re-rendered button so a second click still stops playback
    if (playingFileInSection) {
        const playingButton = document.querySelector(`#category-recent .sound-btn[data-file="${playingFileInSection}"]`);
        playingButton.classList.add('playing');
        state.currentlyPlaying = playingButton;
    }
}
