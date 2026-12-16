export default function Alert({ children }) {
  return (
    <div
      role="alert"
      className="rounded-[10px] border border-danger-text bg-danger-50 px-3 py-2.5 text-[13px] text-danger-text"
    >
      {children}
    </div>
  );
}
