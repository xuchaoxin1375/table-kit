export const TABLE_SCROLL_MIN_VIEWPORT_HEIGHT = 180;
/** 滚动条独立槽位（含 1px 细边与 6px 滑块）宽/高（px），与 `table-ui.css` 的 `.table-overlay-lane` 保持一致。 */
export const TABLE_SCROLL_LANE = 16;
export const TABLE_SCROLL_VIEWPORT_BOTTOM_GAP = 24;

export interface TableScrollMaxHeightInput {
  /** 视口高度（window.innerHeight）。 */
  viewportHeight: number;
  /** 固定顶栏高度（--topbar-h）。 */
  topbarHeight: number;
  /** 卡片内除滚动区外的固定高度（表尾、卡内批量条、边框、横向滑块行等）。 */
  footerHeight: number;
  /** 卡片下方在纵向滚动区域内额外占用的高度（如页脚说明行；不含 bottomGap）。 */
  belowCardHeight?: number;
  /** 吸顶工具栏及其下间距高度；仅工具栏实际 sticky 时计入。 */
  stickyDockHeight?: number;
  /** 滚动区底部与视口底部之间保留的空隙。 */
  bottomGap?: number;
}

/**
 * 计算表格独立滚动区（`.table-scroll`）的最大高度：
 * 取“视口高度 - 固定顶栏 - 卡片固定部分 - 卡片下方内容 - 吸顶工具栏（含下间距）- 底部留白”，
 * 让表格区尽量高（约满屏可见多行）并在页面滚动到底时停在吸顶工具栏下方，
 * 不遮住表格吸顶表头与纵向滚动条顶部；内容不足该高度时按内容自然高度显示。
 */
/** 卡片下方仅视为页脚说明行的小尾巴阈值（px）；更长视为独立区块，不参与扣除。 */
export const TABLE_BELOW_CARD_FOOTNOTE_LIMIT = 96;

/**
 * 卡片下方到 .main-inner 底部之间只有页脚说明行这类小尾巴时，才把它计入滚动区高度扣除；
 * 卡片下方还有独立区块（如批次详情的后续分区）时返回 0，避免表格被压到最小高度。
 */
export function resolveBelowCardHeight(rawHeight: number): number {
  if (!Number.isFinite(rawHeight) || rawHeight <= 0) return 0;
  return rawHeight <= TABLE_BELOW_CARD_FOOTNOTE_LIMIT ? rawHeight : 0;
}

export function computeTableScrollMaxHeight({
  viewportHeight,
  topbarHeight,
  footerHeight,
  belowCardHeight = 0,
  stickyDockHeight = 0,
  bottomGap = TABLE_SCROLL_VIEWPORT_BOTTOM_GAP,
}: TableScrollMaxHeightInput): number {
  if (!Number.isFinite(viewportHeight) || !Number.isFinite(topbarHeight)) {
    return TABLE_SCROLL_MIN_VIEWPORT_HEIGHT;
  }
  const belowCard = Number.isFinite(belowCardHeight) ? Math.max(0, belowCardHeight) : 0;
  const stickyDock = Number.isFinite(stickyDockHeight) ? Math.max(0, stickyDockHeight) : 0;
  const gap =
    Number.isFinite(bottomGap) && bottomGap >= 0 ? bottomGap : TABLE_SCROLL_VIEWPORT_BOTTOM_GAP;
  const available =
    viewportHeight - topbarHeight - footerHeight - belowCard - stickyDock - gap;
  return Math.max(TABLE_SCROLL_MIN_VIEWPORT_HEIGHT, Math.floor(available));
}

const TABLE_SCROLL_DOCK_EPSILON = 0.5;

export interface TableViewportScrollRouteInput {
  /** 本次纵向滚动增量（px），正值表示向下滚动内容。 */
  deltaY: number;
  /** 页面当前滚动位置与最大滚动位置（window.scrollY 口径）。 */
  pageScrollY: number;
  pageMaxScrollY: number;
  /** 表格滚动区当前顶边与预期吸顶线的视口坐标（px）。 */
  tableTop: number;
  dockTop: number;
  /** 表格滚动区当前与最大 scrollTop。 */
  tableScrollTop: number;
  tableMaxScrollTop: number;
}

export interface TableViewportScrollRoute {
  /** 应交给页面滚动的增量，可直接累加到 window.scrollY。 */
  pageDeltaY: number;
  /** 应交给表格内部滚动的增量，可直接累加到 table.scrollTop。 */
  tableDeltaY: number;
}

/**
 * 独立滚动视口的纵向滚动归属：
 * - 表格滚动区顶边尚未到达吸顶线时，先把增量交给页面滚动，让表头移动到吸顶线并露出更多表格高度；
 * - 顶边到达吸顶线后，先由表格内部滚动消费；内部到顶/到底后剩余增量继续带动页面；
 * - 表格已吸顶后向上滚动，先回滚表格内部，到顶后再带动页面向上、使表格重新下移；
 * - 宿主页面不足以把表格滚到吸顶线时，到页面底部后将剩余增量交给表格，避免滚动被锁死。
 */
export function routeTableViewportScroll({
  deltaY,
  pageScrollY,
  pageMaxScrollY,
  tableTop,
  dockTop,
  tableScrollTop,
  tableMaxScrollTop,
}: TableViewportScrollRouteInput): TableViewportScrollRoute {
  if (!Number.isFinite(deltaY) || deltaY === 0) {
    return { pageDeltaY: 0, tableDeltaY: 0 };
  }
  const safePageMax = Math.max(0, Number.isFinite(pageMaxScrollY) ? pageMaxScrollY : 0);
  const pageY = Math.min(
    safePageMax,
    Math.max(0, Number.isFinite(pageScrollY) ? pageScrollY : 0),
  );
  const safeTableMax = Math.max(
    0,
    Number.isFinite(tableMaxScrollTop) ? tableMaxScrollTop : 0,
  );
  const tableY = Math.min(
    safeTableMax,
    Math.max(0, Number.isFinite(tableScrollTop) ? tableScrollTop : 0),
  );
  const safeTableTop = Number.isFinite(tableTop) ? tableTop : 0;
  const safeDockTop = Number.isFinite(dockTop) ? dockTop : 0;
  const undockedDistance = Math.max(0, safeTableTop - safeDockTop);

  if (deltaY > 0) {
    if (undockedDistance > TABLE_SCROLL_DOCK_EPSILON) {
      const pageRoomToDock = Math.min(
        undockedDistance,
        Math.max(0, safePageMax - pageY),
      );
      const pageMove = Math.min(deltaY, pageRoomToDock);
      let leftover = deltaY - pageMove;
      if (leftover <= TABLE_SCROLL_DOCK_EPSILON) {
        return { pageDeltaY: pageMove, tableDeltaY: 0 };
      }
      const reachesDock = undockedDistance - pageMove <= TABLE_SCROLL_DOCK_EPSILON;
      const pageAtMax = pageY + pageMove >= safePageMax - TABLE_SCROLL_DOCK_EPSILON;
      if (!reachesDock && !pageAtMax) {
        return { pageDeltaY: pageMove, tableDeltaY: 0 };
      }
      const tableRoom = Math.max(0, safeTableMax - tableY);
      const tableMove = Math.min(leftover, tableRoom);
      leftover -= tableMove;
      const pageExtra = reachesDock
        ? Math.min(leftover, Math.max(0, safePageMax - (pageY + pageMove)))
        : 0;
      return { pageDeltaY: pageMove + pageExtra, tableDeltaY: tableMove };
    }

    const tableRoom = Math.max(0, safeTableMax - tableY);
    const tableMove = Math.min(deltaY, tableRoom);
    const leftover = deltaY - tableMove;
    return {
      pageDeltaY: Math.min(leftover, Math.max(0, safePageMax - pageY)),
      tableDeltaY: tableMove,
    };
  }

  if (undockedDistance > TABLE_SCROLL_DOCK_EPSILON) {
    return { pageDeltaY: Math.max(deltaY, -pageY) || 0, tableDeltaY: 0 };
  }
  const tableRoom = Math.max(0, tableY);
  const tableMove = Math.max(deltaY, -tableRoom) || 0;
  const leftover = deltaY - tableMove;
  return {
    pageDeltaY: Math.max(leftover, -pageY) || 0,
    tableDeltaY: tableMove,
  };
}
