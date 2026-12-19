import { Vector } from "@graphif/data-structures";
import { Project, service } from "@/core/Project";
import { Edge } from "@/core/stage/stageObject/association/Edge";
import { MultiTargetUndirectedEdge } from "@/core/stage/stageObject/association/MutiTargetUndirectedEdge";
import { Section } from "@/core/stage/stageObject/entity/Section";
import { ConnectPoint } from "@/core/stage/stageObject/entity/ConnectPoint";

@service("mouseInteraction")
export class MouseInteraction {
  constructor(private readonly project: Project) {}
  private pendingLocation: Vector | null = null;

  /**
   * 鼠标悬浮的边
   */
  private _hoverEdges: Edge[] = [];

  /** 鼠标悬浮的框 */
  // 2.0.22 开始，取消section悬浮状态，因为感觉没什么必要
  // 不不不，有必要，在界面缩小的时候点击式连线，能很方便的看到section的碰撞箱
  private _hoverSections: Section[] = [];

  // 2.0.22 开始，增加质点的悬浮状态
  private _hoverConnectPoints: ConnectPoint[] = [];
  /**
   * 鼠标悬浮的多边形边
   */
  private _hoverMultiTargetEdges: MultiTargetUndirectedEdge[] = [];

  get hoverEdges(): Edge[] {
    this.flushPendingMove();
    return this._hoverEdges;
  }

  get firstHoverEdge(): Edge | undefined {
    this.flushPendingMove();
    return this._hoverEdges.length > 0 ? this._hoverEdges[0] : undefined;
  }

  get hoverSections(): Section[] {
    this.flushPendingMove();
    return this._hoverSections;
  }

  get hoverConnectPoints(): ConnectPoint[] {
    this.flushPendingMove();
    return this._hoverConnectPoints;
  }

  get firstHoverSection(): Section | undefined {
    this.flushPendingMove();
    return this._hoverSections.length > 0 ? this._hoverSections[0] : undefined;
  }
  get hoverMultiTargetEdges(): MultiTargetUndirectedEdge[] {
    this.flushPendingMove();
    return this._hoverMultiTargetEdges;
  }

  get firstHoverMultiTargetEdge(): MultiTargetUndirectedEdge | undefined {
    this.flushPendingMove();
    return this._hoverMultiTargetEdges.length > 0 ? this._hoverMultiTargetEdges[0] : undefined;
  }

  /**
   * mousemove 事件触发此函数
   * 要确保此函数只会被外界的一个地方调用，因为mousemove事件会频繁触发
   * @param mouseWorldLocation
   */
  public updateByMouseMove(mouseWorldLocation: Vector): void {
    this.pendingLocation = mouseWorldLocation.clone();
  }

  private flushPendingMove(): void {
    const mouseWorldLocation = this.pendingLocation;
    if (!mouseWorldLocation) return;
    this.pendingLocation = null;
    this._hoverEdges = [];
    this._hoverMultiTargetEdges = [];
    this._hoverSections = [];
    this._hoverConnectPoints = [];
    for (const item of this.project.stage) {
      if (item instanceof Edge || item instanceof MultiTargetUndirectedEdge) {
        if (item instanceof Edge && item.isHiddenBySectionCollapse) continue;
        if (!item.collisionBox.isContainsPoint(mouseWorldLocation)) continue;
        if (this.project.sectionMethods.isAssociationCoveredByBigTitleSection(item)) continue;
        if (item instanceof Edge) this._hoverEdges.push(item);
        else this._hoverMultiTargetEdges.push(item);
      } else if (item instanceof Section || item instanceof ConnectPoint) {
        if (item instanceof Section && item.isHiddenBySectionCollapse) continue;
        if (!item.collisionBox.isContainsPoint(mouseWorldLocation)) continue;
        if (this.project.sectionMethods.isEntityCoveredByBigTitleSection(item)) continue;
        if (item instanceof Section) this._hoverSections.push(item);
        else this._hoverConnectPoints.push(item);
      }
    }
  }
}
