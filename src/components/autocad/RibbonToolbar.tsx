import React, { useState, useRef, useEffect } from 'react';
import { AutoCADTool } from '../../types/cad';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Sparkles,
  Check,
  Spline,
  MoveUpRight,
  ArrowUpRight,
  CircleDot,
  Ellipsis,
  Orbit,
  Disc,
  Cloud,
  SquareDashed,
} from 'lucide-react';
import { QuickCalcModal } from './QuickCalcModal';
import { LayerManagerModal } from './LayerManagerModal';
import { QuickSelectModal } from './QuickSelectModal';
import { TableModal } from './TableModal';

interface RibbonToolbarProps {
  tools: AutoCADTool[];
  selectedToolId: string;
  selectedVariationId: string;
  onSelectTool: (toolId: string, variationId?: string) => void;
  activeLayerName?: string;
  activeLayerColor?: string;
  onSetActiveLayer?: (name: string, color: string) => void;
  onReturnToDashboard?: () => void;
}

interface DropdownItem {
  id: string;
  name: string;
  code: string;
  iconPath?: string;
  toolId: string;
  variationId?: string;
  description?: string;
}

interface RibbonHotspot {
  id: string;
  toolId: string;
  defaultVariationId?: string;
  name: string;
  alias: string;
  desc: string;
  leftPct: number;
  topPct: number;
  widthPct: number;
  heightPct: number;
  isDropdownTrigger?: boolean;
  dropdownId?: string;
  isPrimary?: boolean;
}

export const RibbonToolbar: React.FC<RibbonToolbarProps> = ({
  tools,
  selectedToolId,
  selectedVariationId,
  onSelectTool,
  activeLayerName = '0',
  activeLayerColor = '#ffffff',
  onSetActiveLayer,
  onReturnToDashboard,
}) => {
  const [activeTab, setActiveTab] = useState('Home');
  const [activeDrawingTab, setActiveDrawingTab] = useState('Drawing1');
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [dropdownPos, setDropdownPos] = useState<{ left: number; top: number } | null>(null);
  const [hoveredHotspot, setHoveredHotspot] = useState<RibbonHotspot | null>(null);
  const [tooltipLeft, setTooltipLeft] = useState<number>(40);
  const [tabNotice, setTabNotice] = useState<string | null>(null);
  const [fitMode, setFitMode] = useState<'fit' | 'scroll'>('scroll');

  // Modals state
  const [isQuickCalcOpen, setIsQuickCalcOpen] = useState(false);
  const [isLayerManagerOpen, setIsLayerManagerOpen] = useState(false);
  const [isQuickSelectOpen, setIsQuickSelectOpen] = useState(false);
  const [isTableModalOpen, setIsTableModalOpen] = useState(false);

  // Layers list for layer manager modal and dropdown
  const [layersList, setLayersList] = useState([
    { id: 'l-0', name: '0', color: '#ffffff', on: true, frozen: false, locked: false, lineweight: '0.25mm', linetype: 'Continuous' },
    { id: 'l-def', name: 'Defpoints', color: '#888888', on: true, frozen: false, locked: false, lineweight: '0.15mm', linetype: 'Continuous' },
    { id: 'l-wall', name: 'A-WALL', color: '#00ffff', on: true, frozen: false, locked: false, lineweight: '0.50mm', linetype: 'Continuous' },
    { id: 'l-door', name: 'A-DOOR', color: '#00ff00', on: true, frozen: false, locked: false, lineweight: '0.25mm', linetype: 'Continuous' },
    { id: 'l-glaz', name: 'A-GLAZ', color: '#38bdf8', on: true, frozen: false, locked: false, lineweight: '0.20mm', linetype: 'Continuous' },
    { id: 'l-anno', name: 'A-ANNO', color: '#ffff00', on: true, frozen: false, locked: false, lineweight: '0.18mm', linetype: 'Continuous' },
    { id: 'l-grid', name: 'S-GRID', color: '#ff00ff', on: true, frozen: false, locked: true, lineweight: '0.13mm', linetype: 'CENTER2' },
  ]);

  const ribbonWrapperRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleGlobalClick = () => {
      setOpenDropdown(null);
      setDropdownPos(null);
    };
    window.addEventListener('click', handleGlobalClick);
    return () => window.removeEventListener('click', handleGlobalClick);
  }, []);

  const scrollRibbon = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -350 : 350;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
      setOpenDropdown(null);
      setDropdownPos(null);
    }
  };

  const handleToolClick = (toolId: string, variationId?: string, openModal?: string) => {
    onSelectTool(toolId, variationId);
    setOpenDropdown(null);
    setDropdownPos(null);

    if (openModal === 'quickcalc' || toolId === 'quickcalc') {
      setIsQuickCalcOpen(true);
    } else if (openModal === 'layers' || toolId === 'layer-properties') {
      setIsLayerManagerOpen(true);
    } else if (openModal === 'qselect' || toolId === 'qselect') {
      setIsQuickSelectOpen(true);
    } else if (openModal === 'table' || toolId === 'table') {
      setIsTableModalOpen(true);
    }
  };

  const handleToggleLayer = (layerId: string, prop: 'on' | 'frozen' | 'locked') => {
    setLayersList((prev) =>
      prev.map((l) => (l.id === layerId ? { ...l, [prop]: !l[prop] } : l))
    );
  };

  const handleAddLayer = (newLayer: any) => {
    setLayersList((prev) => [...prev, newLayer]);
    onSetActiveLayer?.(newLayer.name, newLayer.color);
  };

  // ==========================================
  // DROPDOWN MENUS DEFINITIONS WITH REAL ICONS
  // ==========================================
  const DROPDOWN_MENUS: { [key: string]: { title: string; items: DropdownItem[] } } = {
    circle: {
      title: 'Circle Methods',
      items: [
        {
          id: 'circle-radius',
          name: 'Center, Radius',
          code: 'R',
          iconPath: '/assets/autocad_icons/Icons/DRAW PANEL/CIRCLE/CENTER,RADIUS.png',
          toolId: 'circle',
          variationId: 'circle-radius',
          description: 'Creates circle by center point and radius distance.',
        },
        {
          id: 'circle-diameter',
          name: 'Center, Diameter',
          code: 'D',
          iconPath: '/assets/autocad_icons/Icons/DRAW PANEL/CIRCLE/CENTER, DIAMETER.png',
          toolId: 'circle',
          variationId: 'circle-diameter',
          description: 'Creates circle by center point and full diameter.',
        },
        {
          id: 'circle-2p',
          name: '2-Point',
          code: '2P',
          iconPath: '/assets/autocad_icons/Icons/DRAW PANEL/CIRCLE/2-POINT.png',
          toolId: 'circle',
          variationId: 'circle-2p',
          description: 'Two points define the diameter endpoints.',
        },
        {
          id: 'circle-3p',
          name: '3-Point',
          code: '3P',
          iconPath: '/assets/autocad_icons/Icons/DRAW PANEL/CIRCLE/3-POINT.png',
          toolId: 'circle',
          variationId: 'circle-3p',
          description: 'Circle passing through three boundary points.',
        },
        {
          id: 'circle-ttr',
          name: 'Tan, Tan, Radius',
          code: 'TTR',
          iconPath: '/assets/autocad_icons/Icons/DRAW PANEL/CIRCLE/TAN, TAN, RADIUS.png',
          toolId: 'circle',
          variationId: 'circle-ttr',
          description: 'Tangent to two entities with specified radius.',
        },
        {
          id: 'circle-ttt',
          name: 'Tan, Tan, Tan',
          code: 'TTT',
          iconPath: '/assets/autocad_icons/Icons/DRAW PANEL/CIRCLE/TAN, TAN, TAN.png',
          toolId: 'circle',
          variationId: 'circle-ttt',
          description: 'Tangent to three boundary entities.',
        },
      ],
    },
    arc: {
      title: 'Arc Methods',
      items: [
        {
          id: 'arc-3point',
          name: '3-Point',
          code: '3P',
          iconPath: '/assets/autocad_icons/Icons/DRAW PANEL/ARC/3 POINTS.png',
          toolId: 'arc',
          variationId: 'arc-3point',
          description: 'Creates arc using three points on circumference.',
        },
        {
          id: 'arc-sce',
          name: 'Start, Center, End',
          code: 'SCE',
          iconPath: '/assets/autocad_icons/Icons/DRAW PANEL/ARC/START, CENTER, END.png',
          toolId: 'arc',
          variationId: 'arc-sce',
          description: 'Arc defined by start point, center, and end point.',
        },
        {
          id: 'arc-sca',
          name: 'Start, Center, Angle',
          code: 'SCA',
          iconPath: '/assets/autocad_icons/Icons/DRAW PANEL/ARC/START, CENTER, ANGLE.png',
          toolId: 'arc',
          variationId: 'arc-sca',
          description: 'Arc defined by start point, center, and included angle.',
        },
        {
          id: 'arc-scl',
          name: 'Start, Center, Length',
          code: 'SCL',
          iconPath: '/assets/autocad_icons/Icons/DRAW PANEL/ARC/START, CENTER, LENGHT.png',
          toolId: 'arc',
          variationId: 'arc-scl',
          description: 'Arc defined by start point, center, and chord length.',
        },
        {
          id: 'arc-sea',
          name: 'Start, End, Angle',
          code: 'SEA',
          iconPath: '/assets/autocad_icons/Icons/DRAW PANEL/ARC/START, END, ANGLE.png',
          toolId: 'arc',
          variationId: 'arc-sea',
          description: 'Arc defined by start point, end point, and angle.',
        },
        {
          id: 'arc-ser',
          name: 'Start, End, Radius',
          code: 'SER',
          iconPath: '/assets/autocad_icons/Icons/DRAW PANEL/ARC/START, END, DIRECTION AND RADIUS.png',
          toolId: 'arc',
          variationId: 'arc-ser',
          description: 'Creates an arc from two endpoints and a radius.',
        },
        {
          id: 'arc-sed',
          name: 'Start, End, Direction',
          code: 'SED',
          iconPath: '/assets/autocad_icons/Icons/DRAW PANEL/ARC/START, END, DIRECTION AND RADIUS.png',
          toolId: 'arc',
          variationId: 'arc-sed',
          description: 'Arc defined by start, end, and tangent direction.',
        },
        {
          id: 'arc-cse',
          name: 'Center, Start, End',
          code: 'CSE',
          iconPath: '/assets/autocad_icons/Icons/DRAW PANEL/ARC/CENTER, START, END.png',
          toolId: 'arc',
          variationId: 'arc-cse',
          description: 'Arc defined by center, start, and end.',
        },
        {
          id: 'arc-csa',
          name: 'Center, Start, Angle',
          code: 'CSA',
          iconPath: '/assets/autocad_icons/Icons/DRAW PANEL/ARC/CENTER, START, ANGLE.png',
          toolId: 'arc',
          variationId: 'arc-csa',
          description: 'Arc defined by center, start, and included angle.',
        },
        {
          id: 'arc-csl',
          name: 'Center, Start, Length',
          code: 'CSL',
          iconPath: '/assets/autocad_icons/Icons/DRAW PANEL/ARC/CENTER, START, LENGHT.png',
          toolId: 'arc',
          variationId: 'arc-csl',
          description: 'Arc defined by center, start, and chord length.',
        },
        {
          id: 'arc-continue',
          name: 'Continue',
          code: 'CONT',
          iconPath: '/assets/autocad_icons/Icons/DRAW PANEL/ARC/CONTINUE.png',
          toolId: 'arc',
          variationId: 'arc-continue',
          description: 'Continues an arc tangent to the last drawn segment.',
        },
      ],
    },
    rectangle: {
      title: 'Rectangle & Polygon',
      items: [
        {
          id: 'rect-standard',
          name: 'Rectangle',
          code: 'REC',
          iconPath: '/assets/autocad_icons/Icons/DRAW PANEL/RECTANGLE/RECTANGLE.png',
          toolId: 'rectangle',
          variationId: 'rect-standard',
          description: 'Creates a rectangular polyline by two corners.',
        },
        {
          id: 'rect-polygon',
          name: 'Polygon',
          code: 'POL',
          iconPath: '/assets/autocad_icons/Icons/DRAW PANEL/RECTANGLE/POLYGON.png',
          toolId: 'rectangle',
          variationId: 'rect-polygon',
          description: 'Creates an equilateral regular polygon (3-1024 sides).',
        },
      ],
    },
    ellipse: {
      title: 'Ellipse Methods',
      items: [
        {
          id: 'ellipse-center',
          name: 'Center',
          code: 'C',
          iconPath: '/assets/autocad_icons/Icons/DRAW PANEL/ELLIPSE/CENTER.png',
          toolId: 'ellipse',
          variationId: 'ellipse-center',
          description: 'Creates an ellipse from center point and two axes.',
        },
        {
          id: 'ellipse-axis',
          name: 'Axis, End',
          code: 'A',
          iconPath: '/assets/autocad_icons/Icons/DRAW PANEL/ELLIPSE/AXIS, END.png',
          toolId: 'ellipse',
          variationId: 'ellipse-axis',
          description: 'Creates an ellipse from endpoints of first axis.',
        },
        {
          id: 'ellipse-arc',
          name: 'Elliptical Arc',
          code: 'ARC',
          iconPath: '/assets/autocad_icons/Icons/DRAW PANEL/ELLIPSE/ELLIPTICAL, ARC.png',
          toolId: 'ellipse',
          variationId: 'ellipse-arc',
          description: 'Creates an elliptical arc segment with sweep angle.',
        },
      ],
    },
    hatch: {
      title: 'Hatch & Gradient',
      items: [
        {
          id: 'hatch-pattern',
          name: 'Hatch',
          code: 'H',
          iconPath: '/assets/autocad_icons/Icons/DRAW PANEL/HATCH/HATCH.png',
          toolId: 'hatch',
          variationId: 'hatch-pattern',
          description: 'Fills boundary with architectural pattern (ANSI31, AR-CONC).',
        },
        {
          id: 'hatch-gradient',
          name: 'Gradient',
          code: 'GRAD',
          iconPath: '/assets/autocad_icons/Icons/DRAW PANEL/HATCH/GRADIENT.png',
          toolId: 'hatch',
          variationId: 'hatch-gradient',
          description: 'Fills area with a smooth dual-tone color transition.',
        },
        {
          id: 'hatch-boundary',
          name: 'Boundary',
          code: 'BO',
          iconPath: '/assets/autocad_icons/Icons/DRAW PANEL/HATCH/BOUNDARY.png',
          toolId: 'hatch',
          variationId: 'hatch-boundary',
          description: 'Creates a polyline region from an enclosed area.',
        },
      ],
    },
    trim: {
      title: 'Trim & Extend',
      items: [
        {
          id: 'trim-quick',
          name: 'Trim',
          code: 'TR',
          iconPath: '/assets/autocad_icons/Icons/MODIFY PANEL/TRIM/TRIM.png',
          toolId: 'trim',
          variationId: 'trim-quick',
          description: 'Trims objects to meet cutting boundaries.',
        },
        {
          id: 'extend-quick',
          name: 'Extend',
          code: 'EX',
          iconPath: '/assets/autocad_icons/Icons/MODIFY PANEL/TRIM/EXTEND.png',
          toolId: 'extend',
          variationId: 'extend-quick',
          description: 'Extends objects to meet other geometry boundaries.',
        },
      ],
    },
    fillet: {
      title: 'Fillet & Chamfer',
      items: [
        {
          id: 'fillet-radius',
          name: 'Fillet',
          code: 'F',
          iconPath: '/assets/autocad_icons/Icons/MODIFY PANEL/FILLET/FILLET.png',
          toolId: 'fillet',
          variationId: 'fillet-radius',
          description: 'Rounds or connects two objects with an arc radius.',
        },
        {
          id: 'fillet-chamfer',
          name: 'Chamfer',
          code: 'CHA',
          iconPath: '/assets/autocad_icons/Icons/MODIFY PANEL/FILLET/CHAMFER.png',
          toolId: 'fillet',
          variationId: 'fillet-radius',
          description: 'Bevels or chamfers the edges of two intersecting lines.',
        },
        {
          id: 'fillet-blend',
          name: 'Blend Curves',
          code: 'BLE',
          iconPath: '/assets/autocad_icons/Icons/MODIFY PANEL/FILLET/BLEND CURVE.png',
          toolId: 'fillet',
          variationId: 'fillet-radius',
          description: 'Creates a smooth spline curve between two lines or curves.',
        },
      ],
    },
    array: {
      title: 'Array Patterns',
      items: [
        {
          id: 'array-rect',
          name: 'Rectangular Array',
          code: 'RECT',
          iconPath: '/assets/autocad_icons/Icons/MODIFY PANEL/ARRAY/RETANGULAR ARRAY.png',
          toolId: 'array',
          variationId: 'array-rect',
          description: 'Copies objects into rows and columns grid.',
        },
        {
          id: 'array-path',
          name: 'Path Array',
          code: 'PATH',
          iconPath: '/assets/autocad_icons/Icons/MODIFY PANEL/ARRAY/PATH ARRAY.png',
          toolId: 'array',
          variationId: 'array-path',
          description: 'Evenly distributes copies along a selected curve.',
        },
        {
          id: 'array-polar',
          name: 'Polar Array',
          code: 'POLAR',
          iconPath: '/assets/autocad_icons/Icons/MODIFY PANEL/ARRAY/POLAR ARRAY.png',
          toolId: 'array',
          variationId: 'array-polar',
          description: 'Distributes copies circular around a center point.',
        },
      ],
    },
    text: {
      title: 'Text Types',
      items: [
        {
          id: 'text-mtext',
          name: 'Multiline Text',
          code: 'MT',
          iconPath: '/assets/autocad_icons/Icons/ANNOTATION PANEL/TEXT/MULTILINE TEXT.png',
          toolId: 'text',
          variationId: 'text-mtext',
          description: 'Creates paragraph text with full rich formatting.',
        },
        {
          id: 'text-single',
          name: 'Single Line Text',
          code: 'DT',
          iconPath: '/assets/autocad_icons/Icons/ANNOTATION PANEL/TEXT/SINGLE LINE.png',
          toolId: 'text',
          variationId: 'text-mtext',
          description: 'Creates single-line text for quick tags and notes.',
        },
      ],
    },
    dimension: {
      title: 'Dimension Types',
      items: [
        {
          id: 'dimlinear',
          name: 'Linear',
          code: 'DLI',
          iconPath: '/assets/autocad_icons/Icons/ANNOTATION PANEL/DIMENSION/LINEAR.png',
          toolId: 'dimlinear',
          variationId: 'dimlinear-standard',
          description: 'Horizontal or vertical dimension line.',
        },
        {
          id: 'dim-aligned',
          name: 'Aligned',
          code: 'DAL',
          iconPath: '/assets/autocad_icons/Icons/ANNOTATION PANEL/DIMENSION/ALIGNED.png',
          toolId: 'dim-aligned',
          variationId: 'dimaligned-standard',
          description: 'Aligned dimension parallel to origin points.',
        },
        {
          id: 'dim-angular',
          name: 'Angular',
          code: 'DAN',
          iconPath: '/assets/autocad_icons/Icons/ANNOTATION PANEL/DIMENSION/ANGULAR.png',
          toolId: 'dim-angular',
          variationId: 'dimangular-standard',
          description: 'Measures angle between two intersecting lines.',
        },
        {
          id: 'dim-arclength',
          name: 'Arc Length',
          code: 'DAR',
          iconPath: '/assets/autocad_icons/Icons/ANNOTATION PANEL/DIMENSION/ARC LENGTH.png',
          toolId: 'dimension',
          variationId: 'dim-arclength',
          description: 'Measures curved circumference distance along arc.',
        },
        {
          id: 'dim-radius',
          name: 'Radius',
          code: 'DRA',
          iconPath: '/assets/autocad_icons/Icons/ANNOTATION PANEL/DIMENSION/RADIUS.png',
          toolId: 'dim-radius',
          variationId: 'dimradius-standard',
          description: 'Annotates circle/arc radius with R prefix.',
        },
        {
          id: 'dim-diameter',
          name: 'Diameter',
          code: 'DDI',
          iconPath: '/assets/autocad_icons/Icons/ANNOTATION PANEL/DIMENSION/DIAMETER.png',
          toolId: 'dimension',
          variationId: 'dim-diameter',
          description: 'Annotates circle diameter with Ø prefix.',
        },
        {
          id: 'dim-ordinate',
          name: 'Ordinate',
          code: 'DOR',
          iconPath: '/assets/autocad_icons/Icons/ANNOTATION PANEL/DIMENSION/ORDINATE.png',
          toolId: 'dimension',
          variationId: 'dim-ordinate',
          description: 'Measures X or Y coordinate distance from datum.',
        },
        {
          id: 'dim-jogged',
          name: 'Jogged',
          code: 'DJO',
          iconPath: '/assets/autocad_icons/Icons/ANNOTATION PANEL/DIMENSION/JOGGED.png',
          toolId: 'dimension',
          variationId: 'dim-jogged',
          description: 'Radius dimension with a zigzag jog line.',
        },
      ],
    },
    leader: {
      title: 'Multileader Options',
      items: [
        {
          id: 'leader-standard',
          name: 'Multileader',
          code: 'MLD',
          iconPath: '/assets/autocad_icons/Icons/ANNOTATION PANEL/LEADER/LEADER.png',
          toolId: 'leader',
          variationId: 'leader-standard',
          description: 'Creates callout note with arrowhead and landing.',
        },
        {
          id: 'leader-add',
          name: 'Add Leader',
          code: 'ADD',
          iconPath: '/assets/autocad_icons/Icons/ANNOTATION PANEL/LEADER/ADD LEADER.png',
          toolId: 'leader',
          variationId: 'leader-add',
          description: 'Adds extra leader lines to an existing multileader.',
        },
        {
          id: 'leader-remove',
          name: 'Remove Leader',
          code: 'REM',
          iconPath: '/assets/autocad_icons/Icons/ANNOTATION PANEL/LEADER/REMOVE LEADER.png',
          toolId: 'leader',
          variationId: 'leader-standard',
          description: 'Removes leader lines from a multileader.',
        },
        {
          id: 'leader-align',
          name: 'Align',
          code: 'ALN',
          iconPath: '/assets/autocad_icons/Icons/ANNOTATION PANEL/LEADER/ALIGN.png',
          toolId: 'leader',
          variationId: 'leader-align',
          description: 'Aligns and spaces selected multileaders.',
        },
        {
          id: 'leader-collect',
          name: 'Collect',
          code: 'COL',
          iconPath: '/assets/autocad_icons/Icons/ANNOTATION PANEL/LEADER/COLLECT.png',
          toolId: 'leader',
          variationId: 'leader-standard',
          description: 'Collects selected multileaders that contain blocks.',
        },
      ],
    },
    insert: {
      title: 'Insert Block Options',
      items: [
        {
          id: 'insert-single',
          name: 'Insert Block (Single)',
          code: 'I',
          iconPath: '/assets/autocad_icons/Icons/BLOCK PANEL/SINGLE DROPDOWN/SINGLE.png',
          toolId: 'block-insert',
          variationId: 'insert-single',
          description: 'Places block symbol into drawing at specified scale.',
        },
        {
          id: 'insert-multi',
          name: 'Multiple Insert (MInsert)',
          code: 'MINS',
          iconPath: '/assets/autocad_icons/Icons/BLOCK PANEL/SINGLE DROPDOWN/MULTIPLE.png',
          toolId: 'block-insert',
          variationId: 'insert-multi',
          description: 'Inserts block array into rectangular rows/cols.',
        },
      ],
    },
    detectconvert: {
      title: 'Detect and Convert',
      items: [
        {
          id: 'convert-detect',
          name: 'Detect and Convert',
          code: 'CONV',
          iconPath: '/assets/autocad_icons/Icons/BLOCK PANEL/DETECT AND CONVERT DROPDOWN/DETECT AND CONVERT.png',
          toolId: 'block-convert',
          description: 'Detects repetitive geometry and converts into blocks.',
        },
        {
          id: 'convert-search',
          name: 'Search and Convert',
          code: 'SRCH',
          iconPath: '/assets/autocad_icons/Icons/BLOCK PANEL/DETECT AND CONVERT DROPDOWN/SEARCH AND CONVERT.png',
          toolId: 'block-convert',
          description: 'Searches drawing for matching instances to convert.',
        },
      ],
    },
    color: {
      title: 'Object Color Selection',
      items: [
        { id: 'c-bylayer', name: 'ByLayer', code: 'ByLayer', toolId: 'prop-color', description: 'Inherits color from active layer' },
        { id: 'c-byblock', name: 'ByBlock', code: 'ByBlock', toolId: 'prop-color', description: 'Inherits color from parent block' },
        { id: 'c-red', name: 'Red (Color 1)', code: '1', toolId: 'prop-color', description: 'AutoCAD Color 1: Red' },
        { id: 'c-yellow', name: 'Yellow (Color 2)', code: '2', toolId: 'prop-color', description: 'AutoCAD Color 2: Yellow' },
        { id: 'c-green', name: 'Green (Color 3)', code: '3', toolId: 'prop-color', description: 'AutoCAD Color 3: Green' },
        { id: 'c-cyan', name: 'Cyan (Color 4)', code: '4', toolId: 'prop-color', description: 'AutoCAD Color 4: Cyan' },
        { id: 'c-blue', name: 'Blue (Color 5)', code: '5', toolId: 'prop-color', description: 'AutoCAD Color 5: Blue' },
        { id: 'c-magenta', name: 'Magenta (Color 6)', code: '6', toolId: 'prop-color', description: 'AutoCAD Color 6: Magenta' },
        { id: 'c-white', name: 'White / Black (Color 7)', code: '7', toolId: 'prop-color', description: 'AutoCAD Color 7: Standard' },
      ],
    },
    lineweight: {
      title: 'Lineweight Selection',
      items: [
        { id: 'lw-bylayer', name: 'ByLayer', code: 'ByLayer', toolId: 'prop-lineweight' },
        { id: 'lw-byblock', name: 'ByBlock', code: 'ByBlock', toolId: 'prop-lineweight' },
        { id: 'lw-default', name: 'Default (0.25mm)', code: '0.25', toolId: 'prop-lineweight' },
        { id: 'lw-005', name: '0.05 mm', code: '0.05', toolId: 'prop-lineweight' },
        { id: 'lw-009', name: '0.09 mm', code: '0.09', toolId: 'prop-lineweight' },
        { id: 'lw-013', name: '0.13 mm', code: '0.13', toolId: 'prop-lineweight' },
        { id: 'lw-018', name: '0.18 mm', code: '0.18', toolId: 'prop-lineweight' },
        { id: 'lw-025', name: '0.25 mm', code: '0.25', toolId: 'prop-lineweight' },
        { id: 'lw-035', name: '0.35 mm', code: '0.35', toolId: 'prop-lineweight' },
        { id: 'lw-050', name: '0.50 mm (Cut Walls)', code: '0.50', toolId: 'prop-lineweight' },
        { id: 'lw-070', name: '0.70 mm', code: '0.70', toolId: 'prop-lineweight' },
      ],
    },
    linetype: {
      title: 'Linetype Selection',
      items: [
        { id: 'lt-bylayer', name: 'ByLayer', code: 'ByLayer', toolId: 'prop-linetype' },
        { id: 'lt-byblock', name: 'ByBlock', code: 'ByBlock', toolId: 'prop-linetype' },
        { id: 'lt-cont', name: 'Continuous', code: 'Continuous', toolId: 'prop-linetype' },
        { id: 'lt-hidden', name: 'HIDDEN (Dashed)', code: 'HIDDEN', toolId: 'prop-linetype' },
        { id: 'lt-center', name: 'CENTER (Long/Short Dash)', code: 'CENTER', toolId: 'prop-linetype' },
        { id: 'lt-phantom', name: 'PHANTOM (Long/Two Short)', code: 'PHANTOM', toolId: 'prop-linetype' },
        { id: 'lt-dashed', name: 'DASHED', code: 'DASHED', toolId: 'prop-linetype' },
      ],
    },
    measure: {
      title: 'Measure Inquiry Options',
      items: [
        {
          id: 'mea-quick',
          name: 'Quick Measure',
          code: 'MEA',
          iconPath: '/assets/autocad_icons/Icons/UTILITIES PANEL/MEASURE/QUICK.png',
          toolId: 'measure',
          variationId: 'measure-distance',
          description: 'Displays dimensions and distances dynamically as cursor moves.',
        },
        {
          id: 'mea-dist',
          name: 'Distance',
          code: 'DIST',
          iconPath: '/assets/autocad_icons/Icons/UTILITIES PANEL/MEASURE/DISTANCE.png',
          toolId: 'measure',
          variationId: 'measure-distance',
          description: 'Measures 2D/3D distance and delta XYZ between two points.',
        },
        {
          id: 'mea-radius',
          name: 'Radius',
          code: 'RAD',
          iconPath: '/assets/autocad_icons/Icons/UTILITIES PANEL/MEASURE/RADIUS.png',
          toolId: 'measure',
          variationId: 'measure-distance',
          description: 'Measures the radius of a circle or arc.',
        },
        {
          id: 'mea-angle',
          name: 'Angle',
          code: 'ANG',
          iconPath: '/assets/autocad_icons/Icons/UTILITIES PANEL/MEASURE/ANGLE.png',
          toolId: 'measure',
          variationId: 'measure-distance',
          description: 'Measures the angle between two lines or arc segment.',
        },
        {
          id: 'mea-area',
          name: 'Area',
          code: 'AREA',
          iconPath: '/assets/autocad_icons/Icons/UTILITIES PANEL/MEASURE/AREA.png',
          toolId: 'measure',
          variationId: 'measure-area',
          description: 'Calculates the area and perimeter of a closed boundary.',
        },
        {
          id: 'mea-vol',
          name: 'Volume',
          code: 'VOL',
          iconPath: '/assets/autocad_icons/Icons/UTILITIES PANEL/MEASURE/VOLUME.png',
          toolId: 'measure',
          variationId: 'measure-area',
          description: 'Calculates the volume of a 3D solid or bounded space.',
        },
      ],
    },
    paste: {
      title: 'Clipboard Paste Options',
      items: [
        {
          id: 'paste-std',
          name: 'Paste (Ctrl+V)',
          code: 'PASTECLIP',
          iconPath: '/assets/autocad_icons/Icons/CLIPBOARD PANEL/PASTE/PASTE .png',
          toolId: 'paste',
          variationId: 'paste-standard',
          description: 'Pastes objects at specified cursor point.',
        },
        {
          id: 'paste-blk',
          name: 'Paste as Block (Ctrl+Shift+V)',
          code: 'PASTEBLOCK',
          iconPath: '/assets/autocad_icons/Icons/CLIPBOARD PANEL/PASTE/PASTE AS BLOCK.png',
          toolId: 'paste',
          variationId: 'paste-block',
          description: 'Pastes clipboard contents grouped as a block.',
        },
        {
          id: 'paste-orig',
          name: 'Paste to Original Coordinates',
          code: 'PASTEORIG',
          iconPath: '/assets/autocad_icons/Icons/CLIPBOARD PANEL/PASTE/PASTE TO ORIGNAL COORDINATES.png',
          toolId: 'paste',
          variationId: 'paste-orig',
          description: 'Pastes at exact identical X, Y, Z coordinates.',
        },
        {
          id: 'paste-spec',
          name: 'Paste Special',
          code: 'PASTESPEC',
          iconPath: '/assets/autocad_icons/Icons/CLIPBOARD PANEL/PASTE/PASTE SPECIAL.png',
          toolId: 'paste',
          variationId: 'paste-standard',
          description: 'Pastes Excel tables or OLE objects.',
        },
        {
          id: 'paste-link',
          name: 'Paste as Hyperlink',
          code: 'PASTEHYPERLINK',
          iconPath: '/assets/autocad_icons/Icons/CLIPBOARD PANEL/PASTE/PASTE AS HYPERLINK.png',
          toolId: 'paste',
          variationId: 'paste-standard',
          description: 'Pastes URL web link attached to entity.',
        },
      ],
    },
    drawpanel: {
      title: 'Extended Draw Tools',
      items: [
        { id: 'dp-spline', name: 'Spline (Fit Points)', code: 'SPL', toolId: 'draw-more', variationId: 'draw-spline', description: 'Creates smooth curve through fit points.' },
        { id: 'dp-xline', name: 'Construction Line (XLine)', code: 'XL', toolId: 'xline', variationId: 'line-xline', description: 'Creates infinite projection lines.' },
        { id: 'dp-ray', name: 'Ray', code: 'RAY', toolId: 'ray', variationId: 'line-ray', description: 'Semi-infinite line starting from point.' },
        { id: 'dp-point', name: 'Multiple Points', code: 'POINT', toolId: 'draw-more', variationId: 'draw-point', description: 'Creates coordinate point entities.' },
        { id: 'dp-divide', name: 'Divide', code: 'DIV', toolId: 'draw-more', variationId: 'draw-divide', description: 'Places points evenly along entity length.' },
        { id: 'dp-helix', name: 'Helix', code: 'HELIX', toolId: 'draw-more', description: 'Creates 2D/3D spiral spring or ramp.' },
        { id: 'dp-donut', name: 'Donut', code: 'DO', toolId: 'draw-more', variationId: 'draw-donut', description: 'Filled ring or solid circle.' },
        { id: 'dp-revcloud', name: 'Revision Cloud', code: 'REVCLOUD', toolId: 'draw-more', variationId: 'draw-revcloud', description: 'Markup cloud bubbles for drawing revisions.' },
        { id: 'dp-wipeout', name: 'Wipeout', code: 'WIPEOUT', toolId: 'draw-more', variationId: 'draw-wipeout', description: 'Masks background geometry.' },
      ],
    },
    modifypanel: {
      title: 'Extended Modify Tools',
      items: [
        { id: 'mp-align', name: 'Align', code: 'AL', toolId: 'modify-more', variationId: 'mod-align', description: 'Moves, rotates, and scales to match target.' },
        { id: 'mp-join', name: 'Join', code: 'J', toolId: 'modify-more', description: 'Combines linear and curved objects into one.' },
        { id: 'mp-break', name: 'Break', code: 'BR', toolId: 'modify-more', description: 'Breaks object between two points.' },
        { id: 'mp-breakpt', name: 'Break at Point', code: 'BREAKATPOINT', toolId: 'modify-more', description: 'Splits object at single picked point.' },
        { id: 'mp-reverse', name: 'Reverse', code: 'REVERSE', toolId: 'modify-more', description: 'Reverses direction of lines/polylines.' },
        { id: 'mp-overkill', name: 'Delete Duplicates (Overkill)', code: 'OVERKILL', toolId: 'modify-more', variationId: 'mod-overkill', description: 'Removes duplicate overlapping geometry.' },
      ],
    },
  };

  // ==========================================
  // COMPLETE 1-TO-1 HOTSPOTS FOR ALL 1917x190 PIXELS
  // ==========================================
  const HOTSPOTS: RibbonHotspot[] = [
    // ------------------------------------------
    // DRAW PANEL (X: 0 to 278)
    // ------------------------------------------
    {
      id: 'line',
      toolId: 'line',
      defaultVariationId: 'line-standard',
      name: 'Line',
      alias: 'L',
      desc: 'Creates straight line segments in 2D or 3D.',
      leftPct: (6 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (44 / 1917) * 100,
      heightPct: (90 / 190) * 100,
      isPrimary: true,
    },
    {
      id: 'pline',
      toolId: 'pline',
      defaultVariationId: 'pline-standard',
      name: 'Polyline',
      alias: 'PL',
      desc: 'Creates a 2D polyline, a contiguous compound line and arc object.',
      leftPct: (52 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (58 / 1917) * 100,
      heightPct: (90 / 190) * 100,
      isPrimary: true,
    },
    // Circle Main Button (Top icon + "Circle" label)
    {
      id: 'circle-btn',
      toolId: 'circle',
      defaultVariationId: 'circle-radius',
      name: 'Circle (Center, Radius)',
      alias: 'C',
      desc: 'Creates a circle using center point and radius.',
      leftPct: (113 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (56 / 1917) * 100,
      heightPct: (68 / 190) * 100,
      isPrimary: true,
    },
    // Circle Dropdown Trigger (Bottom arrow ▾ area)
    {
      id: 'circle-arrow',
      toolId: 'circle',
      name: 'Circle Methods Dropdown',
      alias: 'C',
      desc: 'Choose circle creation methods: Radius, Diameter, 2P, 3P, TTR, TTT.',
      leftPct: (113 / 1917) * 100,
      topPct: (102 / 190) * 100,
      widthPct: (56 / 1917) * 100,
      heightPct: (22 / 190) * 100,
      isDropdownTrigger: true,
      dropdownId: 'circle',
    },
    // Arc Main Button (Top icon + "Arc" label)
    {
      id: 'arc-btn',
      toolId: 'arc',
      defaultVariationId: 'arc-3point',
      name: 'Arc (3-Point)',
      alias: 'A',
      desc: 'Creates an arc using three specified points.',
      leftPct: (171 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (54 / 1917) * 100,
      heightPct: (68 / 190) * 100,
      isPrimary: true,
    },
    // Arc Dropdown Trigger (Bottom arrow ▾ area)
    {
      id: 'arc-arrow',
      toolId: 'arc',
      name: 'Arc Methods Dropdown',
      alias: 'A',
      desc: 'Choose arc methods: 3-Point, Start Center End, Angles, Radius, Continue.',
      leftPct: (171 / 1917) * 100,
      topPct: (102 / 190) * 100,
      widthPct: (54 / 1917) * 100,
      heightPct: (22 / 190) * 100,
      isDropdownTrigger: true,
      dropdownId: 'arc',
    },
    // Rectangle & Polygon Row (Row 1)
    {
      id: 'rect-btn',
      toolId: 'rectangle',
      defaultVariationId: 'rect-standard',
      name: 'Rectangle',
      alias: 'REC',
      desc: 'Creates a rectangular polyline.',
      leftPct: (227 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (27 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isPrimary: true,
    },
    {
      id: 'rect-arrow',
      toolId: 'rectangle',
      name: 'Rectangle & Polygon Dropdown',
      alias: 'REC / POL',
      desc: 'Choose between Rectangle and Polygon.',
      leftPct: (255 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (20 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isDropdownTrigger: true,
      dropdownId: 'rectangle',
    },
    // Ellipse Row (Row 2)
    {
      id: 'ellipse-btn',
      toolId: 'ellipse',
      defaultVariationId: 'ellipse-center',
      name: 'Ellipse',
      alias: 'EL',
      desc: 'Creates an ellipse or elliptical arc.',
      leftPct: (227 / 1917) * 100,
      topPct: (64 / 190) * 100,
      widthPct: (27 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isPrimary: true,
    },
    {
      id: 'ellipse-arrow',
      toolId: 'ellipse',
      name: 'Ellipse Methods Dropdown',
      alias: 'EL',
      desc: 'Choose Center, Axis End, or Elliptical Arc.',
      leftPct: (255 / 1917) * 100,
      topPct: (64 / 190) * 100,
      widthPct: (20 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isDropdownTrigger: true,
      dropdownId: 'ellipse',
    },
    // Hatch Row (Row 3)
    {
      id: 'hatch-btn',
      toolId: 'hatch',
      defaultVariationId: 'hatch-pattern',
      name: 'Hatch',
      alias: 'H',
      desc: 'Fills an enclosed area with a hatch pattern.',
      leftPct: (227 / 1917) * 100,
      topPct: (94 / 190) * 100,
      widthPct: (27 / 1917) * 100,
      heightPct: (30 / 190) * 100,
      isPrimary: true,
    },
    {
      id: 'hatch-arrow',
      toolId: 'hatch',
      name: 'Hatch & Gradient Dropdown',
      alias: 'H / GRAD',
      desc: 'Choose Hatch, Gradient, or Boundary.',
      leftPct: (255 / 1917) * 100,
      topPct: (94 / 190) * 100,
      widthPct: (20 / 1917) * 100,
      heightPct: (30 / 190) * 100,
      isDropdownTrigger: true,
      dropdownId: 'hatch',
    },
    // Draw Panel Header Dropdown ("Draw ▼")
    {
      id: 'draw-panel-header',
      toolId: 'draw-more',
      name: 'Draw Panel (Extended Tools)',
      alias: 'DRAW',
      desc: 'Access Spline, Xline, Ray, Points, Divide, Helix, Revcloud.',
      leftPct: (0 / 1917) * 100,
      topPct: (126 / 190) * 100,
      widthPct: (278 / 1917) * 100,
      heightPct: (28 / 190) * 100,
      isDropdownTrigger: true,
      dropdownId: 'drawpanel',
    },

    // ------------------------------------------
    // MODIFY PANEL (X: 278 to 594) - pixel-verified across all 4 columns
    // ------------------------------------------
    // Column 1 (X: 281 to 366, icon 286..305 + label 313..358)
    {
      id: 'move',
      toolId: 'move',
      defaultVariationId: 'move-basepoint',
      name: 'Move',
      alias: 'M',
      desc: 'Moves objects a specified distance and direction.',
      leftPct: (281 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (85 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isPrimary: true,
    },
    {
      id: 'copy',
      toolId: 'copy',
      defaultVariationId: 'copy-multiple',
      name: 'Copy',
      alias: 'CO',
      desc: 'Duplicates objects at specified distance and direction.',
      leftPct: (281 / 1917) * 100,
      topPct: (64 / 190) * 100,
      widthPct: (85 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isPrimary: true,
    },
    {
      id: 'stretch',
      toolId: 'stretch',
      defaultVariationId: 'stretch-window',
      name: 'Stretch',
      alias: 'S',
      desc: 'Stretches objects crossed by a crossing selection window.',
      leftPct: (281 / 1917) * 100,
      topPct: (94 / 190) * 100,
      widthPct: (85 / 1917) * 100,
      heightPct: (30 / 190) * 100,
      isPrimary: true,
    },
    // Column 2 (X: 370 to 454, icon 377..396 + label 403..447)
    {
      id: 'rotate',
      toolId: 'rotate',
      defaultVariationId: 'rotate-angle',
      name: 'Rotate',
      alias: 'RO',
      desc: 'Rotates objects around a base point.',
      leftPct: (370 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (84 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isPrimary: true,
    },
    {
      id: 'mirror',
      toolId: 'mirror',
      defaultVariationId: 'mirror-retain',
      name: 'Mirror',
      alias: 'MI',
      desc: 'Creates a reversed copy across a mirror line.',
      leftPct: (370 / 1917) * 100,
      topPct: (64 / 190) * 100,
      widthPct: (84 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isPrimary: true,
    },
    {
      id: 'scale',
      toolId: 'scale',
      defaultVariationId: 'scale-factor',
      name: 'Scale',
      alias: 'SC',
      desc: 'Enlarges or reduces objects proportionally.',
      leftPct: (370 / 1917) * 100,
      topPct: (94 / 190) * 100,
      widthPct: (84 / 1917) * 100,
      heightPct: (30 / 190) * 100,
      isPrimary: true,
    },
    // Column 3 (Button X: 458..529, icon 465..484 + label 491..526; Arrow X: 530..551, arrow 535..545)
    {
      id: 'trim-btn',
      toolId: 'trim',
      defaultVariationId: 'trim-quick',
      name: 'Trim',
      alias: 'TR',
      desc: 'Trims objects to meet cutting boundaries.',
      leftPct: (458 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (71 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isPrimary: true,
    },
    {
      id: 'trim-arrow',
      toolId: 'trim',
      name: 'Trim & Extend Dropdown',
      alias: 'TR / EX',
      desc: 'Choose Trim or Extend.',
      leftPct: (530 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (21 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isDropdownTrigger: true,
      dropdownId: 'trim',
    },
    {
      id: 'fillet-btn',
      toolId: 'fillet',
      defaultVariationId: 'fillet-radius',
      name: 'Fillet',
      alias: 'F',
      desc: 'Rounds or connects two objects with an arc radius.',
      leftPct: (458 / 1917) * 100,
      topPct: (64 / 190) * 100,
      widthPct: (71 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isPrimary: true,
    },
    {
      id: 'fillet-arrow',
      toolId: 'fillet',
      name: 'Fillet, Chamfer & Blend Dropdown',
      alias: 'F / CHA',
      desc: 'Choose Fillet, Chamfer, or Blend Curves.',
      leftPct: (530 / 1917) * 100,
      topPct: (64 / 190) * 100,
      widthPct: (21 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isDropdownTrigger: true,
      dropdownId: 'fillet',
    },
    {
      id: 'array-btn',
      toolId: 'array',
      defaultVariationId: 'array-rect',
      name: 'Array',
      alias: 'AR',
      desc: 'Arranges copies in rectangular, polar, or path pattern.',
      leftPct: (458 / 1917) * 100,
      topPct: (94 / 190) * 100,
      widthPct: (71 / 1917) * 100,
      heightPct: (30 / 190) * 100,
      isPrimary: true,
    },
    {
      id: 'array-arrow',
      toolId: 'array',
      name: 'Array Dropdown',
      alias: 'AR',
      desc: 'Choose Rectangular, Path, or Polar Array.',
      leftPct: (530 / 1917) * 100,
      topPct: (94 / 190) * 100,
      widthPct: (21 / 1917) * 100,
      heightPct: (30 / 190) * 100,
      isDropdownTrigger: true,
      dropdownId: 'array',
    },
    // Column 4 (X: 553 to 590, icons 560..579) - Erase, Explode, Offset
    {
      id: 'erase',
      toolId: 'erase',
      defaultVariationId: 'erase-standard',
      name: 'Erase',
      alias: 'E',
      desc: 'Removes selected objects from drawing.',
      leftPct: (553 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (37 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isPrimary: true,
    },
    {
      id: 'explode',
      toolId: 'explode',
      defaultVariationId: 'explode-standard',
      name: 'Explode',
      alias: 'X',
      desc: 'Breaks compound objects into component entities.',
      leftPct: (553 / 1917) * 100,
      topPct: (64 / 190) * 100,
      widthPct: (37 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isPrimary: true,
    },
    {
      id: 'offset',
      toolId: 'offset',
      defaultVariationId: 'offset-distance',
      name: 'Offset',
      alias: 'O',
      desc: 'Creates concentric circles and parallel lines at distance.',
      leftPct: (553 / 1917) * 100,
      topPct: (94 / 190) * 100,
      widthPct: (37 / 1917) * 100,
      heightPct: (30 / 190) * 100,
      isPrimary: true,
    },
    // Modify Panel Header Dropdown ("Modify ▼")
    {
      id: 'modify-panel-header',
      toolId: 'modify-more',
      name: 'Modify Panel (Extended Tools)',
      alias: 'MODIFY',
      desc: 'Access Align, Join, Break, Break at Point, Reverse, Overkill.',
      leftPct: (278 / 1917) * 100,
      topPct: (126 / 190) * 100,
      widthPct: (316 / 1917) * 100,
      heightPct: (28 / 190) * 100,
      isDropdownTrigger: true,
      dropdownId: 'modifypanel',
    },

    // ------------------------------------------
    // ANNOTATION PANEL (X: 594 to 778, width 184)
    // ------------------------------------------
    // Text Button & Dropdown (X: 598 to 648, icon+label 608..640)
    {
      id: 'text-btn',
      toolId: 'text',
      defaultVariationId: 'text-mtext',
      name: 'Text (Multiline)',
      alias: 'MT',
      desc: 'Creates a multiline text object (MTEXT).',
      leftPct: (598 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (50 / 1917) * 100,
      heightPct: (68 / 190) * 100,
      isPrimary: true,
    },
    {
      id: 'text-arrow',
      toolId: 'text',
      name: 'Text Dropdown',
      alias: 'MT / DT',
      desc: 'Choose Multiline Text or Single Line Text.',
      leftPct: (598 / 1917) * 100,
      topPct: (102 / 190) * 100,
      widthPct: (50 / 1917) * 100,
      heightPct: (22 / 190) * 100,
      isDropdownTrigger: true,
      dropdownId: 'text',
    },
    // Dimension Big Button (X: 650 to 727, icon+label 655..724)
    {
      id: 'dimension-btn',
      toolId: 'dimension',
      name: 'Dimension (Quick DIM)',
      alias: 'DIM',
      desc: 'Creates dimensions automatically based on selected geometry.',
      leftPct: (650 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (77 / 1917) * 100,
      heightPct: (90 / 190) * 100,
      isPrimary: true,
    },
    // Dimension Mini Column (Icons 734..753, Arrows 764..770)
    // Linear Dimension
    {
      id: 'dimlinear-btn',
      toolId: 'dimlinear',
      defaultVariationId: 'dimlinear-standard',
      name: 'Linear Dimension',
      alias: 'DLI',
      desc: 'Creates horizontal and vertical linear dimensions.',
      leftPct: (729 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (28 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isPrimary: true,
    },
    {
      id: 'dimension-arrow',
      toolId: 'dimlinear',
      name: 'Dimension Types Dropdown',
      alias: 'DIM',
      desc: 'Choose Linear, Aligned, Angular, Arc Length, Radius, Diameter, Ordinate.',
      leftPct: (758 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (18 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isDropdownTrigger: true,
      dropdownId: 'dimension',
    },
    // Leader Button & Arrow
    {
      id: 'leader-btn',
      toolId: 'leader',
      defaultVariationId: 'leader-standard',
      name: 'Multileader',
      alias: 'MLD',
      desc: 'Creates keynote callout with arrowhead and note.',
      leftPct: (729 / 1917) * 100,
      topPct: (64 / 190) * 100,
      widthPct: (28 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isPrimary: true,
    },
    {
      id: 'leader-arrow',
      toolId: 'leader',
      name: 'Multileader Dropdown',
      alias: 'MLD',
      desc: 'Choose Multileader, Add Leader, Remove Leader, Align, Collect.',
      leftPct: (758 / 1917) * 100,
      topPct: (64 / 190) * 100,
      widthPct: (18 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isDropdownTrigger: true,
      dropdownId: 'leader',
    },
    // Table Button
    {
      id: 'table-btn',
      toolId: 'table',
      defaultVariationId: 'table-insert',
      name: 'Table',
      alias: 'TABLE',
      desc: 'Creates schedules and tables with rows and columns.',
      leftPct: (729 / 1917) * 100,
      topPct: (94 / 190) * 100,
      widthPct: (31 / 1917) * 100,
      heightPct: (30 / 190) * 100,
      isPrimary: true,
    },
    // Annotation Panel Header Dropdown ("Annotation ▼")
    {
      id: 'anno-panel-header',
      toolId: 'dimension',
      name: 'Annotation Panel (Styles)',
      alias: 'STYLE',
      desc: 'Dimension Style (DIMSTYLE), Text Style (STYLE), Multileader Style.',
      leftPct: (594 / 1917) * 100,
      topPct: (126 / 190) * 100,
      widthPct: (184 / 1917) * 100,
      heightPct: (28 / 190) * 100,
    },

    // ------------------------------------------
    // LAYERS PANEL (X: 778 to 1119)
    // ------------------------------------------
    // Layer Properties Big Button (icon+label 785..850)
    {
      id: 'layer-props-btn',
      toolId: 'layer-properties',
      defaultVariationId: 'layer-mgr',
      name: 'Layer Properties Manager',
      alias: 'LA',
      desc: 'Full manager for layers, colors, linetypes, lineweights, and states.',
      leftPct: (781 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (72 / 1917) * 100,
      heightPct: (90 / 190) * 100,
      isPrimary: true,
    },
    // Row 1 Layer Toggles & Active Layer Dropdown (Y: 34..63)
    {
      id: 'layer-off-btn',
      toolId: 'layer-off',
      name: 'Turn Layer Off',
      alias: 'LAYOFF',
      desc: 'Turns off the layer of selected objects.',
      leftPct: (857 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (26 / 1917) * 100,
      heightPct: (29 / 190) * 100,
    },
    {
      id: 'layer-freeze-btn',
      toolId: 'layer-freeze',
      name: 'Freeze Layer',
      alias: 'LAYFRZ',
      desc: 'Freezes layer to optimize performance and suppress regeneration.',
      leftPct: (884 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (25 / 1917) * 100,
      heightPct: (29 / 190) * 100,
    },
    {
      id: 'layer-lock-btn',
      toolId: 'layer-lock',
      name: 'Lock / Unlock Layer',
      alias: 'LAYLCK',
      desc: 'Locks layer so objects cannot be modified or erased.',
      leftPct: (910 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (24 / 1917) * 100,
      heightPct: (29 / 190) * 100,
    },
    {
      id: 'layer-dropdown-btn',
      toolId: 'layer-properties',
      name: 'Active Layer Selector',
      alias: 'LAYER',
      desc: `Current drafting layer (${activeLayerName}). Click to switch active layer.`,
      leftPct: (935 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (181 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isDropdownTrigger: true,
      dropdownId: 'layers_quick',
    },
    // Row 2 Layer Icons (5 exact 26px columns: 860..879, 890..908, 920..937, 950..969, 980..999)
    {
      id: 'layer-row2-off',
      toolId: 'layer-off',
      name: 'Turn Layer Off (Pick)',
      alias: 'LAYOFF',
      desc: 'Turns off the layer of a selected object.',
      leftPct: (857 / 1917) * 100,
      topPct: (65 / 190) * 100,
      widthPct: (26 / 1917) * 100,
      heightPct: (28 / 190) * 100,
    },
    {
      id: 'layer-isolate-btn',
      toolId: 'layer-isolate',
      name: 'Isolate Layer',
      alias: 'LAYISO',
      desc: 'Hides or locks all layers except selected objects.',
      leftPct: (887 / 1917) * 100,
      topPct: (65 / 190) * 100,
      widthPct: (26 / 1917) * 100,
      heightPct: (28 / 190) * 100,
    },
    {
      id: 'layer-row2-freeze',
      toolId: 'layer-freeze',
      name: 'Freeze Layer (Pick)',
      alias: 'LAYFRZ',
      desc: 'Freezes the layer of a selected object.',
      leftPct: (917 / 1917) * 100,
      topPct: (65 / 190) * 100,
      widthPct: (26 / 1917) * 100,
      heightPct: (28 / 190) * 100,
    },
    {
      id: 'layer-row2-lock',
      toolId: 'layer-lock',
      name: 'Lock Layer (Pick)',
      alias: 'LAYLCK',
      desc: 'Locks the layer of a selected object.',
      leftPct: (947 / 1917) * 100,
      topPct: (65 / 190) * 100,
      widthPct: (26 / 1917) * 100,
      heightPct: (28 / 190) * 100,
    },
    {
      id: 'layer-make-curr',
      toolId: 'layers',
      name: 'Make Current',
      alias: 'LAYCUR',
      desc: 'Sets current layer to match selected object.',
      leftPct: (977 / 1917) * 100,
      topPct: (65 / 190) * 100,
      widthPct: (26 / 1917) * 100,
      heightPct: (28 / 190) * 100,
    },
    // Row 3 Layer Icons (5 exact 26px columns: 860..879, 890..908, 920..939, 950..969, 980..999)
    {
      id: 'layer-allon-btn',
      toolId: 'layer-all-on',
      name: 'Turn All Layers On',
      alias: 'LAYON',
      desc: 'Turns on all layers across the entire drawing.',
      leftPct: (857 / 1917) * 100,
      topPct: (95 / 190) * 100,
      widthPct: (26 / 1917) * 100,
      heightPct: (29 / 190) * 100,
    },
    {
      id: 'layer-unisolate-btn',
      toolId: 'layers',
      name: 'Unisolate Layer',
      alias: 'LAYUNISO',
      desc: 'Restores layers hidden by Isolate Layer.',
      leftPct: (887 / 1917) * 100,
      topPct: (95 / 190) * 100,
      widthPct: (26 / 1917) * 100,
      heightPct: (29 / 190) * 100,
    },
    {
      id: 'layer-thaw-btn',
      toolId: 'layers',
      name: 'Thaw All Layers',
      alias: 'LAYTHW',
      desc: 'Thaws all layers in drawing.',
      leftPct: (917 / 1917) * 100,
      topPct: (95 / 190) * 100,
      widthPct: (26 / 1917) * 100,
      heightPct: (29 / 190) * 100,
    },
    {
      id: 'layer-unlock-btn',
      toolId: 'layers',
      name: 'Unlock Layer',
      alias: 'LAYULK',
      desc: 'Unlocks the layer of a selected object.',
      leftPct: (947 / 1917) * 100,
      topPct: (95 / 190) * 100,
      widthPct: (26 / 1917) * 100,
      heightPct: (29 / 190) * 100,
    },
    {
      id: 'layer-match-btn',
      toolId: 'layers',
      name: 'Match Layer',
      alias: 'LAYMCH',
      desc: 'Changes layer of selected objects to match destination.',
      leftPct: (977 / 1917) * 100,
      topPct: (95 / 190) * 100,
      widthPct: (26 / 1917) * 100,
      heightPct: (29 / 190) * 100,
    },
    // Layers Panel Header Dropdown ("Layers ▼")
    {
      id: 'layers-panel-header',
      toolId: 'layer-properties',
      name: 'Layers Panel Options',
      alias: 'LAYER',
      desc: 'Layer walk, merge, and layer state manager.',
      leftPct: (778 / 1917) * 100,
      topPct: (126 / 190) * 100,
      widthPct: (341 / 1917) * 100,
      heightPct: (28 / 190) * 100,
    },

    // ------------------------------------------
    // BLOCK PANEL (X: 1119 to 1219)
    // ------------------------------------------
    {
      id: 'block-insert-btn',
      toolId: 'block-insert',
      defaultVariationId: 'insert-single',
      name: 'Insert Block',
      alias: 'I',
      desc: 'Inserts a block or drawing into current space.',
      leftPct: (1122 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (48 / 1917) * 100,
      heightPct: (68 / 190) * 100,
      isPrimary: true,
    },
    {
      id: 'block-insert-arrow',
      toolId: 'block-insert',
      name: 'Insert Block Options',
      alias: 'I / MINSERT',
      desc: 'Single insert or Multiple insert (MInsert).',
      leftPct: (1122 / 1917) * 100,
      topPct: (102 / 190) * 100,
      widthPct: (48 / 1917) * 100,
      heightPct: (22 / 190) * 100,
      isDropdownTrigger: true,
      dropdownId: 'insert',
    },
    {
      id: 'block-create',
      toolId: 'block-create',
      defaultVariationId: 'block-def',
      name: 'Create Block',
      alias: 'B',
      desc: 'Creates a block definition from selected objects.',
      leftPct: (1172 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (44 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isPrimary: true,
    },
    {
      id: 'block-editor',
      toolId: 'block-editor',
      defaultVariationId: 'bedit-launch',
      name: 'Block Editor',
      alias: 'BE',
      desc: 'Opens Block Editor authoring canvas.',
      leftPct: (1172 / 1917) * 100,
      topPct: (64 / 190) * 100,
      widthPct: (44 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isPrimary: true,
    },
    {
      id: 'block-convert',
      toolId: 'block-convert',
      name: 'Detect and Convert',
      alias: 'BLOCKCONVERT',
      desc: 'Detects and converts repetitive objects into blocks.',
      leftPct: (1172 / 1917) * 100,
      topPct: (94 / 190) * 100,
      widthPct: (44 / 1917) * 100,
      heightPct: (30 / 190) * 100,
      isDropdownTrigger: true,
      dropdownId: 'detectconvert',
    },
    // Block Panel Header Dropdown ("Block ▼")
    {
      id: 'block-panel-header',
      toolId: 'block-create',
      name: 'Block Panel Options',
      alias: 'BLOCK',
      desc: 'Attribute Definition (ATTDEF) and Write Block (WBLOCK).',
      leftPct: (1119 / 1917) * 100,
      topPct: (126 / 190) * 100,
      widthPct: (100 / 1917) * 100,
      heightPct: (28 / 190) * 100,
    },

    // ------------------------------------------
    // PROPERTIES PANEL (X: 1219 to 1496)
    // ------------------------------------------
    {
      id: 'matchprop',
      toolId: 'matchprop',
      defaultVariationId: 'matchprop-standard',
      name: 'Match Properties',
      alias: 'MA',
      desc: 'Applies properties of a selected object to other objects.',
      leftPct: (1222 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (73 / 1917) * 100,
      heightPct: (90 / 190) * 100,
      isPrimary: true,
    },
    // Color Dropdown Row
    {
      id: 'prop-color-btn',
      toolId: 'prop-color',
      name: 'Object Color',
      alias: 'COLOR',
      desc: 'Sets current color (ByLayer, ByBlock, or ACI index).',
      leftPct: (1297 / 1917) * 100,
      topPct: (35 / 190) * 100,
      widthPct: (196 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isDropdownTrigger: true,
      dropdownId: 'color',
    },
    // Lineweight Dropdown Row
    {
      id: 'prop-lweight-btn',
      toolId: 'prop-lineweight',
      name: 'Lineweight',
      alias: 'LWEIGHT',
      desc: 'Sets current lineweight pen thickness (0.05mm - 0.50mm).',
      leftPct: (1297 / 1917) * 100,
      topPct: (66 / 190) * 100,
      widthPct: (196 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isDropdownTrigger: true,
      dropdownId: 'lineweight',
    },
    // Linetype Dropdown Row
    {
      id: 'prop-ltype-btn',
      toolId: 'prop-linetype',
      name: 'Linetype',
      alias: 'LINETYPE',
      desc: 'Sets current linetype (Continuous, HIDDEN, CENTER).',
      leftPct: (1297 / 1917) * 100,
      topPct: (97 / 190) * 100,
      widthPct: (196 / 1917) * 100,
      heightPct: (28 / 190) * 100,
      isDropdownTrigger: true,
      dropdownId: 'linetype',
    },
    // Properties Panel Dialog Launcher (bottom-right arrow)
    {
      id: 'prop-dialog-launcher',
      toolId: 'matchprop',
      name: 'Properties Palette',
      alias: 'Ctrl+1 / PR',
      desc: 'Opens full AutoCAD Properties Palette.',
      leftPct: (1471 / 1917) * 100,
      topPct: (126 / 190) * 100,
      widthPct: (24 / 1917) * 100,
      heightPct: (28 / 190) * 100,
    },
    // Properties Panel Header ("Properties ▼")
    {
      id: 'prop-panel-header',
      toolId: 'matchprop',
      name: 'Properties Panel Options',
      alias: 'PR',
      desc: 'Quick Properties and Selection Cycling.',
      leftPct: (1219 / 1917) * 100,
      topPct: (126 / 190) * 100,
      widthPct: (251 / 1917) * 100,
      heightPct: (28 / 190) * 100,
    },

    // ------------------------------------------
    // GROUPS PANEL (X: 1496 to 1581)
    // ------------------------------------------
    {
      id: 'group-btn',
      toolId: 'group',
      defaultVariationId: 'group-create',
      name: 'Group',
      alias: 'G',
      desc: 'Combines objects into a selectable group.',
      leftPct: (1498 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (48 / 1917) * 100,
      heightPct: (90 / 190) * 100,
      isPrimary: true,
    },
    {
      id: 'ungroup-btn',
      toolId: 'ungroup',
      defaultVariationId: 'ungroup-standard',
      name: 'Ungroup',
      alias: 'UNG',
      desc: 'Dissolves a group into independent component objects.',
      leftPct: (1548 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (29 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isPrimary: true,
    },
    {
      id: 'group-edit-btn',
      toolId: 'group',
      name: 'Group Edit',
      alias: 'GROUPEDIT',
      desc: 'Adds or removes objects from an existing group.',
      leftPct: (1548 / 1917) * 100,
      topPct: (64 / 190) * 100,
      widthPct: (29 / 1917) * 100,
      heightPct: (29 / 190) * 100,
    },
    {
      id: 'group-toggle-btn',
      toolId: 'group',
      name: 'Group Selection On/Off',
      alias: 'PICKSTYLE',
      desc: 'Toggles whether clicking a group selects the whole group or individual objects.',
      leftPct: (1548 / 1917) * 100,
      topPct: (94 / 190) * 100,
      widthPct: (29 / 1917) * 100,
      heightPct: (30 / 190) * 100,
    },
    // Groups Panel Header ("Groups ▼")
    {
      id: 'group-panel-header',
      toolId: 'group',
      name: 'Groups Panel Options',
      alias: 'GROUP',
      desc: 'Group Manager.',
      leftPct: (1496 / 1917) * 100,
      topPct: (126 / 190) * 100,
      widthPct: (85 / 1917) * 100,
      heightPct: (28 / 190) * 100,
    },

    // ------------------------------------------
    // UTILITIES PANEL (X: 1581 to 1702)
    // ------------------------------------------
    {
      id: 'measure-btn',
      toolId: 'measure',
      defaultVariationId: 'measure-distance',
      name: 'Measure (Quick)',
      alias: 'MEA',
      desc: 'Measures distances, radii, angles, and areas dynamically.',
      leftPct: (1585 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (78 / 1917) * 100,
      heightPct: (68 / 190) * 100,
      isPrimary: true,
    },
    {
      id: 'measure-arrow',
      toolId: 'measure',
      name: 'Measure Methods Dropdown',
      alias: 'MEA',
      desc: 'Choose Quick, Distance, Radius, Angle, Area, Volume.',
      leftPct: (1585 / 1917) * 100,
      topPct: (102 / 190) * 100,
      widthPct: (78 / 1917) * 100,
      heightPct: (22 / 190) * 100,
      isDropdownTrigger: true,
      dropdownId: 'measure',
    },
    {
      id: 'qselect-btn',
      toolId: 'qselect',
      defaultVariationId: 'qselect-filter',
      name: 'Quick Select',
      alias: 'QS',
      desc: 'Filters and selects drawing entities by criteria.',
      leftPct: (1666 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (32 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isPrimary: true,
    },
    {
      id: 'selectall-btn',
      toolId: 'selectall',
      defaultVariationId: 'selall-exec',
      name: 'Select All',
      alias: 'Ctrl+A',
      desc: 'Selects all visible and unlocked objects in drawing.',
      leftPct: (1666 / 1917) * 100,
      topPct: (64 / 190) * 100,
      widthPct: (32 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isPrimary: true,
    },
    {
      id: 'quickcalc-btn',
      toolId: 'quickcalc',
      defaultVariationId: 'quickcalc-open',
      name: 'Quick Calculator',
      alias: 'QC',
      desc: 'Opens AutoCAD interactive QuickCalc palette.',
      leftPct: (1666 / 1917) * 100,
      topPct: (94 / 190) * 100,
      widthPct: (32 / 1917) * 100,
      heightPct: (30 / 190) * 100,
      isPrimary: true,
    },
    // Utilities Panel Header ("Utilities ▼")
    {
      id: 'utilities-panel-header',
      toolId: 'measure',
      name: 'Utilities Panel Options',
      alias: 'MEA',
      desc: 'ID Point, Point Style, Status.',
      leftPct: (1581 / 1917) * 100,
      topPct: (126 / 190) * 100,
      widthPct: (121 / 1917) * 100,
      heightPct: (28 / 190) * 100,
    },

    // ------------------------------------------
    // CLIPBOARD PANEL (X: 1702 to 1815)
    // ------------------------------------------
    {
      id: 'paste-btn',
      toolId: 'paste',
      defaultVariationId: 'paste-standard',
      name: 'Paste',
      alias: 'Ctrl+V',
      desc: 'Pastes objects from clipboard into drawing.',
      leftPct: (1706 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (56 / 1917) * 100,
      heightPct: (68 / 190) * 100,
      isPrimary: true,
    },
    {
      id: 'paste-arrow',
      toolId: 'paste',
      name: 'Paste Options Dropdown',
      alias: 'Ctrl+V',
      desc: 'Paste as Block, Paste to Original Coordinates, Paste Special.',
      leftPct: (1706 / 1917) * 100,
      topPct: (102 / 190) * 100,
      widthPct: (56 / 1917) * 100,
      heightPct: (22 / 190) * 100,
      isDropdownTrigger: true,
      dropdownId: 'paste',
    },
    {
      id: 'cut-btn',
      toolId: 'cut',
      defaultVariationId: 'cut-standard',
      name: 'Cut',
      alias: 'Ctrl+X',
      desc: 'Cuts selected objects to clipboard.',
      leftPct: (1765 / 1917) * 100,
      topPct: (35 / 190) * 100,
      widthPct: (46 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isPrimary: true,
    },
    {
      id: 'copyclip-btn',
      toolId: 'copyclip',
      defaultVariationId: 'copyclip-base',
      name: 'Copy to Clipboard',
      alias: 'Ctrl+C',
      desc: 'Copies objects to clipboard with optional base point.',
      leftPct: (1765 / 1917) * 100,
      topPct: (66 / 190) * 100,
      widthPct: (46 / 1917) * 100,
      heightPct: (29 / 190) * 100,
      isPrimary: true,
    },
    // Clipboard Panel Header ("Clipboard ▼")
    {
      id: 'clipboard-panel-header',
      toolId: 'paste',
      name: 'Clipboard Panel Options',
      alias: 'CLIPBOARD',
      desc: 'Clipboard history and paste formats.',
      leftPct: (1702 / 1917) * 100,
      topPct: (126 / 190) * 100,
      widthPct: (113 / 1917) * 100,
      heightPct: (28 / 190) * 100,
    },

    // ------------------------------------------
    // VIEW PANEL (X: 1815 to 1917)
    // ------------------------------------------
    {
      id: 'view-btn',
      toolId: 'view',
      defaultVariationId: 'view-named',
      name: 'How to Plot',
      alias: 'VIEWBASE',
      desc: 'Creates base drawing views and manages named camera views.',
      leftPct: (1822 / 1917) * 100,
      topPct: (34 / 190) * 100,
      widthPct: (68 / 1917) * 100,
      heightPct: (90 / 190) * 100,
      isPrimary: true,
    },
    // View Panel Header ("View ▼")
    {
      id: 'view-panel-header',
      toolId: 'view',
      name: 'View Panel Options',
      alias: 'VIEW',
      desc: 'Visual styles, views, and navigation.',
      leftPct: (1815 / 1917) * 100,
      topPct: (126 / 190) * 100,
      widthPct: (78 / 1917) * 100,
      heightPct: (28 / 190) * 100,
    },
    // View Dialog Launcher ("↘")
    {
      id: 'viewports-btn',
      toolId: 'viewports',
      defaultVariationId: 'vports-split',
      name: 'Viewport Configuration',
      alias: 'VPORTS',
      desc: 'Splits model space into multiple viewports.',
      leftPct: (1894 / 1917) * 100,
      topPct: (126 / 190) * 100,
      widthPct: (23 / 1917) * 100,
      heightPct: (28 / 190) * 100,
      isPrimary: true,
    },
  ];

  // Ribbon Tabs at Top (Y: 0 to 32px) - pixel-measured tab bounds
  const TAB_HOTSPOTS = [
    { name: 'Home', leftPct: 0, widthPct: (68 / 1917) * 100 },
    { name: 'Insert', leftPct: (68 / 1917) * 100, widthPct: (60 / 1917) * 100 },
    { name: 'Annotate', leftPct: (128 / 1917) * 100, widthPct: (86 / 1917) * 100 },
    { name: 'Parametric', leftPct: (214 / 1917) * 100, widthPct: (95 / 1917) * 100 },
    { name: 'View', leftPct: (309 / 1917) * 100, widthPct: (56 / 1917) * 100 },
    { name: 'Manage', leftPct: (365 / 1917) * 100, widthPct: (77 / 1917) * 100 },
    { name: 'Output', leftPct: (442 / 1917) * 100, widthPct: (70 / 1917) * 100 },
    { name: 'Add-ins', leftPct: (512 / 1917) * 100, widthPct: (76 / 1917) * 100 },
    { name: 'Collaborate', leftPct: (588 / 1917) * 100, widthPct: (103 / 1917) * 100 },
    { name: 'Express Tools', leftPct: (691 / 1917) * 100, widthPct: (112 / 1917) * 100 },
    { name: 'Featured Apps', leftPct: (803 / 1917) * 100, widthPct: (117 / 1917) * 100 },
  ];

  // Document Tabs at Bottom (Y: 154 to 190px)
  const DWG_TAB_HOTSPOTS = [
    { id: 'start', label: 'Start', leftPct: (58 / 1917) * 100, widthPct: (54 / 1917) * 100 },
    { id: 'drawing1', label: 'Drawing1', leftPct: (116 / 1917) * 100, widthPct: (118 / 1917) * 100 },
    { id: 'newtab', label: '+', leftPct: (238 / 1917) * 100, widthPct: (38 / 1917) * 100 },
  ];

  const openDropdownForElement = (dropdownId: string, el: HTMLElement) => {
    if (openDropdown === dropdownId) {
      setOpenDropdown(null);
      setDropdownPos(null);
      return;
    }
    const rect = el.getBoundingClientRect();
    const wrapRect = ribbonWrapperRef.current?.getBoundingClientRect();
    if (wrapRect) {
      const menuWidth = dropdownId === 'layers_quick' ? 260 : dropdownId === 'drawpanel' ? 278 : 330;
      const clampedLeft = Math.min(
        Math.max(8, rect.left - wrapRect.left),
        Math.max(8, wrapRect.width - menuWidth - 8)
      );
      const top = rect.bottom - wrapRect.top + 4;
      setDropdownPos({ left: clampedLeft, top });
    } else {
      setDropdownPos({ left: 16, top: 160 });
    }
    setOpenDropdown(dropdownId);
  };

  return (
    <div
      ref={ribbonWrapperRef}
      className="bg-[#212328] border-b border-[#141518] relative select-none"
      onMouseLeave={() => setHoveredHotspot(null)}
    >
      {/* Scroll / Fit controls bar */}
      <div className="absolute right-2 top-1 z-30 flex items-center space-x-1">
        <button
          onClick={() => scrollRibbon('left')}
          className="p-1 rounded bg-[#18191d]/90 hover:bg-[#2d303a] text-[#8c92a2] hover:text-white border border-[#383d4c] shadow transition"
          title="Scroll Ribbon Left"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => scrollRibbon('right')}
          className="p-1 rounded bg-[#18191d]/90 hover:bg-[#2d303a] text-[#8c92a2] hover:text-white border border-[#383d4c] shadow transition"
          title="Scroll Ribbon Right"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => setFitMode(fitMode === 'scroll' ? 'fit' : 'scroll')}
          className="px-2 py-0.5 rounded bg-[#18191d]/90 hover:bg-[#2d303a] text-[#38bdf8] border border-[#383d4c] text-[10px] font-mono shadow transition"
          title="Toggle Fit to Screen vs 1:1 Pixel Native"
        >
          {fitMode === 'scroll' ? '1:1 Scale' : 'Fit Screen'}
        </button>
      </div>

      {/* Main Ribbon Container */}
      <div
        ref={scrollContainerRef}
        onScroll={() => {
          if (openDropdown) {
            setOpenDropdown(null);
            setDropdownPos(null);
          }
        }}
        className={`w-full overflow-x-auto overflow-y-hidden relative ${
          fitMode === 'fit' ? 'flex justify-center' : ''
        }`}
        style={{ scrollbarWidth: 'thin' }}
      >
        <div
          className="relative shrink-0"
          style={{
            width: fitMode === 'fit' ? '100%' : '1917px',
            minWidth: fitMode === 'fit' ? '1200px' : '1917px',
            aspectRatio: '1917 / 190',
          }}
        >
          {/* Authentic AutoCAD Ribbon Image Asset */}
          <img
            src="/assets/aistudio/ribbon_e8ea042e.png"
            alt="Autodesk AutoCAD Ribbon Toolbar"
            className="w-full h-full object-fill block pointer-events-none select-none"
            draggable={false}
          />

          {/* 1. TOP RIBBON TABS HOTSPOTS */}
          {TAB_HOTSPOTS.map((tab) => (
            <button
              key={tab.name}
              onClick={() => setActiveTab(tab.name)}
              className={`absolute top-0 transition cursor-pointer ${
                activeTab === tab.name ? 'bg-transparent' : 'hover:bg-white/5'
              }`}
              style={{
                left: `${tab.leftPct}%`,
                width: `${tab.widthPct}%`,
                height: '16.8%',
              }}
              title={`${tab.name} Ribbon Tab`}
            />
          ))}

          {/* 2. ALL INTERACTIVE HOTSPOTS ACROSS ALL PANELS */}
          {HOTSPOTS.map((hotspot) => {
            const isToolSelected =
              (hotspot.isPrimary && selectedToolId === hotspot.toolId) ||
              (hotspot.defaultVariationId &&
                selectedToolId === hotspot.toolId &&
                selectedVariationId === hotspot.defaultVariationId);

            return (
              <div
                key={hotspot.id}
                role="button"
                tabIndex={0}
                aria-label={`${hotspot.name} (${hotspot.alias})`}
                data-testid={`ribbon-tool-${hotspot.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  if (hotspot.isDropdownTrigger && hotspot.dropdownId) {
                    openDropdownForElement(hotspot.dropdownId, e.currentTarget);
                  } else {
                    handleToolClick(hotspot.toolId, hotspot.defaultVariationId);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (hotspot.isDropdownTrigger && hotspot.dropdownId) {
                      openDropdownForElement(hotspot.dropdownId, e.currentTarget);
                    } else {
                      handleToolClick(hotspot.toolId, hotspot.defaultVariationId);
                    }
                  }
                }}
                onMouseEnter={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const wrapRect = ribbonWrapperRef.current?.getBoundingClientRect();
                  if (wrapRect) {
                    const clamped = Math.min(
                      Math.max(8, rect.left - wrapRect.left),
                      Math.max(8, wrapRect.width - 390)
                    );
                    setTooltipLeft(clamped);
                  }
                  setHoveredHotspot(hotspot);
                }}
                className={`absolute transition-all cursor-pointer rounded-xs flex items-center justify-center group ${
                  isToolSelected
                    ? 'ring-2 ring-[#007acc] bg-[#007acc]/25 shadow-sm'
                    : 'hover:bg-[#007acc]/20 hover:ring-1 hover:ring-[#007acc]/60'
                }`}
                style={{
                  left: `${hotspot.leftPct}%`,
                  top: `${hotspot.topPct}%`,
                  width: `${hotspot.widthPct}%`,
                  height: `${hotspot.heightPct}%`,
                }}
              >
                {hotspot.id === 'view-btn' && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-[56%] flex h-[23%] items-center justify-center whitespace-nowrap bg-[#3b4453] text-white"
                    style={{ containerType: 'inline-size' }}
                  >
                    <span style={{ fontSize: '17cqw' }}>{hotspot.name}</span>
                  </span>
                )}
                {/* Active Tool Glowing Indicator Tag */}
                {isToolSelected && (
                  <div className="pointer-events-none absolute -top-1.5 right-0.5 w-2.5 h-2.5 rounded-full bg-[#00ffff] shadow-xs shadow-cyan-400 ring-1 ring-white" />
                )}

                {/* Dropdown Indicator Icon on hover */}
                {hotspot.isDropdownTrigger && (
                  <div className="pointer-events-none absolute bottom-0 right-0 p-0.5 opacity-0 group-hover:opacity-100 bg-[#1e2026]/90 text-[#38bdf8] rounded text-[8px] transition">
                    <ChevronDown className="w-2.5 h-2.5" />
                  </div>
                )}
              </div>
            );
          })}

          {/* 3. BOTTOM DOCUMENT TABS HOTSPOTS */}
          {DWG_TAB_HOTSPOTS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                if (tab.id === 'start' && onReturnToDashboard) {
                  onReturnToDashboard();
                } else if (tab.id === 'drawing1') {
                  setActiveDrawingTab('Drawing1');
                  setTabNotice(null);
                } else if (tab.id === 'newtab') {
                  setActiveDrawingTab('Drawing2');
                  setTabNotice('Created Drawing2.dwg workspace tab');
                  setTimeout(() => setTabNotice(null), 3000);
                }
              }}
              className={`absolute bottom-0 transition cursor-pointer ${
                activeDrawingTab === tab.id ? 'bg-transparent' : 'hover:bg-white/10'
              }`}
              style={{
                left: `${tab.leftPct}%`,
                width: `${tab.widthPct}%`,
                height: '19%',
              }}
              title={tab.id === 'start' ? 'Return to Learning Dashboard' : `Switch to ${tab.label}`}
            />
          ))}
        </div>
      </div>

      {/* FLOATING DROPDOWN POPUP MENUS (OUTSIDE overflow-y-hidden scroll container) */}
      {openDropdown && openDropdown !== 'layers_quick' && DROPDOWN_MENUS[openDropdown] && dropdownPos && (
        <div
          data-testid={`ribbon-dropdown-${openDropdown}`}
          onClick={(e) => e.stopPropagation()}
          style={{ left: `${dropdownPos.left}px`, top: `${dropdownPos.top}px` }}
          className={openDropdown === 'drawpanel'
            ? 'absolute w-[278px] bg-[#354051] border border-[#4b596b] shadow-2xl z-50 p-2 text-xs text-left animate-fadeIn'
            : 'absolute min-w-[280px] max-w-[340px] bg-[#212329] border border-[#3b4050] rounded-md shadow-2xl z-50 py-1.5 text-xs text-left animate-fadeIn max-h-[460px] overflow-y-auto'}
        >
          {openDropdown === 'drawpanel' ? (
            <div className="grid grid-cols-6 gap-1" role="group" aria-label="Draw tools">
              {DROPDOWN_MENUS.drawpanel.items.map((item) => {
                const icons = [Spline, MoveUpRight, ArrowUpRight, CircleDot, Ellipsis, Orbit, Disc, Cloud, SquareDashed];
                const Icon = icons[DROPDOWN_MENUS.drawpanel.items.indexOf(item)];
                const available = !!item.variationId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleToolClick(item.toolId, item.variationId)}
                    disabled={!available}
                    aria-label={item.name}
                    title={available ? `${item.name} (${item.code}) — ${item.description}` : `${item.name} is not available yet`}
                    className="w-9 h-9 flex items-center justify-center rounded-sm text-[#cbd8e8] hover:bg-[#4b627d] hover:text-white focus-visible:outline-2 focus-visible:outline-[#52bdf3] disabled:opacity-35 disabled:cursor-not-allowed"
                  >
                    <Icon className="w-5 h-5" strokeWidth={1.5} />
                  </button>
                );
              })}
              <div className="col-span-6 border-t border-[#566274] pt-1 text-center text-[11px] text-[#d4dce7]">Draw</div>
            </div>
          ) : <>
          <div className="px-3 py-1.5 text-[10px] uppercase font-bold text-[#8c92a2] border-b border-[#2d303a] flex items-center justify-between">
            <span>{DROPDOWN_MENUS[openDropdown].title}</span>
            <span className="text-[9px] font-mono text-[#38bdf8]">AutoCAD 2026</span>
          </div>

          <div className="py-1">
            {DROPDOWN_MENUS[openDropdown].items.map((item) => (
              <button
                key={item.id}
                onClick={() => handleToolClick(item.toolId, item.variationId)}
                className={`w-full text-left px-3 py-2 flex items-center space-x-2.5 hover:bg-[#007acc] hover:text-white transition group/item ${
                  selectedVariationId === item.variationId || selectedToolId === item.toolId
                    ? 'bg-[#007acc]/30 text-white font-medium'
                    : 'text-[#cfd3dd]'
                }`}
              >
                {item.iconPath ? (
                  <img
                    src={item.iconPath}
                    alt={item.name}
                    className="w-7 h-7 object-contain rounded bg-[#17181c] p-0.5 border border-[#383d4c] shrink-0"
                  />
                ) : (
                  <div className="w-7 h-7 rounded bg-[#17181c] flex items-center justify-center font-mono text-[10px] text-[#38bdf8] border border-[#383d4c] shrink-0">
                    {item.code.slice(0, 3)}
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white truncate text-xs">
                      {item.name}
                    </span>
                    <span className="text-[10px] font-mono text-[#38bdf8] group-hover/item:text-white ml-2 bg-[#17181c]/70 px-1 py-0.5 rounded">
                      {item.code}
                    </span>
                  </div>
                  {item.description && (
                    <p className="text-[10px] text-[#8c92a2] group-hover/item:text-white/80 line-clamp-1 mt-0.5">
                      {item.description}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
          </>}
        </div>
      )}

      {/* SPECIAL QUICK LAYER SELECTOR DROPDOWN */}
      {openDropdown === 'layers_quick' && dropdownPos && (
        <div
          data-testid="ribbon-dropdown-layers_quick"
          onClick={(e) => e.stopPropagation()}
          style={{ left: `${dropdownPos.left}px`, top: `${dropdownPos.top}px` }}
          className="absolute w-64 bg-[#212329] border border-[#3b4050] rounded-md shadow-2xl z-50 py-1.5 text-xs text-left animate-fadeIn max-h-80 overflow-y-auto"
        >
          <div className="px-3 py-1.5 text-[10px] uppercase font-bold text-[#8c92a2] border-b border-[#2d303a] flex items-center justify-between">
            <span>Drawing Layers</span>
            <button
              onClick={() => {
                setOpenDropdown(null);
                setDropdownPos(null);
                setIsLayerManagerOpen(true);
              }}
              className="text-[#38bdf8] hover:underline normal-case"
            >
              Manager (LA)
            </button>
          </div>

          <div className="py-1">
            {layersList.map((layer) => (
              <button
                key={layer.id}
                onClick={() => {
                  onSetActiveLayer?.(layer.name, layer.color);
                  setOpenDropdown(null);
                  setDropdownPos(null);
                }}
                className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-[#007acc] hover:text-white transition ${
                  layer.name === activeLayerName
                    ? 'bg-[#007acc]/30 text-white font-medium'
                    : 'text-[#cfd3dd]'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <span
                    className="w-3.5 h-3.5 rounded-xs border border-white/20 inline-block"
                    style={{ backgroundColor: layer.color }}
                  />
                  <span className="font-mono text-xs">{layer.name}</span>
                </div>
                {layer.name === activeLayerName && (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Non-blocking Workspace Tab Notice */}
      {tabNotice && (
        <div className="absolute top-full left-10 mt-1 z-50 bg-[#1c1d22] border border-[#007acc]/60 rounded px-3 py-1.5 text-xs text-[#cfd3dd] shadow-lg pointer-events-none">
          {tabNotice}
        </div>
      )}

      {/* Realistic AutoCAD Hover Tooltip Popup */}
      {hoveredHotspot && !openDropdown && (
        <div
          style={{ left: `${tooltipLeft}px` }}
          className="absolute top-full mt-1 z-50 bg-[#1c1d22] border border-[#3b4050] rounded-md px-3.5 py-2.5 text-xs shadow-2xl max-w-sm pointer-events-none animate-fadeIn select-none"
        >
          <div className="flex items-center justify-between mb-1 gap-3">
            <span className="font-bold text-white text-sm">{hoveredHotspot.name}</span>
            <span className="font-mono text-[11px] text-[#38bdf8] bg-[#007acc]/20 px-1.5 py-0.5 rounded border border-[#007acc]/40 font-semibold shrink-0">
              Command: {hoveredHotspot.alias}
            </span>
          </div>
          <p className="text-[#abb1c0] text-xs leading-relaxed">{hoveredHotspot.desc}</p>
          <div className="mt-2 pt-1.5 border-t border-[#2d303a] flex items-center justify-between text-[10px] text-[#868d9e]">
            <span>Click icon to select tool & watch tutorial</span>
            <span className="text-[#38bdf8] font-mono">Press F1 for Help</span>
          </div>
        </div>
      )}

      {/* Interactive AutoCAD Tool Modals */}
      <QuickCalcModal
        isOpen={isQuickCalcOpen}
        onClose={() => setIsQuickCalcOpen(false)}
      />

      <LayerManagerModal
        isOpen={isLayerManagerOpen}
        onClose={() => setIsLayerManagerOpen(false)}
        layers={layersList}
        activeLayerName={activeLayerName}
        onSetActiveLayer={(name, color) => onSetActiveLayer?.(name, color)}
        onToggleLayerProp={handleToggleLayer}
        onAddLayer={handleAddLayer}
      />

      <QuickSelectModal
        isOpen={isQuickSelectOpen}
        onClose={() => setIsQuickSelectOpen(false)}
      />

      <TableModal
        isOpen={isTableModalOpen}
        onClose={() => setIsTableModalOpen(false)}
      />
    </div>
  );
};
