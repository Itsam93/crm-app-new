// src/components/ui/button.jsx
export const Button = ({ children, className = "", ...props }) => {
  return (
    <button
      {...props}
      className={`px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition ${className}`}
    >
      {children}
    </button>
  );
};
