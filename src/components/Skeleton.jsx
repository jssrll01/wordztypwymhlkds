export default function Skeleton() {
  return (
    <div className="page" role="status">
      <span className="sr-only">Loading</span>
      <div className="sk sk-title" />
      <div className="sk sk-card" />
      <div className="grid2">
        <div className="sk sk-tile" />
        <div className="sk sk-tile" />
        <div className="sk sk-tile" />
        <div className="sk sk-tile" />
      </div>
    </div>
  );
}
