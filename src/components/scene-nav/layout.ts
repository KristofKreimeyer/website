import type { CSSProperties } from 'react';
import { WORLD_HEIGHT, WORLD_WIDTH } from '../../data/diorama';
import { NAV_ITEMS, type NavId } from '../../data/nav';
import {
    leftWall,
    objectHit,
    rightWall,
    shelfScreenCenter,
    spoolScreens,
    WORLD_VARS,
    wallStyle,
} from '../../data/projection';

/** Feste Bildschirmmaße der Szene: einmal berechnet, von den Bausteinen der Navigation gemeinsam genutzt. */
export const LEFT = wallStyle(leftWall()) as CSSProperties;
export const RIGHT = wallStyle(rightWall()) as CSSProperties;
export const SPOOL_SCREENS = spoolScreens();
export const SHELF_AT = shelfScreenCenter();
/** Auf kleinen Bildschirmen zoomt ein Tipp auf das Regal so weit heran, dass die Spulen Fingergröße haben. */
const ZOOM = 2.4;
const SHELF_X = 50 + (100 * SHELF_AT[0]) / WORLD_WIDTH;
const SHELF_Y = 50 + (100 * SHELF_AT[1]) / WORLD_HEIGHT;
export const WORLD = WORLD_VARS as CSSProperties;
export const ZOOM_STYLE: CSSProperties = {
    ...WORLD,
    transformOrigin: `${SHELF_X}% ${SHELF_Y}%`,
    transform: `translate(${50 - SHELF_X}%, ${50 - SHELF_Y}%) scale(${ZOOM})`,
};

/** Klickflächen der fünf Objekte; Reihenfolge wie in der Navigation (= Tab-Reihenfolge). */
export const OBJECTS = NAV_ITEMS.map(({ id }) =>
    objectHit(id, id === 'contact' ? 0.02 : id === 'writing' ? 0.03 : 0.12),
);
/** Überlappungen: das kleinere, weiter vorn stehende Objekt liegt oben (Mikrofon vor Monitor, Stuhl vor Schreibtisch). */
export const OBJECT_Z: Record<NavId, number> = {
    about: 3,
    projects: 1,
    writing: 4,
    lab: 2,
    contact: 5,
};
