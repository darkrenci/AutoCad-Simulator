// Vite includes matching project files in the build and returns deployment-safe URLs.
// Filenames are the stable tutorial variation IDs, for example line-standard.mp4.
const videoFiles = import.meta.glob<string>('../assets/tutorials/*.{mp4,webm,ogg}', {
  eager: true,
  query: '?url',
  import: 'default',
});

const videosByFilename = Object.fromEntries(
  Object.entries(videoFiles).map(([path, url]) => {
    const filename = path.split('/').pop() || '';
    return [filename.replace(/\.(mp4|webm|ogg)$/i, ''), url];
  })
);

// Existing video filenames can be mapped without renaming or duplicating the files.
const videoAliases: Record<string, string> = {
  'line-standard': 'DRAW PANEL_LINE TOOL',
  'pline-standard': 'DRAW PANEL_POLYLINE TOOL',
  'line-pline': 'DRAW PANEL_POLYLINE TOOL',
  'circle-radius': 'DRAW PANEL_CIRCLE TOOL_CENTER RADIUS TOOL',
  'circle-diameter': 'DRAW PANEL_CIRCLE TOOL_CENTER DIAMETER TOOL',
  'circle-2p': 'DRAW PANEL_CIRCLE TOOL_2-POINT TOOL',
  'circle-3p': 'DRAW PANEL_CIRCLE TOOL_3-POINT TOOL',
  'circle-ttr': 'DRAW PANEL_CIRCLE TOOL_TAN, TAN, RADIUS TOOL',
  'circle-ttt': 'DRAW PANEL_CIRCLE TOOL_TAN, TAN, TAN TOOL',
  'ellipse-center': 'DRAW PANEL_ELLIPSE TOOL_CENTER',
  'ellipse-axis': 'DRAW PANEL_ELLIPSE TOOL_AXIS, END',
  'ellipse-arc': 'DRAW PANEL_ELLIPSE TOOL_ELLIPTICAL ARC',
  'arc-3point': 'DRAW PANEL_ARC TOOL_3-POINT TOOL',
  'arc-csa': 'DRAW PANEL_ARC TOOL_CENTER, START, ANGLE',
  'arc-cse': 'DRAW PANEL_ARC TOOL_CENTER, START, END',
  'arc-csl': 'DRAW PANEL_ARC TOOL_CENTER, START, LENGTH',
  'arc-continue': 'DRAW PANEL_ARC TOOL_CONTINUE',
  'arc-sca': 'DRAW PANEL_ARC TOOL_START, CENTER, ANGLE',
  'arc-sce': 'DRAW PANEL_ARC TOOL_START, CENTER, END',
  'arc-scl': 'DRAW PANEL_ARC TOOL_START, CENTER, LENGTH',
  'arc-sea': 'DRAW PANEL_ARC TOOL_START, END, ANGLE',
  'arc-sed': 'DRAW PANEL_ARC TOOL_START, END, DIRECTION',
  'arc-ser': 'DRAW PANEL_ARC TOOL_START, END, RADIUS',
  'hatch-pattern': 'DRAW PANEL_HATCH TOOL_HATCH',
  'hatch-gradient': 'DRAW PANEL_HATCH TOOL_GRADIENT',
  'hatch-boundary': 'DRAW PANEL_HATCH TOOL_BOUNDARY',
  'rect-standard': 'DRAW PANEL_RECTANGLE TOOL',
  'rect-polygon': 'DRAW PANEL_POLYGON TOOL',
  'dim-linear': 'ANNOTATION PANEL_DIMENSION_LINEAR',
  'dimlinear-standard': 'ANNOTATION PANEL_DIMENSION_LINEAR',
  'dim-aligned': 'ANNOTATION PANEL_DIMENSION_ALIGNED',
  'dimaligned-standard': 'ANNOTATION PANEL_DIMENSION_ALIGNED',
  'dim-angular': 'ANNOTATION PANEL_DIMENSION_ANGULAR',
  'dimangular-standard': 'ANNOTATION PANEL_DIMENSION_ANGULAR',
  'dim-radius': 'ANNOTATION PANEL_DIMENSION_RADIUS',
  'dimradius-standard': 'ANNOTATION PANEL_DIMENSION_RADIUS',
  'dim-arclength': 'ANNOTATION PANEL_DIMENSION_ARC LENGTH',
  'dim-diameter': 'ANNOTATION PANEL_DIMENSION_DIAMETER',
  'dim-ordinate': 'ANNOTATION PANEL_DIMENSION_ORDINATE',
  'dim-jogged': 'ANNOTATION PANEL_DIMENSION_JOGGED',
};

export function getBuiltInVideo(variationId: string): string | undefined {
  return videosByFilename[videoAliases[variationId] || variationId];
}
