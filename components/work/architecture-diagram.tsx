"use client";

import { Fragment, useState } from "react";
import type { ArchitectureDiagramData } from "@/data/diagrams";
import styles from "./architecture-diagram.module.css";

function DiagramCard({ diagram }: { diagram: ArchitectureDiagramData }) {
  const [selectedId, setSelectedId] = useState(diagram.nodes[0]?.id ?? "");
  const activeNode = diagram.nodes.find((node) => node.id === selectedId) ?? diagram.nodes[0];

  return (
    <div className={styles.diagramCard}>
      <div className={styles.diagramHeader}>
        <div>
          <h3>{diagram.title}</h3>
          <p className={`${styles.diagramSub} font-mono`}>{diagram.subtitle}</p>
        </div>
        <span className={`${styles.diagramHint} font-mono`}>Select a node to inspect</span>
      </div>

      <div className={styles.flow} role="list" aria-label={diagram.title}>
        {diagram.nodes.map((node, index) => {
          const isSelected = node.id === activeNode?.id;
          const nextNode = diagram.nodes[index + 1];
          const edge = nextNode
            ? diagram.edges.find((e) => e.from === node.id && e.to === nextNode.id)
              ?? diagram.edges.find((e) => e.from === node.id)
            : undefined;

          return (
            <Fragment key={node.id}>
              <div className={styles.nodeWrap} role="listitem">
                <button
                  type="button"
                  className={styles.node}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedId(node.id)}
                  onMouseEnter={() => setSelectedId(node.id)}
                >
                  <span className={`${styles.layer} font-mono`}>{node.layer}</span>
                  <strong className={styles.nodeTitle}>{node.label}</strong>
                  <span className={styles.nodeSummary}>{node.summary}</span>
                </button>
              </div>
              {nextNode && (
                <div className={styles.connector} aria-hidden="true">
                  <svg className={styles.connectorSvg} viewBox="0 0 56 24" fill="none">
                    <line className={styles.connectorBase} x1="2" y1="12" x2="48" y2="12" />
                    <line className={styles.connectorPulse} x1="2" y1="12" x2="48" y2="12" />
                    <path className={styles.connectorArrow} d="m43 7 6 5-6 5" />
                  </svg>
                  <svg className={styles.connectorSvgMobile} viewBox="0 0 24 34" fill="none">
                    <line className={styles.connectorBase} x1="12" y1="2" x2="12" y2="28" />
                    <line className={styles.connectorPulse} x1="12" y1="2" x2="12" y2="28" />
                    <path className={styles.connectorArrow} d="m7 23 5 6 5-6" />
                  </svg>
                  {edge?.label && <span className={`${styles.edgeLabel} font-mono`}>{edge.label}</span>}
                </div>
              )}
            </Fragment>
          );
        })}
      </div>

      {activeNode && (
        <div className={styles.inspector} role="region" aria-live="polite" aria-label={`Details for ${activeNode.label}`}>
          <div className={styles.inspectorTop}>
            <span className={`${styles.inspectorLayer} font-mono`}>{activeNode.layer}</span>
            <h4>{activeNode.label}</h4>
          </div>
          <p className={styles.inspectorBody}>{activeNode.details}</p>
          {activeNode.files && activeNode.files.length > 0 && (
            <ul className={`${styles.inspectorFiles} font-mono`} aria-label="Source files">
              {activeNode.files.map((file) => <li key={file}>{file}</li>)}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export function ArchitectureDiagram({ diagrams }: { diagrams: readonly ArchitectureDiagramData[] }) {
  if (!diagrams.length) return null;

  return (
    <div className={styles.stack}>
      {diagrams.map((diagram) => (
        <DiagramCard key={diagram.id} diagram={diagram} />
      ))}
    </div>
  );
}
