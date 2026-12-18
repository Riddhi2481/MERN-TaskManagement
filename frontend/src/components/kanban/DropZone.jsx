import { useDroppable } from "@dnd-kit/core";

const DropZone = ({ id, children }) => {
  const { setNodeRef, isOver } = useDroppable({
    id,
  });

  return (
    <div
      ref={setNodeRef}
      className={`kanban-drop-zone ${isOver ? "drag-over" : ""}`}
    >
      {children}
    </div>
  );
};

export default DropZone;