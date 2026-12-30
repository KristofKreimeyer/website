import { LEFT } from './layout';

interface WallTextProps {
    title: string;
    tagline: string;
    detail: { title: string; blurb: string } | undefined;
    hovered: boolean;
    hidden: boolean;
}

/** Echtes DOM: auf großen Bildschirmen liegt es per CSS-Transform auf der linken Glaswand. */
export function WallText({ title, tagline, detail, hovered, hidden }: WallTextProps) {
    return (
        <div
            className='intro'
            style={LEFT}
            data-hover={hovered ? '' : undefined}
            data-hidden={hidden || undefined}
        >
            <div className='wall-layer'>
                <h1>{title}</h1>
                <p>{tagline}</p>
            </div>
            {/* Nur Optik: Screenreader bekommen dieselbe Beschreibung über aria-describedby am Objektlink. */}
            <div className='wall-layer wall-detail' aria-hidden='true'>
                <div className='wall-title'>{detail?.title}</div>
                <p>{detail?.blurb}</p>
            </div>
        </div>
    );
}
