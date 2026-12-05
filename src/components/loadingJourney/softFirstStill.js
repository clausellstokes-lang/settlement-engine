/**
 * softFirstStill.js — THE SOFT FIRST STILL (2026-12-05: "the video scrub when
 * generating a settlement sometimes doesn't show").
 *
 * A 40 × 23 px JPEG of the journey's first stop still (still-0-desk.jpg), carried
 * INSIDE the lazy chunk that draws the journey, so the reveal's first frame has a
 * picture on a cold slow line before any request lands. It is painted scaled to the
 * still's box and softened in CSS (it reads as the picture out of focus), and only
 * until the sharp still has decoded.
 *
 * PROVENANCE: the pixels derive from an AI-generated still (register row
 * public/media/journey-legs/bg/still-0-desk.jpg, markers present). The small file
 * carries its own XMP packet with the same IPTC DigitalSourceType
 * (trainedAlgorithmicMedia) and the source credit. 977 bytes as a file.
 * Made with: ffmpeg -i still-0-desk.jpg -vf scale=40:-1 -q:v 10 -map_metadata -1,
 * then the XMP APP1 segment inserted after SOI.
 */

export const SOFT_FIRST_STILL = 'data:image/jpeg;base64,/9j/4QIXaHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wLwA8eDp4bXBtZXRhIHhtbG5zOng9ImFkb2JlOm5zOm1ldGEvIj48cmRmOlJERiB4bWxuczpyZGY9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkvMDIvMjItcmRmLXN5bnRheC1ucyMiPjxyZGY6RGVzY3JpcHRpb24gcmRmOmFib3V0PSIiIHhtbG5zOklwdGM0eG1wRXh0PSJodHRwOi8vaXB0Yy5vcmcvc3RkL0lwdGM0eG1wRXh0LzIwMDgtMDItMjkvIiB4bWxuczpwaG90b3Nob3A9Imh0dHA6Ly9ucy5hZG9iZS5jb20vcGhvdG9zaG9wLzEuMC8iIElwdGM0eG1wRXh0OkRpZ2l0YWxTb3VyY2VUeXBlPSJodHRwOi8vY3YuaXB0Yy5vcmcvbmV3c2NvZGVzL2RpZ2l0YWxzb3VyY2V0eXBlL3RyYWluZWRBbGdvcml0aG1pY01lZGlhIiBwaG90b3Nob3A6U291cmNlPSJkZXJpdmVkOmhpZ2dzZmllbGQ6c2VlZGFuY2VfMl8wQDIwMjYtMDctMTg7IGEgNDAgcHggc29mdCBjb3B5IG9mIHB1YmxpYy9tZWRpYS9qb3VybmV5LWxlZ3MvYmcvc3RpbGwtMC1kZXNrLmpwZyIvPjwvcmRmOlJERj48L3g6eG1wbWV0YT7/4AAQSkZJRgABAgAALgAtAAD//gAQTGF2YzYwLjMxLjEwMgD/2wBDAAgUFBcUFxsbGxsbGyAeICEhISAgICAhISEkJCQqKiokJCQhISQkKCgqKi4vLisrKisvLzIyMjw8OTlGRkhWVmf/xAB1AAEBAQEBAQEAAAAAAAAAAAAGBQQDAgEHAQACAwEAAAAAAAAAAAAAAAACAwQAAQUQAAEDAgQEAwkBAQAAAAAAAAEAAwIhEVExBBKB4XFBMzIFscGh8JETImHxUoIRAQEBAQEBAAAAAAAAAAAAAAABEVEhQf/AABEIABcAKAMBIgACEQADEQD/2gAMAwEAAhEDEQA/AIrDEIC4rK9q/OSRjStv2lKvbD+qXpp7m4nuPxPWOXwskDUpGVbrn7dTvj2NI1G22MePNZJMSJyH6w6cUmX0yHFZWPzR3TtREqyiTYwpe9agnsR3UL7I/wBJfrrWkPLeow3cxmgdnMQrN6bs4s6JyxlHEbh1HJKW3bVIuB3v7kL0fif8ySePhy6FHZ6S0uepNwFAT7EWc9VcPlAChOZKMiVTnqHXTeUiVy3SxP1WYLupGQrX/9k=';

// The CSS softening that makes 40 px read as focus, not blocks; the slight scale
// hides the blur's darkened edge.
export const SOFT_FIRST_STILL_STYLE = Object.freeze({ filter: 'blur(14px)', transform: 'scale(1.08)' });
