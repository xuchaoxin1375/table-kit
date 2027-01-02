import { createContext, type ReactNode } from "react";
import type { TableFooterPageSize } from "./TableFooter.js";

export interface TableFooterContextValue {
  summary: ReactNode;
  pageSize?: TableFooterPageSize;
}

/**
 * 表尾向分页器提供宿主传入的摘要与每页条数配置，
 * 供窄屏底部弹层复用，不要求宿主重复传参。
 */
export const TableFooterContext = createContext<TableFooterContextValue | null>(null);
