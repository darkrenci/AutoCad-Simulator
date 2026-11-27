import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateCredentials,
  searchTools,
  filterToolsByCategory,
  parseCommandLine,
  calculateCourseProgress,
  getNextAndPrevTool,
  formatCoordinates,
} from './cadEngine';
import { AutoCADTool } from '../types/cad';

const mockTools: AutoCADTool[] = [
  {
    id: 'circle',
    name: 'Circle',
    command: 'CIRCLE',
    alias: 'C',
    category: 'Draw',
    ribbonTab: 'Home',
    ribbonGroup: 'Draw',
    icon: 'circle',
    purpose: 'Creates circles using various geometric methods.',
    shortDescription: 'Creates circles with specified radius or diameter.',
    difficulty: 'Beginner',
    estimatedTime: '3 mins',
    applicableOsnaps: ['Center', 'Quadrant', 'Tangent'],
    relatedTools: ['arc', 'line'],
    variations: [
      {
        id: 'circle-radius',
        name: 'Center, Radius',
        code: 'R',
        description: 'Creates circle by center point and radius',
        steps: ['Specify center point', 'Enter radius'],
        purpose: 'Create circle with given radius',
        practicalExample: 'Draw circular column',
        commandSyntax: 'CIRCLE > Center > Radius',
        commandAlias: 'C',
      },
      {
        id: 'circle-diameter',
        name: 'Center, Diameter',
        code: 'D',
        description: 'Creates circle by center point and diameter',
        steps: ['Specify center point', 'Enter diameter'],
        purpose: 'Create circle with given diameter',
        practicalExample: 'Draw pipe with outer diameter',
        commandSyntax: 'CIRCLE > Center > Diameter',
        commandAlias: 'C (D)',
      },
    ],
  },
  {
    id: 'line',
    name: 'Line',
    command: 'LINE',
    alias: 'L',
    category: 'Draw',
    ribbonTab: 'Home',
    ribbonGroup: 'Draw',
    icon: 'slash',
    purpose: 'Creates single line segments.',
    shortDescription: 'Draws straight line segments.',
    difficulty: 'Beginner',
    estimatedTime: '2 mins',
    applicableOsnaps: ['Endpoint', 'Midpoint', 'Perpendicular'],
    relatedTools: ['pline', 'circle'],
    variations: [
      {
        id: 'line-standard',
        name: 'Line',
        code: 'LINE',
        description: 'Standard 2D line segment',
        steps: ['Specify first point', 'Specify next point'],
        purpose: 'Basic linear geometry',
        practicalExample: 'Wall centerline',
        commandSyntax: 'LINE',
        commandAlias: 'L',
      },
    ],
  },
  {
    id: 'trim',
    name: 'Trim',
    command: 'TRIM',
    alias: 'TR',
    category: 'Modify',
    ribbonTab: 'Home',
    ribbonGroup: 'Modify',
    icon: 'scissors',
    purpose: 'Trims objects to meet the edges of other objects.',
    shortDescription: 'Cuts unwanted geometric segments.',
    difficulty: 'Beginner',
    estimatedTime: '4 mins',
    applicableOsnaps: ['Intersection', 'Nearest'],
    relatedTools: ['extend', 'fillet'],
    variations: [
      {
        id: 'trim-quick',
        name: 'Quick Trim',
        code: 'TR',
        description: 'Instant trim on click or crossing fence',
        steps: ['Select object to trim'],
        purpose: 'Quickly clean up intersecting lines',
        practicalExample: 'Clean wall intersections',
        commandSyntax: 'TRIM > Select cutting edge',
        commandAlias: 'TR',
      },
    ],
  },
];

test('validateCredentials validates required fields and duplicates for registration', () => {
  const existingUsers = [
    {
      id: '1',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      createdAt: '2026-01-01',
      completedTutorials: [],
      bookmarkedTutorials: [],
    },
  ];

  // Missing email
  const res1 = validateCredentials('', 'password123', true, 'password123', existingUsers);
  assert.equal(res1.isValid, false);
  assert.ok(res1.errors.email);

  // Invalid email format
  const res2 = validateCredentials('invalid-email', 'password123', true, 'password123', existingUsers);
  assert.equal(res2.isValid, false);
  assert.ok(res2.errors.email);

  // Duplicate email
  const res3 = validateCredentials('john@example.com', 'password123', true, 'password123', existingUsers);
  assert.equal(res3.isValid, false);
  assert.equal(res3.errors.email, 'An account with this email address already exists');

  // Password mismatch
  const res4 = validateCredentials('new@example.com', 'secret123', true, 'different456', existingUsers);
  assert.equal(res4.isValid, false);
  assert.equal(res4.errors.confirmPassword, 'Passwords do not match');

  // Valid registration
  const res5 = validateCredentials('new@example.com', 'secret123', true, 'secret123', existingUsers);
  assert.equal(res5.isValid, true);
  assert.equal(Object.keys(res5.errors).length, 0);
});

test('searchTools filters by name, alias, and variation code', () => {
  const resByAlias = searchTools('C', mockTools);
  assert.equal(resByAlias.length, 1);
  assert.equal(resByAlias[0].id, 'circle');

  const resByName = searchTools('Line', mockTools);
  assert.equal(resByName.length, 1);
  assert.equal(resByName[0].id, 'line');

  const resByVariation = searchTools('Diameter', mockTools);
  assert.equal(resByVariation.length, 1);
  assert.equal(resByVariation[0].id, 'circle');

  const emptySearch = searchTools('', mockTools);
  assert.equal(emptySearch.length, 3);
});

test('filterToolsByCategory filters correctly', () => {
  const drawTools = filterToolsByCategory(mockTools, 'Draw');
  assert.equal(drawTools.length, 2);

  const modifyTools = filterToolsByCategory(mockTools, 'Modify');
  assert.equal(modifyTools.length, 1);
  assert.equal(modifyTools[0].id, 'trim');

  const all = filterToolsByCategory(mockTools, 'All');
  assert.equal(all.length, 3);
});

test('parseCommandLine resolves aliases and commands', () => {
  const cRes = parseCommandLine('C', mockTools);
  assert.equal(cRes.tool?.id, 'circle');

  const lineRes = parseCommandLine('LINE', mockTools);
  assert.equal(lineRes.tool?.id, 'line');

  const trRes = parseCommandLine('tr', mockTools);
  assert.equal(trRes.tool?.id, 'trim');

  const unknownRes = parseCommandLine('XYZ999', mockTools);
  assert.ok(unknownRes.message?.includes('Unknown command'));
});

test('calculateCourseProgress computes percentage accurately', () => {
  assert.equal(calculateCourseProgress([], 10), 0);
  assert.equal(calculateCourseProgress(['1', '2', '3'], 10), 30);
  assert.equal(calculateCourseProgress(['1', '2', '3', '4', '5'], 5), 100);
});

test('getNextAndPrevTool navigates through variations in order', () => {
  const nav = getNextAndPrevTool('circle', 'circle-radius', mockTools);
  assert.equal(nav.prev, null);
  assert.equal(nav.next?.variation.id, 'circle-diameter');

  const nav2 = getNextAndPrevTool('circle', 'circle-diameter', mockTools);
  assert.equal(nav2.prev?.variation.id, 'circle-radius');
  assert.equal(nav2.next?.variation.id, 'line-standard');
});

test('formatCoordinates returns formatted 4-decimal string', () => {
  assert.equal(formatCoordinates(12.34567, 89.1), '12.3457, 89.1000, 0.0000');
});
