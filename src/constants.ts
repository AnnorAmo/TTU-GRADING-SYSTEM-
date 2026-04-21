/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GradeLabel, GradeValue } from './types.ts';

export const GRADING_SYSTEM: { label: GradeLabel; value: GradeValue; color: string }[] = [
  { label: 'A', value: 5.0, color: 'text-green-600' },
  { label: 'B+', value: 4.5, color: 'text-green-500' },
  { label: 'B', value: 4.0, color: 'text-emerald-500' },
  { label: 'C+', value: 3.5, color: 'text-blue-500' },
  { label: 'C', value: 3.0, color: 'text-blue-400' },
  { label: 'D+', value: 2.5, color: 'text-yellow-600' },
  { label: 'D', value: 2.0, color: 'text-orange-500' },
  { label: 'F', value: 0.0, color: 'text-red-500' },
];

export const CLASSIFICATIONS = [
  { name: 'First Class', min: 4.0, max: 5.0, color: 'text-green-600', bg: 'bg-green-50' },
  { name: 'Second Class Upper', min: 3.0, max: 3.99, color: 'text-blue-600', bg: 'bg-blue-50' },
  { name: 'Second Class Lower', min: 2.0, max: 2.99, color: 'text-yellow-600', bg: 'bg-yellow-50' },
  { name: 'Pass', min: 1.0, max: 1.99, color: 'text-orange-600', bg: 'bg-orange-50' },
  { name: 'Fail / Probation', min: 0.0, max: 0.99, color: 'text-red-600', bg: 'bg-red-50' },
];

export const INITIAL_COURSE: { name: string; grade: GradeValue; credits: number } = {
  name: '',
  grade: 5.0,
  credits: 3,
};
