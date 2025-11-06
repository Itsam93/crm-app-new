export function Alert({ type = "info", message }) {
  const color =
    type === "error"
      ? "bg-red-50 text-red-600 border-red-200"
      : type === "success"
      ? "bg-green-50 text-green-600 border-green-200"
      : "bg-blue-50 text-blue-600 border-blue-200";

  return (
    <p className={`mb-4 border p-3 rounded-lg ${color}`}>
      {message}
    </p>
  );
}
