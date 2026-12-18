
const TaskSearch = ({ search, onSearchChange }) => {

  return (
    <div className="task-search">

      <input
        type="text"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Search tasks by title..."
      />

    </div>
  );
};

export default TaskSearch;
 