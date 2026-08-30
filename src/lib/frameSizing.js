import {
  ROOM_WIDTH,
  HALL_WIDTH,
  CEILING_HEIGHT,
} from '../components/Gallery/GalleryHall';

/**
 * frameSizing.js
 * --------------
 * Central sizing system for every artwork in the gallery.
 *
 * Instead of giving every artwork a fixed height, each artwork is placed
 * inside a maximum "wall slot". The artwork fills as much of that slot as
 * possible while preserving its original aspect ratio.
 *
 * This prevents:
 * - portrait artwork looking too small
 * - landscape artwork becoming excessively wide
 * - inconsistent visual scale between different image shapes
 */

// Space between the top of an artwork and the ceiling.
const CEILING_CLEARANCE = 0.5;

// Reserved space below artwork for the museum plaque and visual breathing room.
const FLOOR_CLEARANCE = 0.8;

// General margin used around artwork wall slots.
const WALL_MARGIN = 0.65;

/**
 * Absolute maximum height available anywhere in the gallery.
 */
export const FRAME_MAX_HEIGHT =
  CEILING_HEIGHT -
  CEILING_CLEARANCE -
  FLOOR_CLEARANCE;

/**
 * Returns the bounding area available for artwork placed on a side wall.
 *
 * Side wall pieces should feel substantial but should not dominate the room.
 */
export function sideFrameBounds() {
  return {
    maxWidth: 3.0,
    maxHeight: Math.min(
      FRAME_MAX_HEIGHT,
      2.25
    ),
  };
}

/**
 * Returns the bounding area available for feature artwork on the far wall.
 *
 * Rooms with a doorway have less usable wall width because the artwork must
 * sit on one of the solid wall panels beside the doorway.
 *
 * The finale room has a solid far wall, so its artwork receives a larger slot.
 */
export function featureFrameBounds({
  hasDoorway = true,
} = {}) {
  if (!hasDoorway) {
    return {
      maxWidth: Math.min(
        ROOM_WIDTH - WALL_MARGIN * 2,
        5.2
      ),
      maxHeight: Math.min(
        FRAME_MAX_HEIGHT,
        3.0
      ),
    };
  }

  const panelWidth =
    (ROOM_WIDTH - HALL_WIDTH) / 2;

  return {
    maxWidth: Math.min(
      panelWidth - WALL_MARGIN,
      3.55
    ),
    maxHeight: Math.min(
      FRAME_MAX_HEIGHT,
      2.65
    ),
  };
}

/**
 * Fits an artwork inside a bounding box without stretching or cropping it.
 *
 * @param {number} aspect - artwork width divided by artwork height
 * @param {number} maxWidth - maximum width available
 * @param {number} maxHeight - maximum height available
 *
 * @returns {{ width: number, height: number }}
 */
export function getFrameSize(
  aspect,
  maxWidth,
  maxHeight
) {
  // Invalid aspect ratio fallback.
  const safeAspect =
    Number.isFinite(aspect) && aspect > 0
      ? aspect
      : 1;

  // Start by using all available width.
  let width = maxWidth;
  let height = width / safeAspect;

  // If that makes the artwork too tall,
  // scale according to the maximum height instead.
  if (height > maxHeight) {
    height = maxHeight;
    width = height * safeAspect;
  }

  return {
    width,
    height,
  };
}