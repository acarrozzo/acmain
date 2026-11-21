"use client";

import { useReducer, useRef, type KeyboardEvent } from "react";
import { Panel } from "./kit";
import { FAR, ROOMS, SHEET, START, START_TRAIL, type Dir, type FarId, type Find, type Room, type RoomId } from "./lg-rooms-data";
import "./lg-rooms.css";

/**
 * A playable slice of Light Gray: the rooms around the Grassy Field
 * Crossroads, with their real names, descriptions, exits and search lines.
 * Walking draws the map. Exits that leave the slice are dashed and say where
 * they lead. Searching the Old Man's cabin opens its hidden tunnel, as in the
 * game, though here it stays open once found.
 */

type DirMeta = { name: string; abbr: string; dx: number; dy: number; key: string };

const DIRS: Record<Dir, DirMeta> = {
  n: { name: "north", abbr: "N", dx: 0, dy: -1, key: "ArrowUp" },
  ne: { name: "northeast", abbr: "NE", dx: 1, dy: -1, key: "E" },
  e: { name: "east", abbr: "E", dx: 1, dy: 0, key: "ArrowRight" },
  se: { name: "southeast", abbr: "SE", dx: 1, dy: 1, key: "C" },
  s: { name: "south", abbr: "S", dx: 0, dy: 1, key: "ArrowDown" },
  sw: { name: "southwest", abbr: "SW", dx: -1, dy: 1, key: "Z" },
  w: { name: "west", abbr: "W", dx: -1, dy: 0, key: "ArrowLeft" },
  nw: { name: "northwest", abbr: "NW", dx: -1, dy: -1, key: "Q" },
};
const DIR_LIST = Object.keys(DIRS) as Dir[];
const PAD: (Dir | null)[] = ["nw", "n", "ne", "w", null, "e", "sw", "s", "se"];
const KEY_DIR: Record<string, Dir> = { ArrowUp: "n", ArrowRight: "e", ArrowDown: "s", ArrowLeft: "w", q: "nw", e: "ne", z: "sw", c: "se" };

const ROOM_IDS = Object.keys(ROOMS) as RoomId[];
const TRAIL_MAX = 8;

const isRoom = (id: RoomId | FarId): id is RoomId => id in ROOMS;

/** Where an exit leads right now: a hidden passage counts only once it has been found. */
function exitOf(id: RoomId, dir: Dir, revealed: readonly RoomId[]): RoomId | FarId | undefined {
  const room = ROOMS[id];
  const hidden = room.search?.kind === "reveal" && room.search.dir === dir && !revealed.includes(id);
  return hidden ? undefined : room.exits[dir];
}

function listDirs(dirs: Dir[]): string {
  const names = dirs.map((d) => DIRS[d].name);
  if (names.length < 2) {
    return names.join("");
  }
  return `${names.slice(0, -1).join(", ")} and ${names.slice(-1).join("")}`;
}

function pick<T>(list: readonly [T, ...T[]], r: number): T {
  return list[Math.floor(r * list.length)] ?? list[0];
}

function findText(f: Find, r: number): string {
  if (typeof f === "string") {
    return f;
  }
  return f.text.replace("{n}", String(f.min + Math.floor(r * (f.max - f.min + 1))));
}

type Entry = { n: number; room: RoomId; dir?: Dir };
type Say = { n: number; text?: string; sr?: string; look?: boolean };
type State = { here: RoomId; seen: RoomId[]; trail: Entry[]; say: Say | null; fresh: RoomId | null; revealed: RoomId[]; looted: RoomId[]; tick: number };
type Rolls = { roll: number; pick: number; amount: number };
type Action = { type: "go"; dir: Dir } | { type: "look" } | ({ type: "search" } & Rolls) | { type: "reset" };

function init(): State {
  const trail = START_TRAIL.map((t, n) => ({ ...t, n }));
  return { here: START, seen: trail.map((t) => t.room), trail, say: null, fresh: null, revealed: [], looted: [], tick: trail.length };
}

function searchRoom(s: State, a: Rolls): Pick<State, "revealed" | "looted"> & { text: string } {
  const { revealed, looted } = s;
  const search = ROOMS[s.here].search;
  if (!search) {
    return { text: "You search the room and find nothing.", revealed, looted };
  }
  if (search.kind === "reveal") {
    if (revealed.includes(s.here)) {
      return { text: search.again, revealed, looted };
    }
    return { text: search.found, revealed: [...revealed, s.here], looted };
  }
  if (a.roll >= search.chance) {
    return { text: search.miss, revealed, looted };
  }
  if (search.already && looted.includes(s.here)) {
    return { text: search.already, revealed, looted };
  }
  return { text: findText(pick(search.finds, a.pick), a.amount), revealed, looted: looted.includes(s.here) ? looted : [...looted, s.here] };
}

function reducer(s: State, a: Action): State {
  const n = s.tick + 1;
  const room = ROOMS[s.here];
  switch (a.type) {
    case "go": {
      const to = exitOf(s.here, a.dir, s.revealed);
      const way = DIRS[a.dir].name;
      if (!to) {
        return { ...s, tick: n, say: { n, text: `You don't see an exit to the ${way}.` } };
      }
      if (!isRoom(to)) {
        return { ...s, tick: n, say: { n, text: `${FAR[to]} lies ${way}, past the edge of this slice.` } };
      }
      const isNew = !s.seen.includes(to);
      return {
        ...s,
        tick: n,
        here: to,
        seen: isNew ? [...s.seen, to] : s.seen,
        fresh: isNew ? to : null,
        trail: [...s.trail, { n, room: to, dir: a.dir }].slice(-TRAIL_MAX),
        say: { n, sr: ROOMS[to].desc },
      };
    }
    case "look":
      return { ...s, tick: n, say: { n, text: `You look around: ${room.name}.`, sr: room.desc, look: true } };
    case "search": {
      const { text, revealed, looted } = searchRoom(s, a);
      return { ...s, tick: n, revealed, looted, say: { n, text } };
    }
    case "reset":
      return init();
  }
}

const CELL = 24;
const EDGE = 0.62;
const BOX = 11;
const RING = 18;
const STUB = 0.42;
const STUB_FAR = 0.58;
const cols = ROOM_IDS.map((id) => ROOMS[id].col);
const rows = ROOM_IDS.map((id) => ROOMS[id].row);
const C0 = Math.min(...cols);
const R0 = Math.min(...rows);
const C1 = Math.max(...cols);
const R1 = Math.max(...rows);
const MAP_W = (C1 - C0 + 2 * EDGE) * CELL;
const MAP_H = (R1 - R0 + 2 * EDGE) * CELL;
const px = (col: number) => (col - C0 + EDGE) * CELL;
const py = (row: number) => (row - R0 + EDGE) * CELL;

const DOTS = Array.from({ length: R1 - R0 + 1 }, (_, r) => Array.from({ length: C1 - C0 + 1 }, (_, c) => ({ x: px(C0 + c), y: py(R0 + r) }))).flat();

type Link = { key: string; a: RoomId; b: RoomId };
type Stub = { key: string; from: RoomId; dir: Dir; far: boolean };

function mapLines(s: State): { links: Link[]; stubs: Stub[] } {
  const links: Link[] = [];
  const stubs: Stub[] = [];
  const linked = new Set<string>();
  for (const id of s.seen) {
    for (const dir of DIR_LIST) {
      const to = exitOf(id, dir, s.revealed);
      if (!to) {
        continue;
      }
      if (isRoom(to) && s.seen.includes(to)) {
        const key = [id, to].sort().join("-");
        if (!linked.has(key)) {
          linked.add(key);
          links.push({ key, a: id, b: to });
        }
      } else {
        stubs.push({ key: `${id}-${dir}`, from: id, dir, far: !isRoom(to) });
      }
    }
  }
  return { links, stubs };
}

function RoomMap({ s }: { s: State }) {
  const { links, stubs } = mapLines(s);
  const here = ROOMS[s.here];
  const open = DIR_LIST.filter((d) => {
    const to = exitOf(s.here, d, s.revealed);
    return to !== undefined && !(isRoom(to) && s.seen.includes(to));
  });
  const label = `Map of the ${SHEET}: ${s.seen.length} of ${ROOM_IDS.length} rooms found. You are at ${here.name}.${open.length ? ` Unexplored exits lead ${listDirs(open)}.` : ""}`;
  const isNew = (...ids: RoomId[]) => (s.fresh !== null && ids.includes(s.fresh) ? " lg-new" : "");

  return (
    <div className="lg-map">
      <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} role="img" aria-label={label}>
        <rect className="lg-map-bg" x={0.5} y={0.5} width={MAP_W - 1} height={MAP_H - 1} rx={6} />
        {DOTS.map((d) => (
          <circle key={`${d.x}-${d.y}`} className="lg-dot" cx={d.x} cy={d.y} r={0.9} />
        ))}
        {stubs.map((t) => {
          const r = ROOMS[t.from];
          const { dx, dy } = DIRS[t.dir];
          const len = t.far ? STUB_FAR : STUB;
          return <line key={t.key} className={`lg-stub${t.far ? " lg-far" : ""}${isNew(t.from)}`} x1={px(r.col)} y1={py(r.row)} x2={px(r.col + dx * len)} y2={py(r.row + dy * len)} />;
        })}
        {links.map((l) => {
          const a = ROOMS[l.a];
          const b = ROOMS[l.b];
          return <line key={l.key} className={`lg-link${isNew(l.a, l.b)}`} x1={px(a.col)} y1={py(a.row)} x2={px(b.col)} y2={py(b.row)} />;
        })}
        {s.seen.map((id) => {
          const r = ROOMS[id];
          return (
            <rect key={id} className={`lg-rm${id === s.here ? " lg-rm-here" : ""}${isNew(id)}`} x={px(r.col) - BOX / 2} y={py(r.row) - BOX / 2} width={BOX} height={BOX} rx={2}>
              <title>{r.name}</title>
            </rect>
          );
        })}
        <rect className="lg-ring" x={-RING / 2} y={-RING / 2} width={RING} height={RING} rx={4} style={{ transform: `translate(${px(here.col)}px, ${py(here.row)}px)` }} />
      </svg>
      <p className="lg-map-k">
        {s.seen.length} of {ROOM_IDS.length} rooms
      </p>
    </div>
  );
}

function RoomText({ id, room, shown, noteOn, again }: { id: RoomId; room: Room; shown: boolean; noteOn: boolean; again?: number }) {
  const sub = room.sub ? <p className="lg-sub">{room.sub}</p> : null;
  return (
    <div className="lg-rt" aria-hidden={shown ? undefined : true}>
      <p className="lg-kick">
        Room {id}
        {room.danger > 0 && ` · Danger ${room.danger}`}
      </p>
      {room.subAbove && sub}
      <p className="lg-name">{room.name}</p>
      {!room.subAbove && sub}
      <p key={again ?? "desc"} className={again === undefined ? "lg-desc" : "lg-desc lg-again"}>
        {room.desc}
      </p>
      {room.search?.kind === "reveal" && (
        <p className={noteOn ? "lg-note" : "lg-note lg-off"} aria-hidden={noteOn ? undefined : true}>
          {room.search.note}
        </p>
      )}
    </div>
  );
}

export function LgRooms() {
  const [s, dispatch] = useReducer(reducer, undefined, init);
  const play = useRef<HTMLDivElement>(null);
  const keysId = "lg-keys";
  const pristine = s.tick === START_TRAIL.length;

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey) {
      return;
    }
    const dir = KEY_DIR[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (!dir) {
      return;
    }
    e.preventDefault();
    if (!e.repeat) {
      dispatch({ type: "go", dir });
    }
  };

  const reset = () => {
    dispatch({ type: "reset" });
    play.current?.focus({ preventScroll: true });
  };

  return (
    <Panel className="lg" hint="Arrows walk · Q E Z C for diagonals">
      {/* tabIndex -1 lets a click anywhere in the piece take focus, so the keys still work in Safari, where clicking a button does not focus it. */}
      <div ref={play} className="lg-play" tabIndex={-1} role="group" aria-label="Light Gray, a playable slice" aria-describedby={keysId} onKeyDown={onKey}>
        <p id={keysId} className="lg-sr">
          Arrow keys walk north, east, south and west. Q, E, Z and C walk northwest, northeast, southwest and southeast.
        </p>
        <div className="lg-main">
          <div className="lg-screen">
            <div className="lg-room">
              {ROOM_IDS.map((id) => {
                const shown = id === s.here;
                return <RoomText key={id} id={id} room={ROOMS[id]} shown={shown} noteOn={s.revealed.includes(id)} again={shown && s.say?.look ? s.say.n : undefined} />;
              })}
            </div>
            <p className="lg-say" aria-live="polite">
              {s.say ? (
                <span key={s.say.n}>
                  {s.say.text}
                  {s.say.sr && <span className="lg-sr"> {s.say.sr}</span>}
                </span>
              ) : (
                <span className="lg-hint">Pick a direction, or look and search.</span>
              )}
            </p>
          </div>
          <div className="lg-act">
            <button type="button" className="demo-btn" onClick={() => dispatch({ type: "look" })}>
              Look
            </button>
            <button type="button" className="demo-btn" onClick={() => dispatch({ type: "search", roll: Math.random(), pick: Math.random(), amount: Math.random() })}>
              Search
            </button>
            <button type="button" className="demo-btn lg-reset" disabled={pristine} onClick={reset}>
              Start over
            </button>
          </div>
        </div>
        <div className="lg-side">
          <RoomMap s={s} />
          <div className="lg-pad" role="group" aria-label="Compass">
            {PAD.map((d) => {
              if (d === null) {
                return <span key="hub" className="lg-hub" aria-hidden="true" />;
              }
              const meta = DIRS[d];
              const to = exitOf(s.here, d, s.revealed);
              const far = to !== undefined && !isRoom(to);
              const label = !to ? `No exit ${meta.name}` : far ? `Go ${meta.name}, past the edge of this slice` : `Go ${meta.name}`;
              return (
                <button
                  key={d}
                  type="button"
                  className={far ? "lg-dir lg-far" : "lg-dir"}
                  aria-disabled={!to || undefined}
                  aria-label={label}
                  title={label}
                  aria-keyshortcuts={meta.key}
                  onClick={() => dispatch({ type: "go", dir: d })}
                >
                  {meta.abbr}
                </button>
              );
            })}
          </div>
        </div>
        <ol className="lg-log" aria-live="polite" aria-label="Your moves">
          {s.trail.map((t, i) => (
            <li key={t.n} aria-current={i === s.trail.length - 1 ? "location" : undefined}>
              {t.dir && (
                <>
                  <b aria-hidden="true">{DIRS[t.dir].abbr}</b>
                  <span className="lg-sr">{DIRS[t.dir].name} to </span>
                </>
              )}
              {ROOMS[t.room].name}
            </li>
          ))}
        </ol>
      </div>
    </Panel>
  );
}
