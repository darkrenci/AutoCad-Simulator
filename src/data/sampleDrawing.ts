import { LayerItem } from '../types/cad';

export const DEFAULT_CAD_LAYERS: LayerItem[] = [
  { id: '0', name: '0', color: '#ffffff', on: true, frozen: false, locked: false, lineweight: 'Default', linetype: 'Continuous' },
  { id: 'a-wall', name: 'A-WALL', color: '#00ffff', on: true, frozen: false, locked: false, lineweight: '0.35 mm', linetype: 'Continuous' },
  { id: 'a-door', name: 'A-DOOR', color: '#00ff66', on: true, frozen: false, locked: false, lineweight: '0.25 mm', linetype: 'Continuous' },
  { id: 'a-glaz', name: 'A-GLAZ', color: '#ffff00', on: true, frozen: false, locked: false, lineweight: '0.18 mm', linetype: 'Continuous' },
  { id: 'a-furn', name: 'A-FURN', color: '#ff00ff', on: true, frozen: false, locked: false, lineweight: '0.18 mm', linetype: 'Continuous' },
  { id: 'a-dims', name: 'A-DIMS', color: '#ff3b30', on: true, frozen: false, locked: false, lineweight: '0.18 mm', linetype: 'Continuous' },
  { id: 'a-text', name: 'A-TEXT', color: '#ffffff', on: true, frozen: false, locked: false, lineweight: '0.25 mm', linetype: 'Continuous' },
  { id: 'a-grid', name: 'A-GRID', color: '#8e8e93', on: true, frozen: false, locked: false, lineweight: '0.13 mm', linetype: 'CENTER' },
];

export interface CADDrawingElement {
  id: string;
  type: 'line' | 'rect' | 'circle' | 'arc' | 'text' | 'dim';
  layer: string;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  cx?: number;
  cy?: number;
  r?: number;
  text?: string;
  width?: number;
  height?: number;
  value?: string;
  dash?: string;
}

export const ARCHITECTURAL_FLOOR_PLAN_ELEMENTS: CADDrawingElement[] = [
  // Grid Lines
  { id: 'g1', type: 'line', layer: 'a-grid', x1: 60, y1: 40, x2: 60, y2: 440, dash: '4,4' },
  { id: 'g2', type: 'line', layer: 'a-grid', x1: 280, y1: 40, x2: 280, y2: 440, dash: '4,4' },
  { id: 'g3', type: 'line', layer: 'a-grid', x1: 520, y1: 40, x2: 520, y2: 440, dash: '4,4' },
  { id: 'ga', type: 'line', layer: 'a-grid', x1: 40, y1: 80, x2: 540, y2: 80, dash: '4,4' },
  { id: 'gb', type: 'line', layer: 'a-grid', x1: 40, y1: 240, x2: 540, y2: 240, dash: '4,4' },
  { id: 'gc', type: 'line', layer: 'a-grid', x1: 40, y1: 400, x2: 540, y2: 400, dash: '4,4' },

  // Grid Bubbles
  { id: 'gb1', type: 'circle', layer: 'a-grid', cx: 60, cy: 30, r: 12 },
  { id: 'gt1', type: 'text', layer: 'a-grid', x1: 56, y1: 34, text: '1' },
  { id: 'gb2', type: 'circle', layer: 'a-grid', cx: 280, cy: 30, r: 12 },
  { id: 'gt2', type: 'text', layer: 'a-grid', x1: 276, y1: 34, text: '2' },
  { id: 'gb3', type: 'circle', layer: 'a-grid', cx: 520, cy: 30, r: 12 },
  { id: 'gt3', type: 'text', layer: 'a-grid', x1: 516, y1: 34, text: '3' },
  { id: 'gba', type: 'circle', layer: 'a-grid', cx: 28, cy: 80, r: 12 },
  { id: 'gta', type: 'text', layer: 'a-grid', x1: 24, y1: 84, text: 'A' },
  { id: 'gbb', type: 'circle', layer: 'a-grid', cx: 28, cy: 240, r: 12 },
  { id: 'gtb', type: 'text', layer: 'a-grid', x1: 24, y1: 244, text: 'B' },
  { id: 'gbc', type: 'circle', layer: 'a-grid', cx: 28, cy: 400, r: 12 },
  { id: 'gtc', type: 'text', layer: 'a-grid', x1: 24, y1: 404, text: 'C' },

  // Exterior Walls
  { id: 'w_ext_top_out', type: 'line', layer: 'a-wall', x1: 60, y1: 80, x2: 520, y2: 80 },
  { id: 'w_ext_top_in', type: 'line', layer: 'a-wall', x1: 70, y1: 90, x2: 510, y2: 90 },
  { id: 'w_ext_bot_out', type: 'line', layer: 'a-wall', x1: 60, y1: 400, x2: 520, y2: 400 },
  { id: 'w_ext_bot_in', type: 'line', layer: 'a-wall', x1: 70, y1: 390, x2: 510, y2: 390 },
  { id: 'w_ext_lft_out', type: 'line', layer: 'a-wall', x1: 60, y1: 80, x2: 60, y2: 400 },
  { id: 'w_ext_lft_in', type: 'line', layer: 'a-wall', x1: 70, y1: 90, x2: 70, y2: 390 },
  { id: 'w_ext_rgt_out', type: 'line', layer: 'a-wall', x1: 520, y1: 80, x2: 520, y2: 400 },
  { id: 'w_ext_rgt_in', type: 'line', layer: 'a-wall', x1: 510, y1: 90, x2: 510, y2: 390 },

  // Interior Partitions
  { id: 'w_int_v1', type: 'line', layer: 'a-wall', x1: 280, y1: 90, x2: 280, y2: 280 },
  { id: 'w_int_v2', type: 'line', layer: 'a-wall', x1: 288, y1: 90, x2: 288, y2: 280 },
  { id: 'w_int_h1', type: 'line', layer: 'a-wall', x1: 70, y1: 240, x2: 200, y2: 240 },
  { id: 'w_int_h2', type: 'line', layer: 'a-wall', x1: 70, y1: 248, x2: 200, y2: 248 },
  { id: 'w_int_bath_v1', type: 'line', layer: 'a-wall', x1: 200, y1: 240, x2: 200, y2: 390 },
  { id: 'w_int_bath_v2', type: 'line', layer: 'a-wall', x1: 192, y1: 248, x2: 192, y2: 390 },

  // Doors with swing arcs
  { id: 'd_entry_leaf', type: 'line', layer: 'a-door', x1: 330, y1: 400, x2: 330, y2: 360 },
  { id: 'd_entry_arc', type: 'arc', layer: 'a-door', cx: 330, cy: 400, r: 40 },
  { id: 'd_bed_leaf', type: 'line', layer: 'a-door', x1: 280, y1: 240, x2: 245, y2: 240 },
  { id: 'd_bed_arc', type: 'arc', layer: 'a-door', cx: 280, cy: 240, r: 35 },

  // Windows
  { id: 'win_liv', type: 'rect', layer: 'a-glaz', x1: 340, y1: 78, width: 80, height: 14 },
  { id: 'win_bed', type: 'rect', layer: 'a-glaz', x1: 120, y1: 78, width: 70, height: 14 },

  // Furniture Blocks
  { id: 'bed_frame', type: 'rect', layer: 'a-furn', x1: 85, y1: 110, width: 75, height: 90 },
  { id: 'bed_pillow1', type: 'rect', layer: 'a-furn', x1: 92, y1: 115, width: 26, height: 18 },
  { id: 'bed_pillow2', type: 'rect', layer: 'a-furn', x1: 126, y1: 115, width: 26, height: 18 },
  { id: 'sofa_back', type: 'rect', layer: 'a-furn', x1: 340, y1: 150, width: 110, height: 35 },
  { id: 'coffee_table', type: 'rect', layer: 'a-furn', x1: 360, y1: 200, width: 70, height: 35 },
  { id: 'kitchen_top', type: 'rect', layer: 'a-furn', x1: 440, y1: 270, width: 68, height: 118 },
  { id: 'kitchen_sink', type: 'circle', layer: 'a-furn', cx: 474, cy: 320, r: 16 },

  // Concrete Columns
  { id: 'col1', type: 'rect', layer: 'a-wall', x1: 54, y1: 74, width: 14, height: 14 },
  { id: 'col2', type: 'rect', layer: 'a-wall', x1: 274, y1: 74, width: 14, height: 14 },
  { id: 'col3', type: 'rect', layer: 'a-wall', x1: 514, y1: 74, width: 14, height: 14 },
  { id: 'col4', type: 'rect', layer: 'a-wall', x1: 54, y1: 394, width: 14, height: 14 },
  { id: 'col5', type: 'rect', layer: 'a-wall', x1: 514, y1: 394, width: 14, height: 14 },

  // Room Tags
  { id: 'txt_living', type: 'text', layer: 'a-text', x1: 345, y1: 260, text: 'LIVING ROOM' },
  { id: 'txt_living_dim', type: 'text', layer: 'a-text', x1: 352, y1: 272, text: '4.50 x 3.80 m' },
  { id: 'txt_bed', type: 'text', layer: 'a-text', x1: 120, y1: 215, text: 'BEDROOM' },
  { id: 'txt_bed_dim', type: 'text', layer: 'a-text', x1: 125, y1: 227, text: '3.60 x 3.20 m' },
  { id: 'txt_bath', type: 'text', layer: 'a-text', x1: 110, y1: 320, text: 'BATHROOM' },
  { id: 'txt_kitchen', type: 'text', layer: 'a-text', x1: 395, y1: 345, text: 'KITCHEN' },

  // Dimensions
  { id: 'dim_top_val', type: 'text', layer: 'a-dims', x1: 260, y1: 65, text: '8,200 mm' },
  { id: 'dim_top_line', type: 'line', layer: 'a-dims', x1: 60, y1: 70, x2: 520, y2: 70 },
];
