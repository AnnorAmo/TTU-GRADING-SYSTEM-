/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type GradeValue = 5.0 | 4.5 | 4.0 | 3.5 | 3.0 | 2.5 | 2.0 | 0.0;
export type GradeLabel = 'A' | 'B+' | 'B' | 'C+' | 'C' | 'D+' | 'D' | 'F';

export interface Course {
  id: string;
  name: string;
  grade: GradeValue;
  credits: number;
}

export interface Semester {
  id: string;
  name: string;
  courses: Course[];
  date: number;
  gpa: number;
  totalCredits: number;
  totalPoints: number;
}

export type Theme = 'light' | 'dark' | 'glass' | 'corporate';

export interface AppState {
  currentCourses: Course[];
  history: Semester[];
  theme: Theme;
}
