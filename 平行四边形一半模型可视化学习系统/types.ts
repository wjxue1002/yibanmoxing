
export enum ModelType {
  STANDARD_TRIANGLE = 'STANDARD_TRIANGLE', // 顶点在对边上的三角形
  INTERNAL_POINT = 'INTERNAL_POINT',       // 内部任意一点
  DIAGONAL_SPLIT = 'DIAGONAL_SPLIT',       // 对角线分割
  EQUAL_HEIGHT = 'EQUAL_HEIGHT'            // 等高异底
}

export interface Point {
  x: number;
  y: number;
}

export interface ModelData {
  id: ModelType;
  title: string;
  subtitle: string;
  formula: string;
  derivation: string[];
}
