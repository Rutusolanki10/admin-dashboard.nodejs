document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('img[data-fallback-src]').forEach((image) => {
        image.addEventListener('error', () => {
            const fallback = image.dataset.fallbackSrc;
            if (fallback && image.src !== new URL(fallback, window.location.origin).href) {
                image.src = fallback;
            }
        });
    });

    document.querySelectorAll('.js-image-input').forEach((input) => {
        const preview = document.getElementById(input.dataset.previewTarget);
        if (!preview) return;

        const updatePreview = () => {
            const nextSrc = input.value.trim() || preview.dataset.fallbackSrc;
            preview.src = nextSrc;
        };

        input.addEventListener('input', updatePreview);
        input.addEventListener('change', updatePreview);
    });
});
