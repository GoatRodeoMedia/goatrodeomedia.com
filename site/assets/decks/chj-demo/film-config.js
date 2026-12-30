// THE FILM: media, scene order and timing. The words are in config.js (SITE.hero). The engine (film.js) contains no brand or scene names. All times are seconds.
// shade = how much the picture is darkened behind the caption (1 if left out). aside = keep the caption in the left margin on wide screens.
// key = the moment that stands for the scene. show = when its caption is on screen (leave it out for a scene without words). Key pictures are film/key-l-FRAME.webp and film/key-s-FRAME.webp (FRAME = number of the still at that moment).
window.FILM = {
  folder: 'film/', version: 10, seconds: 180, perPack: 24,
  // stills for scrolling: from this second on, this many pictures for each second. More where things move fast. Must divide 30.
  rates: [[0, 6], [18.5, 15], [20.5, 6], [56, 15], [62, 6], [66, 15], [68, 6], [71, 10], [101, 15], [113.5, 6], [136.5, 15], [151.5, 6], [161, 15], [163, 6], [169, 15], [171, 10], [177, 6]],
  preview: 3, previewOrder: [0, 6, 3, 9, 1, 7, 4, 10, 2, 8, 5],   // each small pack holds every 11th picture, starting at these
                                             // small pictures of the whole film, this many a second, loaded first so fast scrolling always has the right moment to show
  // sheets laid out by the page itself, so each one fits any screen whole with room on all sides and its caption beside it. Sizes are in units of the desk (a sheet is 3 x 2).
  // pages = [picture, the second it starts to move in]. They turn like pages: one leaves at the top, the next follows from below, and two never touch or show through each other. turn = seconds for one turn.
  // start / end = the film's own view (centre x, centre y, visible height) where the page takes over and hands back; wide / tall are for the wide and the upright film. stops = the moments shown when motion is reduced.
  // clean = until this second a jump is a plain cut, so no drawing can show through another picture.
  sheets: { from: 20.3, to: 49.75, clean: 68, fit: [20.4, 24], leave: [45.9, 49.7], desk: 'desk', deskWidth: 9, size: [3, 2], turn: 1.6,
    pages: [['a0', 20.4], ['a1', 26.5], ['a2', 30.7], ['a3', 34.9], ['a4', 39.1], ['a0', 43.3]],
    start: [-0.2, -0.2205, 1.339], end: { wide: [0.44, 0.61, 2.1445], tall: [0.43, 0.42, 3.0673] }, stops: [25.3, 29.6, 33.8, 38, 42.2, 49.7] },
  video: { wide: 'stream/film-l.mp4', tall: 'stream/film-s.mp4' },        // tall = 3:4 picture for upright phones and tablets
  scroll: 12,                                                             // scroll distance for each second of film (100 = one screen)
  opening: 6.2, wait: 1600,                                               // when the opening words leave; pause before the film starts (milliseconds)
  paced: [{ from: 20.3, to: 45.9, room: 3.6, edges: [27.3, 31.5, 35.7, 39.9, 44.1], stops: [25.3, 29.6, 33.8, 38, 42.2, 45.7] }], // here scrolling picks a sheet, and the sheet turns at its own speed. edges = where one stop's part of the page ends and the next begins. room = times the usual scroll distance. No sheet is ever skipped
  pacedSpeed: 1.5, pacedMax: 2, restSpeed: 2.2,                            // film seconds per second: a sheet turning; the fastest it may turn when the visitor is far ahead; the still moments between
  controls: { play: 'Play', pause: 'Pause', replay: 'Replay', playLabel: 'Play the film from here', pauseLabel: 'Pause the film', replayLabel: 'Play the film again', hintAuto: 'Scroll to take control', hintHand: 'Scroll to explore', hintEnd: 'Scroll to continue' },
  scenes: [
    { id: 'napkin',     key: 13.8,  show: [8.2, 14.8] },
    { id: 'sketch',     key: 18.2 },
    { id: 'blueprints', key: 25.3,  show: [23.8, 45.4],   shade: 0, aside: true },
    { id: 'approval',   key: 54.4,  show: [49.8, 55.8],   shade: .35 },
    { id: 'rendering',  key: 65,    show: [61.7, 65.8] },
    { id: 'land',       key: 74.8,  show: [67.7, 75.6] },
    { id: 'ground',     key: 79.8,  show: [76.8, 87.4] },
    { id: 'foundation', key: 87.8 },
    { id: 'framing',    key: 100.8, show: [89.4, 100.8] },
    { id: 'exploded',   key: 108.3 },
    { id: 'finishes',   key: 121.5, show: [111, 122.4] },
    { id: 'kitchen',    key: 129.8, show: [123.4, 130.6] },
    { id: 'finished',   key: 136,   show: [132.4, 137.4] },
    { id: 'enter',      key: 146 },
    { id: 'view',       key: 160,   show: [153.4, 160.8] },
    { id: 'fireside',   key: 168 },
    { id: 'question',   key: 179.8, show: [173.6, 999] }
  ]
};
