"use client";

import { useId, type RefObject } from "react";
import { sectors } from "@/lib/sectors";
import { assetUrl } from "@/lib/site";
import { Icon } from "./icon";

const point = (radius: number, angle: number) => {
  const radians = angle * Math.PI / 180;
  return { x: radius * Math.cos(radians), y: radius * Math.sin(radians) };
};
function segment(start: number, end: number) {
  const a = point(200, start), b = point(200, end), c = point(132, end), d = point(132, start);
  return `M${a.x},${a.y} A200,200 0 0 1 ${b.x},${b.y} L${c.x},${c.y} A132,132 0 0 0 ${d.x},${d.y} Z`;
}

export function PortalSectorMenu({ open, menuRef }: { open: boolean; menuRef: RefObject<HTMLElement | null> }) {
  const prefix = useId().replaceAll(":", "");
  return <nav ref={menuRef} id="globe-sector-links" className={`portal-sector-menu ${open ? "is-open" : ""}`}
    aria-label="Explore the four sectors" aria-hidden={!open}>
    <svg viewBox="-224 -224 448 448" role="group" aria-label="Circular sector navigation">
      {sectors.map((sector, index) => {
        const start = -180 + index * 90 + 3;
        const end = start + 84;
        const bottom = index >= 2;
        const a = point(162, bottom ? end : start);
        const b = point(162, bottom ? start : end);
        const icon = point(190, (start + end) / 2);
        const track = `${prefix}-${sector.id}`;
        return <g key={sector.id} className={`portal-sector portal-sector-${sector.id}`}>
          <a href={assetUrl(`/sectors/${sector.id}/`)} className={`portal-sector-link globe-label-${sector.id}`}
            aria-label={`Explore ${sector.name}`} tabIndex={open ? 0 : -1}>
            <path className="sector-hit" d={segment(start, end)} />
            <g className="sector-visual">
              <path className="sector-arc" d={segment(start, end)} />
              <defs><path id={track} d={`M${a.x},${a.y} A162,162 0 0 ${bottom ? 0 : 1} ${b.x},${b.y}`} /></defs>
              <text className="sector-ring-title"><textPath href={`#${track}`} startOffset="50%" textAnchor="middle">{sector.name}</textPath></text>
              <g transform={`translate(${icon.x - 8},${icon.y - 8})`}><Icon name={sector.id} className="portal-sector-icon" /></g>
            </g>
          </a>
        </g>;
      })}
    </svg>
  </nav>;
}
